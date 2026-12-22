"""Original muscle-region map for the mannequin.

Every panel is a line that follows the muscle from origin to insertion, placed on the body surface.
A surface point belongs to the closest line, which gives natural, fibre-aligned borders.
Limb points are (t along the bone, angle): 0 front, 90 outer side, 180 back, -90 inner side.
Torso points are (x, height, side f/b/s). Only the figure's left side is written; the right is mirrored.
"""
import numpy as np

# panel: (muscle id, reach, where, points). reach (m) widens or narrows a panel against its neighbours
PANELS = {
    # torso, front
    'pec_up':   ('chest', .012, 'T', [(.035, 1.545, 'f'), (.10, 1.548, 'f'), (.165, 1.54, 'f')]),
    'pec_low':  ('chest', .020, 'T', [(.04, 1.468, 'f'), (.10, 1.462, 'f'), (.155, 1.49, 'f')]),
    'abs1':     ('abs', .004, 'T', [(.022, 1.372, 'f'), (.05, 1.365, 'f')]),
    'abs2':     ('abs', .004, 'T', [(.022, 1.302, 'f'), (.052, 1.302, 'f')]),
    'abs3':     ('abs', .004, 'T', [(.022, 1.232, 'f'), (.052, 1.235, 'f')]),
    'abs4':     ('abs', .004, 'T', [(.022, 1.165, 'f'), (.045, 1.17, 'f'), (.022, 1.09, 'f')]),
    'obl_f':    ('obliques', .008, 'T', [(.115, 1.27, 'f'), (.118, 1.20, 'f'), (.09, 1.125, 'f')]),
    'obl_s':    ('obliques', .004, 'T', [(1.255, 0, 's'), (1.17, 0, 's')]),
    'serr1':    ('serratus', 0, 'T', [(1.40, -20, 's'), (1.375, -48, 's')]),
    'serr2':    ('serratus', 0, 'T', [(1.35, -14, 's'), (1.325, -46, 's')]),
    'shorts_f': ('shorts', .012, 'T', [(.0, .985, 'f'), (.05, 1.02, 'f'), (.10, 1.05, 'f')]),
    # torso, back
    'trap_up':  ('traps', .010, 'T', [(.03, 1.65, 'b'), (.075, 1.615, 'b'), (.15, 1.585, 'b')]),
    'trap_mid': ('traps', .010, 'T', [(.025, 1.56, 'b'), (.07, 1.535, 'b')]),
    'trap_low': ('traps', .002, 'T', [(.02, 1.49, 'b'), (.018, 1.36, 'b')]),
    'infra':    ('upper-back', .008, 'T', [(.085, 1.475, 'b'), (.155, 1.50, 'b')]),
    'teres':    ('upper-back', .000, 'T', [(.12, 1.425, 'b'), (.18, 1.455, 'b')]),
    'lat':      ('lats', .018, 'T', [(.175, 1.40, 'b'), (.12, 1.34, 'b'), (.075, 1.25, 'b')]),
    'lat_s':    ('lats', .012, 'T', [(1.42, 25, 's'), (1.33, 28, 's')]),
    'erec':     ('erectors', .004, 'T', [(.032, 1.28, 'b'), (.034, 1.13, 'b')]),
    'glute':    ('glutes', .040, 'T', [(.055, 1.055, 'b'), (.085, 1.01, 'b'), (.105, .95, 'b')]),
    'glute_med':('abductors', .012, 'T', [(1.115, 22, 's'), (1.07, 10, 's')]),
    'tfl':      ('abductors', .000, 'uleg', [(.02, 50), (.13, 55)]),
    # neck
    'neck_f':   ('base', .0, 'T', [(.0, 1.70, 'f'), (.0, 1.61, 'f')]),
    'neck_s':   ('base', .0, 'N', [(1.70, 90), (1.66, 80)]),
    'neck_b':   ('base', .0, 'T', [(.0, 1.76, 'b'), (.0, 1.72, 'b')]),
    # shoulder and arm
    'delt_f':   ('delts-front', .010, 'uarm', [(.02, 25), (.18, 15), (.34, 40)]),
    'delt_s':   ('delts-side', .008, 'uarm', [(-.02, 90), (.18, 90), (.42, 85)]),
    'delt_r':   ('delts-rear', .010, 'uarm', [(.02, 155), (.18, 160), (.34, 130)]),
    'biceps':   ('biceps', .014, 'uarm', [(.42, -5), (.65, -5), (.86, -5)]),
    'brach':    ('biceps', .000, 'uarm', [(.62, 68), (.90, 60)]),
    'tri_lat':  ('triceps', .008, 'uarm', [(.42, 150), (.66, 140)]),
    'tri_long': ('triceps', .012, 'uarm', [(.36, 205), (.55, 215), (.76, 210)]),
    'tri_ten':  ('triceps', -.004, 'uarm', [(.80, 172), (.90, 175)]),
    'armpit':   ('base', .0, 'uarm', [(.18, -75), (.26, -90)]),
    'elbow_f':  ('base', -.004, 'uarm', [(1.0, 0), (1.0, -60)]),
    'elbow_b':  ('bone', .002, 'uarm', [(1.02, 180)]),
    'brachrad': ('forearms', .008, 'farm', [(.10, 55), (.40, 40), (.62, 40)]),
    'flexors':  ('forearms', .008, 'farm', [(.12, -60), (.40, -65), (.66, -60)]),
    'extens':   ('forearms', .008, 'farm', [(.14, 150), (.42, 150), (.66, 150)]),
    'wrist':    ('base', .0, 'farm', [(.93, 0), (.93, 90), (.93, 180), (.93, -90)]),
    # thigh
    'rec_fem':  ('quads', .010, 'uleg', [(.16, 12), (.45, 6), (.78, 2)]),
    'vast_lat': ('quads', .012, 'uleg', [(.28, 68), (.55, 62), (.82, 48)]),
    'vast_med': ('quads', .010, 'uleg', [(.62, -48), (.80, -52), (.90, -45)]),
    'adduct':   ('adductors', .012, 'uleg', [(.10, -62), (.26, -80), (.50, -88)]),
    'bic_fem':  ('hamstrings', .012, 'uleg', [(.34, 150), (.60, 148), (.88, 138)]),
    'semis':    ('hamstrings', .012, 'uleg', [(.34, 205), (.60, 212), (.88, 222)]),
    'knee':     ('bone', .008, 'uleg', [(.985, 0), (1.03, 0)]),
    'knee_o':   ('bone', -.004, 'uleg', [(.99, 85), (.99, -85)]),
    'knee_b':   ('base', -.002, 'uleg', [(.985, 180), (1.01, 180)]),
    # lower leg
    'gastr_m':  ('calves', .012, 'lleg', [(.09, 205), (.24, 215), (.40, 215)]),
    'gastr_l':  ('calves', .010, 'lleg', [(.09, 155), (.24, 148), (.37, 148)]),
    'soleus_l': ('calves', .000, 'lleg', [(.44, 118), (.66, 128)]),
    'soleus_m': ('calves', .000, 'lleg', [(.48, 242), (.66, 232)]),
    'achilles': ('bone', -.004, 'lleg', [(.60, 180), (.90, 180)]),
    'tib_ant':  ('shins', .006, 'lleg', [(.13, 28), (.40, 20), (.72, 8)]),
    'peron':    ('shins', .000, 'lleg', [(.16, 80), (.50, 78), (.78, 85)]),
    'shin':     ('bone', -.002, 'lleg', [(.10, -28), (.45, -38), (.85, -30)]),
    'hand':     ('hand', .02, 'H', []),
}
NAMES = list(PANELS)
MUSCLE = [PANELS[p][0] for p in NAMES]
IDS = [m for m in dict.fromkeys(MUSCLE) if m not in ('base', 'bone', 'hand', 'shorts')]


