import { mapLinks, distanceMetres, suggestedMode } from './routes.js';
import { setupEditor } from './editor.js';

const $ = name => document.getElementById(name);
const symbols = {
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  visit: '<path d="m3 10 9-6 9 6M4 10h16M6 12v6m4-6v6m4-6v6m4-6v6M3 21h18"/>',
  food: '<path d="M3 12h18c0 4.6-3.4 7.5-9 7.5S3 16.6 3 12Zm5 9h8M8 9c-2-2 1.5-2.5 0-5m4 5c-2-2 1.5-2.5 0-5m4 5c-2-2 1.5-2.5 0-5"/>',
  stay: '<path d="M3 18V7m0 6h18v7M3 17h18M6 12V8h4c2 0 3 1.5 3 4m0 0V8h3c3 0 5 1.5 5 5"/>',
  train: '<rect x="6" y="3" width="12" height="15" rx="3"/><path d="M6 10h12M9 5h6M8 18l-2 3m10-3 2 3"/><path d="M9.5 14h.01m5 0h.01"/>',
  drive: '<path d="m4 11 2-5h12l2 5M3 12c0-1 1-2 2-2h14c1 0 2 1 2 2v5H3Zm2 5v2m14-2v2M6 14h2m8 0h2"/>',
  walk: '<circle cx="13" cy="4.8" r="1.8"/><path d="m7 13 3-3 2-2 3 4 3 1m-6-4-2 6 4 2 2 4m-5-7-2 5-3 2"/>',
  locate: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  navigate: '<path d="m20 4-6 16-3-7-7-3 16-6Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.3"/><path d="m15.2 15.2 4.8 4.8"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.1M4 12h.1M4 18h.1"/>'
};
const kindIcons = { Visit: 'visit', Food: 'food', Travel: 'train', Stay: 'stay' };
const dayNames = { Friday: 'Friday 18 Dec', Saturday: 'Saturday 19 Dec', Sunday: 'Sunday 20 Dec', Monday: 'Monday 21 Dec', Travel: 'Other saved stops' };
const dayAreas = { Friday: 'Butterworth to KL', Saturday: 'Klang & KL', Sunday: 'Petaling Jaya, Coalfields & KL', Monday: 'Bukit Bintang', Travel: 'Optional' };
const modeNames = { walking: ['Walk', 'walk'], driving: ['Drive', 'drive'], transit: ['Transit', 'train'] };
const dayTabs = { All: 'All', Friday: 'Fri 18', Saturday: 'Sat 19', Sunday: 'Sun 20', Monday: 'Mon 21', Travel: 'Other' };
const kindTabs = { All: 'All types', Food: 'Food', Visit: 'Sights', Other: 'Travel & stay' };
const mobile = matchMedia('(max-width: 760px)');
const state = { stops: [], selected: null, day: 'All', kind: 'All', search: '', mode: 'walking', modeChosen: false,
  origin: 'the-bed-bukit-bintang', address: '', position: null, gps: 'pending', watch: null, generation: 0, revision: -1 };
let editor;
let publicRead;

function icon(name) {
  const el = document.createElement('span');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
  return el;
}

function dom(tag, className, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content) el.textContent = content;
  return el;
}

function choices(parent, labels, initial, change) {
  for (const [key, label] of Object.entries(labels)) {
    const btn = dom('button');
    btn.type = 'button';
    btn.dataset.value = key;
    btn.setAttribute('aria-pressed', String(key === initial));
    if (Array.isArray(label)) btn.append(icon(label[1]), document.createTextNode(label[0]));
    else btn.textContent = label;
    btn.addEventListener('click', () => change(key));
    parent.append(btn);
  }
}

function markChoice(element, value) {
  for (const btn of element.children) btn.setAttribute('aria-pressed', String(btn.dataset.value === value));
}

