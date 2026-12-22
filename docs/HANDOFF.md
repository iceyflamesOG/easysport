# Checklist

Branch `claude/eloquent-mccarthy-8mcsgx`. `main` is what the phone runs; nothing here is live until it is merged.

| Area | State |
| --- | --- |
| Saving: merged transactions, visible failures, checked restores, recovery copy, versioned offline shell | done |
| Library: 79 exercises, search, filters, muscle map, favourites, alternatives, exercise screen, add to workout | done |
| Demonstrations: bodyweight squat, standing calf raise, seated knee extension | see `media/manifest.json` for what is in; not yet reviewed by a qualified person |
| Design: Today, Training, Nutrition, Progress, Profile, Settings, first run, sideways | done |
| Week plan, moving a workout, runs and lifting on one day, weekly report | done |
| Drop sets, optional effort (reps left or RPE), supersets | done |
| Recovery tips: real readings only, reason shown, always declinable | done |
| Cloud copy | groundwork in `sync/`, not connected; decisions listed in `docs/data.md` |
| Barcode, label photos, direct watch link, AI coaching, subscriptions | not started, see `docs/data.md` |

## Checks
```
export NODE_PATH=$(npm root -g)          # Playwright installed globally
node tools/release.cjs                   # after every change to an app file; --check only compares
node --test tests/*.test.cjs             # storage, catalogue, sync rules
node tests/library.cjs                   # also today, tabs, data, offline, layout
AXE=/path/to/axe.min.js node tests/layout.cjs   # adds the accessibility scan
sync/test.sh                             # access rules in a throwaway PostgreSQL
```
Only Chromium was used. Safari's engine and a real iPhone have not been tested.

## Try on the iPhone before relying on it
Playing a clip, the sound of other apps while it plays, keeping a clip offline, the update message, the Add button above the home bar, large text, VoiceOver on the muscle list.
