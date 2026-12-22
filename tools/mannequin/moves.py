"""The movements. Each returns a pose for phase s: 0 start, 1 end of the lifting or lowering half."""
import numpy as np
from body import Pose, rot, between

L = np.linalg.norm
UP = np.array([0, 0, 1.])


def arms(p, dirs, bend=.06, twist=0):
    """Straight-ish arms along a direction per side."""
    for s, d in dirs.items():
        a, e, h = p.H[f'uarm.{s}'], p.H[f'farm.{s}'], p.H[f'hand.{s}']; reach = (L(e - a) + L(h - e)) * (1 - bend * .25)
        d = np.asarray(d, float); d = d / L(d); out = np.array([1 if s == 'L' else -1, 0, 0])
        p.limb(f'uarm.{s}', f'farm.{s}', f'hand.{s}', p.pos(f'uarm.{s}') + d * reach, out * .8 + np.array([0, .5, -.6]))


def feet(p, x, turn, y=None):
    """Planted feet: ankle x, turned out by `turn` degrees. Returns the ankle targets."""
    A = {}
    for s, g in (('L', 1), ('R', -1)):
        p.R[f'foot.{s}'] = rot(UP, g * turn); h = p.H[f'foot.{s}']; A[s] = np.array([g * x, h[1] if y is None else y, h[2]])
    return A


def hips_to(p, target_yz):
    """Moves the body so the hip joints sit at (y, z)."""
    h = p.pos('uleg.L'); p.root = p.root + np.array([0, target_yz[0] - h[1], target_yz[1] - h[2]])


def legs(p, A, pole):
    for s, g in (('L', 1), ('R', -1)):
        k = p.R[f'foot.{s}'].copy(); p.limb(f'uleg.{s}', f'lleg.{s}', f'foot.{s}', A[s], np.array([g * pole[0], pole[1], 0.])); p.R[f'foot.{s}'] = k


def squat(H, s):
    p = Pose(H); thigh, shin = L(H['lleg.L'] - H['uleg.L']), L(H['foot.L'] - H['lleg.L'])
    A = feet(p, .19, 14); a, b = np.radians(3 + 30 * s), np.radians(1 + 93 * s); lean = 3 + 38 * s
    p.R['pelvis'] = rot((1, 0, 0), lean * .97); p.turn('spine3', (1, 0, 0), -2 * s); p.turn('spine1', (1, 0, 0), -3 * s); p.turn('neck', (1, 0, 0), -14 * s); p.turn('head', (1, 0, 0), -14 * s)
    y, z = A['L'][1], A['L'][2]
    hips_to(p, (y - shin * np.sin(a) + thigh * np.sin(b), z + shin * np.cos(a) + thigh * np.cos(b) - .004))
    legs(p, A, (.42, -1)); r = np.radians(8 + 82 * s)
    arms(p, {'L': (.16 + .02 * s, -np.sin(r), -np.cos(r)), 'R': (-.16 - .02 * s, -np.sin(r), -np.cos(r))}); return p


def calf_raise(H, s):
    p = Pose(H); up = 34 * s; A = feet(p, .115, 6)
    for k, g in (('L', 1), ('R', -1)):          # the foot turns about the ball; the toes stay flat
        base = rot(UP, g * 6); ball = A[k] + base @ (H[f'toe.{k}'] - H[f'foot.{k}']); piv = np.array([ball[0], ball[1] - .012, -.012]); f = rot(base @ np.array([1., 0, 0]), up) @ base
        A[k] = piv + f @ (np.linalg.inv(base) @ (A[k] - piv)); p.R[f'foot.{k}'] = f; p.R[f'toe.{k}'] = base
    thigh, shin = L(H['lleg.L'] - H['uleg.L']), L(H['foot.L'] - H['lleg.L']); lean = np.radians(2.2 - 1.2 * s); y, z = A['L'][1:]
    dx = .115 - H['uleg.L'][0]; leg = (thigh + shin) * .9985; p.R['pelvis'] = rot((1, 0, 0), 1.5); hips_to(p, (y - leg * np.sin(lean) * .6, z + np.sqrt(leg**2 - dx**2) * np.cos(lean)))
    legs(p, A, (.10, -1)); arms(p, {'L': (.20, -.10, -1), 'R': (-.20, -.10, -1)}); return p


SEAT = .50


def knee_extension(H, s):
    p = Pose(H); thigh, shin = L(H['lleg.L'] - H['uleg.L']), L(H['foot.L'] - H['lleg.L']); hip = np.array([.17, SEAT + .085])
    p.R['pelvis'] = rot((1, 0, 0), -7); p.turn('spine2', (1, 0, 0), 4); p.turn('neck', (1, 0, 0), 5); p.turn('head', (1, 0, 0), 4); hips_to(p, hip)
    A = feet(p, .125, 4)
    for k, g in (('L', 1), ('R', -1)):
        q = p.pos(f'uleg.{k}'); knee = q + np.array([g * .012, -thigh, -.012]) / L([.012, thigh, .012]) * thigh; ang = np.radians(-4 + (88 * s if k == 'L' else 0))
        ank = knee + shin * np.array([0, -np.sin(ang), -np.cos(ang)]); keep = rot((1, 0, 0), -(np.degrees(ang) + 0)) @ p.R[f'foot.{k}'] if k == 'L' else p.R[f'foot.{k}']
        if k == 'R': ank = np.array([knee[0], knee[1] - .0 + .03, H['foot.R'][2]]); ank = knee + (ank - knee) / L(ank - knee) * shin
        p.limb(f'uleg.{k}', f'lleg.{k}', f'foot.{k}', ank, np.array([0, -.35, 1.]) if s > .5 or k == 'R' else np.array([0, -.6, 1.])); p.R[f'foot.{k}'] = keep
    for k, g in (('L', 1), ('R', -1)):          # hands rest on the seat edge
        p.limb(f'uarm.{k}', f'farm.{k}', f'hand.{k}', np.array([g * .285, .20, SEAT + .13]), np.array([g * .5, 1, 0])); p.R[f'hand.{k}'] = rot((1, 0, 0), 8) @ p.R[f'farm.{k}']
    return p
