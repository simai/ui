"use strict";
(self["webpackChunk"] = self["webpackChunk"] || []).push([[233423523055197],{

/***/ "746303fd7f81"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createBinding: () => (/* binding */ createBinding)
/* harmony export */ });
/* harmony import */ var _keys_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("78851db85a00");
/* harmony import */ var _lists_mjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("9199076fd69f");
/* harmony import */ var _tags_mjs__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("8c246a2688d5");
// A binding: one component × one source of the shared data client (sf.data
// 1.0.0). It holds what the component shows -- records, schema, page, echo,
// actions, view, settings -- and applies the consumer rules to every answer:
//
//   sequence     per binding and request kind (`read`, `count`, `aggregate`,
//                …), increasing; a read answer whose sequence is older than
//                the last one sent of its kind is late and never shown (§5.9);
//                an answer that does not echo the sequence asked is not this
//                request's and counts as a transport failure.
//   streams      records replace for a new query and append (deduplicated by
//                id) for Show more of the same query; when the echo differs
//                from the previous one in more than `page`, the answer
//                replaces (§5, §5.9); schema is kept by revision and asked
//                with `known_schema`; page, echo and actions replace.
//   continuation cursor (`page.after = next`, `page.before = prev` for older
//                items, prepended) and offset (`page.number + 1`);
//                `cursor-invalid` restarts from the first page of the current
//                query and keeps what is shown until it arrives;
//                `has_more: false` stops offering more.
//   writes first a read that left before the last applied write or notice
//                of this binding does not replace the records that write or
//                notice named: they are kept and read again (§5.9).
//   stale        `unavailable` and transport failures keep the last confirmed
//                data, with `status: 'stale'` and `stale: {reason,
//                retry_after, at}`; `retry()` asks again (§3.4, consumer 5).
//   writes       carry the revision held (§8.1) and an idempotency key that is
//                reused for the same body until it is applied (a confirmed
//                repeat and a retry after a lost answer carry the same key,
//                §8.3); `patch` only when the source declares `patch: true`,
//                otherwise the patch is applied locally and the touched
//                fields go as `set` (§8.1, §8.5); the applied answer merges
//                into the records it names (D1).
//   conflict     keeps the person's edits: the current record goes to
//                `conflicts` (with `current_revision`), what is shown is not
//                replaced, nothing is retried (§3.4, §8.2); `takeCurrent(id)`
//                accepts the current record.
//   confirm      `confirm-required` answers carry `repeat`: `confirm(result)`
//                sends the same request with `confirm_digest` (and, under a
//                filter, `target.expect_count`) and the same key; a
//                `reason-required` answer is repeated by `withReason(result,
//                text)` (§8.2).
//   editing      fields the person is editing are never replaced by a read
//                answer or a notice: the record is marked changed elsewhere
//                (§5.9).
//   offers       what the component may offer comes from describe only:
//                filters, sorts, search, paging modes, extensions, presets,
//                actions by scope; unknown values of open lists are not
//                offered, deprecated fields are not offered for new views and
//                settings naming fields the schema no longer has are ignored
//                (§3.3, §5.2 V11, §11).
//   changes      `follow()` subscribes to the source's change notices (§9.1)
//                and re-reads what they name, coalesced.





const copy = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
const sameQueryBesidesPage = (a, b) => {
  if (!a || !b) return false;
  const strip = (echo) => {
    const out = {...echo};
    delete out.page;
    return out;
  };
  return (0,_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.jcs)(strip(a)) === (0,_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.jcs)(strip(b));
};
const local = (answer, reason, extra = {}) => ({format: 'sf.data/1.0', answer, reason, local: true, ...extra});

function createBinding(client, {
  source, select = null, locale = client.locale ?? null, query = {}, host = null,
  paging = 'auto', coalesce = client.coalesce ?? 250,
} = {}) {
  if (!source || typeof source !== 'string') throw new TypeError('a binding needs a source');
  const listeners = new Set();
  const state = {
    status: 'idle',          // idle | loading | ready | stale | refused | unavailable
    records: [],
    schema: null,
    page: null,
    older: null,             // the page answered for the last `before` request
    echo: null,
    actions: [],
    view: null,
    settings: null,
    problems: [],
    cache: null,
    locale: null,
    stale: null,
    reason: null,
    message: null,
    describe: null,
    query: copy(query) ?? {},
    sequences: {},
    lastSent: {},
    epoch: 0,                 // applied writes and notices of this binding
    touched: new Map(),       // record id -> epoch it was last written or noticed at
    conflicts: new Map(),     // record id -> {current, current_revision}
    editing: new Map(),       // record id -> Set of fields being edited
    elsewhere: new Set(),     // ids of edited records changed by someone else
    keys: new Map(),          // write signature -> idempotency key
    feed: null,
    closed: false,
    refreshTimer: null,
    lastAnswer: null,
    confirmed: false,        // an applied read has been shown
  };
  const stats = client.stats;

  const emit = (reason) => {
    for (const listener of [...listeners]) {
      try { listener(binding, reason); } catch (error) { client.root?.console?.error?.('[SIMAI Framework] SF.Data binding listener', error); }
    }
  };

  // ------------------------------------------------------------ describe

  async function loadDescribe() {
    if (state.describe) return state.describe;
    const {entry} = await client.describe(source, {host});
    if (entry) {
      state.describe = entry;
      if (!state.schema && entry.schema?.fields) state.schema = entry.schema;
    }
    return state.describe;
  }

  const extensions = () => state.describe?.extensions ?? [];
  const has = (extension) => extensions().includes(extension);

  function mode() {
    const listed = (state.describe?.paging ?? []).filter((item) => (0,_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.offerable)('paging', item));
    if (paging !== 'auto' && listed.includes(paging)) return paging;
    if (listed.includes('cursor')) return 'cursor';
    if (listed.includes('offset')) return 'offset';
    return paging === 'offset' ? 'offset' : 'cursor';
  }

  // ------------------------------------------------------------ sequences

  const nextSequence = (kind) => {
    state.sequences[kind] = (state.sequences[kind] ?? 0) + 1;
    state.lastSent[kind] = state.sequences[kind];
    return state.sequences[kind];
  };
  const isLate = (kind, sequence) => sequence < (state.lastSent[kind] ?? 0);

  // ------------------------------------------------------------ records

  const indexOf = (id) => state.records.findIndex((record) => String(record.id) === String(id));
  const heldRecord = (id) => state.records[indexOf(id)] ?? null;

  // A record from an answer, with the fields the person is editing kept.
  function guarded(incoming, held) {
    const fields = state.editing.get(String(incoming.id));
    if (!fields || !held) return incoming;
    if (incoming.revision != null && held.revision != null && incoming.revision !== held.revision) state.elsewhere.add(String(incoming.id));
    const out = {...incoming};
    for (const field of fields) if (field in held) out[field] = held[field];
    out.revision = held.revision;
    return out;
  }

  function touch(ids) {
    state.epoch += 1;
    for (const id of ids) state.touched.set(String(id), state.epoch);
  }

  // Merges records of a write answer or a values notice (D1): listed fields replace, absent ones stay.
  function merge(records) {
    for (const record of records ?? []) {
      if (!record || record.id == null) continue;
      const index = indexOf(record.id);
      if (record.deleted === true || record.gone === true) {
        if (index >= 0) state.records.splice(index, 1);
        continue;
      }
      if (index >= 0) state.records[index] = guarded({...state.records[index], ...record}, state.records[index]);
    }
  }

  // ------------------------------------------------------------ answers

  function takeStreams(answer) {
    if (answer.schema && typeof answer.schema === 'object') state.schema = answer.schema;
    if (answer.page) state.page = answer.page;
    if (answer.echo) state.echo = answer.echo;
    if (Array.isArray(answer.actions)) state.actions = answer.actions;
    if (answer.view) state.view = answer.view;
    if (answer.settings) state.settings = answer.settings;
    if (answer.locale) state.locale = answer.locale;
    if (answer.cache) state.cache = answer.cache;
    state.problems = (answer.problems ?? []).map(_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.problemShown);
  }

  // A read that is not applied: stale keeps the last data; refused says why.
  function failed(answer) {
    state.reason = answer.reason ?? null;
    state.message = answer.message ?? null;
    state.problems = (answer.problems ?? []).map(_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.problemShown);
    if (answer.answer === 'unavailable') {
      state.stale = {reason: answer.reason ?? 'transport-failed', retry_after: answer.retry_after ?? null, at: state.cache?.at ?? null};
      state.status = state.confirmed ? 'stale' : 'unavailable';
      stats.stale += 1;
    } else {
      state.status = 'refused';
    }
  }

  /**
   * One read of `kind` with continuation `how` ('replace' | 'append' |
   * 'prepend'). Returns {answer, late, from}.
   */
  async function exchange(kind, request, how) {
    const sequence = nextSequence(kind);
    const sentAt = state.epoch;
    const message = {...request, sequence};
    if (state.schema?.revision && !message.known_schema) message.known_schema = state.schema.revision;
    if (state.status === 'idle' || state.status === 'unavailable') state.status = 'loading';
    let result;
    try {
      result = await client.read(message, {host: kind === 'read' && how === 'replace' ? host : null});
    } catch {
      result = {answer: {format: 'sf.data/1.0', answer: 'unavailable', reason: 'transport-failed'}, from: 'server'};
    }
    let {answer} = result;
    if (state.closed) return {answer, late: true, from: result.from};
    if (isLate(kind, sequence)) {
      stats.late += 1;
      return {answer, late: true, from: result.from};
    }
    if (answer.answer !== 'unavailable' && answer.sequence !== sequence) {
      // Not this request's answer: a transport failure, never success (§3.4).
      answer = {format: 'sf.data/1.0', answer: 'unavailable', reason: 'transport-failed'};
    }
    state.lastAnswer = answer;
    if (kind !== 'read') return {answer, late: false, from: result.from};
    if (result.describe && !state.describe) {
      state.describe = result.describe.sources?.[source] ?? result.describe;
    }
    if (answer.answer !== 'applied') {
      if (answer.reason === 'cursor-invalid' && how !== 'replace') {
        // Restart from the first page of the current query; what is shown
        // stays until it arrives.
        const restart = {...state.query, page: {...(state.query.page ?? {})}};
        delete restart.page.after;
        delete restart.page.before;
        delete restart.page.number;
        return exchange('read', buildRead(restart), 'replace');
      }
      failed(answer);
      emit('read');
      return {answer, late: false, from: result.from};
    }
    const previousEcho = state.echo;
    const incoming = Array.isArray(answer.records) ? answer.records : [];
    // Records written or noticed after this read left are kept as held (§5.9).
    const kept = new Set([...state.touched].filter(([, epoch]) => epoch > sentAt).map(([id]) => id));
    const settle = (record) => {
      const held = heldRecord(record.id);
      if (held && kept.has(String(record.id))) return held;
      return guarded(record, held);
    };
    const replace = how === 'replace' || (answer.echo && previousEcho && !sameQueryBesidesPage(answer.echo, previousEcho));
    const page = answer.page ?? null;
    if (replace) {
      state.records = incoming.map(settle);
      state.older = null;
    } else if (how === 'prepend') {
      const known = new Set(state.records.map((record) => String(record.id)));
      state.records = [...incoming.filter((record) => !known.has(String(record.id))).map(settle), ...state.records];
    } else {
      const known = new Map(state.records.map((record, index) => [String(record.id), index]));
      for (const record of incoming) {
        const at = known.get(String(record.id));
        if (at === undefined) state.records.push(settle(record));
        else state.records[at] = settle(record);
      }
    }
    if (how === 'prepend') {
      // The answer to a `before` request: has_more means "more before" (C4).
      state.older = page;
      const keepPage = state.page;
      takeStreams(answer);
      state.page = keepPage;
    } else {
      takeStreams(answer);
    }
    state.status = 'ready';
    state.confirmed = true;
    state.stale = null;
    state.reason = null;
    state.message = answer.message ?? null;
    emit('read');
    if (kept.size && incoming.some((record) => kept.has(String(record.id)))) {
      stats.reread += 1;
      scheduleRefresh(0);
    }
    return {answer, late: false, from: result.from};
  }

  function buildRead(query) {
    const request = {op: 'read', source};
    if (locale) request.locale = locale;
    if (Array.isArray(select) && select.length) request.select = [...select];
    if (query && typeof query === 'object' && Object.keys(query).length) request.query = copy(query);
    return request;
  }

  // ------------------------------------------------------------ reads

  /** Reads `query` (or the current one) from its first page; the answer replaces what is shown. */
  async function read(query = undefined) {
    await loadDescribe();
    if (query !== undefined) state.query = copy(query) ?? {};
    const first = copy(state.query);
    if (first.page) {
      delete first.page.after;
      delete first.page.before;
      if (first.page.number === 1) delete first.page.number;
    }
    if (first.page && !Object.keys(first.page).length) delete first.page;
    state.query = first;
    return exchange('read', buildRead(first), 'replace');
  }

  /** Show more: the next page of the same query, appended. */
  async function more() {
    if (!state.page?.has_more) return null;
    const next = copy(state.query);
    next.page = {...(next.page ?? {}), size: state.page.size ?? next.page?.size};
    if (mode() === 'cursor' && state.page.next) {
      next.page.after = state.page.next;
      delete next.page.number;
    } else {
      next.page.number = (state.page.number ?? 1) + 1;
      delete next.page.after;
    }
    return exchange('read', buildRead(next), 'append');
  }

  /** Older items of a feed: the page before the first shown, prepended. */
  async function older() {
    const cursor = state.older ? state.older.prev : state.page?.prev;
    if (!cursor || (state.older && !state.older.has_more)) return null;
    const before = copy(state.query);
    before.page = {...(before.page ?? {}), size: state.page?.size ?? before.page?.size, before: cursor};
    delete before.page.after;
    delete before.page.number;
    return exchange('read', buildRead(before), 'prepend');
  }

  /** Reads the current query again (after a failure, an invalidation or a notice). */
  const retry = () => read();

  function scheduleRefresh(wait = coalesce) {
    if (state.closed || state.refreshTimer) return;
    state.refreshTimer = setTimeout(() => {
      state.refreshTimer = null;
      if (!state.closed) read();
    }, Math.max(0, wait));
  }

  async function count(query = state.query) {
    await loadDescribe();
    if (!has('count')) return local('unavailable', 'capability-not-provided');
    const request = {op: 'count', source};
    const q = copy(query) ?? {};
    delete q.page;
    if (Object.keys(q).length) request.query = q;
    if (locale) request.locale = locale;
    const {answer, late} = await exchange('count', request, 'none');
    return late ? {...answer, late: true} : answer;
  }

  async function aggregate(params = {}) {
    await loadDescribe();
    if (!has('aggregate')) return local('unavailable', 'capability-not-provided');
    const request = {op: 'aggregate', source, ...copy(params)};
    if (locale && !request.locale) request.locale = locale;
    const {answer, late} = await exchange('aggregate', request, 'none');
    return late ? {...answer, late: true} : answer;
  }

  // ------------------------------------------------------------ writes

  function keyFor(signature) {
    if (!state.keys.has(signature)) state.keys.set(signature, client.newKey());
    return state.keys.get(signature);
  }

  // The answer of a write or an action, applied to what is shown.
  function settleWrite(request, signature, answer) {
    const result = {...answer, request};
    if (answer.answer === 'applied') {
      state.keys.delete(signature);
      const ids = (answer.records ?? []).map((record) => record.id).filter((id) => id != null);
      touch(ids);
      merge(answer.records);
      for (const id of ids) {
        state.conflicts.delete(String(id));
        state.elsewhere.delete(String(id));
      }
      client.invalidate(answer.cache?.invalidates);
      emit('write');
    } else if (answer.answer === 'conflict') {
      for (const record of answer.records ?? []) {
        if (record?.id == null) continue;
        state.conflicts.set(String(record.id), {current: record, current_revision: record.revision ?? answer.current_revision ?? null});
      }
      if (!(answer.records ?? []).length && answer.current_revision) {
        const first = request.changes?.[0]?.id ?? request.target?.ids?.[0];
        if (first != null) state.conflicts.set(String(first), {current: null, current_revision: answer.current_revision});
      }
      result.current = answer.records ?? [];
      emit('conflict');
    } else if (answer.answer === 'refused' && (answer.reason === 'confirm-required' || answer.reason === 'reason-required')) {
      result.repeat = {request, signature};
    }
    result.problems = (answer.problems ?? []).map(_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.problemShown);
    return result;
  }

  // The revisions the person saw, for each change with an id.
  function withRevision(change) {
    if (change.id == null || change.revision != null) return change;
    const held = heldRecord(change.id);
    return held?.revision != null ? {...change, revision: String(held.revision)} : change;
  }

  // A patch for a source without `patch: true`: applied to the held record
  // locally, the touched fields sent as `set` (§8.1, §8.5).
  function asSet(change) {
    if (!Array.isArray(change.patch) || state.describe?.patch === true) return change;
    const held = heldRecord(change.id);
    if (!held) throw new Error('patch-failed');
    const after = (0,_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.applyPatch)(held, change.patch);
    const set = {};
    for (const field of (0,_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.patchedFields)(change.patch)) set[field] = after[field] === undefined ? null : after[field];
    const out = {...change, set};
    delete out.patch;
    return out;
  }

  /** A write of several changes, all or nothing (§8.1). */
  async function write(changes, extra = {}) {
    await loadDescribe();
    let prepared;
    try {
      prepared = changes.map(withRevision).map(asSet);
    } catch {
      return local('refused', 'request-invalid', {problems: [{code: 'patch-failed', severity: 'error'}]});
    }
    const request = {op: 'write', source, changes: prepared, ...extra};
    if (locale && !request.locale) request.locale = locale;
    const signature = (0,_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.jcs)({op: 'write', source, changes: prepared, extra});
    request.key = extra.key ?? keyFor(signature);
    return settleWrite(request, signature, await client.send(request));
  }

  const save = (id, set, extra = {}) => write([{id: String(id), set}], extra);
  const patch = (id, operations, extra = {}) => write([{id: String(id), patch: operations}], extra);
  const create = (set, extra = {}) => write([{set}], extra);
  const remove = (id, extra = {}) => write([{id: String(id), delete: true}], extra);

  /** The listed action `actionId` on `target` ({ids} or {query}); revisions the person saw go with selected ids (V1). */
  async function action(actionId, target = {}, {values, ...extra} = {}) {
    await loadDescribe();
    const listed = state.actions.find((item) => item.id === actionId);
    if (!listed || !has('actions')) return local('unavailable', 'capability-not-provided');
    const scope = target.query ? 'filter' : (target.ids?.length > 1 ? 'selection' : 'record');
    const scopes = (listed.scope ?? []).filter((item) => (0,_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.offerable)('action_scope', item));
    if (!scopes.includes(scope) && !(scope === 'record' && scopes.includes('selection'))) return local('unavailable', 'capability-not-provided');
    const out = copy(target);
    if (Array.isArray(out.ids)) {
      out.ids = out.ids.map(String);
      const revisions = {...(out.revisions ?? {})};
      for (const id of out.ids) if (revisions[id] == null && heldRecord(id)?.revision != null) revisions[id] = String(heldRecord(id).revision);
      if (Object.keys(revisions).length) out.revisions = revisions;
    }
    const request = {op: 'action', source, action: actionId, target: out, ...extra};
    if (values !== undefined) request.values = values;
    if (locale && !request.locale) request.locale = locale;
    const signature = (0,_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.jcs)({op: 'action', source, action: actionId, target: out, values: values ?? null});
    request.key = extra.key ?? keyFor(signature);
    return settleWrite(request, signature, await client.send(request));
  }

  /** Repeats a `confirm-required` answer with its digest, the same key (§8.2, §8.3). */
  async function confirm(result) {
    if (!result?.repeat || !result.confirmation?.digest) return local('refused', 'request-invalid');
    const request = {...copy(result.repeat.request), confirm_digest: result.confirmation.digest};
    if (request.target?.query && result.confirmation.count != null) request.target.expect_count = result.confirmation.count;
    return settleWrite(request, result.repeat.signature, await client.send(request));
  }

  /** Repeats a `reason-required` answer with the person's reason (§8.2). */
  async function withReason(result, text) {
    if (!result?.repeat) return local('refused', 'request-invalid');
    const request = {...copy(result.repeat.request), reason_text: String(text)};
    return settleWrite(request, result.repeat.signature, await client.send(request));
  }

  /** Accepts the current record of a conflict: it replaces what is shown; the next save carries its revision. */
  function takeCurrent(id) {
    const conflict = state.conflicts.get(String(id));
    if (!conflict) return false;
    state.conflicts.delete(String(id));
    state.elsewhere.delete(String(id));
    if (conflict.current) {
      const index = indexOf(id);
      if (index >= 0) state.records[index] = {...state.records[index], ...conflict.current};
    }
    emit('conflict');
    return true;
  }

  // ------------------------------------------------------------ editing

  function edit(id, fields) {
    state.editing.set(String(id), new Set(fields));
  }
  function release(id) {
    state.editing.delete(String(id));
    state.elsewhere.delete(String(id));
  }

  // ------------------------------------------------------------ settings

  async function writeSettings(layer, settings, {revision} = {}) {
    await loadDescribe();
    if (!has('settings')) return local('unavailable', 'capability-not-provided');
    const current = state.settings?.[layer]?.revision;
    const request = {op: 'settings-write', source, layer, revision: revision ?? current, settings};
    const answer = await client.send(request);
    if (answer.settings) state.settings = answer.settings;
    emit('settings');
    return answer;
  }

  // ------------------------------------------------------------ invalidation and changes

  const heldTags = () => state.cache?.tags ?? [];
  const stopInvalidate = client.onInvalidate((tags) => {
    if (state.closed || state.status === 'idle') return;
    if (tags.some((tag) => heldTags().some((held) => (0,_tags_mjs__WEBPACK_IMPORTED_MODULE_2__.tagMatches)(held, tag)))) scheduleRefresh();
  });

  function notice(event) {
    if (event.overflow || !Array.isArray(event.records)) {
      scheduleRefresh();
      return;
    }
    const values = state.describe?.changes?.values === true;
    let reread = false;
    const ids = [];
    for (const record of event.records) {
      if (record?.id == null) continue;
      const held = heldRecord(record.id);
      if (record.gone || record.deleted) {
        ids.push(record.id);
        if (held) state.records.splice(indexOf(record.id), 1);
        continue;
      }
      if (held && record.revision != null && String(held.revision) === String(record.revision)) continue;
      ids.push(record.id);
      if (values && held && Object.keys(record).some((key) => key !== 'id' && key !== 'revision')) merge([record]);
      else if (held) reread = true;
    }
    if (ids.length) touch(ids);
    if (reread) scheduleRefresh();
    else if (ids.length) emit('notice');
    if (!reread && (event.tags ?? []).some((tag) => tag.startsWith('list:') || tag.startsWith('src:'))
      && heldTags().some((held) => (event.tags ?? []).some((tag) => (0,_tags_mjs__WEBPACK_IMPORTED_MODULE_2__.tagMatches)(held, tag)))) scheduleRefresh();
  }

  /** Follows the source's change notices (§9.1). The position is taken before the next read. */
  async function follow(options = {}) {
    await loadDescribe();
    if (!has('changes')) return local('unavailable', 'capability-not-provided');
    if (state.feed) return {answer: 'applied'};
    state.feed = client.changes({
      source, ...options,
      onNotice: notice,
      onResync: () => scheduleRefresh(0),
      describe: state.describe,
    });
    const started = await state.feed.start();
    // A read made before the position was taken may have missed a change.
    if (state.status !== 'idle') scheduleRefresh(0);
    return started;
  }

  function unfollow() {
    state.feed?.stop();
    state.feed = null;
  }

  function close() {
    state.closed = true;
    if (state.refreshTimer) clearTimeout(state.refreshTimer);
    unfollow();
    stopInvalidate();
    listeners.clear();
  }

  // ------------------------------------------------------------ offers

  /** What the component may offer: only what describe lists, and only values it knows (§3.3, §11). */
  function offers() {
    const entry = state.describe ?? {};
    const fields = state.schema?.fields ?? entry.schema?.fields ?? {};
    const filter = {};
    for (const [field, ops] of Object.entries(entry.filter ?? {})) {
      if (!fields[field] || fields[field].deprecated) continue;
      const known = (ops ?? []).filter((op) => (0,_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.offerable)('filter_op', op));
      if (known.length) filter[field] = known;
    }
    const presets = {};
    for (const [field, list] of Object.entries(entry.presets ?? {})) {
      if (filter[field]?.includes('preset')) presets[field] = (list ?? []).filter((preset) => preset && typeof preset.id === 'string');
    }
    const actionsBy = {record: [], selection: [], filter: []};
    for (const item of state.actions) {
      for (const scope of item.scope ?? []) if ((0,_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.offerable)('action_scope', scope)) actionsBy[scope].push({...item, confirm_mode: (0,_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.fallback)('confirm_mode', item.confirm_mode ?? 'always')});
    }
    return {
      fields: Object.keys(fields).filter((key) => !fields[key].deprecated),
      filter,
      presets,
      sort: (entry.sort ?? []).filter((field) => fields[field] && !fields[field].deprecated),
      search: entry.search === true,
      paging: (entry.paging ?? []).filter((item) => (0,_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.offerable)('paging', item)),
      extensions: [...extensions()],
      patch: entry.patch === true,
      actions: actionsBy,
      more: Boolean(state.page?.has_more),
    };
  }

  /** A columns setting with entries naming fields the schema no longer has left out (V11). */
  function columns(list) {
    const fields = state.schema?.fields ?? {};
    return (Array.isArray(list) ? list : []).filter((entry) => entry && typeof entry.field === 'string' && fields[entry.field])
      .map((entry) => ({...entry, ...(entry.pin !== undefined ? {pin: (0,_lists_mjs__WEBPACK_IMPORTED_MODULE_1__.fallback)('pin', entry.pin)} : {})}));
  }

  const binding = {
    source,
    client,
    read, more, older, retry, refresh: retry, count, aggregate,
    write, save, patch, create, remove, action, confirm, withReason, takeCurrent,
    edit, release, writeSettings, follow, unfollow, close,
    offers, columns, describe: loadDescribe,
    onChange(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    get status() { return state.status; },
    get records() { return state.records; },
    get schema() { return state.schema; },
    get page() { return state.page; },
    get olderPage() { return state.older; },
    get echo() { return state.echo; },
    get actions() { return state.actions; },
    get view() { return state.view; },
    get settings() { return state.settings; },
    get problems() { return state.problems; },
    get cache() { return state.cache; },
    get locale() { return state.locale; },
    get stale() { return state.stale; },
    get reason() { return state.reason; },
    get message() { return state.message; },
    get query() { return copy(state.query); },
    get conflicts() { return state.conflicts; },
    get changedElsewhere() { return state.elsewhere; },
    get describeEntry() { return state.describe; },
    get lastAnswer() { return state.lastAnswer; },
    get following() { return Boolean(state.feed); },
  };
  return binding;
}


/***/ },

/***/ "bf163c29964d"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createBlockResolver: () => (/* binding */ createBlockResolver),
/* harmony export */   mapRecord: () => (/* binding */ mapRecord),
/* harmony export */   shapeData: () => (/* binding */ shapeData)
/* harmony export */ });
// The format path for composition data blocks (conflict 3 of the migration
// plan): a `resolveBinding` for SF.Composition.render / resolveData whose data
// comes through the shared data client (sf.data 1.0.0) instead of a host
// answer in the shape.
//
//   const resolve = createBlockResolver(client, {
//     source: (binding, {settings}) => ({source: settings.params?.source ?? binding.ref, query: {page: {size: settings.limit ?? 12}}}),
//   });
//   SF.Composition.render(document, {resolveBinding: resolve});
//   resolve.more(nodeId, target);   // Show more: the next cursor or offset page
//   resolve.stateOf(nodeId, target) // {status, stale, has_more, …}
//
// What it changes for a block, and what it does not:
//   - composition/data.mjs is not touched: existing content, its shapes and
//     their closed checks behave exactly as before;
//   - the wire is read by the client: answers are open (SPEC §11), so the
//     record's unknown members are dropped by the mapping (settings.mapping:
//     shape field -> record field), and the closed shape check runs on the
//     mapped output only;
//   - paging is the format's: cursor or offset with `has_more`; the shape
//     receives what it can name (`per_page`, `total` when known, `page` and
//     `pages` in offset mode with a total) and the continuation stays here
//     (`more`);
//   - a failed read (`unavailable`, transport failure) keeps the last mapped
//     data shown: the block draws it, and `stateOf` says `stale` with the
//     reason. The block's own state stays `ready` because BINDING_STATES has
//     no `stale` yet; adding it is migration step D6 (evidence, item D6-1).

