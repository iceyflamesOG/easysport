// Device side of the opt-in cloud copy, as a plain function so it can be tested. NOT loaded by the app.
// remote.push(baseRev, op, body) → {ok, rev, current}. state: {rev, base, op}: what the server last had, and the change being sent.
// Works offline: nothing is lost when a call fails, the same op is sent again, and the server counts it once.
// The first time two copies meet nothing says what they had in common: lists are joined by id, counted totals take the
// larger one rather than the sum, and for single values (goals, names) the copy already in the cloud wins.
const firstMeeting = (merge, local, cloud) => {
  const days = {}; for (const d of Object.keys(cloud.days ?? {})) if (local.days?.[d]) { days[d] = {}; for (const k of ['water', 'protein']) if (k in cloud.days[d] && k in local.days[d]) days[d][k] = Math.min(cloud.days[d][k], local.days[d][k]); }
  return merge({ days }, cloud, local);
};
async function syncOnce({ state, local, remote, merge, uid, keep }) {
  for (let i = 0; i < 5; i++) {
    if (!state.op) { state.op = uid(); state.sent = structuredClone(local.get()); await keep(state); } // stored before sending, so a crash resends the same op
    const r = await remote.push(state.rev, state.op, state.sent); // throws when offline
    if (r.ok) { Object.assign(state, { base: state.sent, rev: r.rev, op: null, sent: null }); await keep(state); return r.rev; }
    // another device was first: merge its copy with what is here now, then try again from there
    await local.set(state.base ? merge(state.base, local.get(), r.current) : firstMeeting(merge, local.get(), r.current));
    Object.assign(state, { base: r.current, rev: r.rev, op: null, sent: null }); await keep(state);
  }
  throw new Error('busy, try later');
}
if (typeof module !== 'undefined') module.exports = { syncOnce };
