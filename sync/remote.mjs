// Disabled by default. Supply an authenticated, account-scoped Supabase
// client with a fixed session for the duration of a sync, never an admin key.
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const revision = n => Number.isSafeInteger(n) && n >= 0;

export function backupRemote(client, accountId) {
  if (!accountId || typeof accountId !== 'string') throw Error('Missing account');
  async function run(request) {
    const { data: session, error: authError } = await client.auth.getUser();
    if (authError || session?.user?.id !== accountId) throw Error('Sign in again');
    const { data, error } = await request(client.schema('easysport'));
    if (error) throw Error('Backup request failed');
    return data;
  }
  return {
    async push(base, op, body) {
      if (!revision(base) || !op || !object(body)) throw Error('Invalid local backup');
      const rows = await run(db => db.rpc('push', {base_rev:base, op, body}));
      const row = rows?.[0];
      if (!Array.isArray(rows) || rows.length !== 1 || typeof row?.ok !== 'boolean' ||
          !revision(row.rev) || (row.ok ? row.rev !== base + 1 : !object(row.current))) {
        throw Error('Unexpected backup revision');
      }
      return row;
    },
    async read() {
      const row = await run(db => db.from('copies').select('rev,body').eq('user_id', accountId).maybeSingle());
      if (row === null) return null;
      if (!revision(row?.rev) || !object(row.body)) throw Error('Invalid backup');
      return row;
    },
    async erase(confirmAccount) {
      if (confirmAccount !== accountId) throw Error('Confirm the account to erase');
      await run(db => db.rpc('erase'));
    }
  };
}