const copy = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

// A typed value as the plain text a shape field takes (SPEC §7).
function textOf(value) {
  if (value === null || value === undefined) return undefined;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'object') {
    if ('amount' in value && 'currency' in value) return `${value.amount} ${value.currency}`;
    if ('label' in value) return String(value.label);
    if ('name' in value) return String(value.name);
  }
  return undefined;
}

// A record field as an image of the shapes (`{src, alt}`), from a `file` value or a url.
function imageOf(value) {
  if (!value) return undefined;
  if (typeof value === 'string') return {src: value};
  if (typeof value === 'object' && typeof value.url === 'string') return value.name ? {src: value.url, alt: String(value.name)} : {src: value.url};
  if (typeof value === 'object' && typeof value.src === 'string') return value.alt ? {src: value.src, alt: String(value.alt)} : {src: value.src};
  return undefined;
}

/** One record mapped onto the fields of a shape's item; unknown members never pass. */
function mapRecord(record, fields, mapping = {}) {
  const out = {};
  for (const field of fields) {
    const from = mapping[field] ?? field;
    const value = from === 'id' ? record.id : record[from];
    const mapped = field === 'image' ? imageOf(value) : field === 'active' ? (typeof value === 'boolean' ? value : undefined) : textOf(value);
    if (mapped !== undefined && mapped !== '') out[field] = mapped;
  }
  return out;
}