function renderList() {
  const list = $('stop-list');
  const fragment = document.createDocumentFragment();
  let count = 0;
  for (const [day, label] of Object.entries(dayNames)) {
    if (state.day !== 'All' && state.day !== day) continue;
    const matches = state.stops.filter(stop => {
      if (stop.day !== day) return false;
      if (state.kind === 'Other' && !['Travel', 'Stay'].includes(stop.kind)) return false;
      if (!['All', 'Other'].includes(state.kind) && state.kind !== stop.kind) return false;
      const terms = `${stop.name} ${stop.location} ${stop.query}`.toLocaleLowerCase();
      return state.search.split(/\s+/).every(term => terms.includes(term));
    });
    if (!matches.length) continue;
    count += matches.length;
    const heading = dom('div', 'group-head');
    heading.append(dom('h2', '', label), dom('span', '', dayAreas[day]));
    fragment.append(heading);
    for (const stop of matches) {
      const button = dom('button', `stop type-${stop.kind.toLowerCase()}`);
      button.type = 'button';
      button.dataset.id = stop.id;
      const sign = dom('span', 'stop-symbol');
      sign.append(icon(kindIcons[stop.kind]));
      const copy = dom('span', 'stop-copy');
      copy.append(dom('strong', '', stop.name), dom('small', '', stop.location));
      button.append(sign, copy);
      if (stop.id === state.selected?.id) {
        button.setAttribute('aria-current', 'true');
        const mark = dom('span', 'selected-mark');
        mark.append(icon('check'));
        button.append(mark);
      }
      fragment.append(button);
    }
  }
  if (!count) {
    const message = state.stops.length ? 'No stops match. Try a different name, day or type.'
      : state.revision < 0 ? 'Waiting for the shared trip list.' : 'There are no stops on this trip yet.';
    fragment.append(dom('p', 'empty', message));
  }
  list.replaceChildren(fragment);
  $('total').textContent = String(count);
  $('mobile-count').textContent = String(count);
}

function setDrawer(open, focus = true) {
  const panel = $('directory');
  panel.classList.toggle('open', open);
  document.body.classList.toggle('no-scroll', open);
  $('mobile-stops').setAttribute('aria-expanded', String(open));
  $('destination').inert = open;
  if (open) {
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    $('close-stops').focus();
  } else {
    panel.removeAttribute('role');
    panel.removeAttribute('aria-modal');
    if (focus) $('mobile-stops').focus({ preventScroll: true });
  }
}

function renderRoute() {
  if (!state.selected) return;
  const phone = state.origin === 'gps';
  const typed = state.origin === 'address';
  const same = state.origin === state.selected.id;
  const originStop = state.stops.find(stop => stop.id === state.origin);
  let origin = originStop?.coordinates || originStop?.query || '';
  let note = 'The map shows the route from your selected stop.';
  let status = 'Trip stop';
  if (typed) {
    origin = state.address;
    status = 'Custom start';
    note = origin ? `Route from ${origin}.` : 'Enter a starting address to see the route here.';
  }
  if (phone) {
    const labels = { pending: 'Requesting GPS', ready: 'GPS active', denied: 'Permission off', unavailable: 'GPS unavailable', timeout: 'GPS timed out' };
    const notes = { pending: 'Allow location access to see the route from your phone.', ready: 'The map updates as you move. Open Google Maps for turn-by-turn directions.', denied: 'Location access is off. Choose a starting stop, enter an address or enable location in browser settings.', unavailable: 'Choose a starting stop or address, or try GPS again.', timeout: 'Your phone hasn’t found a location yet. Try GPS again or choose a starting point.' };
    status = labels[state.gps];
    note = notes[state.gps];
    const pos = state.position;
    origin = pos ? `${pos.latitude.toFixed(6)},${pos.longitude.toFixed(6)}` : '';
    if (pos && state.gps === 'ready' && Number.isFinite(pos.accuracy)) status += ` · ±${Math.round(pos.accuracy)} m`;
  }
  if (same) { origin = ''; note = 'Your start and destination are the same. Select another stop for a route.'; }
  const links = mapLinks(state.selected.coordinates || state.selected.query, origin, state.mode, phone);
  const map = $('map-frame');
  map.title = `${origin ? 'Google Maps route to' : 'Google Maps place for'} ${state.selected.name}`;
  if (map.getAttribute('src') !== links.embed) map.src = links.embed;
  $('directions').href = links.directions;
  $('directions').toggleAttribute('hidden', same || (typed && !origin));
  $('pin').href = state.selected.mapsCid ? `https://www.google.com/maps?cid=${state.selected.mapsCid}` : links.pin;
  $('gps-state').textContent = status;
  $('gps-state').dataset.status = phone ? state.gps : 'manual';
  $('route-status').textContent = note;
  $('retry').hidden = !phone || !['denied', 'timeout', 'unavailable'].includes(state.gps);
  $('address-form').hidden = !typed;
  markChoice($('modes'), state.mode);
}

