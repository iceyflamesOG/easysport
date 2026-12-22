"""Scene, materials, lights and the function that puts the mannequin in a pose."""
import numpy as np, bpy, math
from mathutils import Vector
import body, figure, parts, muscles as mu

lin = lambda h: tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
CORAL, AMBER = lin('#FF4655'), lin('#FFA33C')
SILVER = (.42, .435, .46); DARK = (.018, .019, .022); BONE = (.54, .555, .58)


class Studio:
    def __init__(self, root, levels=3):
        bpy.ops.wm.read_factory_settings(use_empty=True); self.S = S = bpy.context.scene
        f = figure.build(root, levels); self.H, self.T = f['H'], f['T']; LV, LF, LW = f['low']
        V, Q, W, C, R, Seam = [f['V']], [f['Q']], [f['W']], [f['lab']], [], [f['seam']]
        o = len(V[0]); self.nbody = o
        extra = []                                                       # fixed colours for the added parts
        hv, hq, hk, hd = parts.helmet(self.H); hw = np.zeros((len(hv), len(body.JOINTS))); hw[:, body.JOINTS.index('head')] = 1
        for v, q, k, d, w, pal in [(hv, hq, hk, hd, hw, 'helmet')] + [(*parts.shoe(LV, LW, self.H, s), 'shoe') for s in 'LR']:
            V.append(v); Q.append(q + o); W.append(w); o += len(v)
            c = np.tile(BONE, (len(v), 1)); rough = np.full(len(v), .32 if pal == 'helmet' else .62)
            if pal == 'helmet': c[k == 1] = (.006, .007, .009); rough[k == 1] = .08
            else: c[:] = (.46, .47, .49); c[k == 1] = (.70, .71, .73); c[k == 2] = DARK
            c = c * (1 - .9 * d[:, None]); extra.append(np.c_[c, rough])
        self.V = np.concatenate(V); self.Q = np.concatenate(Q); self.W = np.concatenate(W).astype('f'); self.lab = f['lab']; self.seam = f['seam']; self.extra = np.concatenate(extra)
        me = self.me = bpy.data.meshes.new('fig'); me.from_pydata(self.V.tolist(), [], self.Q.tolist()); me.shade_smooth()
        for n, t in (('col', 'FLOAT_COLOR'), ('rest', 'FLOAT_VECTOR'), ('sup', 'FLOAT')): me.attributes.new(n, t, 'POINT')
        me.attributes['rest'].data.foreach_set('vector', self.V.astype('f').ravel())
        self.fig = bpy.data.objects.new('fig', me); S.collection.objects.link(self.fig); me.materials.append(self.skin_material())
        S.render.engine = 'CYCLES'; S.cycles.use_denoising = True; S.cycles.samples = 40; S.cycles.max_bounces = 4; S.view_settings.view_transform = 'Standard'; S.render.use_persistent_data = True; S.render.film_transparent = True; S.render.image_settings.color_mode = 'RGBA'
        S.world = bpy.data.worlds.new('w'); bg = S.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.32, .36, .44, 1); bg.inputs[1].default_value = .16
        self.roles([], [])

    def skin_material(self):
        m = bpy.data.materials.new('skin'); t = m.node_tree; N, L = t.nodes, t.links; b = N['Principled BSDF']
        c = N.new('ShaderNodeAttribute'); c.attribute_name = 'col'; s = N.new('ShaderNodeAttribute'); s.attribute_name = 'sup'; r = N.new('ShaderNodeAttribute'); r.attribute_name = 'rest'
        w = N.new('ShaderNodeTexWave'); w.bands_direction = 'DIAGONAL'; w.inputs['Scale'].default_value = 24; L.new(r.outputs['Vector'], w.inputs['Vector'])
        ramp = N.new('ShaderNodeMapRange'); ramp.inputs[1].default_value = .62; ramp.inputs[2].default_value = .78; ramp.inputs[3].default_value = 0; ramp.inputs[4].default_value = .42; L.new(w.outputs['Fac'], ramp.inputs[0])
        mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; L.new(ramp.outputs[0], mul.inputs[0]); L.new(s.outputs['Fac'], mul.inputs[1])       # supporting muscles also carry fine stripes
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L.new(mul.outputs[0], mix.inputs['Factor']); L.new(c.outputs['Color'], mix.inputs[6]); mix.inputs[7].default_value = (*(x * .30 for x in AMBER), 1)
        L.new(mix.outputs[2], b.inputs['Base Color']); L.new(c.outputs['Alpha'], b.inputs['Roughness']); b.inputs['Metallic'].default_value = .25; b.inputs['Specular IOR Level'].default_value = .35
        return m

    def roles(self, primary, supporting, side=None):
        """Colours the panels: primary coral, supporting amber with stripes, everything else silver."""
        kind = np.array(mu.MUSCLE)[self.lab]; c = np.tile(SILVER, (len(kind), 1)); rough = np.full(len(kind), .50)
        for k, v, r in (('base', DARK, .6), ('shorts', (.022, .024, .030), .85), ('bone', BONE, .4), ('hand', (.36, .37, .39), .5)): c[kind == k] = v; rough[kind == k] = r
        P, U = np.isin(kind, primary), np.isin(kind, supporting)
        if side: P &= self.V[:self.nbody, 0] > 0                         # one-sided work colours the working side only
        c[P] = CORAL; c[U] = AMBER; rough[P | U] = .46
        c = c * (1 - .93 * self.seam[:, None]); col = np.concatenate([np.c_[c, rough], self.extra])
        self.me.attributes['col'].data.foreach_set('color', col.astype('f').ravel()); self.me.attributes['sup'].data.foreach_set('value', np.r_[U.astype('f'), np.zeros(len(self.extra), 'f')])

    def pose(self, p):
        v, _ = body.skin(self.V, self.V * 0, self.W, p.matrices()); self.now = v
        self.me.vertices.foreach_set('co', v.astype('f').ravel()); self.me.update(); return v

    def light(self, loc, look, power, size, col=(1, 1, 1)):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = power; l.size = size; l.color = col; o = bpy.data.objects.new('l', l); o.location = loc
        o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); self.S.collection.objects.link(o); return o

    def studio(self, az=0, floor=True):
        """Key, fill and two rim lights, turned with the camera (az, degrees) so every view is lit alike."""
        for o in [o for o in self.S.objects if o.type == 'LIGHT' or o.name.startswith('floor')]: bpy.data.objects.remove(o)
        r = lambda x, y, z: tuple(body.rot((0, 0, 1), az) @ np.array([x, y, z])); c = (0, 0, .95)
        self.light(r(-2.2, -2.6, 3.4), c, 190, 1.6, (1, .985, .96)); self.light(r(2.8, -2.4, 1.6), c, 42, 2.4, (.86, .92, 1))
        self.light(r(2.3, 2.6, 2.7), c, 150, .9, (.88, .94, 1)); self.light(r(-2.6, 2.2, 2.0), c, 90, .9)
        if floor:                                                        # only catches the contact shadow; the backdrop is composited in finish()
            me = bpy.data.meshes.new('floor'); R = 9; me.from_pydata([(-R, -R, -.0125), (R, -R, -.0125), (R, R, -.0125), (-R, R, -.0125)], [], [(0, 1, 2, 3)])
            o = bpy.data.objects.new('floor', me); o.is_shadow_catcher = True; self.S.collection.objects.link(o)

    def camera(self, az, elev, dist, look, lens=70, size=(800, 708)):
        """az 0 is in front of the figure, 90 its left side."""
        a, e = math.radians(az), math.radians(elev); loc = Vector(look) + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist
        if not self.S.camera: c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); self.S.collection.objects.link(c); self.S.camera = c
        c = self.S.camera; c.data.lens = lens; c.location = loc; c.rotation_euler = (Vector(look) - loc).to_track_quat('-Z', 'Y').to_euler(); self.S.render.resolution_x, self.S.render.resolution_y = size

    def shot(self, path, samples=None):
        if samples: self.S.cycles.samples = samples
        self.S.render.filepath = str(path); bpy.ops.render.render(write_still=True)


    def fit(self, az, elev, clouds, size, lens=70, margin=.07):
        """Camera distance and aim so every pose in `clouds` stays in frame."""
        P = np.concatenate([c[::60] for c in clouds]); look = (P.min(0) + P.max(0)) / 2; dist = 5.
        for _ in range(12):
            self.camera(az, elev, dist, look, lens, size); bpy.context.view_layer.update(); c = self.S.camera; m = np.array(c.matrix_world.inverted()); q = P @ m[:3, :3].T + m[:3, 3]
            k = lens / 36 * 2; asp = size[1] / size[0]; x, y = q[:, 0] / -q[:, 2] * k, q[:, 1] / -q[:, 2] * k / asp
            R = np.array(c.matrix_world)[:3, :3]; look = look + R[:, 0] * (x.max() + x.min()) / 2 / k * dist + R[:, 1] * (y.max() + y.min()) / 2 / k * asp * dist
            dist *= max(np.ptp(x), np.ptp(y)) / 2 / (1 - margin)
        self.camera(az, elev, dist, look, lens, size)

    def ids(self, path, order):
        """Flat render whose grey level is the index of each region in `order`: the source for the SVG map."""
        kind = np.array(mu.MUSCLE)[self.lab]; g = np.zeros(len(self.V), 'f')
        for i, k in enumerate(order): g[:self.nbody][kind == k] = i + 1
        g[:] = np.where(g == 0, len(order) + 1, g); a = self.me.attributes.get('id') or self.me.attributes.new('id', 'FLOAT', 'POINT'); a.data.foreach_set('value', g)
        m = bpy.data.materials.new('id'); t = m.node_tree; t.nodes.clear(); at = t.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'id'; e = t.nodes.new('ShaderNodeEmission'); o = t.nodes.new('ShaderNodeOutputMaterial')
        d = t.nodes.new('ShaderNodeMath'); d.operation = 'DIVIDE'; d.inputs[1].default_value = 64; t.links.new(at.outputs['Fac'], d.inputs[0]); t.links.new(d.outputs[0], e.inputs['Color']); t.links.new(e.outputs[0], o.inputs['Surface'])
        old = self.me.materials[0]; self.me.materials[0] = m; S = self.S; S.view_settings.view_transform = 'Raw'; S.cycles.use_denoising = False; S.cycles.filter_width = .01; S.render.image_settings.color_depth = '16'
        self.shot(path, 1); self.me.materials[0] = old; S.view_settings.view_transform = 'Standard'; S.cycles.use_denoising = True; S.cycles.filter_width = 1.5; S.render.image_settings.color_depth = '8'


def finish(png, out, horizon=.80, quality=None):
    """Puts a transparent render on the dark studio backdrop used by every clip."""
    from PIL import Image
    im = np.asarray(Image.open(png).convert('RGBA')).astype(float) / 255; h, w = im.shape[:2]; y, x = np.mgrid[0:h, 0:w]; u, v = x / w - .5, y / h
    wall = np.exp(-(u / .55) ** 2 - ((v - .42) / .48) ** 2); ground = np.exp(-(u / .46) ** 2 - ((v - horizon - .06) / .11) ** 2); k = 1 / (1 + np.exp(-(v - horizon) * 60))
    a, b = np.array([13, 15, 19]) / 255, np.array([38, 42, 50]) / 255; bg = a + (b - a) * (wall * (1 - k) * .85 + k * (.15 + ground * .95))[..., None]
    rng = np.random.RandomState(1); bg += (rng.rand(h, w, 1) - .5) / 255 * 1.4                                     # hides banding
    c = bg * (1 - im[..., 3:]) + im[..., :3] * im[..., 3:]; r = Image.fromarray((np.clip(c, 0, 1) * 255 + .5).astype('uint8'))
    r.save(out, **({'quality': quality} if quality else {})); return r