/** The shape's fields for a list item (`items[]`) or the shape itself. */
function itemFields(shape) {
  const own = shape?.schema?.properties ?? {};
  const listed = shape?.list ? own[shape.list]?.items?.properties : null;
  return Object.keys(listed ?? own);
}

/** The data of a binding in a shape: items mapped, the page in the shape's words. */
function shapeData(binding, shape, mapping = {}) {
  const fields = itemFields(shape);
  if (!shape?.list) return binding.records[0] ? mapRecord(binding.records[0], fields, mapping) : null;
  const data = {[shape.list]: binding.records.map((record) => mapRecord(record, fields, mapping))};
  const own = shape.schema?.properties ?? {};
  const page = binding.page ?? {};
  if (own.per_page && Number.isInteger(page.size)) data.per_page = page.size;
  if (own.total && Number.isInteger(page.total) && page.total_exact !== false) data.total = page.total;
  if (own.page && Number.isInteger(page.number)) data.page = page.number;
  if (own.pages && Number.isInteger(page.total) && Number.isInteger(page.size) && page.size > 0 && page.total_exact !== false) data.pages = Math.ceil(page.total / page.size);
  return data;
}

/**
 * A resolveBinding for composition whose data comes through `client`.
 * `source(binding, context)` names the sf.data source and the query of a
 * composition binding ({source, query, select?, locale?}); `shapes` is the
 * shape registry (SF.Composition's by default, passed by the caller).
 */
function createBlockResolver(client, {source, shapes = null} = {}) {
  if (typeof source !== 'function') throw new TypeError('createBlockResolver: source(binding, context) is required');
  const held = new Map(); // `${node id}#${target}` -> {binding, shape, mapping, data}
  const keyOf = (nodeId, target) => `${nodeId}#${target}`;

  async function resolve(binding, context = {}) {
    const {node, shape: shapeName, settings = {}} = context;
    const named = source(binding, context);
    if (!named?.source) return undefined;
    const key = keyOf(node?.id ?? binding.ref, binding.target);
    let entry = held.get(key);
    const shape = (shapes instanceof Map ? shapes.get(shapeName) : shapes?.[shapeName]) ?? null;
    if (!entry || entry.binding.source !== named.source) {
      entry = {binding: client.bind({source: named.source, select: named.select ?? null, locale: named.locale ?? client.locale ?? null}), data: undefined};
      held.set(key, entry);
    }
    entry.shape = shape;
    entry.mapping = settings.mapping ?? named.mapping ?? {};
    await entry.binding.read(named.query ?? {});
    if (entry.binding.status === 'ready') entry.data = shapeData(entry.binding, shape, entry.mapping);
    // Stale or refused: the last confirmed data stays shown (consumer rule 5).
    if (entry.data !== undefined) return copy(entry.data);
    throw new Error(entry.binding.reason ?? 'unavailable');
  }

  /** Show more of a block: the next page appended, the mapped data returned. */
  resolve.more = async (nodeId, target) => {
    const entry = held.get(keyOf(nodeId, target));
    if (!entry) return undefined;
    await entry.binding.more();
    if (entry.binding.status === 'ready') entry.data = shapeData(entry.binding, entry.shape, entry.mapping);
    return copy(entry.data);
  };

  /** What a block's data is now: status, the stale mark, has_more. */
  resolve.stateOf = (nodeId, target) => {
    const entry = held.get(keyOf(nodeId, target));
    if (!entry) return null;
    const {binding} = entry;
    return {
      status: binding.status, stale: binding.stale, reason: binding.reason,
      has_more: Boolean(binding.page?.has_more), at: binding.cache?.at ?? null,
    };
  };

  resolve.close = () => {
    for (const entry of held.values()) entry.binding.close();
    held.clear();
  };
  return resolve;
}