function stopGPS() {
  state.generation++;
  if (state.watch !== null) navigator.geolocation?.clearWatch(state.watch);
  state.watch = null;
  state.position = null;
}

function startGPS() {
  stopGPS();
  if (document.hidden || !state.selected) return;
  if (!window.isSecureContext || !navigator.geolocation) {
    state.gps = 'unavailable'; renderRoute(); return;
  }
  const current = state.generation;
  state.gps = 'pending';
  renderRoute();
  try {
    state.watch = navigator.geolocation.watchPosition(reading => {
      if (state.generation !== current) return;
      const pos = reading.coords;
      if (!Number.isFinite(pos.latitude) || !Number.isFinite(pos.longitude)) return;
      if (state.position && distanceMetres(state.position, pos) < 35 && state.gps === 'ready') return;
      state.position = { latitude: pos.latitude, longitude: pos.longitude, accuracy: pos.accuracy };
      state.gps = 'ready';
      renderRoute();
    }, err => {
      if (state.generation !== current) return;
      stopGPS();
      state.gps = ({ 1: 'denied', 3: 'timeout' })[err.code] || 'unavailable';
      renderRoute();
    }, { enableHighAccuracy: true, maximumAge: 20000, timeout: 18000 });
  } catch {
    state.gps = 'unavailable';
    renderRoute();
  }
}

function selectStop(stop, save = true) {
  if (!stop) return;
  state.selected = stop;
  if (!state.modeChosen) state.mode = suggestedMode(stop);
  if (save && location.hash !== `#${stop.id}`) history.replaceState(null, '', `#${stop.id}`);
  document.title = `${stop.name} · Klang & Kuala Lumpur`;
  $('place-name').textContent = stop.name;
  $('place-location').textContent = stop.location;
  $('place-day').textContent = dayNames[stop.day];
  const category = $('category-tag');
  category.className = `category-tag type-${stop.kind.toLowerCase()}`;
  category.replaceChildren(icon(kindIcons[stop.kind]), document.createTextNode(stop.kind === 'Visit' ? 'Sight' : stop.kind));
  $('visit-time').textContent = stop.time ? `${stop.time} · MYT` : '';
  $('place-detail').textContent = stop.detail;
  renderList();
  renderRoute();
}

function fromHash() {
  return state.stops.find(stop => `#${stop.id}` === location.hash)
    || state.stops.find(stop => stop.id === 'seng-huat') || state.stops[0];
}

function updateOrigins() {
  const select = $('origin');
  if (!['gps', 'address'].includes(state.origin) && !state.stops.some(stop => stop.id === state.origin)) {
    state.origin = 'address';
    state.address = '';
    $('address').value = '';
  }
  select.replaceChildren(new Option('My current location', 'gps'), new Option('Enter an address…', 'address'));
  for (const [day, label] of Object.entries(dayNames)) {
    const stops = state.stops.filter(stop => stop.day === day);
    if (!stops.length) continue;
    const group = document.createElement('optgroup');
    group.label = label;
    for (const stop of stops) group.append(new Option(stop.name, stop.id));
    select.append(group);
  }
  select.value = state.origin;
}

function applySnapshot(snapshot, preferredId) {
  if (!Number.isSafeInteger(snapshot.revision) || snapshot.revision < 0 || !Array.isArray(snapshot.stops)) {
    throw new Error('The trip list could not be read.');
  }
  if (snapshot.revision < state.revision) return false;
  $('list-warning').hidden = true;
  if (snapshot.revision === state.revision && !preferredId) return true;
  const previous = state.selected;
  state.revision = snapshot.revision;
  state.stops = snapshot.stops;
  updateOrigins();
  const next = state.stops.find(stop => stop.id === preferredId)
    || state.stops.find(stop => stop.id === previous?.id) || fromHash();
  $('map-empty').hidden = Boolean(next);
  $('map-content').hidden = !next;
  if (next) {
    if (preferredId && next.id === preferredId) {
      state.day = state.kind = 'All';
      state.search = $('search').value = '';
      markChoice($('days'), state.day);
      markChoice($('kinds'), state.kind);
    }
    selectStop(next, Boolean(preferredId || previous || location.hash));
    if (!previous && state.origin === 'gps' && state.gps !== 'denied') startGPS();
  } else {
    state.selected = null;
    stopGPS();
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    $('map-frame').removeAttribute('src');
    $('directions').removeAttribute('href');
    $('pin').removeAttribute('href');
    document.title = 'Klang & Kuala Lumpur · Trip map';
    $('empty-title').textContent = 'No trip stops yet';
    $('empty-copy').textContent = 'The first shared stop will appear here once it is added.';
    renderList();
  }
  editor?.syncStops();
  return true;
}

