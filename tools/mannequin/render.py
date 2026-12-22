"""Renders every picture and clip. Usage: python render.py <data/mpfb2 folder> <work folder> job [job...]
Jobs: map | hero:<name> | clip:<exercise>:<view> | stills (one test frame per clip)"""
import sys, json, subprocess
from pathlib import Path
import numpy as np, bpy
import studio as st, moves, parts
from body import Pose, rot

# exercise: movement, primary, supporting, one-sided, seat, seconds (down, hold, up, hold), views {name: (azimuth, elevation)}
CLIPS = {
    'bodyweight-squat': (moves.squat, ['quads', 'glutes'], ['adductors', 'erectors', 'abs'], False, False, (1.6, .25, 1.15, .35), {'front': (52, 7), 'back': (142, 9)}),
    'bodyweight-calf-raise': (moves.calf_raise, ['calves'], [], False, False, (1.0, .55, 1.35, .35), {'back': (146, 7), 'side': (88, 4)}),
    'seated-knee-extension': (moves.knee_extension, ['quads'], [], True, True, (1.1, .6, 1.5, .35), {'front': (52, 9), 'side': (86, 5)}),
}
SIZE, FPS, UNIQUE = (800, 708), 24, 30
HERO = {  # name: (azimuth, elevation, look, distance, primary, supporting)
    'push': (38, 4, (.0, 0, 1.50), 1.95, ['chest'], ['delts-front', 'triceps']),
    'pull': (150, 6, (.0, 0, 1.47), 1.95, ['lats', 'upper-back'], ['biceps', 'traps', 'delts-rear']),
    'legs': (40, 5, (.0, 0, .72), 2.75, ['quads', 'glutes'], ['hamstrings', 'adductors', 'calves']),
    'posterior': (145, 5, (.0, 0, .76), 2.75, ['glutes', 'hamstrings'], ['erectors', 'calves']),
    'shoulders': (38, 4, (.0, 0, 1.50), 1.95, ['delts-front', 'delts-side', 'delts-rear'], ['traps', 'triceps']),
    'arms': (52, 4, (.05, 0, 1.46), 1.95, ['biceps', 'triceps'], ['forearms']),
    'core': (32, 3, (.0, 0, 1.36), 2.1, ['abs', 'obliques'], ['erectors']),
    'full': (34, 4, (.0, 0, 1.0), 4.9, [], []),
}


def standing(H, spread=.30):
    p = Pose(H); A = moves.feet(p, .15, 12); hip = p.pos('uleg.L'); moves.hips_to(p, (hip[1], hip[2] - .012)); moves.legs(p, A, (.3, -1))
    moves.arms(p, {'L': (spread, -.06, -1), 'R': (-spread, -.06, -1)}); return p


def main():
    root, out, jobs = sys.argv[1], Path(sys.argv[2]), sys.argv[3:]; out.mkdir(parents=True, exist_ok=True)
    s = st.Studio(root); s.S.render.threads_mode = 'FIXED'; s.S.render.threads = 4; H = s.H
    def seat(on):
        for o in [o for o in s.S.objects if o.name.startswith('seat')]: bpy.data.objects.remove(o)
        if not on: return
        me = parts.box(-.33, .33, -.15, .30, moves.SEAT - .10, moves.SEAT, .03); leg = parts.box(-.27, .27, -.09, .24, -.012, moves.SEAT - .09, .012)
        for m, c, r in ((me, (.055, .06, .07), .6), (leg, (.02, .022, .026), .5)):
            k = bpy.data.materials.new('seat'); b = k.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; m.materials.append(k)
            s.S.collection.objects.link(bpy.data.objects.new('seat', m))
    def ready(ex, view):
        fn, pr, su, one, sit, tm, views = CLIPS[ex]; az, el = views[view]; s.roles(pr, su, one); seat(sit); s.studio(az)
        s.fit(az, el, [s.pose(fn(H, k)) for k in (0, .5, 1)], SIZE, margin=.09); return fn
    for job in jobs:
        kind, *a = job.split(':')
        if kind == 'map':
            seat(False); s.roles([], []); order = [m for m in st.mu.IDS]
            json.dump(order, open(out / 'ids.json', 'w'))
            v = s.pose(standing(H)); s.S.cycles.film_exposure = 1
            for name, az in (('front', 0), ('back', 180)):
                s.studio(az, floor=False); s.camera(az, 0, 6, (0, 0, .955), size=(720, 1200)); c = s.S.camera.data; c.type = 'ORTHO'; c.ortho_scale = 2.0
                s.S.render.resolution_percentage = 100; s.shot(out / f'map-{name}.png', 48); s.S.render.resolution_percentage = 200; s.ids(out / f'ids-{name}.png', order); s.S.render.resolution_percentage = 100
            s.S.camera.data.type = 'PERSP'
        elif kind == 'hero':
            az, el, look, dist, pr, su = HERO[a[0]]; seat(False); s.roles(pr, su); s.pose(standing(H, .34)); s.studio(az, floor=a[0] == 'full'); s.camera(az, el, dist, look, 60, (840, 840)); s.shot(out / f'hero-{a[0]}.png', 48)
        elif kind == 'stills':
            for ex in CLIPS:
                for view in CLIPS[ex][6]: fn = ready(ex, view); s.pose(fn(H, 1)); s.shot(out / 'x.png', 12); st.finish(out / 'x.png', out / f'still-{ex}-{view}.png')
        elif kind == 'clip':
            ex, view = a; fn = ready(ex, view); d = out / f'{ex}-{view}'; d.mkdir(exist_ok=True)
            for i in range(UNIQUE):
                if (d / f'{i:02}.png').exists(): continue
                t = i / (UNIQUE - 1); s.pose(fn(H, t * t * (3 - 2 * t))); s.shot(d / 'raw.png', 28); st.finish(d / 'raw.png', d / f'{i:02}.png')
        print('done', job, flush=True)


if __name__ == '__main__': main()
