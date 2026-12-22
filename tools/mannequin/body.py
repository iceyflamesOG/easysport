"""Loads the CC0 MakeHuman/MPFB2 base body, shapes it into an athletic build and skins it.

Everything is numpy, in metres, Blender axes: x to the figure's left, -y forward, z up.
Source data: the `data/mpfb2` folder of the PyPI package `anny` (MPFB2 assets, CC0 1.0).
"""
import gzip, json, re
import numpy as np
from pathlib import Path

SHAPE = {  # target file: amount
    'macrodetails/caucasian-male-young': 1, 'macrodetails/universal-male-young-maxmuscle-averageweight': .72,
    'macrodetails/universal-male-young-averagemuscle-averageweight': .28,
    'macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions': .8,
    'macrodetails/height/male-young-maxmuscle-averageweight-maxheight': .25,
    'torso/torso-vshape-incr': .35, 'torso/torso-muscle-pectoral-incr': .45, 'torso/torso-muscle-dorsi-incr': .35,
    'arms/{s}-upperarm-shoulder-muscle-incr': .35, 'arms/{s}-upperarm-muscle-incr': .25, 'arms/{s}-lowerarm-muscle-incr': .2,
    'legs/{s}-upperleg-muscle-incr': .25, 'legs/{s}-lowerleg-muscle-incr': .3,
}

# MPFB bones that move together here -> one joint of ours
MERGE = [(r'^(root|spine05|pelvis\..)$', 'pelvis'), (r'^spine04$', 'spine4'), (r'^spine03$', 'spine3'), (r'^(spine02|breast\..)$', 'spine2'), (r'^spine01$', 'spine1'),
         (r'^neck0.$', 'neck'), (r'^(clavicle|shoulder01)\.(.)$', r'clav.\2'), (r'^upperarm0.\.(.)$', r'uarm.\1'), (r'^lowerarm01\.(.)$', r'farm.\1'), (r'^lowerarm02\.(.)$', r'farm2.\1'),
         (r'^(wrist|metacarpal.)\.(.)$', r'hand.\2'), (r'^finger(\d)-(\d)\.(.)$', r'f\1\2.\3'), (r'^upperleg0.\.(.)$', r'uleg.\1'), (r'^lowerleg0.\.(.)$', r'lleg.\1'),
         (r'^foot\.(.)$', r'foot.\1'), (r'^toe.*\.(.)$', r'toe.\1')]
PARENT = {'spine4': 'pelvis', 'spine3': 'spine4', 'spine2': 'spine3', 'spine1': 'spine2', 'neck': 'spine1', 'head': 'neck'}
for s in 'LR':
    PARENT |= {f'clav.{s}': 'spine1', f'uarm.{s}': f'clav.{s}', f'farm.{s}': f'uarm.{s}', f'farm2.{s}': f'farm.{s}', f'hand.{s}': f'farm2.{s}',
               f'uleg.{s}': 'pelvis', f'lleg.{s}': f'uleg.{s}', f'foot.{s}': f'lleg.{s}', f'toe.{s}': f'foot.{s}'}
    for i in range(1, 6):
        for j in range(1, 4): PARENT[f'f{i}{j}.{s}'] = f'f{i}{j-1}.{s}' if j > 1 else f'hand.{s}'
JOINTS = ['pelvis'] + list(PARENT)


def ours(bone):
    for p, r in MERGE:
        if re.match(p, bone): return re.sub(p, r, bone)
    return 'head'


def load(root):
    root = Path(root)
    V, F, group = [], [], None
    for l in open(root / '3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): group = l.split()[1]
        elif l.startswith('f ') and group == 'body': F.append([int(x.split('/')[0]) - 1 for x in l.split()[1:]])
    V = np.array(V)
    for name, k in SHAPE.items():
        for n in ([name.format(s='l'), name.format(s='r')] if '{s}' in name else [name]):
            p = root / 'targets' / (n + '.target.gz')
            if not p.exists(): raise FileNotFoundError(p)
            for l in gzip.open(p, 'rt'):
                if l.strip() and l[0] != '#':
                    i, *d = l.split(); V[int(i)] += k * np.array([float(x) for x in d])
    V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1) * .1
    G = json.load(open(root / 'mesh_metadata/basemesh_vertex_groups.json'))
    def verts(g):
        r = G[g]; out = []
        for a in r: out += range(a[0], a[1] + 1) if isinstance(a, list) else [a]
        return out
    rig = json.load(open(root / 'rigs/standard/rig.default.json'))
    def at(e):
        if 'cube_name' in e: return V[verts(e['cube_name'])].mean(0)
        if 'vertex_index' in e: return V[e['vertex_index']]
        return V[e['vertex_indices']].mean(0)
    H, T = {}, {}
    for b, d in rig.items():
        j = ours(b)
        if j == 'head' and b != 'head': continue
        h, t = at(d['head']), at(d['tail'])
        first = {'pelvis': 'root', 'neck': 'neck01'}.get(j)
        if first and b != first: continue
        if re.match(r'(shoulder01|upperarm02|upperleg02|lowerleg02|metacarpal|toe[2-5]|toe1-2|breast)', b):
            T[j] = t if not re.match(r'(metacarpal|toe|breast)', b) else T.get(j, t)
            continue
        H[j] = h; T.setdefault(j, t)
    W = np.zeros((len(V), len(JOINTS)))
    for b, L in json.load(open(root / 'rigs/standard/weights.default.json'))['weights'].items():
        k = JOINTS.index(ours(b))
        for i, w in L: W[i, k] += w
    used = np.unique(np.concatenate([np.array(f) for f in F])); remap = -np.ones(len(V), int); remap[used] = range(len(used))
    W = W[used]; W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    F = [[int(remap[i]) for i in f] for f in F]
    V = V[used]; low = V[:, 2].min(); V[:, 2] -= low
    H = {k: v - [0, 0, low] for k, v in H.items()}; T = {k: v - [0, 0, low] for k, v in T.items()}
    return V, F, W, H, T


