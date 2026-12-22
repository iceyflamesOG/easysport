"""Builds the high-resolution mannequin: panels, grooves, helmet and shoes. Cached as an .npz."""
import numpy as np, bpy, sys
from pathlib import Path
import body, muscles as mu

HEAD_CUT, FOOT_CUT = 1.76, .07


def refine(V, F, W, levels):
    me = bpy.data.meshes.new('r'); me.from_pydata(V.tolist(), [], F)
    for k in range(W.shape[1]):
        a = me.attributes.new(f'w{k}', 'FLOAT', 'POINT'); a.data.foreach_set('value', W[:, k].astype('f'))
    o = bpy.data.objects.new('r', me); bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = levels
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    n = len(e.vertices); v = np.empty(n * 3, 'f'); e.vertices.foreach_get('co', v)
    w = np.empty((n, W.shape[1]), 'f')
    for k in range(W.shape[1]): c = np.empty(n, 'f'); e.attributes[f'w{k}'].data.foreach_get('value', c); w[:, k] = c
    q = np.empty(len(e.polygons) * 4, 'i'); e.polygons.foreach_get('vertices', q)
    bpy.data.objects.remove(o)
    return v.reshape(-1, 3).astype(float), q.reshape(-1, 4), w / w.sum(1, keepdims=True)


def normals(V, Q):
    n = np.cross(V[Q[:, 2]] - V[Q[:, 0]], V[Q[:, 3]] - V[Q[:, 1]]); N = np.zeros_like(V)
    for k in range(4): np.add.at(N, Q[:, k], n)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)


def drop(V, Q, keep):
    q = Q[keep[Q].all(1)]; u, inv = np.unique(q, return_inverse=True)
    return u, inv.reshape(-1, 4)


def smooth(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def build(root, levels=3):
    V, F, W, H, T = body.load(root)
    S = mu.seeds(V, F, H)
    v, q, w = refine(V, F, W, levels)
    N = normals(v, q)
    M = v.copy(); M[:, 0] = np.abs(M[:, 0])                        # label on the left half, mirrored
    lab, gap = mu.label(M, S, w[:, [i for i, j in enumerate(body.JOINTS) if j[:4] == 'uarm']].sum(1))
    hand = w[:, [i for i, j in enumerate(body.JOINTS) if j[:4] == 'hand' or (j[0] == 'f' and j[1].isdigit())]].sum(1) > .5
    lab[hand] = mu.NAMES.index('hand'); gap[hand] = .02
    kind = np.array(mu.MUSCLE)[lab]
    mid = np.abs(v[:, 0]) * 2                                       # centre line between left and right panels
    centre = np.isin(kind, ['abs', 'chest', 'traps', 'erectors', 'glutes']); g = np.where(centre, np.minimum(gap, mid), gap)
    soft = np.isin(kind, ['base', 'shorts']); hard = ~soft & ~hand
    seam = np.exp(-(g / .0042) ** 2)
    v = v + N * (np.where(hard, .0065 * smooth(g, .001, .022) - .0035 * seam, np.where(soft, -.002, 0)))[:, None]
    up = smooth(v[:, 2], 1.655, 1.70) * (np.abs(v[:, 0]) < .1)          # the neck stays a plain column, so no chin shows under the helmet
    c = np.array([0, -.030]); d = v[:, :2] - c; rr = np.linalg.norm(d, axis=1); cap = np.minimum(rr, .058); v[:, :2] = np.where(up[:, None] > 0, c + d * ((1 - up) + up * cap / np.maximum(rr, 1e-6))[:, None], v[:, :2])
    keep = (v[:, 2] < HEAD_CUT) & ~((v[:, 2] < FOOT_CUT) & (np.abs(v[:, 0]) > .1))
    u, q = drop(v, q, keep)
    return dict(V=v[u], Q=q, W=w[u], lab=lab[u], seam=np.where(hand[u], 0, seam[u]), H=H, T=T, low=(V, F, W))