/***/ },

/***/ "3518591176e3"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createChangeFeed: () => (/* binding */ createChangeFeed)
/* harmony export */ });
/* harmony import */ var _transport_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("732f23b5ee97");
// Change notices of the shared data client: the `changes` extension of sf.data
// 1.0.0 (SPEC §9.1).
//
//   const feed = client.changes({source: 'orders', onNotice, onResync});
//   await feed.start();   // the position, taken before the first read
//   …
//   feed.stop();
//
// Transports, in order of preference (`mode: 'auto'`):
//   sse     the browser's EventSource on `GET <endpoint>?op=changes&source=…&since=…`
//           (one `subscribe=` per source for several, a filter in the address
//           form §14.1). Each event's id is the notice's `since`, so the
//           browser resumes with Last-Event-ID by itself.
//   stream  where there is no EventSource (a worker, Node): the same GET read
//           through fetch, Last-Event-ID sent by hand; a stream the server
//           closes is opened again from the last `since`.
//   poll    `POST {op: 'changes', source, since, wait}`: long polling, `wait`
//           at most `describe.changes.max_wait`; the fallback when the stream
//           cannot be opened and the only mode of a function transport.
// What every mode does:
//   - the position is taken first (an answer with `since` and no notice), so a
//     read made after start() misses nothing (§9.1);
//   - `since-expired` (a refused answer, or an event carrying it) gives a fresh
//     `since`: the feed continues from it and calls onResync, and the binding
//     re-reads everything it shows;
//   - an `overflow` notice is passed on: the binding re-reads what it shows;
//   - notices of several sources (`subscribe`) are passed on one by one;
//   - while the page is hidden for longer than `pauseAfter` seconds the
//     stream is closed and opened again with the last `since` when the page is
//     shown (§9.1 "pause the stream while the page is hidden for long");
//   - `unavailable` answers wait `retry_after` (or a growing delay up to 30 s)
//     before asking again.



const MAX_BACKOFF = 30;

function createChangeFeed(client, {
  source = null, subscribe = null, filter = null, since = null,
  onNotice = () => {}, onResync = () => {}, onError = () => {},
  mode = 'auto', wait = null, pauseAfter = 60, describe = null, root = client.root ?? globalThis,
} = {}) {
  if (!source && !(Array.isArray(subscribe) && subscribe.length)) throw new TypeError('a change feed needs a source or subscribe');
  const settings = describe?.changes ?? {};
  const state = {
    since, running: false, stream: null, controller: null, timer: null, hiddenAt: null, backoff: 1,
    mode: null, events: 0,
  };
  const endpoint = client.transport?.endpoint ?? client.endpoint ?? null;
  const http = client.transport?.kind === 'http' && endpoint;
  const pickMode = () => {
    if (mode !== 'auto') return mode;
    if (http && typeof root.EventSource === 'function') return 'sse';
    if (http && typeof root.fetch === 'function') return 'stream';
    return 'poll';
  };

  const base = () => {
    const request = {op: 'changes'};
    if (subscribe?.length) request.subscribe = [...subscribe];
    else request.source = source;
    if (filter?.length && !subscribe?.length) request.filter = filter;
    return request;
  };

  // One answer or event: a position, notices, or a refusal.
  function handle(answer) {
    if (!answer || typeof answer !== 'object') return false;
    if (answer.answer === 'refused' && answer.reason === 'since-expired') {
      if (answer.since) state.since = answer.since;
      else state.since = null;
      onResync(answer);
      return true;
    }
    if (answer.answer !== 'applied') {
      onError(answer);
      return false;
    }
    if (answer.since) state.since = answer.since;
    const notices = Array.isArray(answer.notices) ? answer.notices : answer.notice ? [answer] : [];
    for (const notice of notices) {
      state.events += 1;
      try { onNotice(notice); } catch (error) { root.console?.error?.('[SIMAI Framework] SF.Data notice', error); }
    }
    return true;
  }

  const delay = (seconds) => new Promise((resolve) => { state.timer = setTimeout(resolve, Math.max(0, seconds) * 1000); });

  // ------------------------------------------------------------ poll

  async function pollLoop() {
    while (state.running && state.mode === 'poll') {
      const request = {...base(), since: state.since};
      const longest = settings.max_wait ?? null;
      const asked = wait ?? longest;
      if (asked) request.wait = longest ? Math.min(asked, longest) : asked;
      let answer;
      try {
        answer = await client.send(request);
      } catch {
        answer = {answer: 'unavailable', reason: 'transport-failed'};
      }
      if (!state.running || state.mode !== 'poll') return;
      if (answer.answer === 'unavailable' || (answer.answer === 'refused' && answer.reason !== 'since-expired')) {
        if (answer.answer === 'refused') { onError(answer); state.running = false; return; }
        onError(answer);
        await delay(answer.retry_after ?? state.backoff);
        state.backoff = Math.min(state.backoff * 2, MAX_BACKOFF);
        continue;
      }
      state.backoff = 1;
      handle(answer);
      // Without a long poll, ask again after the coalescing window.
      if (!request.wait) await delay(Math.max(settings.min_interval ?? 0.25, 1));
    }
  }

  // ------------------------------------------------------------ stream (fetch)

  async function streamLoop() {
    while (state.running && state.mode === 'stream') {
      const controller = typeof root.AbortController === 'function' ? new root.AbortController() : null;
      state.controller = controller;
      const url = (0,_transport_mjs__WEBPACK_IMPORTED_MODULE_0__.changesUrl)(endpoint, {source: subscribe?.length ? null : source, subscribe, since: null, filter: subscribe?.length ? null : filter});
      const headers = {Accept: 'text/event-stream'};
      if (state.since) headers['Last-Event-ID'] = state.since;
      const extra = client.transport?.streamHeaders?.() ?? {};
      Object.assign(headers, extra);
      let ok = false;
      try {
        const response = await root.fetch(url, {method: 'GET', credentials: 'same-origin', headers, signal: controller?.signal});
        if (!/^text\/event-stream/iu.test(response.headers?.get?.('content-type') ?? '')) throw new Error('not a stream');
        ok = true;
        let buffer = '';
        if (response.body?.getReader) {
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          for (;;) {
            const {value, done} = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, {stream: true});
            const {events, rest} = (0,_transport_mjs__WEBPACK_IMPORTED_MODULE_0__.parseEventStream)(buffer);
            buffer = rest;
            for (const event of events) take(event);
          }
        } else {
          const {events} = (0,_transport_mjs__WEBPACK_IMPORTED_MODULE_0__.parseEventStream)(`${await response.text()}\n\n`);
          for (const event of events) take(event);
        }
      } catch {
        if (!state.running) return;
        onError({answer: 'unavailable', reason: 'transport-failed'});
        if (!ok) {
          // The stream cannot be opened here: fall back to polling.
          state.mode = 'poll';
          pollLoop();
          return;
        }
      }
      if (!state.running) return;
      // The server closed the stream: open it again from the last since.
      await delay(Math.max(settings.min_interval ?? 0.25, 1));
    }
  }

  function take(event) {
    let data;
    try { data = JSON.parse(event.data); } catch { return; }
    handle(data);
  }

  // ------------------------------------------------------------ sse (EventSource)

  function openSse() {
    const url = (0,_transport_mjs__WEBPACK_IMPORTED_MODULE_0__.changesUrl)(endpoint, {source: subscribe?.length ? null : source, subscribe, since: state.since, filter: subscribe?.length ? null : filter});
    const stream = new root.EventSource(url, {withCredentials: false});
    state.stream = stream;
    stream.onmessage = (event) => take(event);
    stream.onerror = () => {
      // EventSource reconnects by itself with Last-Event-ID; a stream the
      // server refused for good (CLOSED) falls back to polling.
      if (stream.readyState === 2 && state.running) {
        state.stream = null;
        state.mode = 'poll';
        pollLoop();
      }
    };
  }

  // ------------------------------------------------------------ lifecycle

  function open() {
    state.mode = pickMode();
    if (state.mode === 'sse') openSse();
    else if (state.mode === 'stream') streamLoop();
    else pollLoop();
  }

  function close() {
    state.stream?.close?.();
    state.stream = null;
    state.controller?.abort?.();
    state.controller = null;
    if (state.timer) clearTimeout(state.timer);
    state.timer = null;
  }

  const doc = root.document;
  const onVisibility = () => {
    if (!state.running) return;
    if (doc.visibilityState === 'hidden') {
      state.hiddenAt = Date.now();
      state.pauseTimer = setTimeout(() => {
        // Loops end when their mode is gone; the last since is kept.
        if (doc.visibilityState === 'hidden' && state.running) { state.paused = true; close(); state.mode = null; }
      }, pauseAfter * 1000);
    } else {
      clearTimeout(state.pauseTimer);
      if (state.paused) { state.paused = false; open(); }
    }
  };

  /** Takes the position (unless one was given) and opens the stream. Resolves the first answer. */
  async function start() {
    if (state.running) return {answer: 'applied', since: state.since};
    let first = {answer: 'applied', since: state.since};
    if (!state.since) {
      first = await client.send(base());
      if (first.answer !== 'applied') {
        onError(first);
        return first;
      }
      handle(first);
    }
    state.running = true;
    doc?.addEventListener?.('visibilitychange', onVisibility);
    open();
    return first;
  }

  function stop() {
    state.running = false;
    close();
    clearTimeout(state.pauseTimer);
    doc?.removeEventListener?.('visibilitychange', onVisibility);
  }

  return {
    start, stop,
    get since() { return state.since; },
    get mode() { return state.mode; },
    get running() { return state.running; },
    get events() { return state.events; },
  };
}


/***/ },

