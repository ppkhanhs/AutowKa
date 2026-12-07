export async function request(action, { body, params = {}, keepalive = false } = {}) {
  const query = new URLSearchParams({ action, ...params });
  const options = { credentials:'same-origin', cache:'no-store', signal:AbortSignal.timeout(12000) };
  if (body !== undefined) {
    options.method = 'POST';
    options.headers = { 'Content-Type':'application/json', 'X-Academy-Request':'1' };
    options.body = JSON.stringify(body);
    options.keepalive = keepalive && new Blob([options.body]).size < 60000;
  }
  let response;
  let data;
  try {
    response = await fetch('/api/academy?' + query, options);
    data = await response.json();
  } catch {
    throw new Error('Chưa kết nối được với dịch vụ tài khoản. Hãy thử lại.');
  }
  if (!response.ok) {
    const error = new Error(data.error || 'Yêu cầu chưa hoàn tất.');
    error.status = response.status;
    throw error;
  }
  return data;
}

const lists = ['lessons','labs','bookmarks'];
export function expandLearning({ fields, attempts, best }) {
  const state = { lessons:[], labs:[], bookmarks:[], drafts:{}, attempts, best };
  for (const [key,value] of Object.entries(fields)) {
    const [group,id] = key.split('.');
    if (lists.includes(group) && value) state[group].push(id);
    else if (group === 'drafts' && value != null) state.drafts[id] = value;
    else if (key === 'last' || key === 'lastLab') state[key] = value;
  }
  return state;
}
function flatten(state) {
  const fields = {};
  for (const group of lists) for (const id of state[group]) fields[group + '.' + id] = true;
  for (const [id,code] of Object.entries(state.drafts)) fields['drafts.' + id] = code;
  if (state.last) fields.last = state.last;
  if (state.lastLab) fields.lastLab = state.lastLab;
  return { fields, attempts:state.attempts, best:state.best };
}

// Each tab keeps its unacknowledged edits under the owner's ID. Only changed fields
// are sent, so edits to different lessons or drafts on two devices can coexist.
export class LearningSync {
  constructor(userId, onError) {
    this.userId = userId;
    this.onError = onError;
    this.key = 'academy-pending-' + userId;
    try { this.queue = JSON.parse(sessionStorage.getItem(this.key) || '[]'); } catch { this.queue = []; }
  }
  persist() {
    try {
      if (this.queue.length) sessionStorage.setItem(this.key,JSON.stringify(this.queue));
      else sessionStorage.removeItem(this.key);
    } catch { /* The in-memory queue still syncs while the tab is open. */ }
  }
  schedule(delay) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush().catch(this.onError), delay);
  }
  capture(state) {
    const next = flatten(state);
    const before = this.previous;
    this.previous = next;
    if (!before) return;
    const changed = {};
    for (const key of new Set([...Object.keys(before.fields), ...Object.keys(next.fields)])) {
      if (before.fields[key] !== next.fields[key]) changed[key] = next.fields[key] ?? null;
    }
    const attempts = Math.max(0,next.attempts - before.attempts);
    if (!Object.keys(changed).length && !attempts && before.best === next.best) return;
    let entry = this.queue.at(-1);
    if (!entry || entry.sealed) {
      entry = { userId:this.userId, id:crypto.randomUUID(), fields:{}, attempts:0, best:0 };
      this.queue.push(entry);
    }
    Object.assign(entry.fields, changed);
    entry.attempts += attempts;
    entry.best = Math.max(entry.best,next.best);
    this.persist();
    this.schedule(300);
  }
  flush() {
    if (this.sending) return this.sending;
    this.sending = this.send().finally(() => { this.sending = null; });
    return this.sending;
  }
  async send() {
    while (this.queue.length) {
      const entry = this.queue[0];
      entry.sealed = true;
      this.persist();
      try {
        await request('progress',{ body:entry, keepalive:true });
      } catch (error) {
        if (!error.status || error.status >= 500) this.schedule(10000);
        throw error;
      }
      this.queue.shift();
      this.persist();
    }
  }
}