# ---------- posing: world matrices from per-joint rotations about each joint's rest position
def rot(axis, deg):
    a = np.asarray(axis, float); a = a / np.linalg.norm(a); t = np.radians(deg); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K


def between(a, b):
    """Smallest rotation taking direction a to direction b."""
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); c = np.cross(a, b); s = np.linalg.norm(c)
    if s < 1e-9: return np.eye(3)
    return rot(c, np.degrees(np.arctan2(s, a @ b)))


class Pose:
    """World rotation per joint; children follow their parent unless set."""
    def __init__(self, H): self.H = H; self.R = {}; self.root = np.zeros(3)
    def world(self, j):
        if j in self.R: return self.R[j]
        return self.world(PARENT[j]) if j in PARENT else np.eye(3)
    def pos(self, j):
        if j not in PARENT: return self.H[j] + self.root
        p = PARENT[j]; return self.pos(p) + self.world(p) @ (self.H[j] - self.H[p])
    def turn(self, j, axis, deg): self.R[j] = rot(axis, deg) @ self.world(j); return self  # about a world axis, on top of the current rotation
    def matrices(self):
        M = np.zeros((len(JOINTS), 4, 4))
        for i, j in enumerate(JOINTS):
            r = self.world(j); M[i, :3, :3] = r; M[i, :3, 3] = self.pos(j) - r @ self.H[j]; M[i, 3, 3] = 1
        return M
    def limb(self, a, b, end, target, pole):
        """Two-bone IK: joints a, b reach `end`'s rest position to `target`, bending towards `pole`. Keeps both segment lengths."""
        A = self.pos(a); u = self.H[b] - self.H[a]; l = self.H[end] - self.H[b]; L1, L2 = np.linalg.norm(u), np.linalg.norm(l)
        d = target - A; D = np.linalg.norm(d); D = min(D, (L1 + L2) * .9995); d = d / np.linalg.norm(d)
        p = pole - (pole @ d) * d; p = p / np.linalg.norm(p)
        c = (L1**2 + D**2 - L2**2) / (2 * L1 * D); B = A + d * L1 * c + p * L1 * np.sqrt(max(0, 1 - c * c)); E = A + d * D
        # carry the bend plane too, so knees and elbows hinge rather than twist
        def frame(x, side): x = x / np.linalg.norm(x); z = side - (side @ x) * x; z /= np.linalg.norm(z); return np.stack([x, np.cross(z, x), z], 1)
        side = np.cross(d, p); rest_side = np.cross(u + l, REST_POLE[a[:4]]) if a[:4] in REST_POLE else side
        self.R[a] = frame(B - A, side) @ frame(u, rest_side).T; self.R[b] = frame(E - B, side) @ frame(l, rest_side).T
        return self


REST_POLE = {'uleg': np.array([0, -1., 0]), 'uarm': np.array([0, 1., 0])}


def skin(V, N, W, M):
    """Dual-quaternion skinning (keeps volume at deep knee and elbow bends)."""
    n = len(M); Q = np.zeros((n, 4)); D = np.zeros((n, 4))
    for i, m in enumerate(M):
        r = m[:3, :3]; K = np.array([[r[0,0]-r[1,1]-r[2,2], 0, 0, 0], [r[0,1]+r[1,0], r[1,1]-r[0,0]-r[2,2], 0, 0], [r[0,2]+r[2,0], r[1,2]+r[2,1], r[2,2]-r[0,0]-r[1,1], 0],
                                     [r[2,1]-r[1,2], r[0,2]-r[2,0], r[1,0]-r[0,1], r[0,0]+r[1,1]+r[2,2]]]) / 3
        w, v = np.linalg.eigh(K); x, y, z, s = v[:, -1]; q = np.array([s, x, y, z]); q = q if s >= 0 else -q
        t = m[:3, 3]; Q[i] = q
        D[i] = .5 * np.array([-t @ q[1:], *(t * q[0] + np.cross(t, q[1:]))])
    piv = W.argmax(1); sign = np.sign((Q[piv][:, None] * Q[None]).sum(2)); sign[sign == 0] = 1; w = W * sign
    q = w @ Q; d = w @ D; k = np.linalg.norm(q, axis=1, keepdims=True); q /= k; d /= k
    s, v = q[:, :1], q[:, 1:]; ds, dv = d[:, :1], d[:, 1:]
    r = lambda p: p + 2 * np.cross(v, np.cross(v, p) + s * p)
    return r(V) + 2 * (s * dv - ds * v + np.cross(v, dv)), r(N)
