const $ = id => document.getElementById(id);
const pendingKey = 'kl-coast.pending-stop-change.v1';

function readPending() {
  try {
    const value = JSON.parse(sessionStorage.getItem(pendingKey));
    if (value && ['add', 'remove', 'restore'].includes(value.action) && typeof value.requestId === 'string') return value;
  } catch {
    // Private browsing can disable session storage.
  }
  return null;
}

function storePending(value) {
  try {
    if (value) sessionStorage.setItem(pendingKey, JSON.stringify(value));
    else sessionStorage.removeItem(pendingKey);
  } catch {
    // The current page can still retry using its in-memory copy.
  }
}

function compactLocation(query, name) {
  const parts = query.split(/[,，]/).map(part => part.trim()).filter(Boolean);
  const area = parts.filter(part => ![name.toLowerCase(), 'malaysia'].includes(part.toLowerCase()));
  const coordinates = /^[+-]?\d+(?:\.\d+)?\s*,\s*[+-]?\d+(?:\.\d+)?$/.test(query);
  const location = coordinates ? query : area.slice(-2).join(' · ') || query;
  return location.slice(0, 100).replace(/[\uD800-\uDBFF]$/u, '');
}

function updateSelect(select, stops, preferred) {
  const chosen = stops.some(stop => stop.id === preferred) ? preferred : stops[0]?.id;
  select.replaceChildren(...stops.map(stop => new Option(stop.name, stop.id)));
  if (chosen) select.value = chosen;
}

function changeManageParam(open) {
  const url = new URL(window.location.href);
  if (open) url.searchParams.set('manage', '1');
  else url.searchParams.delete('manage');
  history.replaceState(null, '', url);
}

