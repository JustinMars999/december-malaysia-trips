import { itinerary } from './itinerary.mjs';

const DAYS = new Set(['Friday', 'Saturday', 'Sunday', 'Monday', 'Travel']);
const KINDS = new Set(['Visit', 'Food', 'Travel', 'Stay']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BODY_LIMIT = 16_384;
const EXPORT_PAGE = 250;
const FRIEND_ACCESS = 'SELECT 1 AS granted FROM trip_stop_friends WHERE email = ?1';
const FRIENDS = 'SELECT email FROM trip_stop_friends ORDER BY email';

const CURRENT = `
  WITH heads AS (
    SELECT stop_id, MAX(version) AS version FROM trip_stop_events GROUP BY stop_id
  )
  SELECT head.stop_id, head.action, head.version, head.revision, added.stop_json
  FROM heads
  JOIN trip_stop_events head ON head.stop_id = heads.stop_id AND head.version = heads.version
  LEFT JOIN trip_stop_events added ON added.stop_id = head.stop_id
      AND added.version = 1 AND added.action = 'add'
  ORDER BY added.revision
`;

const INSERT_EVENT = `
  INSERT INTO trip_stop_events (request_id, stop_id, action, version, stop_json, recorded_at)
  SELECT ?1, ?2, ?3, ?4, ?5, ?6
`;
const ADD = `${INSERT_EVENT}
  WHERE NOT EXISTS (SELECT 1 FROM trip_stop_events WHERE stop_id = ?2)
    AND (?7 = 1 OR EXISTS (SELECT 1 FROM trip_stop_friends WHERE email = ?8))
  ON CONFLICT DO NOTHING
`;
const CHANGE = `
  WITH latest AS (
    SELECT version, action FROM trip_stop_events WHERE stop_id = ?2 ORDER BY version DESC LIMIT 1
  )
  ${INSERT_EVENT}
  WHERE ?4 = COALESCE((SELECT version FROM latest), 0) + 1
    AND CASE ?3
      WHEN 'remove' THEN COALESCE((SELECT action FROM latest), ?7) IN ('seed', 'add', 'restore')
      WHEN 'restore' THEN (SELECT action FROM latest) = 'remove'
    END
  ON CONFLICT DO NOTHING
`;

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(data, status = 200, headers = {}) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers },
  });
}

function identity(request, env) {
  const signedIn = Boolean(request.headers.get('oai-authenticated-user-id')?.trim());
  const email = request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase() || '';
  const owner = env.TRIP_EDITOR_EMAIL?.trim().toLowerCase();
  return { signedIn, email, canEdit: Boolean(signedIn && owner && email === owner) };
}

function requireOwner(actor) {
  if (!actor.signedIn) throw new RequestError(401, 'Sign in to manage trip stops.');
  if (!actor.canEdit) throw new RequestError(403, 'Only the trip owner can manage stops.');
}

async function canAdd(db, actor) {
  if (actor.canEdit) return true;
  if (!actor.signedIn || !actor.email) return false;
  const match = await db.prepare(FRIEND_ACCESS).bind(actor.email).all();
  return match.results.length > 0;
}

function friendEmail(value) {
  if (typeof value !== 'string') return '';
  const email = value.trim().toLowerCase();
  const [local, domain, extra] = email.split('@');
  if (email.length > 254 || !domain || extra !== undefined || local.length > 64) return '';
  // Keep dots and +tags intact so an invitation matches the exact sign-in address.
  const atom = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+$/;
  const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
  if (!local.split('.').every(part => atom.test(part)) || !domain.includes('.') ||
      !domain.split('.').every(part => label.test(part))) return '';
  return email;
}

async function manageFriends(request, url, db, actor) {
  requireOwner(actor);
  const list = db.prepare(FRIENDS);
  if (request.method === 'GET') return json({ friends: (await list.all()).results.map(row => row.email) });
  if (request.method !== 'POST') return json({ error: 'This method is unavailable.' }, 405, { Allow: 'GET, POST' });

  const change = await readJson(request, url.origin);
  const email = friendEmail(change?.email);
  if (!email) throw new RequestError(400, 'Enter the email address your friend uses to sign in to ChatGPT.');
  let write;
  switch (change.action) {
    case 'grant':
      if (email === actor.email) throw new RequestError(400, 'The trip owner already has access.');
      write = db.prepare('INSERT INTO trip_stop_friends (email) VALUES (?1) ON CONFLICT (email) DO NOTHING');
      break;
    case 'revoke':
      write = db.prepare('DELETE FROM trip_stop_friends WHERE email = ?1');
      break;
    default:
      throw new RequestError(400, 'Choose grant or revoke.');
  }
  const [, updated] = await db.batch([write.bind(email), list]);
  return json({ friends: updated.results.map(row => row.email) });
}

