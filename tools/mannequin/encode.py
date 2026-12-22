"""Builds the clips, posters and manifest from the rendered frames. Usage: python encode.py <work folder> <repo folder>
Each frame is one pose; the timeline below turns the poses into a full repetition with its return and two short holds."""
import sys, json, subprocess, hashlib, tempfile
from pathlib import Path
from PIL import Image

work, repo = Path(sys.argv[1]), Path(sys.argv[2]); out = repo / 'media'; FPS, UNIQUE = 24, 30
CLIPS = {  # exercise: seconds (there, hold, back, hold), {view: label}, poster pose
    'bodyweight-squat': ((1.6, .25, 1.15, .35), {'front': 'Front', 'back': 'Back'}, 29),
    'bodyweight-calf-raise': ((1.0, .55, 1.35, .35), {'back': 'Back', 'side': 'Side'}, 29),
    'seated-knee-extension': ((1.1, .6, 1.5, .35), {'front': 'Front', 'side': 'Side'}, 29),
}
MODEL = {'work': 'Original render of our own mannequin', 'made_with': 'tools/mannequin (Blender Cycles)', 'license': 'Same as this app; no third-party pictures or footage',
         'base_body': 'MakeHuman / MPFB2 base mesh and joint weights, CC0 1.0 (Data Collection AB, Joel Palmius, Jonas Hauquier)', 'attribution': 'Not required. Credited here by choice.'}
def timeline(t):
    a, h, b, r = (round(x * FPS) for x in t); up = [round(i / (a - 1) * (UNIQUE - 1)) for i in range(a)]; dn = [round((1 - i / (b - 1)) * (UNIQUE - 1)) for i in range(b)]
    return up + [UNIQUE - 1] * h + dn + [0] * r
media, manifest = {}, {}
for ex, (t, views, pose) in CLIPS.items():
    L = []
    for v, name in views.items():
        d = work / f'{ex}-{v}'
        if len(list(d.glob('[0-9][0-9].png'))) < UNIQUE: print('not rendered yet:', d.name); continue
        seq = timeline(t); mp4, jpg = out / f'{ex}-{v}.mp4', out / f'{ex}-{v}.webp'
        with tempfile.TemporaryDirectory() as tmp:
            for i, k in enumerate(seq): (Path(tmp) / f'{i:04}.png').symlink_to((d / f'{k:02}.png').resolve())
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{tmp}/%04d.png', '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-tune', 'animation', '-crf', '22', '-pix_fmt', 'yuv420p', '-g', '12', '-movflags', '+faststart', '-an', str(mp4)], check=True)
        Image.open(d / f'{pose:02}.png').convert('RGB').save(jpg, quality=80, method=6)
        L.append({'view': v, 'label': name, 'video': mp4.name, 'poster': jpg.name, 'seconds': round(len(seq) / FPS, 2), 'bytes': mp4.stat().st_size})
        manifest.setdefault(ex, []).append({**L[-1], 'poster_bytes': jpg.stat().st_size, 'sha256': hashlib.sha256(mp4.read_bytes()).hexdigest(), 'review': 'Awaiting review by a qualified coach or physiotherapist'})
    if L: media[ex] = {'views': L}
for p in sorted(work.glob('hero-*.png')):
    im = Image.open(p).convert('RGBA'); im.crop(im.getbbox()).save(out / f'{p.stem}.webp', quality=80, method=6)
json.dump({'provenance': MODEL, 'exercises': manifest, 'pictures': sorted(f.name for f in out.glob('*.webp') if not any(f.name.startswith(e) for e in CLIPS))}, open(out / 'manifest.json', 'w'), indent=1)
(repo / 'media.js').write_text('// Made by tools/mannequin/encode.py. Which exercises have a demonstration; details and licences are in media/manifest.json\nconst MEDIA = ' + json.dumps(media, indent=1) + ';\nconst HEROES = ' + json.dumps(sorted(f.stem[5:] for f in out.glob('hero-*.webp'))) + '; // pictures for the workout card\n')
print({k: [(v['video'], v['bytes'] // 1024, v['seconds']) for v in m['views']] for k, m in media.items()})
