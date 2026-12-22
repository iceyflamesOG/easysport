"""Original helmet, shoes and stool, built from simple shapes."""
import numpy as np, bpy
from figure import normals, smooth
import body


def grid(n, m, close=True):
    q = []
    for i in range(n - 1):
        for j in range(m): q.append([i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j])
    return np.array(q)


def helmet(H):
    """Sphere shaped into a closed helmet: rounded skull, tapered jaw, inset dark visor, ear discs. kind: 0 shell, 1 visor, 2 dark trim"""
    n, m = 180, 260; th = np.linspace(.0005, np.pi - .0005, n); ph = np.linspace(0, 2 * np.pi, m, endpoint=False)
    t, p = np.meshgrid(th, ph, indexing='ij'); d = np.stack([np.sin(t) * np.sin(p), -np.sin(t) * np.cos(p), np.cos(t)], -1).reshape(-1, 3)
    x, y, z = d.T; r = np.array([.092, .112, .124]); v = d * r
    low = smooth(-z, .05, .95)
    v[:, 0] *= 1 - .34 * low; front = smooth(-y, -.3, .7); v[:, 1] *= 1 - .16 * low * (1 - front); v[:, 1] -= .016 * low * front; v[:, 2] *= np.where(z < 0, 1.02, 1)
    # visor: a band across the eyes that narrows to the sides
    az = np.degrees(np.arctan2(x, -y)); h = v[:, 2]; top = .036 - .010 * (np.abs(az) / 80) ** 2; bot = -.038 + .030 * (np.abs(az) / 74) ** 2.2 + .012 * np.exp(-(az / 12) ** 2) * 0
    e = np.minimum.reduce([top - h, h - bot, (74 - np.abs(az)) * .0016]); inside = e > 0
    seam = np.exp(-(e / .0028) ** 2)
    jaw = np.exp(-((h + .052 - .010 * np.cos(np.radians(az))) / .0022) ** 2) * (np.abs(az) < 105) * .8          # jaw line
    mid = np.exp(-(x * .1 / .0016) ** 2) * (h > .05) * .5                                                        # crown line
    N = d / r; N /= np.linalg.norm(N, axis=1, keepdims=True)
    v = v - N * (np.where(inside, .0045 * smooth(e, 0, .006), 0) + .003 * seam + .002 * jaw + .001 * mid)[:, None]
    kind = np.where(inside, 1, 0); dark = np.maximum(np.maximum(seam * ~inside, jaw), mid)
    parts = [(v, grid(n, m), kind, dark)]
    for s in (-1, 1):  # ear discs
        a = np.linspace(0, 2 * np.pi, 72, endpoint=False); prof = [(.0, .012), (.013, .012), (.0145, .009), (.017, .009), (.0185, .0135), (.027, .0125), (.030, .008), (.031, -.012)]
        vv = np.concatenate([np.stack([np.full(72, s * (.0815 + b)), .004 + (rr + 1e-5) * np.cos(a), -.012 + (rr + 1e-5) * np.sin(a)], 1) for rr, b in prof])
        qq = grid(len(prof), 72); qq = qq if s < 0 else qq[:, ::-1]
        parts.append((vv, qq, np.zeros(len(vv), int), np.repeat([0, 0, 1, 1, 0, 0, .3, 1], 72).astype(float)))
    V = []; Q = []; K = []; D = []; o = 0
    for a, b, c, e in parts: V.append(a); Q.append(b + o); K.append(c); D.append(e); o += len(a)
    return np.concatenate(V) + [0, -.046, 1.812], np.concatenate(Q), np.concatenate(K), np.concatenate(D)


def shoe(V, W, H, side='L'):
    """A plain trainer around the foot: hull of the foot, rounded, with a flat sole. kind: 0 upper, 1 sole, 2 dark collar"""
    f = W[:, body.JOINTS.index(f'foot.{side}')] + W[:, body.JOINTS.index(f'toe.{side}')]
    P = V[(f > .5) & (V[:, 2] < .115)]; c = P.mean(0); P = c + (P - c) * [1.10, 1.05, 1.06]; P[:, 2] = np.maximum(P[:, 2], 0)
    lo = P[P[:, 2] < .05]; P = np.concatenate([P, lo * [1, 1, 0] + [0, 0, -.012]])
    me = bpy.data.meshes.new('s'); me.from_pydata(P.tolist(), [], []); ob = bpy.data.objects.new('s', me); bpy.context.scene.collection.objects.link(ob)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); r = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=list({g for g in r['geom_interior'] + r['geom_unused'] if isinstance(g, bmesh.types.BMVert)}), context='VERTS'); bm.to_mesh(me); bm.free()
    m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .003
    m = ob.modifiers.new('m', 'SMOOTH'); m.factor = .5; m.iterations = 9
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); n = len(e.vertices); v = np.empty(n * 3, 'f'); e.vertices.foreach_get('co', v); v = v.reshape(-1, 3).astype(float)
    q = np.array([list(p.vertices) if len(p.vertices) == 4 else list(p.vertices) + [p.vertices[-1]] for p in e.polygons]); bpy.data.objects.remove(ob)
    N = normals(v, q); y0, y1 = v[:, 1].min(), v[:, 1].max(); u = (v[:, 1] - y0) / (y1 - y0)                      # u: 0 toe, 1 heel
    v[:, 2] = np.where(v[:, 2] < -.006, -.012, v[:, 2])                                                        # flat, grounded sole
    line = .016 + .012 * smooth(u, .55, 1); sole = v[:, 2] < line; seam = np.exp(-((v[:, 2] - line) / .0022) ** 2)
    top = v[:, 2] > .098 + .010 * u
    lace = (np.abs(((u * 26) % 1) - .5) < .17) & (u > .36) & (u < .60) & (N[:, 2] > .62)
    cap = np.exp(-((u - .17 - .03 * (np.abs(N[:, 0]))) / .010) ** 2) * ~sole * .6
    v = v + N * (np.where(sole, .003, 0) - .0018 * seam + .002 * lace)[:, None]; v[:, 2] = np.maximum(v[:, 2], -.012)
    keep_dark = np.maximum(np.maximum(seam, cap), lace * .35)
    b = H[f'toe.{side}'][1]; w = np.zeros((len(v), len(body.JOINTS))); k = smooth(-v[:, 1], -b - .02, -b + .022)
    w[:, body.JOINTS.index(f'toe.{side}')] = k; w[:, body.JOINTS.index(f'foot.{side}')] = 1 - k
    return v, q, np.where(top, 2, np.where(sole, 1, 0)), keep_dark, w


def box(x0, x1, y0, y1, z0, z1, r=.02, seg=6):
    me = bpy.data.meshes.new('box'); import bmesh; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = ((x0 + x1) / 2 + v.co.x * (x1 - x0), (y0 + y1) / 2 + v.co.y * (y1 - y0), (z0 + z1) / 2 + v.co.z * (z1 - z0))
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=r, segments=seg, affect='EDGES', profile=.5); bm.to_mesh(me); bm.free(); me.shade_smooth(); return me
