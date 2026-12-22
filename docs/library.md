# The exercise library

`exercises.js` holds one line per exercise, joined to `lib.js` by name. `anatomy.js` and `media.js` are generated. `library.js` draws it all.

## Rules
- **Ids are permanent.** They live in `tests/ids.json`; that list only grows. Logs keep storing names. `catOf(name)` finds the entry by exact name or one of the older names in `ALIAS`. A rename or a "Yes, link it" stores `exInfo[name].id`, so your own name keeps its guide. Nothing already logged is rewritten.
- **Two muscle systems on purpose.** Weekly sets count one group per exercise (`lib.js`). The map uses finer muscle ids with main and supporting roles, and never feeds the weekly count.
- `checkCatalog()` finds missing or repeated ids, names that point to two exercises, broken alternatives, unknown muscles and missing media. `node --test tests/catalog.test.cjs` runs it.

## Adding a demonstration
1. Install Blender's Python module (`pip install bpy`) and get the CC0 base body data of MPFB2.
2. Add the poses to `tools/mannequin/moves.py` and the clip (muscles, seconds, cameras) to `CLIPS` in `render.py`.
3. `python tools/mannequin/render.py <mpfb2 data> <work folder> clip:<exercise id>:<view>` renders 30 poses per camera. Finished frames are skipped when you run it again.
4. Add its timing to `CLIPS` in `encode.py`, then `python tools/mannequin/encode.py <work folder> .` writes the MP4, the poster, `media.js` and `media/manifest.json`.
5. `python tools/mannequin/trace.py <work folder> .` remakes the body map from `ids-*.png` and `map-*.png` (only needed when the mannequin changes).
6. `node tools/release.cjs`, then the tests.

A camera button appears only for a view that has its own clip. An exercise without a clip shows the muscle map in the same place.

## Where the pictures come from
Everything is rendered from our own mannequin. Its base mesh and joint weights are MakeHuman/MPFB2 data under CC0 1.0; the muscle panels, helmet, shoes, poses, light and materials were made for this app. An anatomical add-on was left out because its muscle map is CC BY-SA. No competitor's or stock material was used. `media/manifest.json` lists source, licence, view, length, size, checksum and review status per file.

## Needs a qualified person
None of this has been reviewed by a coach, physiotherapist or anatomist. Before calling it reviewed:
- **All 79 entries:** roles of main and supporting muscles, cues, mistakes, level. They were written from common coaching knowledge.
- **Debatable roles:** glutes as a main muscle in the barbell squat and leg press; upper back or lats first in rows; chest as a main muscle in the close-grip bench press; upright row range; traps as a main muscle in the farmer carry.
- **The three demonstrations:** squat depth and knee path, ankle range in the calf raise, pelvis position in the seated knee extension.
- **The map:** panels are simplified. Deep muscles (soleus, rotator cuff, hip flexors, deep abdominals) aren't shown separately.
Sources used for the three new exercises: Human Kinetics and Cleveland Clinic (squat), ACE (squat, calf raise), Columbia Doctors and the University of Melbourne (knee extension). The other entries link to general directories for further reading, not as proof.