function refreshStops() {
  if (publicRead) return publicRead;
  publicRead = (async () => {
    try {
      const response = await fetch('/api/stops', { cache: 'no-store', credentials: 'same-origin' });
      if (!response.ok) throw new Error('Trip list unavailable');
      applySnapshot(await response.json());
    } catch {
      if (state.revision < 0) {
        $('empty-title').textContent = 'The trip stops couldn’t load';
        $('empty-copy').textContent = 'Check your connection and try again.';
      }
      $('list-warning-text').textContent = state.revision < 0
        ? 'The shared list is unavailable.' : 'The shared list couldn’t refresh. Showing the last stops received.';
      $('list-warning').hidden = false;
    } finally {
      publicRead = null;
    }
  })();
  return publicRead;
}

function bindControls() {
  choices($('days'), dayTabs, state.day, value => { state.day = value; markChoice($('days'), value); renderList(); });
  choices($('kinds'), kindTabs, state.kind, value => { state.kind = value; markChoice($('kinds'), value); renderList(); });
  choices($('modes'), modeNames, state.mode, mode => { state.mode = mode; state.modeChosen = true; renderRoute(); });
  $('search').addEventListener('input', e => { state.search = e.target.value.trim().toLocaleLowerCase(); renderList(); });
  $('stop-list').addEventListener('click', event => {
    const id = event.target.closest('button[data-id]')?.dataset.id;
    const stop = state.stops.find(item => item.id === id);
    if (!stop) return;
    if (mobile.matches) setDrawer(false, false);
    selectStop(stop);
    if (mobile.matches) { window.scrollTo(0, 0); $('destination').focus({ preventScroll: true }); }
    else $('stop-list').querySelector('[aria-current=true]')?.focus({ preventScroll: true });
  });
  $('origin').addEventListener('change', e => {
    state.origin = e.target.value;
    if (state.origin === 'gps') startGPS();
    else { stopGPS(); renderRoute(); }
    if (state.origin === 'address') $('address').focus();
  });
  $('retry').addEventListener('click', startGPS);
  $('list-retry').addEventListener('click', refreshStops);
  $('address-form').addEventListener('submit', e => {
    e.preventDefault();
    state.address = $('address').value.trim();
    renderRoute();
  });
  $('mobile-stops').addEventListener('click', () => setDrawer(true));
  $('close-stops').addEventListener('click', () => setDrawer(false));
  $('directory').addEventListener('keydown', e => {
    if (!$('directory').classList.contains('open')) return;
    if (e.key === 'Escape') { setDrawer(false); return; }
    if (e.key !== 'Tab') return;
    const items = $('directory').querySelectorAll('button, input');
    const first = items[0], last = items[items.length - 1];
    if ((e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === last)) {
      e.preventDefault(); (e.shiftKey ? last : first).focus();
    }
  });
  mobile.addEventListener('change', () => setDrawer(false, false));
  window.addEventListener('hashchange', () => selectStop(fromHash(), false));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshVisible();
    if (state.origin !== 'gps') return;
    if (document.hidden) stopGPS();
    else if (state.gps !== 'denied') startGPS();
  });
  window.addEventListener('pagehide', stopGPS);
  window.addEventListener('pageshow', e => {
    if (!e.persisted) return;
    refreshVisible();
    if (state.origin === 'gps' && state.gps !== 'denied') startGPS();
  });
}

for (const marker of document.querySelectorAll('[data-icon]')) marker.append(icon(marker.dataset.icon));
bindControls();
renderList();
editor = setupEditor({ getStops: () => state.stops, getSelected: () => state.selected, applySnapshot, refreshStops });

function refreshVisible() {
  if (document.hidden) return;
  refreshStops();
  editor.refreshAccess();
}

window.addEventListener('focus', refreshVisible);
window.setInterval(refreshVisible, 60000);
refreshStops();