def seeds(V, F, H):
    """Panel lines on the surface: list of (panel index, points, reach) for the left side."""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromPolygons([tuple(v) for v in V], F)
    def out(o, d):  # farthest hit within 0.25 m along d, seen from outside
        o = np.asarray(o, float); d = np.asarray(d, float) / np.linalg.norm(d)
        p, *_ = tree.ray_cast(Vector(o), Vector(d), .28)
        return np.array(p) if p else o
    ax = {'uleg': ('uleg.L', 'lleg.L'), 'lleg': ('lleg.L', 'foot.L'), 'uarm': ('uarm.L', 'farm.L'), 'farm': ('farm.L', 'hand.L')}
    res = []
    for i, n in enumerate(NAMES):
        m, reach, where, P = PANELS[n]; L = []
        for q in P:
            if where == 'T' and q[2] in 'fb':
                s = -1 if q[2] == 'f' else 1; o = np.array([q[0], s * .4, q[1]])
                p, *_ = tree.ray_cast(Vector(o), Vector((0, -s, 0)), .8); L.append(np.array(p) if p else np.array([q[0], 0, q[1]]))
            elif where == 'T':  # side of the trunk: height, degrees towards the back
                a = np.radians(q[1]); L.append(out([.02, 0, q[0]], [np.cos(a), np.sin(a), 0]))
            elif where == 'N':
                a = np.radians(q[1]); L.append(out([0, -.01, q[0]], [np.sin(a), -np.cos(a), 0]))
            else:
                a, b = H[ax[where][0]], H[ax[where][1]]; u = b - a; o = a + u * q[0]; u = u / np.linalg.norm(u)
                f = np.array([0, -1., 0]); f -= (f @ u) * u; f /= np.linalg.norm(f); s = np.cross(f, u); s = s if s[0] + s[2] > 0 else -s
                t = np.radians(q[1]); L.append(out(o, f * np.cos(t) + s * np.sin(t)))
        res.append((i, np.array(L), reach))
    return res


def label(V, S, arm):
    """For points on the left half: best panel and the margin to the runner-up (m). `arm`: how much each point moves with the arm."""
    D = np.full((len(V), len(S)), 9.)
    for i, L, reach in S:
        if not len(L): continue
        if len(L) == 1: D[:, i] = np.linalg.norm(V - L[0], axis=1) - reach; continue
        for a, b in zip(L[:-1], L[1:]):
            u = b - a; t = np.clip(((V - a) @ u) / (u @ u), 0, 1)[:, None]
            D[:, i] = np.minimum(D[:, i], np.linalg.norm(V - a - t * u, axis=1) - reach)
    k = NAMES.index('armpit'); D[:, k] += .25 * np.clip(.55 - arm, 0, 1)     # the armpit joint never claims the flank
    o = np.argsort(D, 1)[:, :2]; r = np.arange(len(V))
    return o[:, 0], D[r, o[:, 1]] - D[r, o[:, 0]]