/***/ "4759e395f867"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CLIENT_VERSION: () => (/* binding */ CLIENT_VERSION),
/* harmony export */   FORMAT: () => (/* binding */ FORMAT),
/* harmony export */   clientFor: () => (/* binding */ clientFor),
/* harmony export */   createDataClient: () => (/* binding */ createDataClient),
/* harmony export */   functionTransport: () => (/* reexport safe */ _transport_mjs__WEBPACK_IMPORTED_MODULE_1__.functionTransport),
/* harmony export */   httpTransport: () => (/* reexport safe */ _transport_mjs__WEBPACK_IMPORTED_MODULE_1__.httpTransport),
/* harmony export */   newKey: () => (/* binding */ newKey),
/* harmony export */   tagMatches: () => (/* reexport safe */ _tags_mjs__WEBPACK_IMPORTED_MODULE_5__.tagMatches),
/* harmony export */   transportFailed: () => (/* binding */ transportFailed)
/* harmony export */ });
/* harmony import */ var _keys_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("78851db85a00");
/* harmony import */ var _transport_mjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("732f23b5ee97");
/* harmony import */ var _island_mjs__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("b0b85de105ff");
/* harmony import */ var _binding_mjs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("746303fd7f81");
/* harmony import */ var _changes_mjs__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("3518591176e3");
/* harmony import */ var _tags_mjs__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("8c246a2688d5");
// The shared data client of the SIMAI Framework (SF.Data): one client per
// endpoint, shared by every binding on the page, speaking the SIMAI Framework
// Data Format sf.data 1.0.0 (ui-control control/standards/backend-data/SPEC.md,
// frozen 2026-12-10). Grown from the stage 5 probe adapter
// (control/standards/backend-data/adapter/sf-data-adapter.js).
//
//   const client = createDataClient({endpoint: '/data'});            // HTTP binding (§3.5)
//   const client = createDataClient({transport: functionTransport(f)}); // in-page source
//   const binding = client.bind({source: 'orders', host: element});
//   await binding.read({sort: [{field: 'created_at', dir: 'desc'}], page: {size: 20}});
//
// What the client does (consumer rules, SPEC §4 consumer 1-7):
//   send     one message: `format` added; a transport failure (no response,
//            not JSON, no `answer`) becomes `unavailable` / `transport-failed`,
//            never success (§3.4); every answer is read from the body.
//   read     the island the host references, taken once by the request key
//            (§14); an early read started from a placeholder island; reads of
//            the same canonical request in flight at once share one request
//            (§12.1), each caller getting its own `sequence` back.
//   describe kept per source (§3.3); never kept when it is not applied; an
//            island's describe entry is used without a round trip (A8).
//   write, action, batch: helpers that build the messages; bindings use them.
//   invalidate: `cache.invalidates` of a write answer and the tags of a change
//            notice reach every binding whose last read carries one of them,
//            coalesced per tag within a short window (§12.2).
// Unknown response members are kept on the answer and ignored (§4, §11).
//
// State that must be one per page (the client per endpoint, islands taken,
// early reads, counters) lives on Symbol.for('simai.sf.data'): every bundle
// carries its own copy of this module.








const FORMAT = 'sf.data/1.0';
const CLIENT_VERSION = '1.0.0';

const copy = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

/** A client-generated idempotency key: 122 random bits (UUID v4), §8.3. */
function newKey() {
  const c = globalThis.crypto;
  if (typeof c?.randomUUID === 'function') return c.randomUUID();
  const bytes = c.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** The answer a consumer acts on when no valid answer arrived (§3.4). */
const transportFailed = (detail = {}) => ({format: FORMAT, answer: 'unavailable', reason: 'transport-failed', ...detail});

function createDataClient(options = {}) {
  const {
    endpoint = null, transport: given = null, locale = null, root = globalThis,
    coalesce = 250, csrf = 'auto', csrfMeta, headers = null, credentials, fetch: fetchImpl, document: doc,
  } = options;
  const transport = given
    ?? (endpoint ? (0,_transport_mjs__WEBPACK_IMPORTED_MODULE_1__.httpTransport)(endpoint, {csrf, csrfMeta, headers, credentials, fetch: fetchImpl, document: doc ?? root.document}) : null);
  if (typeof transport !== 'function') throw new TypeError('createDataClient: an endpoint or a transport is required');
  const shared = (0,_island_mjs__WEBPACK_IMPORTED_MODULE_2__.dataState)(root);
  const stats = shared.stats;
  const inflight = new Map();     // request key -> promise of the answer
  const describes = new Map();    // source ('' for the list) -> promise of the entry
  const listeners = new Set();    // (tags, origin) => void
  let pendingTags = null;
  let flushTimer = null;

  // ------------------------------------------------------------ send

  // `raw: true` sends the message exactly as given (no `format` added): for a
  // conformance driver that replays messages a server must judge as they are.
  async function send(request, {signal, raw = false} = {}) {
    const message = raw ? request : {format: FORMAT, ...request};
    stats.sent += 1;
    try {
      const answer = await transport(copy(message), {signal});
      if (!answer || typeof answer !== 'object' || typeof answer.answer !== 'string') return transportFailed();
      return answer;
    } catch (error) {
      if (error?.name === 'AbortError' || signal?.aborted) throw error;
      return transportFailed(error instanceof _transport_mjs__WEBPACK_IMPORTED_MODULE_1__.TransportError && error.status != null ? {status: error.status} : {});
    }
  }

  // ------------------------------------------------------------ read

  /**
   * One read: from the host's island (taken once, by request key), from an
   * early read, from a read of the same canonical request in flight, or sent.
   * Resolves {answer, from, key}; the answer carries the caller's sequence.
   */
  async function read(request, {host = null} = {}) {
    const message = {format: FORMAT, ...request};
    const key = await (0,_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.requestKey)(message);
    const own = (answer) => {
      const out = copy(answer);
      if (message.sequence !== undefined) out.sequence = message.sequence;
      return out;
    };
    if (host) {
      const island = (0,_island_mjs__WEBPACK_IMPORTED_MODULE_2__.takeIsland)(host, key, root);
      if (island) return {answer: own(island.response), from: 'island', key, describe: island.describe};
    }
    const early = (0,_island_mjs__WEBPACK_IMPORTED_MODULE_2__.takeEarly)(key, root);
    if (early) {
      const answer = await early;
      // An early read is sent with the transport's defaults; a `forbidden`
      // refusal may be the client's own options away (a token header the
      // early read could not know), so the read asks again through them.
      if (answer && !(answer.answer === 'refused' && answer.reason === 'forbidden')) return {answer: own(answer), from: 'early', key};
    }
    let entry = inflight.get(key);
    if (entry) {
      stats.shared += 1;
      const answer = await entry.promise;
      // The sharer gets its own sequence only when the answer is the first
      // asker's; a mismatch stays visible as one (a transport failure).
      const ours = entry.sequence === undefined || answer.sequence === entry.sequence;
      return {answer: ours ? own(answer) : copy(answer), from: 'shared', key};
    }
    entry = {sequence: message.sequence};
    entry.promise = send(message).finally(() => { if (inflight.get(key) === entry) inflight.delete(key); });
    inflight.set(key, entry);
    return {answer: copy(await entry.promise), from: 'server', key};
  }

  // ------------------------------------------------------------ describe

  /** The describe entry of one source (or the server's list with no source), kept while applied. */
  function describe(source = null, {host = null} = {}) {
    const name = source ?? '';
    if (host && source) {
      const printed = (0,_island_mjs__WEBPACK_IMPORTED_MODULE_2__.islandDescribe)(host);
      const entry = printed?.sources?.[source] ?? (printed?.schema ? printed : null);
      if (entry && !describes.has(name)) describes.set(name, Promise.resolve({answer: 'applied', entry: copy(entry), from: 'island'}));
    }
    if (!describes.has(name)) {
      const asked = send(source ? {op: 'describe', source} : {op: 'describe'}).then((answer) => {
        if (answer.answer !== 'applied') {
          describes.delete(name);
          return {answer: answer.answer, reason: answer.reason, entry: null, raw: answer};
        }
        const entry = source ? answer.sources?.[source] ?? null : answer;
        if (!entry) {
          describes.delete(name);
          return {answer: 'refused', reason: 'source-unknown', entry: null, raw: answer};
        }
        return {answer: 'applied', entry, server: answer, from: 'server'};
      });
      describes.set(name, asked);
    }
    return describes.get(name);
  }

  // ------------------------------------------------------------ writes

  function write(source, changes, {key = newKey(), ...rest} = {}) {
    return send({op: 'write', source, key, changes, ...rest});
  }

  function action(source, actionId, {target, values, key = newKey(), ...rest} = {}) {
    const request = {op: 'action', source, action: actionId, target, key, ...rest};
    if (values !== undefined) request.values = values;
    return send(request);
  }

  /**
   * A batch (§9 batch): one round trip when the server lists `batch`, each
   * item handled alone; without it, or when it is not offered, each request
   * is sent by itself. Resolves the answers in order.
   */
  async function batch(requests) {
    const items = requests.map((request) => ({format: FORMAT, ...request}));
    const listed = await describe().catch(() => null);
    const offered = listed?.entry?.extensions?.includes?.('batch');
    const max = listed?.entry?.batch?.max_items ?? 100;
    if (offered && items.length <= max) {
      const answer = await send({op: 'batch', requests: items});
      if (answer.answer === 'applied' && Array.isArray(answer.answers) && answer.answers.length === items.length) return answer.answers;
      if (answer.reason !== 'capability-not-provided' && answer.reason !== 'too-large') return items.map(() => copy(answer));
    }
    return Promise.all(items.map((item) => send(item)));
  }

  // ------------------------------------------------------------ invalidation

  function flush() {
    flushTimer = null;
    const tags = [...(pendingTags ?? [])];
    pendingTags = null;
    if (!tags.length) return;
    for (const tag of tags) if (tag.startsWith('src:')) {
      for (const name of [...describes.keys()]) if (name && `src:${(0,_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.tagPart)(name)}` === tag) describes.delete(name);
    }
    for (const listener of [...listeners]) {
      try { listener(tags); } catch (error) { root.console?.error?.('[SIMAI Framework] SF.Data listener', error); }
    }
  }

  /** Tags made stale (a write's cache.invalidates, a notice's tags): coalesced, then every binding is told. */
  function invalidate(tags) {
    if (!Array.isArray(tags) || !tags.length) return;
    pendingTags ??= new Set();
    for (const tag of tags) if (typeof tag === 'string') pendingTags.add(tag);
    if (coalesce <= 0) { flush(); return; }
    flushTimer ??= setTimeout(flush, coalesce);
  }

  const onInvalidate = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  const client = {
    format: FORMAT,
    endpoint,
    transport,
    locale,
    coalesce,
    root,
    stats,
    send,
    read,
    describe,
    write,
    action,
    batch,
    invalidate,
    onInvalidate,
    flush,
    newKey,
    signature: (value) => (0,_keys_mjs__WEBPACK_IMPORTED_MODULE_0__.jcs)(value),
    bind: (bindingOptions) => (0,_binding_mjs__WEBPACK_IMPORTED_MODULE_3__.createBinding)(client, bindingOptions),
    changes: (feedOptions) => (0,_changes_mjs__WEBPACK_IMPORTED_MODULE_4__.createChangeFeed)(client, feedOptions),
  };
  return client;
}

/**
 * The page's client for an endpoint: one per endpoint, kept on the shared
 * global so every bundle reuses it. Options apply when it is first made.
 */
function clientFor(endpoint, options = {}) {
  const root = options.root ?? globalThis;
  const shared = (0,_island_mjs__WEBPACK_IMPORTED_MODULE_2__.dataState)(root);
  const id = `${endpoint}`;
  if (!shared.clients.has(id)) shared.clients.set(id, createDataClient({...options, endpoint}));
  return shared.clients.get(id);
}




/***/ },

