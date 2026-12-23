# Opt-in cloud copy (not in use)
`001_backup.sql` and its way back `001_backup.down.sql`, `client.js` for the device side, `test.sh` and `tests/sync.test.cjs` for the promises: only you can read your copy, a stale device never overwrites, a retry counts once, erase leaves nothing, a new device gets everything back. Export stays the file export in Settings and works without any account. Nothing has been provisioned.

## Staging checklist

The app does not load the adapter. Keep sync disabled until staging passes and the user has explicitly opted in.

1. Run `sh sync/test.sh` with PostgreSQL installed. Inspect every result for failures. Run `node --test tests/*.test.cjs` for client and adapter tests.
2. On an empty staging Supabase project apply 001_backup.sql. Expose the easysport schema through the Data API. Use only a publishable key on devices. Keep administrative credentials outside the web root.
3. For each sign-in create an account-bound client with a fixed session. Pass it and the verified user ID to backupRemote from remote.mjs. Use remote.read() to preview a restore, validate the backup with the app importer, and preserve a local export before any replacement.
4. Pass remote to syncOnce in client.js. Persist the sync state per user in IndexedDB. Serialize sync across tabs, cancel pending work on sign-out, and never reuse state across accounts. A failed operation must be retried with its original UUID and payload.
5. Check with two synthetic accounts and two devices. Test isolation, offline edits, a lost response followed by a newer edit, restore, revoked sessions and remote.erase(accountId) after confirmation. Clear local sync metadata on erase and stop other clients from re-uploading. Do not enable production until these flows and retention policy are reviewed.

The down migration deletes cloud data. Use it only to discard the disposable staging schema.