async function readJson(request, origin) {
  if (request.headers.get('Origin') !== origin) throw new RequestError(403, 'Open the editor on this site to make changes.');
  const type = request.headers.get('Content-Type')?.split(';', 1)[0].trim().toLowerCase();
  if (type !== 'application/json') throw new RequestError(415, 'Send the change as JSON.');
  if (Number(request.headers.get('Content-Length')) > BODY_LIMIT) throw new RequestError(413, 'The change is too large.');
  if (!request.body) throw new RequestError(400, 'A change is required.');

  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let text = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > BODY_LIMIT) {
        await reader.cancel();
        throw new RequestError(413, 'The change is too large.');
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(400, 'The change must contain valid JSON.');
  } finally {
    reader.releaseLock();
  }
}

function field(value, label, max, required = false) {
  if (value == null && !required) return '';
  if (typeof value !== 'string') throw new RequestError(400, `Enter a valid ${label}.`);
  const clean = value.trim();
  if ((required && !clean) || clean.length > max || /[\u0000-\u001f\u007f]/u.test(clean)) {
    throw new RequestError(400, `Enter a valid ${label} of up to ${max} characters.`);
  }
  return clean;
}

function readChange(body, seed) {
  if (!body || typeof body !== 'object' || Array.isArray(body) ||
      typeof body.requestId !== 'string' || !UUID.test(body.requestId)) {
    throw new RequestError(400, 'A valid request ID is required.');
  }
  const requestId = body.requestId.toLowerCase();
  if (body.action === 'add') {
    const input = body.stop;
    if (typeof input?.id !== 'string' || !input.id.startsWith('custom-') || !UUID.test(input.id.slice(7))) {
      throw new RequestError(400, 'A new stop needs a unique stop ID.');
    }
    if (!DAYS.has(input.day) || !KINDS.has(input.kind)) throw new RequestError(400, 'Choose a valid day and stop type.');
    const detail = typeof input.detail === 'string' ? input.detail.replace(/\r\n?|\n/g, ' ') : input.detail;
    const stop = {
      id: input.id.toLowerCase(),
      name: field(input.name, 'stop name', 100, true),
      query: field(input.query, 'map address', 200, true),
      location: field(input.location, 'location', 100),
      day: input.day,
      kind: input.kind,
      detail: field(detail, 'description', 400),
      time: field(input.time, 'time', 100),
    };
    if (seed.some(original => original.id === stop.id)) throw new RequestError(409, 'This stop already exists.');
    return { requestId, action: 'add', id: stop.id, version: 1, payload: JSON.stringify(stop) };
  }
  if (body.action !== 'remove' && body.action !== 'restore') throw new RequestError(400, 'Choose add, remove or restore.');
  if (typeof body.id !== 'string' || body.id.length > 100 || !/^[a-z0-9][a-z0-9-]*$/.test(body.id)) {
    throw new RequestError(400, 'A valid stop ID is required.');
  }
  if (!Number.isSafeInteger(body.version) || body.version < 0 || body.version >= Number.MAX_SAFE_INTEGER) {
    throw new RequestError(400, 'A valid stop version is required.');
  }
  return { requestId, action: body.action, id: body.id, version: body.version + 1, payload: null };
}

function catalog(seed, rows) {
  const entries = new Map(seed.map(stop => [stop.id, { ...stop, version: 0 }]));
  const hidden = new Set();
  let revision = 0;
  for (const row of rows) {
    revision = Math.max(revision, row.revision);
    const base = entries.get(row.stop_id) ?? JSON.parse(row.stop_json);
    if (!base) continue;
    entries.set(row.stop_id, { ...base, version: row.version });
    if (row.action === 'remove') hidden.add(row.stop_id);
  }
  const stops = [];
  const removed = [];
  for (const id of new Set([...itinerary.keys(), ...entries.keys()])) {
    const entry = entries.get(id);
    if (!entry) continue;
    let stop = entry;
    if (itinerary.has(id)) {
      stop = { ...entry, ...itinerary.get(id) };
    } else if (!id.startsWith('custom-') || id === 'custom-f78f5419-79e4-4977-988a-5cda68ccc86a') {
      stop = { ...entry, day: 'Travel', time: 'Optional', detail: 'Saved as an alternative for this trip.' };
    }
    (hidden.has(id) ? removed : stops).push(stop);
  }
  return { stops, revision, removed };
}