/***/ "de2e378ecf73"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   connectData: () => (/* binding */ connectData),
/* harmony export */   dataOf: () => (/* binding */ dataOf),
/* harmony export */   installDataAction: () => (/* binding */ installDataAction)
/* harmony export */ });
/* harmony import */ var _client_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("4759e395f867");
/* harmony import */ var _island_mjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("b0b85de105ff");
// connect-data: how a component takes a binding of the shared data client
// (sf.data 1.0.0), the data counterpart of connect-port (core/js/host-port.js).
//
//   element.connectData({source: 'orders', client})        // a client the page made
//   element.connectData({source: 'orders', endpoint: '/data'})
//   <sf-x data-sf-source="orders" data-sf-endpoint="/data">  // declarative
//   <meta name="sf-data-endpoint" content="/data">            // the page's endpoint
//
// The binding is made with the element as its host, so the element's island
// (SPEC §14) answers its first read; it is kept on the instance for its scope
// (the element's `sfScope` signal, standard simai.smart-component §7.7) and
// closed when the scope ends. A component reacts through the optional hook
// `onDataConnected(binding, {signal})`.
//
// Answers an outcome: `{outcome: 'applied', binding}`; `refused` with
// `no-source` (no source named), `no-endpoint` (neither a client nor an
// endpoint) or `data-unsupported` (the hook threw; the binding is closed and
// not kept).
//
// This step (migration plan step C) ships the helper only: no component calls
// it yet, and the Smart base does not install it. Adding connect-data to the
// Smart base beside connect-port is an additive change to the Smart
// component standard, made with the first family that reads sf.data (step D).




/** The binding an element holds now, or null. */
function dataOf(element) {
  return element?.__sfDataEntry?.binding ?? null;
}

/** connect-data {source, client | endpoint, query?, select?, locale?, paging?} on `element`. */
function connectData(element, params = {}) {
  const options = params && typeof params === 'object' ? params : {};
  const source = options.source ?? element?.getAttribute?.('data-sf-source') ?? null;
  if (!source) return {outcome: 'refused', reason: 'no-source'};
  let client = options.client ?? null;
  if (!client) {
    const endpoint = options.endpoint ?? (0,_island_mjs__WEBPACK_IMPORTED_MODULE_1__.endpointOf)(element);
    if (!endpoint) return {outcome: 'refused', reason: 'no-endpoint'};
    client = (0,_client_mjs__WEBPACK_IMPORTED_MODULE_0__.clientFor)(endpoint, options.clientOptions ?? {});
  }
  const binding = client.bind({
    source, host: element,
    query: options.query ?? {}, select: options.select ?? null,
    locale: options.locale ?? client.locale ?? null, paging: options.paging ?? 'auto',
  });
  const previous = element.__sfDataEntry ?? null;
  const signal = element.sfScope;
  const entry = {binding, signal};
  element.__sfDataEntry = entry;
  if (signal && typeof signal.addEventListener === 'function' && !signal.aborted) {
    signal.addEventListener('abort', () => {
      binding.close();
      if (element.__sfDataEntry === entry) element.__sfDataEntry = null;
    }, {once: true});
  }
  try {
    if (typeof element.onDataConnected === 'function') element.onDataConnected(binding, {signal});
  } catch {
    binding.close();
    element.__sfDataEntry = previous;
    return {outcome: 'refused', reason: 'data-unsupported'};
  }
  if (previous && previous.binding !== binding) previous.binding.close();
  element.requestComponentUpdate?.('data');
  return {outcome: 'applied', binding};
}

/** Gives a class `connectData` and the read-only `sfData` where it has none. */
function installDataAction(proto) {
  if (!proto || typeof proto.connectData === 'function') return;
  Object.defineProperty(proto, 'connectData', {
    configurable: true,
    writable: true,
    value: function connectDataAction(params) { return connectData(this, params); },
  });
  if (!Object.prototype.hasOwnProperty.call(proto, 'sfData')) {
    Object.defineProperty(proto, 'sfData', {configurable: true, get() { return dataOf(this); }});
  }
}


/***/ },

/***/ "ec50d428759b"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CLIENT_VERSION: () => (/* reexport safe */ _client_mjs__WEBPACK_IMPORTED_MODULE_0__.CLIENT_VERSION),
/* harmony export */   DATA_MEMBERS: () => (/* binding */ DATA_MEMBERS),
/* harmony export */   FORMAT: () => (/* reexport safe */ _client_mjs__WEBPACK_IMPORTED_MODULE_0__.FORMAT),
/* harmony export */   KNOWN: () => (/* reexport safe */ _lists_mjs__WEBPACK_IMPORTED_MODULE_6__.KNOWN),
/* harmony export */   TransportError: () => (/* reexport safe */ _transport_mjs__WEBPACK_IMPORTED_MODULE_2__.TransportError),
/* harmony export */   applyPatch: () => (/* reexport safe */ _lists_mjs__WEBPACK_IMPORTED_MODULE_6__.applyPatch),
/* harmony export */   base64url: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.base64url),
/* harmony export */   canonicalDatetime: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.canonicalDatetime),
/* harmony export */   canonicalDecimal: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.canonicalDecimal),
/* harmony export */   canonicalEcho: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.canonicalEcho),
/* harmony export */   canonicalRequest: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.canonicalRequest),
/* harmony export */   canonicalValue: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.canonicalValue),
/* harmony export */   changesUrl: () => (/* reexport safe */ _transport_mjs__WEBPACK_IMPORTED_MODULE_2__.changesUrl),
/* harmony export */   clientFor: () => (/* reexport safe */ _client_mjs__WEBPACK_IMPORTED_MODULE_0__.clientFor),
/* harmony export */   connectData: () => (/* reexport safe */ _connect_mjs__WEBPACK_IMPORTED_MODULE_8__.connectData),
/* harmony export */   createBinding: () => (/* reexport safe */ _binding_mjs__WEBPACK_IMPORTED_MODULE_4__.createBinding),
/* harmony export */   createBlockResolver: () => (/* reexport safe */ _blocks_mjs__WEBPACK_IMPORTED_MODULE_9__.createBlockResolver),
/* harmony export */   createChangeFeed: () => (/* reexport safe */ _changes_mjs__WEBPACK_IMPORTED_MODULE_5__.createChangeFeed),
/* harmony export */   createDataClient: () => (/* reexport safe */ _client_mjs__WEBPACK_IMPORTED_MODULE_0__.createDataClient),
/* harmony export */   dataOf: () => (/* reexport safe */ _connect_mjs__WEBPACK_IMPORTED_MODULE_8__.dataOf),
/* harmony export */   dataState: () => (/* reexport safe */ _island_mjs__WEBPACK_IMPORTED_MODULE_3__.dataState),
/* harmony export */   fallback: () => (/* reexport safe */ _lists_mjs__WEBPACK_IMPORTED_MODULE_6__.fallback),
/* harmony export */   functionTransport: () => (/* reexport safe */ _transport_mjs__WEBPACK_IMPORTED_MODULE_2__.functionTransport),
/* harmony export */   httpTransport: () => (/* reexport safe */ _transport_mjs__WEBPACK_IMPORTED_MODULE_2__.httpTransport),
/* harmony export */   installDataAction: () => (/* reexport safe */ _connect_mjs__WEBPACK_IMPORTED_MODULE_8__.installDataAction),
/* harmony export */   installDataModule: () => (/* binding */ installDataModule),
/* harmony export */   islandDescribe: () => (/* reexport safe */ _island_mjs__WEBPACK_IMPORTED_MODULE_3__.islandDescribe),
/* harmony export */   jcs: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.jcs),
/* harmony export */   mapRecord: () => (/* reexport safe */ _blocks_mjs__WEBPACK_IMPORTED_MODULE_9__.mapRecord),
/* harmony export */   newKey: () => (/* reexport safe */ _client_mjs__WEBPACK_IMPORTED_MODULE_0__.newKey),
/* harmony export */   offerable: () => (/* reexport safe */ _lists_mjs__WEBPACK_IMPORTED_MODULE_6__.offerable),
/* harmony export */   parseEventStream: () => (/* reexport safe */ _transport_mjs__WEBPACK_IMPORTED_MODULE_2__.parseEventStream),
/* harmony export */   patchedFields: () => (/* reexport safe */ _lists_mjs__WEBPACK_IMPORTED_MODULE_6__.patchedFields),
/* harmony export */   plainText: () => (/* reexport safe */ _lists_mjs__WEBPACK_IMPORTED_MODULE_6__.plainText),
/* harmony export */   readIsland: () => (/* reexport safe */ _island_mjs__WEBPACK_IMPORTED_MODULE_3__.readIsland),
/* harmony export */   readKey: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.readKey),
/* harmony export */   requestKey: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.requestKey),
/* harmony export */   scanEarly: () => (/* reexport safe */ _island_mjs__WEBPACK_IMPORTED_MODULE_3__.scanEarly),
/* harmony export */   scopeId: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.scopeId),
/* harmony export */   sha256: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.sha256),
/* harmony export */   shapeData: () => (/* reexport safe */ _blocks_mjs__WEBPACK_IMPORTED_MODULE_9__.shapeData),
/* harmony export */   startEarly: () => (/* reexport safe */ _island_mjs__WEBPACK_IMPORTED_MODULE_3__.startEarly),
/* harmony export */   tag: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.tag),
/* harmony export */   tagMatches: () => (/* reexport safe */ _tags_mjs__WEBPACK_IMPORTED_MODULE_7__.tagMatches),
/* harmony export */   tagPart: () => (/* reexport safe */ _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.tagPart),
/* harmony export */   takeEarly: () => (/* reexport safe */ _island_mjs__WEBPACK_IMPORTED_MODULE_3__.takeEarly),
/* harmony export */   takeIsland: () => (/* reexport safe */ _island_mjs__WEBPACK_IMPORTED_MODULE_3__.takeIsland)
/* harmony export */ });
/* harmony import */ var _client_mjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__("4759e395f867");
/* harmony import */ var _keys_mjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__("78851db85a00");
/* harmony import */ var _transport_mjs__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__("732f23b5ee97");
/* harmony import */ var _island_mjs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__("b0b85de105ff");
/* harmony import */ var _binding_mjs__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__("746303fd7f81");
/* harmony import */ var _changes_mjs__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__("3518591176e3");
/* harmony import */ var _lists_mjs__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__("9199076fd69f");
/* harmony import */ var _tags_mjs__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__("8c246a2688d5");
/* harmony import */ var _connect_mjs__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__("de2e378ecf73");
/* harmony import */ var _blocks_mjs__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__("bf163c29964d");
// SF.Data, the shared data client of the SIMAI Framework: the whole module,
// loaded on demand (SF.Data.load(), the chunk core-data) so it stays out of
// Core's first-paint path. What Core carries at first paint is install.mjs:
// the island reader and the early read of placeholder islands.
//
// Files (src/core/js/data/):
//   keys.mjs       RFC 8785, canonical request, request key sq1:, canonical
//                  echo, read key sd1:, scope id, tags (SPEC §12)
//   transport.mjs  httpTransport (POST JSON, csrf 'auto' | 'off'),
//                  functionTransport, the change stream address and parser
//   island.mjs     the island a host references, taken once; early reads
//   client.mjs     createDataClient / clientFor: send, read (island, early,
//                  in-flight sharing), describe cache, write, action, batch,
//                  invalidation
//   binding.mjs    one component × one source: the consumer rules
//   changes.mjs    the `changes` extension: SSE, fetch stream, long poll
//   lists.mjs      open lists and their fallbacks, RFC 6902 applied locally
//   tags.mjs       tag matching
//   connect.mjs    connect-data, the component's helper
//   blocks.mjs     the format path for composition data blocks
//
// Bridges (SPEC §15) come with their family steps (bridges/<port>.mjs). Each
// is written and tested against the RELEASED port contract the pair carries
// (ui distr/core/contracts/ports/<port>/<edition>/, read through UI_CORE_ROOT
// in the gates), never against a ui-source branch alone: the migration plan
// found ui-source behind the release once (conflict 4). At pair
// ui-3d3993ba74b4 the two are byte-equal for all six ports.














