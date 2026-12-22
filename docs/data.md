# Data, updates and going back

## What is stored
One record in IndexedDB (`easysport` / `kv` / `data`), still version 2. New, all optional fields: `gym`, `plan`, `planAt`, `prot`, `effort`, `exInfo[name].id`, and per set `x` (drop set) and `e` (reps left). Exercises, foods and templates got ids. Favourites, recently opened exercises and kept clips stay on the device, outside the record and outside backups.

There is no migration step. Older records open as they are.

## Going back to the version before
The older app ignores the new fields and keeps the rest, so putting back the previous commit is safe for the data. Three limits: the older app doesn't show the week plan, it counts a drop set as a normal set, and it refuses to *restore* a backup made here if a renamed or linked exercise has an `id`. Export before going back.

## Saving
Every save reads the stored record, adds this tab's changes and writes it back in one transaction. Totals that are counted up (water, protein) are added, lists are joined by id. If saving fails, a bar offers Retry and Export and nothing is called saved. If IndexedDB can't open and data was there before, the app says so instead of starting empty.

## Releases
`node tools/release.cjs` writes the file list and checksums into `sw.js`; run it after every change to an app file. A phone switches to a new release as a whole, on a tap on Update or when the app was closed, and never in the middle of a workout. Only EasySport's own old caches are removed.

# Not built, on purpose
| Topic | State |
| --- | --- |
| Cloud backup and sync | Groundwork in `sync/`: tables, access rules, erase, a device-side function and tests against made-up accounts. The app doesn't load it. Needs from you: a provider and region for health data, a sign-in method, and whether copies should be encrypted on the phone first (then a lost passphrase means a lost copy). |
| Barcode scanning | Needs a food database whose licence allows it, and a camera page. |
| Reading a label from a photo | Needs an AI or OCR service, so photos would leave the phone. |
| Direct watch connection | A web app can't read Apple Health. The Shortcut stays; a native app would be needed. |
| Coaching by AI, subscriptions | Nothing started, no placeholder shown in the app. |