async function mutate(db, seed, change, actor) {
  const { requestId, id, action, version, payload } = change;
  const values = [requestId, id, action, version, payload, Date.now()];
  const event = action === 'add'
    ? db.prepare(ADD).bind(...values, actor.canEdit ? 1 : 0, actor.email)
    : db.prepare(CHANGE).bind(...values, seed.some(stop => stop.id === id) ? 'seed' : 'missing');
  const statements = [
    event,
    db.prepare('SELECT stop_id, action, version, stop_json FROM trip_stop_events WHERE request_id = ?1').bind(requestId),
    db.prepare(CURRENT),
  ];
  // Even a retry of an earlier save must still have an active grant in this transaction.
  if (!actor.canEdit) statements.push(db.prepare(FRIEND_ACCESS).bind(actor.email));
  const [, received, current, access] = await db.batch(statements);
  if (!actor.canEdit && !access.results.length) throw new RequestError(403, 'You need a friend invitation to add a stop.');
  const receipt = received.results[0];
  if (!receipt) throw new RequestError(409, 'The stop has changed or is unavailable. Refresh the list and try again.');
  if (receipt.stop_id !== id || receipt.action !== action || receipt.version !== version || receipt.stop_json !== payload) {
    throw new RequestError(409, 'This request ID already belongs to a different change.');
  }
  const result = catalog(seed, current.results);
  if (!actor.canEdit) result.removed = [];
  return result;
}

async function exportHistory(url, db, seed) {
  const raw = url.searchParams.get('after') ?? '0';
  const after = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(after)) throw new RequestError(400, 'The history cursor is invalid.');
  const [current, page] = await db.batch([
    db.prepare(CURRENT),
    db.prepare(`SELECT revision, stop_id AS id, version, action, stop_json, recorded_at AS recordedAt
      FROM trip_stop_events WHERE revision > ?1 ORDER BY revision LIMIT ?2`).bind(after, EXPORT_PAGE + 1),
  ]);
  const history = page.results.slice(0, EXPORT_PAGE).map(({ stop_json, ...event }) => ({
    ...event, ...(stop_json ? { stop: JSON.parse(stop_json) } : {}),
  }));
  const nextAfter = page.results.length > EXPORT_PAGE ? history.at(-1).revision : null;
  return json({ ...catalog(seed, current.results), seed, history, nextAfter });
}

export async function handleStops(request, env, seed) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (!['/api/stops', '/api/editor', '/api/editor/export', '/api/editor/friends'].includes(path)) return json({ error: 'Unknown route.' }, 404);
  const actor = identity(request, env);
  try {
    if (path === '/api/editor/friends') return await manageFriends(request, url, env.DB, actor);
    if (request.method === 'GET') {
      if (path === '/api/editor' && !actor.canEdit) {
        return json({ signedIn: actor.signedIn, canEdit: false, canAdd: await canAdd(env.DB, actor), removed: [] });
      }
      if (path === '/api/editor/export') {
        requireOwner(actor);
        return await exportHistory(url, env.DB, seed);
      }
      const { stops, revision, removed } = catalog(seed, (await env.DB.prepare(CURRENT).all()).results);
      return json(path === '/api/editor' ? { signedIn: true, canEdit: true, canAdd: true, removed } : { stops, revision });
    }
    if (request.method !== 'POST' || path !== '/api/stops') {
      return json({ error: 'This method is unavailable.' }, 405, { Allow: path === '/api/stops' ? 'GET, POST' : 'GET' });
    }
    if (!actor.signedIn) throw new RequestError(401, 'Sign in to manage trip stops.');
    if (!await canAdd(env.DB, actor)) throw new RequestError(403, 'You need a friend invitation to add a stop.');
    const body = await readJson(request, url.origin);
    if (!actor.canEdit && body?.action !== 'add') throw new RequestError(403, 'Only the trip owner can remove or restore stops.');
    return json(await mutate(env.DB, seed, readChange(body, seed), actor));
  } catch (error) {
    if (error instanceof RequestError) return json({ error: error.message }, error.status);
    return json({ error: 'The stop list is temporarily unavailable. Please try again.' }, 503);
  }
}