/** The members SF.Data gains when the module is loaded. */
const DATA_MEMBERS = Object.freeze({
  createClient: _client_mjs__WEBPACK_IMPORTED_MODULE_0__.createDataClient,
  client: _client_mjs__WEBPACK_IMPORTED_MODULE_0__.clientFor,
  connectData: _connect_mjs__WEBPACK_IMPORTED_MODULE_8__.connectData,
  dataOf: _connect_mjs__WEBPACK_IMPORTED_MODULE_8__.dataOf,
  installDataAction: _connect_mjs__WEBPACK_IMPORTED_MODULE_8__.installDataAction,
  createBlockResolver: _blocks_mjs__WEBPACK_IMPORTED_MODULE_9__.createBlockResolver,
  httpTransport: _transport_mjs__WEBPACK_IMPORTED_MODULE_2__.httpTransport,
  functionTransport: _transport_mjs__WEBPACK_IMPORTED_MODULE_2__.functionTransport,
  requestKey: _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.requestKey,
  canonicalRequest: _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.canonicalRequest,
  jcs: _keys_mjs__WEBPACK_IMPORTED_MODULE_1__.jcs,
  fallback: _lists_mjs__WEBPACK_IMPORTED_MODULE_6__.fallback,
  applyPatch: _lists_mjs__WEBPACK_IMPORTED_MODULE_6__.applyPatch,
  newKey: _client_mjs__WEBPACK_IMPORTED_MODULE_0__.newKey,
});

/** Adds the loaded members to SF.Data on `root`; returns SF.Data. */
function installDataModule(root = globalThis) {
  const SF = (root.SF = root.SF || {});
  const state = (0,_island_mjs__WEBPACK_IMPORTED_MODULE_3__.dataState)(root);
  const api = state.api ?? SF.Data ?? {};
  for (const [name, value] of Object.entries(DATA_MEMBERS)) if (!(name in api)) api[name] = value;
  if (!('version' in api)) api.version = _client_mjs__WEBPACK_IMPORTED_MODULE_0__.CLIENT_VERSION;
  if (!('format' in api)) api.format = _client_mjs__WEBPACK_IMPORTED_MODULE_0__.FORMAT;
  state.members = DATA_MEMBERS;
  state.api = api;
  if (!SF.Data) SF.Data = api;
  return api;
}


/***/ },

/***/ "78851db85a00"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   FORMAT_MAJOR: () => (/* binding */ FORMAT_MAJOR),
/* harmony export */   base64url: () => (/* binding */ base64url),
/* harmony export */   canonicalDatetime: () => (/* binding */ canonicalDatetime),
/* harmony export */   canonicalDecimal: () => (/* binding */ canonicalDecimal),
/* harmony export */   canonicalEcho: () => (/* binding */ canonicalEcho),
/* harmony export */   canonicalRequest: () => (/* binding */ canonicalRequest),
/* harmony export */   canonicalValue: () => (/* binding */ canonicalValue),
/* harmony export */   compareCodePoints: () => (/* binding */ compareCodePoints),
/* harmony export */   jcs: () => (/* binding */ jcs),
/* harmony export */   readKey: () => (/* binding */ readKey),
/* harmony export */   readPreimage: () => (/* binding */ readPreimage),
/* harmony export */   requestKey: () => (/* binding */ requestKey),
/* harmony export */   scopeId: () => (/* binding */ scopeId),
/* harmony export */   sha256: () => (/* binding */ sha256),
/* harmony export */   tag: () => (/* binding */ tag),
/* harmony export */   tagPart: () => (/* binding */ tagPart)
/* harmony export */ });
// Keys of the SIMAI Framework Data Format (sf.data 1.0.0, SPEC §12): RFC 8785
// canonical JSON, the canonical request and its request key `sq1:`, the
// canonical echo, the read key `sd1:` and cache tags. Dependency-free; the
// hashes go through SubtleCrypto (`crypto.subtle`), so every function that
// returns a key is async.
//
// Which key is whose (SPEC §12.1):
//   - the request key `sq<major>:` is the consumer's: computed before any
//     answer from the canonical request. The client matches an inline island
//     by it (§14) and shares an in-flight read between bindings by it. It never
//     keys a persistent or shared store.
//   - the read key `sd<major>:` is the server's: it arrives in `cache.key` and
//     is opaque to the client (the scope id behind it is salted with a secret
//     the client never holds). `readKey` and `scopeId` are here for in-page
//     servers and for the conformance vectors (vectors/keys.json), not for the
//     client's own decisions.
//
// The functions follow the frozen reference tools/readkey.py of the standard
// one to one; the unit tests replay its 19 vectors.

const FORMAT_MAJOR = 1;

// ---------------------------------------------------------------- ordering

/** Compares two strings by Unicode code points (Python's str order). */
function compareCodePoints(a, b) {
  const left = String(a);
  const right = String(b);
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    const x = left.codePointAt(i);
    const y = right.codePointAt(j);
    if (x !== y) return x < y ? -1 : 1;
    i += x > 0xffff ? 2 : 1;
    j += y > 0xffff ? 2 : 1;
  }
  if (i < left.length) return 1;
  if (j < right.length) return -1;
  return 0;
}

// ---------------------------------------------------------------- RFC 8785

/**
 * RFC 8785 canonical JSON: object members ordered by UTF-16 code units (the
 * order of JavaScript's default string sort), numbers in ECMAScript form,
 * strings as JSON.stringify writes them, no whitespace. `undefined` members
 * are left out, as JSON.stringify leaves them out.
 */
function jcs(value) {
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'number' && !Number.isFinite(value)) throw new TypeError('JCS: no NaN or Infinity');
    if (value === undefined) return 'null';
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map((item) => (item === undefined ? 'null' : jcs(item))).join(',')}]`;
  const keys = Object.keys(value).filter((key) => value[key] !== undefined).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${jcs(value[key])}`).join(',')}}`;
}

const byJcs = (a, b) => compareCodePoints(jcs(a), jcs(b));

// ---------------------------------------------------------------- digests

const cryptoOf = () => {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error('sf.data keys need SubtleCrypto (a secure context)');
  return subtle;
};

/** RFC 4648 §5 base64url without padding (R24). */
function base64url(bytes) {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let text = '';
  for (let i = 0; i < view.length; i += 1) text += String.fromCharCode(view[i]);
  const encoded = typeof btoa === 'function' ? btoa(text) : globalThis.Buffer.from(view).toString('base64');
  return encoded.replace(/\+/gu, '-').replace(/\//gu, '_').replace(/=+$/u, '');
}

/** SHA-256 of a text's UTF-8 bytes, base64url. */
async function sha256(text) {
  return base64url(await cryptoOf().digest('SHA-256', new TextEncoder().encode(text)));
}

// ---------------------------------------------------------------- values

const DECIMAL = /^-?[0-9]+(\.[0-9]+)?$/u;
const DATETIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,9}))?(Z|[+-]\d{2}:\d{2})$/u;

/** A decimal without leading zeros, trailing fraction zeros or `-0` (SPEC §7). */
function canonicalDecimal(value) {
  if (typeof value !== 'string' || !DECIMAL.test(value)) return value;
  const negative = value.startsWith('-');
  const [whole, fraction = ''] = value.replace(/^-/u, '').split('.');
  const head = whole.replace(/^0+/u, '') || '0';
  const tail = fraction.replace(/0+$/u, '');
  const out = tail ? `${head}.${tail}` : head;
  return negative && out !== '0' ? `-${out}` : out;
}

const pad = (number, width = 2) => String(number).padStart(width, '0');

/** The same instant in UTC: `YYYY-MM-DDTHH:MM:SS[.f]Z`, fraction without trailing zeros. */
function canonicalDatetime(value) {
  const match = typeof value === 'string' ? DATETIME.exec(value) : null;
  if (!match) return value;
  const [, y, mo, d, h, mi, s, fraction = '', offset] = match;
  let at = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s));
  if (offset !== 'Z') {
    const sign = offset[0] === '+' ? 1 : -1;
    at -= sign * (Number(offset.slice(1, 3)) * 60 + Number(offset.slice(4, 6))) * 60000;
  }
  const date = new Date(at);
  // Date.UTC maps years 0-99 to 1900-1999; set the year back as written.
  if (Number(y) < 100) date.setUTCFullYear(date.getUTCFullYear() - 1900);
  const stamp = `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
    + `T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`;
  const tail = fraction.replace(/0+$/u, '');
  return `${stamp}${tail ? `.${tail}` : ''}Z`;
}

/** A filter value in its canonical form by the field's type (SPEC §12.1 rule 2). */
function canonicalValue(type, value) {
  if (value === null || value === undefined) return value ?? null;
  if (type === 'decimal') return canonicalDecimal(value);
  if (type === 'money' && value && typeof value === 'object') return {amount: canonicalDecimal(value.amount), currency: value.currency};
  if (type === 'datetime') return canonicalDatetime(value);
  if (type === 'ref' && value && typeof value === 'object') return value.id;
  if (typeof value === 'string' && typeof value.normalize === 'function') return value.normalize('NFC');
  return value;
}

// ---------------------------------------------------------------- echo

/**
 * The canonical echo (SPEC §12.1, A6). `types` maps a field key to its schema
 * type; without it value forms are left as they are (the structural rules 1,
 * 3 and 4 only), which is what the canonical request needs.
 */
function canonicalEcho(echo, types = null) {
  const out = {};
  for (const [name, value] of Object.entries(echo ?? {})) {
    if (name === 'search') {
      if (value) out.search = types && typeof value === 'string' ? value.normalize('NFC') : value;
    } else if (name === 'filter') {
      const conditions = [];
      for (const condition of Array.isArray(value) ? value : []) {
        const type = types?.[condition.field];
        const normal = (item) => (types ? canonicalValue(type, item) : item);
        let next = condition.value;
        if (condition.op === 'in' || condition.op === 'nin') {
          const seen = new Map();
          for (const item of Array.isArray(next) ? next : []) {
            const typed = normal(item);
            seen.set(jcs(typed), typed);
          }
          next = [...seen.keys()].sort(compareCodePoints).map((key) => seen.get(key));
        } else if (condition.op === 'between') {
          next = Array.isArray(next) ? next.map(normal) : next;
        } else if (condition.op !== 'null' && condition.op !== 'preset') {
          // A preset value is its id (V3); null takes a boolean.
          next = normal(next);
        }
        conditions.push({field: condition.field, op: condition.op, value: next});
      }
      conditions.sort((a, b) => compareCodePoints(a.field, b.field)
        || compareCodePoints(a.op, b.op) || byJcs(a.value, b.value));
      if (conditions.length) out.filter = conditions;
    } else if (name === 'page') {
      const page = {};
      for (const [key, item] of Object.entries(value ?? {})) if (item !== null && item !== undefined) page[key] = item;
      if (Object.keys(page).length) out.page = page;
    } else if (name === 'select') {
      if (Array.isArray(value) && value.length) out.select = [...new Set(value)].sort(compareCodePoints);
    } else {
      out[name] = value;
    }
  }
  return out;
}