export function setupEditor({ getStops, getSelected, applySnapshot, refreshStops }) {
  const dialog = $('editor-dialog');
  const access = $('editor-access');
  const status = $('editor-status');
  let allowed = false;
  let owner = false;
  let activeAction = 'add';
  let friends = null;
  let friendsEpoch = 0;
  let friendsBusy = '';
  let removed = [];
  let review = null;
  let saving = false;
  let pending = readPending();
  let accessEpoch = 0;
  let accessRead;

  function message(text, tone = 'ok') {
    status.hidden = !text;
    status.textContent = text;
    status.dataset.tone = tone;
  }

  function controls() {
    $('editor-fields').disabled = !allowed || Boolean(pending) || saving;
    $('editor-save-retry').hidden = !canRun(pending) || saving;
  }

  function canRun(operation) {
    return Boolean(operation && allowed && (operation.action === 'add' || owner));
  }

  function friendMessage(text, tone = 'ok') {
    const note = $('friend-status');
    note.textContent = text;
    note.hidden = !text;
    note.dataset.tone = tone;
  }

  function clearFriends() {
    friendsEpoch++;
    friendsBusy = '';
    friends = null;
    $('friend-list').replaceChildren();
    $('friends-empty').hidden = true;
    $('friend-reload').hidden = true;
    $('friend-email').value = '';
    $('friend-share-url').value = '';
    $('friend-copy-status').textContent = '';
    friendMessage('');
  }

  function friendsVisible() {
    return dialog.open && owner && activeAction === 'friends';
  }

  function friendControls() {
    const writing = friendsBusy === 'write';
    $('friend-grant').disabled = writing;
    $('friend-email').disabled = writing;
    $('friend-reload').disabled = Boolean(friendsBusy);
    for (const button of $('friend-list').querySelectorAll('button')) button.disabled = writing;
  }

  function renderFriends(emails) {
    if (friends && emails.length === friends.length && emails.every((email, i) => email === friends[i])) return;
    friends = emails;
    const list = $('friend-list');
    list.replaceChildren();
    for (const email of friends) {
      const row = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = email;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'small-button';
      button.textContent = 'Revoke';
      button.setAttribute('aria-label', 'Revoke access for ' + email);
      button.addEventListener('click', () => requestFriends({ action: 'revoke', email }));
      row.append(label, button);
      list.append(row);
    }
    $('friends-empty').hidden = friends.length > 0;
  }

  async function requestFriends(change, verify) {
    if (!friendsVisible() || friendsBusy === 'write' || (friendsBusy && !change)) return;
    const sequence = ++friendsEpoch;
    friendsBusy = change ? 'write' : 'read';
    friendControls();
    const current = () => sequence === friendsEpoch && friendsVisible();
    let recheck;
    if (change) friendMessage('Updating friend access…');
    else if (verify || !friends) friendMessage(verify ? 'Checking the change against the friend list…' : 'Loading friends…');
    try {
      const options = { cache: 'no-store', credentials: 'same-origin' };
      if (change) Object.assign(options, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(change) });
      const response = await fetch('/api/editor/friends', options);
      const data = await response.json().catch(() => null);
      if (!current()) return;
      if (response.status === 401 || response.status === 403) {
        invalidateAccessRead();
        lockEditor();
        access.textContent = 'Checking editing access…';
        refreshAccess();
        return;
      }
      if (change && response.status >= 400 && response.status < 500 && ![408, 425, 429].includes(response.status)) {
        friendMessage(data?.error || 'The access change could not be saved. Check the email and try again.', 'error');
        return;
      }
      if (!response.ok || !Array.isArray(data?.friends) || !data.friends.every(email => typeof email === 'string')) throw new Error('Friend list unavailable');
      const firstList = !friends;
      renderFriends(data.friends);
      $('friend-reload').hidden = true;
      const requested = change || verify;
      if (requested) {
        const granted = requested.action === 'grant';
        if (data.friends.includes(requested.email) === granted) {
          if (granted) $('friend-email').value = '';
          friendMessage(granted ? requested.email + ' can now add stops.' : 'Access revoked for ' + requested.email + '.');
        } else {
          friendMessage('The friend list has not changed as requested. Review the email and try again.', 'error');
        }
      } else if (firstList) friendMessage('');
    } catch {
      if (!current()) return;
      friends = null;
      $('friend-list').replaceChildren();
      $('friends-empty').hidden = true;
      if (change) recheck = change;
      else {
        friendMessage(verify ? 'The access change could not be confirmed. Refresh the friend list to check it.'
          : 'The friend list could not load. Try again when you’re connected.', 'error');
        $('friend-reload').hidden = false;
      }
    } finally {
      if (current()) {
        friendsBusy = '';
        friendControls();
        if (recheck) requestFriends(null, recheck);
      }
    }
  }

  function cancelReview() {
    review = null;
    $('remove-review').hidden = true;
    $('review-remove').hidden = false;
  }

  function syncStops(preferMapStop = false) {
    if (!owner) return;
    const active = getStops();
    const activeSelect = $('remove-id');
    const removedSelect = $('restore-id');
    updateSelect(activeSelect, active, preferMapStop ? getSelected()?.id : activeSelect.value || getSelected()?.id);
    updateSelect(removedSelect, removed, removedSelect.value);
    $('no-active').hidden = active.length > 0;
    $('remove-controls').hidden = !active.length;
    $('no-removed').hidden = removed.length > 0;
    $('restore-controls').hidden = !removed.length;
    if (review && !active.some(stop => stop.id === review.id && stop.version === review.version)) {
      cancelReview();
      if (!saving && !pending) message('The stop changed. Choose it again to review the removal.');
    }
    controls();
  }

  function showAction(action) {
    if (action !== 'add' && !owner) return;
    if (activeAction === 'friends' && action !== 'friends') clearFriends();
    activeAction = action;
    for (const button of $('editor-actions').querySelectorAll('button')) {
      const current = button.dataset.action === action;
      button.setAttribute('aria-pressed', String(current));
      $(button.dataset.action + '-panel').hidden = !current;
    }
    $('editor-fields').hidden = action === 'friends';
    cancelReview();
    if (action === 'remove') syncStops(true);
    if (action === 'friends') {
      $('friend-share-url').value = new URL('/?manage=1', window.location.href).href;
      requestFriends();
    }
  }

  function lockEditor() {
    allowed = false;
    owner = false;
    removed = [];
    showAction('add');
    $('editor-actions').hidden = true;
    $('remove-id').replaceChildren();
    $('restore-id').replaceChildren();
    $('editor-tools').hidden = true;
    $('editor-signin').hidden = true;
    $('editor-access-retry').hidden = true;
    access.hidden = false;
    controls();
  }

  function refreshAccess() {
    if (!dialog.open || saving) return;
    if (accessRead) return accessRead;
    const sequence = ++accessEpoch;
    accessRead = (async () => {
      try {
        const response = await fetch('/api/editor', { cache: 'no-store', credentials: 'same-origin' });
        if (!response.ok) throw new Error('Access unavailable');
        const result = await response.json();
        if (typeof result.signedIn !== 'boolean' || typeof result.canEdit !== 'boolean' || typeof result.canAdd !== 'boolean') throw new Error('Access unavailable');
        if (sequence !== accessEpoch || !dialog.open) return;
        if (!result.signedIn || !result.canAdd) {
          lockEditor();
          message('');
          if (result.signedIn && pending) setPending(null);
          access.textContent = result.signedIn ? 'To add stops, ask the trip owner to allow your ChatGPT sign-in email.'
            : 'Sign in with ChatGPT to add stops. Ask the trip owner to allow the email you use to sign in.';
          $('editor-signin').hidden = result.signedIn;
          return;
        }
        if (result.canEdit && !Array.isArray(result.removed)) throw new Error('Removed stops unavailable');
        const firstAccess = !allowed;
        const changedRole = allowed && owner !== result.canEdit;
        if (changedRole) {
          lockEditor();
          message('');
        }
        allowed = true;
        owner = result.canEdit;
        removed = owner ? result.removed : [];
        if (pending && !canRun(pending)) setPending(null);
        access.hidden = true;
        $('editor-access-retry').hidden = true;
        $('editor-signin').hidden = true;
        $('editor-tools').hidden = false;
        $('editor-actions').hidden = !owner;
        if ((firstAccess || changedRole) && pending) message('A save still needs confirmation. Retry it to check the shared map.', 'error');
        syncStops(firstAccess || changedRole);
        controls();
        if (friendsVisible()) requestFriends();
      } catch {
        if (sequence !== accessEpoch || !dialog.open) return;
        lockEditor();
        access.textContent = 'Editing access couldn’t be checked. Try again when you’re connected.';
        $('editor-access-retry').hidden = false;
      } finally {
        if (sequence === accessEpoch) accessRead = null;
      }
    })();
    return accessRead;
  }

  function invalidateAccessRead() {
    accessEpoch++;
    accessRead = null;
  }

  function openEditor() {
    if (dialog.open) return;
    changeManageParam(true);
    lockEditor();
    message('');
    access.textContent = 'Checking editing access…';
    showAction('add');
    dialog.showModal();
    refreshStops();
    refreshAccess();
  }

  function setPending(next) {
    pending = next;
    storePending(next);
    controls();
  }

  async function savePending() {
    if (!canRun(pending) || saving) return;
    const operation = pending;
    saving = true;
    invalidateAccessRead();
    controls();
    message('Saving the shared map…');
    let checkAccess = false;
    try {
      const response = await fetch('/api/stops', {
        method: 'POST', cache: 'no-store', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(operation)
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status >= 500 || [408, 425, 429].includes(response.status)) throw new Error('Save unconfirmed');
        setPending(null);
        cancelReview();
        message(result?.error || 'The change could not be saved. Review the stop and try again.', 'error');
        if (response.status === 409) {
          refreshStops();
          checkAccess = true;
        }
        if ([401, 403].includes(response.status)) {
          lockEditor();
          access.textContent = 'Checking editing access…';
          checkAccess = true;
        }
        return;
      }
      if (!result || (owner && !Array.isArray(result.removed))) throw new Error('Save unconfirmed');
      const preferred = operation.action === 'add' ? operation.stop.id : operation.action === 'restore' ? operation.id : undefined;
      const current = applySnapshot(result, preferred);
      if (current) removed = owner ? result.removed : [];
      else checkAccess = true;
      setPending(null);
      cancelReview();
      if (operation.action === 'add') $('add-stop-form').reset();
      const notes = { add: 'Stop added to the shared map.', remove: 'Stop removed. You can restore it here.', restore: 'Stop restored to the shared map.' };
      message(notes[operation.action]);
      syncStops();
    } catch {
      message('The save couldn’t be confirmed. Retry the same change when you’re connected.', 'error');
    } finally {
      saving = false;
      controls();
      if (checkAccess || (dialog.open && !allowed)) refreshAccess();
    }
  }

  function queue(operation) {
    if (!canRun(operation) || pending || saving) return;
    setPending(operation);
    savePending();
  }

  $('manage-stops').addEventListener('click', openEditor);
  $('editor-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    invalidateAccessRead();
    lockEditor();
    changeManageParam(false);
    $('manage-stops').focus({ preventScroll: true });
  });
  $('editor-access-retry').addEventListener('click', refreshAccess);
  $('editor-save-retry').addEventListener('click', savePending);
  for (const button of $('editor-actions').querySelectorAll('button')) {
    button.addEventListener('click', () => showAction(button.dataset.action));
  }
  $('friend-form').addEventListener('submit', event => {
    event.preventDefault();
    const field = $('friend-email');
    if (!friendsVisible() || !field.reportValidity()) return;
    requestFriends({ action: 'grant', email: field.value.trim().toLowerCase() });
  });
  $('friend-reload').addEventListener('click', () => requestFriends());
  $('friend-share-url').addEventListener('focus', event => event.target.select());
  $('friend-copy').addEventListener('click', async () => {
    if (!friendsVisible()) return;
    const field = $('friend-share-url');
    const url = field.value;
    try {
      await navigator.clipboard.writeText(url);
      if (friendsVisible()) $('friend-copy-status').textContent = 'Map link copied.';
    } catch {
      if (!friendsVisible()) return;
      field.focus();
      field.select();
      $('friend-copy-status').textContent = 'Link selected. Use Copy on your device.';
    }
  });
  for (const id of ['new-name', 'new-query']) {
    $(id).addEventListener('input', () => $(id).setCustomValidity(''));
  }
  $('add-stop-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!allowed || saving || pending) return;
    const name = $('new-name').value.trim();
    const query = $('new-query').value.trim();
    if (!name || !query) {
      const field = $(name ? 'new-query' : 'new-name');
      field.setCustomValidity('Enter a value for this field.');
      field.reportValidity();
      return;
    }
    if (/^(?:https?:\/\/|(?:www\.)?(?:maps\.app\.goo\.gl|goo\.gl\/maps|google\.[\w.]+\/maps|maps\.google\.[\w.]+)(?:[/?#]|$))/i.test(query)) {
      const field = $('new-query');
      field.setCustomValidity('Open the Maps link and enter the place name and town (e.g. Central Market, Kuala Lumpur), or copy the coordinates.');
      field.reportValidity();
      return;
    }
    const requestId = crypto.randomUUID();
    queue({ action: 'add', requestId, stop: { id: 'custom-' + requestId, name, query,
      location: compactLocation(query, name), day: $('new-day').value, kind: $('new-kind').value,
      time: $('new-time').value.trim(), detail: $('new-detail').value.trim() } });
  });
  $('remove-id').addEventListener('change', cancelReview);
  $('review-remove').addEventListener('click', () => {
    const picked = getStops().find(stop => stop.id === $('remove-id').value);
    if (!owner || !picked) return;
    review = { id: picked.id, version: picked.version };
    $('remove-question').textContent = 'Remove “' + picked.name + '” from the shared map?';
    $('remove-review').hidden = false;
    $('review-remove').hidden = true;
    $('cancel-remove').focus();
  });
  $('cancel-remove').addEventListener('click', () => {
    cancelReview();
    $('review-remove').focus();
  });
  $('confirm-remove').addEventListener('click', () => {
    if (review) queue({ action: 'remove', requestId: crypto.randomUUID(), ...review });
  });
  $('restore-stop').addEventListener('click', () => {
    const stop = removed.find(item => item.id === $('restore-id').value);
    if (stop) queue({ action: 'restore', requestId: crypto.randomUUID(), id: stop.id, version: stop.version });
  });
  if (new URL(window.location.href).searchParams.get('manage') === '1') openEditor();
  return { syncStops, refreshAccess };
}