// ---------------------------------------------------------------- request key

const REQUEST_KEY_DROPS = new Set(['sequence', 'known_schema', 'key']);
const isEmpty = (value) => value === null || value === undefined || value === ''
  || (Array.isArray(value) && value.length === 0)
  || (typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0);

/**
 * The canonical request (SPEC §12.1, R17): `format` reduced to its major;
 * `sequence`, `known_schema` and `key` dropped; every top-level member whose
 * value is null, "", [] or {} dropped; `select` sorted and de-duplicated;
 * `query` in the structural canonical echo form (rules 1, 3, 4), with
 * `parent: null` kept.
 */
function canonicalRequest(request) {
  const out = {};
  for (const [name, raw] of Object.entries(request ?? {})) {
    if (REQUEST_KEY_DROPS.has(name)) continue;
    let value = raw;
    if (name === 'format' && typeof value === 'string') {
      value = value.replace(/^(sf\.data\/\d+)(\.\d+)?$/u, '$1');
    } else if (name === 'query' && value && typeof value === 'object' && !Array.isArray(value)) {
      const query = {};
      for (const [key, item] of Object.entries(canonicalEcho(value))) if (key === 'parent' || !isEmpty(item)) query[key] = item;
      value = query;
    } else if (name === 'select' && Array.isArray(value)) {
      value = [...new Set(value)].sort(compareCodePoints);
    }
    if (isEmpty(value)) continue;
    out[name] = value;
  }
  return out;
}

const majorOf = (request) => String(request?.format ?? '').match(/^sf\.data\/(\d+)/u)?.[1] ?? String(FORMAT_MAJOR);

/** The request key `sq<major>:` of a request (SPEC §12.1, A1). */
async function requestKey(request) {
  return `sq${majorOf(request)}:${await sha256(jcs(canonicalRequest(request)))}`;
}

// ---------------------------------------------------------------- read key

/** The preimage of a read key: echo must already be canonical. */
function readPreimage({source, scope, partition, locale, schema, echo, select = null}) {
  const body = {source, scope_id: scope, partition, locale, schema, query: echo};
  if (Array.isArray(select) && select.length) body.select = [...new Set(select)].sort(compareCodePoints);
  return body;
}

/** The read key `sd<major>:` (SPEC §12.1). Servers compute it; the client receives it opaque. */
async function readKey(parts, major = FORMAT_MAJOR) {
  return `sd${major}:${await sha256(jcs(readPreimage(parts)))}`;
}

/** An opaque salted scope id (A2): `public` stays `public`, anything else is an HMAC. */
async function scopeId(secret, principal) {
  if (principal === 'public') return 'public';
  const subtle = cryptoOf();
  const key = await subtle.importKey('raw', new TextEncoder().encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const mac = await subtle.sign('HMAC', key, new TextEncoder().encode(principal));
  return `k${base64url(mac).slice(0, 22)}`;
}

// ---------------------------------------------------------------- tags

const SAFE = /[A-Za-z0-9._-]/u;

/** Percent-encodes every byte outside `A-Z a-z 0-9 - . _` (SPEC §12.2, B4). */
function tagPart(text) {
  let out = '';
  for (const character of String(text)) {
    if (SAFE.test(character)) out += character;
    else for (const byte of new TextEncoder().encode(character)) out += `%${byte.toString(16).toUpperCase().padStart(2, '0')}`;
  }
  return out;
}

/** A cache tag (SPEC §12.2): `src`, `list`, `agg`, `tree`, `rec`; `list` with `[field, value]` is a partition tag. */
function tag(kind, source, rest = null) {
  const head = tagPart(source);
  if ((kind === 'src' || kind === 'list' || kind === 'agg') && rest === null) return `${kind}:${head}`;
  if (kind === 'tree') return `tree:${head}/${rest === null ? '~' : tagPart(rest)}`;
  if (kind === 'rec') return `rec:${head}/${rest === '*' ? '*' : tagPart(rest)}`;
  if (kind === 'list' && Array.isArray(rest)) return `list:${head}/${tagPart(rest[0])}=${tagPart(rest[1])}`;
  throw new TypeError(`tag kind ${kind}`);
}


/***/ },

/***/ "9199076fd69f"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   KNOWN: () => (/* binding */ KNOWN),
/* harmony export */   applyPatch: () => (/* binding */ applyPatch),
/* harmony export */   fallback: () => (/* binding */ fallback),
/* harmony export */   offerable: () => (/* binding */ offerable),
/* harmony export */   patchedFields: () => (/* binding */ patchedFields),
/* harmony export */   plainText: () => (/* binding */ plainText),
/* harmony export */   problemShown: () => (/* binding */ problemShown)
/* harmony export */ });
// The open lists of sf.data 1.0.0 (registry.json `lists`) and the fallback a consumer shows for a
// value it does not know (SPEC §11, F1), plus RFC 6902 applied locally for a
// source that does not take `patch` (§8.1, §8.5).
//
// A minor version may add values to an open list; a 1.0 consumer never fails
// on one: it shows the fallback, or does not offer what it cannot name.

const KNOWN = Object.freeze({
  answer: ['applied', 'conflict', 'refused', 'unavailable'],
  type: ['string', 'text', 'html', 'integer', 'number', 'decimal', 'money', 'boolean', 'date', 'datetime', 'time', 'enum', 'ref', 'url', 'file', 'list', 'object', 'localized'],
  filter_op: ['eq', 'ne', 'lt', 'lte', 'gt', 'gte', 'in', 'nin', 'between', 'contains', 'starts', 'null', 'preset'],
  paging: ['cursor', 'offset'],
  scope: ['public', 'shared', 'private'],
  severity: ['error', 'warning'],
  confirm_mode: ['always', 'server', 'never'],
  action_scope: ['record', 'selection', 'filter'],
  layout: ['table', 'list', 'cards', 'tree', 'chart', 'form'],
  tone: ['neutral', 'info', 'success', 'warning', 'danger'],
  job_state: ['queued', 'running', 'succeeded', 'failed', 'canceled'],
  pin: ['start', 'end'],
  notice: ['changed'],
});

// list -> the value shown for one the consumer does not know (§11 table).
const FALLBACK = Object.freeze({
  scope: 'private',
  severity: 'error',
  confirm_mode: 'always',
  layout: 'table',
  tone: 'neutral',
  job_state: 'running',
  pin: null,
});

/** The value a consumer acts on for `value` of the open list `list`. */
function fallback(list, value) {
  const known = KNOWN[list];
  if (!known) return value;
  if (known.includes(value)) return value;
  if (list === 'scope' && value === undefined) return 'private';
  return Object.prototype.hasOwnProperty.call(FALLBACK, list) ? FALLBACK[list] : null;
}

/** Whether a consumer may offer `value` of an open list it acts on (filter ops, paging modes, action scopes). */
const offerable = (list, value) => Boolean(KNOWN[list]?.includes(value));

/** How a field of an unknown type is shown: its JSON value as plain text, never dropped (§11). */
function plainText(value) {
  if (value === null || value === undefined) return '';
  return typeof value === 'string' ? value : JSON.stringify(value);
}

/** A problem with its severity as the consumer acts on it (unknown → error). */
const problemShown = (problem) => ({...problem, severity: fallback('severity', problem?.severity ?? 'error')});

// ---------------------------------------------------------------- RFC 6902

const unescape = (part) => part.replace(/~1/gu, '/').replace(/~0/gu, '~');
const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

function parentOf(doc, path) {
  if (typeof path !== 'string' || !path.startsWith('/')) throw new Error('patch-failed');
  const parts = path.slice(1).split('/').map(unescape);
  const last = parts.pop();
  let node = doc;
  for (const part of parts) {
    if (node === null || typeof node !== 'object') throw new Error('patch-failed');
    node = Array.isArray(node) ? node[Number(part)] : node[part];
  }
  if (node === null || typeof node !== 'object') throw new Error('patch-failed');
  return {node, last};
}

function getAt(doc, path) {
  if (path === '') return doc;
  const {node, last} = parentOf(doc, path);
  return Array.isArray(node) ? node[Number(last)] : node[last];
}

/**
 * Applies JSON Patch operations to a copy of `doc` (add, remove, replace,
 * move, copy, test). Throws an Error 'patch-failed' when one does not apply.
 */
function applyPatch(doc, operations) {
  let out = clone(doc);
  for (const operation of operations ?? []) {
    const {op, path} = operation;
    if (path === '') {
      if (op === 'test') { if (JSON.stringify(out) !== JSON.stringify(operation.value)) throw new Error('patch-failed'); continue; }
      if (op === 'replace' || op === 'add') { out = clone(operation.value); continue; }
      throw new Error('patch-failed');
    }
    if (op === 'test') {
      if (JSON.stringify(getAt(out, path)) !== JSON.stringify(operation.value)) throw new Error('patch-failed');
      continue;
    }
    let value = clone(operation.value);
    if (op === 'move' || op === 'copy') {
      value = clone(getAt(out, operation.from));
      if (value === undefined) throw new Error('patch-failed');
      if (op === 'move') {
        const from = parentOf(out, operation.from);
        if (Array.isArray(from.node)) from.node.splice(Number(from.last), 1);
        else delete from.node[from.last];
      }
    }
    const {node, last} = parentOf(out, path);
    if (Array.isArray(node)) {
      const index = last === '-' ? node.length : Number(last);
      if (!Number.isInteger(index) || index < 0 || index > node.length) throw new Error('patch-failed');
      if (op === 'remove') { if (index >= node.length) throw new Error('patch-failed'); node.splice(index, 1); }
      else if (op === 'replace') { if (index >= node.length) throw new Error('patch-failed'); node[index] = value; }
      else if (op === 'add' || op === 'move' || op === 'copy') node.splice(index, 0, value);
      else throw new Error('patch-failed');
    } else if (op === 'remove') {
      if (!(last in node)) throw new Error('patch-failed');
      delete node[last];
    } else if (op === 'replace') {
      if (!(last in node)) throw new Error('patch-failed');
      node[last] = value;
    } else if (op === 'add' || op === 'move' || op === 'copy') {
      node[last] = value;
    } else throw new Error('patch-failed');
  }
  return out;
}

/** The top-level fields a patch touches (`/title/ru` → `title`). */
const patchedFields = (operations) => [...new Set((operations ?? [])
  .filter((operation) => operation.op !== 'test')
  .flatMap((operation) => [operation.path, operation.from].filter((path) => typeof path === 'string' && path.startsWith('/')))
  .map((path) => unescape(path.slice(1).split('/')[0])))];


/***/ },

/***/ "8c246a2688d5"
(__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   tagMatches: () => (/* binding */ tagMatches)
/* harmony export */ });
// Tag matching of the shared data client (sf.data 1.0.0, SPEC §12.2): which
// tag a stored read holds is made stale by an invalidated one.

/** Whether a tag a read holds is made stale by an invalidated tag. */
function tagMatches(held, invalidated) {
  if (held === invalidated) return true;
  // rec:<source>/* drops every rec: tag of the source (B6).
  const star = /^rec:([^/]+)\/\*$/u.exec(String(invalidated));
  return Boolean(star && String(held).startsWith(`rec:${star[1]}/`));
}


/***/ }

}]);