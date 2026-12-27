# Blender -b --factory-startup -P modell.py -- <tv|handy>   Modellwelt: Knete, Lack, Messing. Wegwerfcode.
import bpy, bmesh, math, random, sys, os
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/teile/'; os.makedirs(OUT, exist_ok=True)
what = sys.argv[-1]; D = bpy.data; random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
def srgb(h): return [((int(h[i:i+2], 16)/255+.055)/1.055)**2.4 if int(h[i:i+2], 16) > 10 else int(h[i:i+2], 16)/3295 for i in (1, 3, 5)] + [1]
mats = {}
def mat(c, rough=.62, metal=0, bump=.25, emit=0, scale=9, coat=0, alpha=1):
    k = (c, rough, metal, bump, emit, scale, coat, alpha)
    if k in mats: return mats[k]
    m = D.materials.new('m'); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(c); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Alpha'].default_value = alpha
    if emit: b.inputs['Emission Color'].default_value = srgb(c); b.inputs['Emission Strength'].default_value = emit
    if bump:
        t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 5
        co = n.nodes.new('ShaderNodeTexCoord'); n.links.new(co.outputs['Object'], t.inputs['Vector'])
        p = n.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value = bump; p.inputs['Distance'].default_value = .06
        n.links.new(t.outputs['Fac'], p.inputs['Height']); n.links.new(p.outputs['Normal'], b.inputs['Normal'])
        mx = n.nodes.new('ShaderNodeHueSaturation'); mx.inputs['Color'].default_value = srgb(c); r = n.nodes.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = .72; r.inputs['To Max'].default_value = 1.25
        n.links.new(t.outputs['Fac'], r.inputs['Value']); n.links.new(r.outputs['Result'], mx.inputs['Value']); n.links.new(mx.outputs['Color'], b.inputs['Base Color'])
    mats[k] = m; return m
col = None
def group(name):
    global col; col = D.collections.new(name); S.collection.children.link(col); return col
def add(o, m=None, smooth=True):
    for c in list(o.users_collection): c.objects.unlink(o)
    col.objects.link(o)
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if smooth and o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
    return o
def mesh(fn, m, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), bevel=0, smooth=True):
    me = D.meshes.new('x'); bm = bmesh.new(); fn(bm); bm.to_mesh(me); bm.free(); o = D.objects.new('x', me); S.collection.objects.link(o); add(o, m, smooth); o.location = loc; o.scale = scale; o.rotation_euler = rot
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 4; b.limit_method = 'ANGLE'
    return o
def ball(x, y, z, r, m, s=(1, 1, 1), rot=(0, 0, 0)): return mesh(lambda b: bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=24, radius=1), m, (x, y, z), [r*q for q in s], rot)
def box(x, y, z, w, d, h, m, bevel=.04, rot=(0, 0, 0)):
    def f(b): bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=(w, d, h), verts=b.verts)
    return mesh(f, m, (x, y, z), rot=rot, bevel=bevel)
def cyl(x, y, z, r, h, m, rot=(0, 0, 0), r2=None, seg=40, bevel=.03): return mesh(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h), m, (x, y, z), rot=rot, bevel=bevel)
def torus(x, y, z, R, r, m, rot=(math.pi/2, 0, 0)): bpy.ops.mesh.primitive_torus_add(location=(x, y, z), rotation=rot, major_radius=R, minor_radius=r, major_segments=72, minor_segments=16); return add(bpy.context.object, m)
def tube(p, r, m, taper=False):
    c = D.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(p)-1); s.use_endpoint_u = True; s.order_u = 3
    for i, q in enumerate(p): s.points[i].co = (*q, 1); s.points[i].radius = 1-.7*i/len(p) if taper else 1
    o = D.objects.new('t', c); S.collection.objects.link(o); return add(o, m)
def shape(p, m, y=0, ext=.05, bev=.05, loc=(0, 0, 0), rot=(0, 0, 0), sc=1, smooth=True): # flache, runde Form aus einem Umriss (x, z)
    c = D.curves.new('s', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = ext; c.bevel_depth = bev; c.bevel_resolution = 5; s = c.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        s.bezier_points.add(len(p)-1)
        for q, v in zip(s.bezier_points, p): q.co = (v[0], v[1], 0); q.handle_left_type = q.handle_right_type = 'AUTO'
    else:
        s.points.add(len(p)-1)
        for q, v in zip(s.points, p): q.co = (v[0], v[1], 0, 1)
    s.use_cyclic_u = True; o = D.objects.new('s', c); S.collection.objects.link(o); add(o, m); o.location = (loc[0], loc[1]+y, loc[2]); o.rotation_euler = (math.pi/2+rot[0], rot[1], rot[2]); o.scale = (sc, sc, sc); return o
W = lambda x, y: ((x-960)/100, (540-y)/100)
def light(kind, loc, energy, color, size=2, target=None):
    l = D.lights.new('l', kind); l.energy = energy; l.color = srgb(color)[:3]
    if kind == 'AREA': l.size = size
    elif kind != 'SUN': l.shadow_soft_size = size
    o = D.objects.new('l', l); S.collection.objects.link(o); o.location = loc
    if target is not None: o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
def world(c, s):
    w = D.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = srgb(c); w.node_tree.nodes['Background'].inputs[1].default_value = s; S.world = w
def setup(w, h, scale, samples):
    cam = D.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = scale; cam.clip_end = 100; o = D.objects.new('c', cam); S.collection.objects.link(o); o.location = (0, -30, 0); o.rotation_euler = (math.pi/2, 0, 0); S.camera = o
    S.render.engine = 'CYCLES'; S.render.resolution_x = w; S.render.resolution_y = h; S.cycles.samples = samples; S.cycles.use_denoising = True; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Punchy'
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', True) for d in p.devices]; S.cycles.device = 'GPU'
def shot(name, show, alpha):
    for c in S.collection.children: c.hide_render = c.name not in show
    S.render.film_transparent = alpha; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA' if alpha else 'RGB'; S.render.filepath = OUT+name+'.png'; bpy.ops.render.render(write_still=True)
CREW = ['#f2b52b', '#2fae9f', '#e46a8f', '#8f78cf']; BRASS = mat('#c8923e', .3, .95, .12); STEEL = mat('#7f93a8', .38, .9, .15); RED = mat('#c9402c', .38, 0, .1, coat=.5); WOOD = mat('#7a4a2c', .6, 0, .35, scale=4); DARK = mat('#1b2430', .45, 0, .1); CREAM = mat('#f1dfbd', .6, 0, .15); BLACK = mat('#0c0f16', .12, 0, 0, coat=1)
def head(c, x, y, z, k=1):
    m = mat(CREW[c], .5, 0, .3, coat=.15); q = lambda v: v*k
    if c == 0: ball(x, y, z, q(.33), m)
    if c == 1: box(x, y, z, q(.62), q(.56), q(.6), m, q(.14))
    if c == 2: ball(x, y, z-q(.03), q(.32), m); cyl(x, y, z+q(.27), q(.25), q(.34), m, r2=q(.05), bevel=q(.03))
    if c == 3: cyl(x, y, z, q(.36), q(.54), m, rot=(math.pi/2, 0, 0), seg=6, bevel=q(.08))
    f = y-q(.24); ball(x+q(.03), f, z, q(.23), CREAM, (1, .6, .82)); torus(x+q(.03), f-q(.035), z, q(.225), q(.035), BRASS).scale = (1, .84, 1)
    for d in (-.05, .12): ball(x+q(d), f-q(.13), z+q(.015), q(.045), BLACK, (1, .6, 1.4))
def figure(c, x, z, hand, side=1, y=-.35):
    m = mat(CREW[c], .5, 0, .3, coat=.15)
    for d in (-.12, .12): cyl(x+d, y, z+.1, .085, .24, DARK, bevel=.03)
    ball(x, y, z+.37, .25, m, (1, .85, .95)); torus(x, y, z+.55, .17, .045, BRASS, (0, 0, 0)); head(c, x, y, z+.84)
    tube([(x+.18*side, y-.08, z+.45), (x+.3*side, y-.25, z+.4), hand], .075, m); ball(*hand, .09, CREAM)
def kelp(x, base, h, sway, ph, y, m, k=1):
    X, Z = W(x, base); H = h/100; at = lambda t: (X+math.sin(ph+t*4.2)*sway/100*t, y, Z+H*t); tube([at(i/14) for i in range(15)], .085*k, m, True); n = round(h/52)
    for i in range(1, n+1):
        t = i/(n+.3); a = at(t); d = 1 if i % 2 else -1; s = k*(1-t*.45); shape([(0, 0), (.3, .26), (.82, .42), (.56, .08), (.24, -.06)], m, ext=.012, bev=.028, loc=a, rot=(random.uniform(-.5, .5), 0 if d > 0 else math.pi, random.uniform(-.35, .35)), sc=s)
def rock(x, y, z, r, m, flat=.8):
    o = mesh(lambda b: bmesh.ops.create_icosphere(b, subdivisions=5, radius=1), m, (x, y, z), (r*random.uniform(1, 1.35), r*.8, r*flat), (random.random(), random.random()*6, random.random()*6)); t = D.textures.new('v', 'VORONOI'); t.noise_scale = .75; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = .34; t2 = D.textures.new('c', 'CLOUDS'); t2.noise_scale = .3; d2 = o.modifiers.new('e', 'DISPLACE'); d2.texture = t2; d2.strength = .1
def power(v, e): return math.copysign(abs(v)**e, v)
def shell(a, b, c, thick, m, cut=-.55, inner=None):
    def f(bm):
        bmesh.ops.create_uvsphere(bm, u_segments=96, v_segments=56, radius=1); bmesh.ops.rotate(bm, verts=bm.verts, matrix=__import__('mathutils').Matrix.Rotation(math.pi/2, 3, 'Y'))
        for v in bm.verts: v.co = Vector((power(v.co.x, .84)*a, v.co.y*b, power(v.co.z, .88)*c))
        if cut is not None: bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, cut, 0), plane_no=(0, -1, 0), clear_outer=True)
    o = mesh(f, m)
    if thick: s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = thick; s.offset = -1; s.use_rim = True; b = o.modifiers.new('b', 'BEVEL'); b.width = .06; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = 1
    return o
if what == 'tv':
    setup(1920, 1080, 19.2, 96)
    group('welt')
    ROCK = mat('#75697f', .85, 0, .8, scale=3); SAND = mat('#8f7f86', .9, 0, .6, scale=5); LEAF = [mat(c, .5, 0, .2) for c in ('#4f8f4a', '#6da046', '#2f7a5c')]
    for x, z in [(0, 1105), (170, 1070), (340, 1110), (540, 1120), (740, 1100), (950, 1120), (1150, 1085), (1360, 1035), (1530, 1050), (1720, 990), (1890, 960), (1990, 900)]: rock(*[W(x, z)[0], random.uniform(.2, 1.4), W(x, z)[1]], random.uniform(1.15, 1.45), random.choice([ROCK, SAND]))
    for x, z in [(960, -70), (1130, -50), (1310, -60), (1500, -40), (1680, -20), (1830, 40), (1960, 90)]: rock(W(x, z)[0], random.uniform(.2, 1.4), W(x, z)[1], random.uniform(1.0, 1.3), ROCK)
    for i, (x, h) in enumerate([(60, 700), (210, 860), (395, 640), (900, 720), (1080, 560), (1290, 800), (1465, 620), (1700, 760), (1850, 640)]): kelp(x, 1080, h, 46, i*1.7, 3+i % 3*.5, LEAF[2], 1.1)
    for i, (x, h) in enumerate([(120, 560), (1240, 490), (1330, 590), (1770, 520), (1880, 700)]): kelp(x, 1080, h, 40, i*2.1+1, -1.3, LEAF[i % 2], 1.35)
    # Wesen: Knetkörper mit Knochenplatte
    cx, cz = W(1600, 425); SKIN = mat('#a8478f', .48, 0, .45, scale=6, coat=.2); BELLY = mat('#e8a3ac', .55, 0, .35, scale=6); BONE = mat('#e5cfa0', .7, 0, .55, scale=5); FIN = mat('#e2654f', .5, 0, .3)
    def body(bm):
        bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=1); bmesh.ops.rotate(bm, verts=bm.verts, matrix=__import__('mathutils').Matrix.Rotation(math.pi/2, 3, 'Y'))
        for v in bm.verts: t = (v.co.x+1)/2; k = 1-.62*max(0, t-.28)**1.15*1.5; v.co = Vector((v.co.x*2.4, v.co.y*1.15*k, v.co.z*1.5*k+(-.05 if v.co.z < 0 else .05)*(1-t)))
    mesh(body, SKIN, (cx, 0, cz)); ball(cx-.62, -.12, cz-.62, 1, BELLY, (1.62, 1.12, .9), (0, .1, 0))
    shape([(2.0, -.2), (2.7, .75), (3.4, 1.3), (3.2, .1), (3.55, -.9), (2.7, -.5)], FIN, ext=.05, bev=.07, loc=(cx, .1, cz))
    for x, z, s in [(-.4, 1.35, .62), (.4, 1.3, .66), (1.05, 1.0, .56), (1.6, .62, .42)]: shape([(-s*.55, -.2), (s*.35, s), (s*.8, s*.7), (s*.7, -.25)], FIN, ext=.05, bev=.07, loc=(cx+x, .3, cz+z))
    for (x, z, r) in [(-1.72, .5, .74), (-1.35, .98, .66), (-1.98, .02, .56), (-.85, 1.2, .5)]: ball(cx+x, -.25, cz+z, r, BONE, (1, 1.25, .92))
    shape([(-.1, -.3), (.6, -.45), (1.15, -1.05), (.95, -1.4), (.35, -1.25), (-.15, -.8)], FIN, ext=.05, bev=.08, loc=(cx, -1.15, cz), rot=(.25, 0, 0))
    for x, z, r in [(.5, .75, .2), (1.0, .35, .15), (.15, .4, .13), (1.35, .05, .1), (.65, .15, .1), (1.5, .4, .08)]: ball(cx+x, -.98+abs(x)*.25, cz+z, r, mat('#d784bd', .5, 0, .2), (1, .5, 1))
    ball(cx-.88, -1.02, cz+.38, .42, mat('#fff0a8', .2, 0, 0, emit=.55, coat=1)); ball(cx-1.0, -1.4, cz+.33, .19, BLACK, (1, .5, 1.1)); ball(cx-1.07, -1.5, cz+.42, .055, mat('#ffffff', .2, 0, 0, emit=1)); shape([(-.52, .0), (.5, .2), (.5, .4), (-.42, .3)], SKIN, ext=.1, bev=.06, loc=(cx-.88, -1.32, cz+.5))
    tube([(cx-2.0, -.95, cz-.62), (cx-1.6, -1.2, cz-.42), (cx-1.1, -1.34, cz-.45), (cx-.5, -1.34, cz-.72)], .055, mat('#4a1c40', .5, 0, 0))
    for x, z in [(-1.65, -.62), (-1.15, -.63)]: cyl(cx+x, -1.33, cz+z, .13, .32, CREAM, rot=(math.pi, 0, 0), r2=.02)
    group('fern'); # Schläfer, Augen
    x, z = W(330, 975); SL = mat('#3c4a63', .7, 0, .5, scale=3); ball(x, .6, z, 1.9, SL, (1, .6, .55)); GL = mat('#6fe0e6', .4, 0, 0, emit=1.4)
    for d in (-.75, -.12): tube([(x+d-.18, -.62, z+.42), (x+d, -.66, z+.32), (x+d+.18, -.62, z+.42)], .035, GL)
    for ex in (1300, 1348): X, Z = W(ex, 1000); ball(X, -1.4, Z, .16, mat('#ffd25a', .4, 0, 0, emit=1.6), (.85, 1, 1.1)); ball(X, -1.56, Z, .06, BLACK, (.7, .6, 2))
    for px, py, k in [(250, 290, 1), (1130, 880, .6), (430, 170, .55)]:
        X, Z = W(px, py); J = mat('#5fd9d2', .25, 0, 0, emit=.55, coat=1); o = ball(X, -.6, Z, .55*k, J, (1, 1, .95)); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], plane_co=(0, 0, -.25), plane_no=(0, 0, -1), clear_outer=True); bm.to_mesh(o.data); bm.free(); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .12
        for i in range(6): a = i*1.05; tube([(X+math.cos(a)*.38*k, -.6+math.sin(a)*.3*k, Z-.1*k), (X+math.cos(a)*.34*k+.1*k, -.6, Z-.6*k), (X+math.cos(a)*.3*k-.06*k, -.6, Z-1.0*k), (X+math.cos(a)*.28*k, -.6, Z-1.4*k)], .035*k, J, True)
    group('boot'); bx, bz = W(640, 575); start = set(D.objects)
    shell(4.5, 2.1, 2.05, .4, RED); shell(4.11, 1.72, 1.66, .03, mat('#e9c690', .7, 0, .25), cut=-.5)
    for i in range(30):
        t = i/30*2*math.pi; ball(power(math.cos(t), .84)*4.18, -.56, power(math.sin(t), .88)*1.82, .06, BRASS)
    def floor(z, x0, x1): box((x0+x1)/2, .3, z, x1-x0, 1.9, .13, WOOD, .03)
    floor(0, -3.95, -.62); floor(0, -.1, 3.95); floor(-1.3, -2.6, 2.6)
    for d in (-.56, -.16): tube([(d, -.45, -1.2), (d, -.45, .6)], .04, BRASS)
    for i in range(6): tube([(-.56, -.45, -1.05+i*.3), (-.16, -.45, -1.05+i*.3)], .03, BRASS)
    for z, a in [(1.25, 2.6), (1.1, 2.9)]: tube([(-a, .9, z), (a, .9, z)], .05, BRASS)
    # Kombüse
    box(-2.7, .2, .32, .95, .7, .5, STEEL); cyl(-2.7, .05, .74, .28, .34, RED); torus(-2.7, .05, .9, .28, .03, BRASS, (0, 0, 0)); box(-1.7, .8, .72, .8, .3, .06, WOOD)
    for i, c in enumerate(CREW[:3]): cyl(-1.95+i*.25, .75, .87, .08, .24, mat(c, .4, 0, .1))
    # Maschine
    box(-2.35, .35, -.85, 1.1, .9, .75, mat('#3f6480', .5, .3, .2)); box(-2.6, .3, -.36, .4, .5, .26, STEEL); cyl(-2.55, -.14, -.82, .22, .06, CREAM, (math.pi/2, 0, 0)); torus(-2.55, -.17, -.82, .22, .035, BRASS); box(-2.51, -.2, -.77, .03, .03, .2, RED, 0, (0, .6, 0)); torus(-1.92, -.3, -.78, .27, .055, BRASS)
    for i in range(3): box(-1.92, -.3, -.78, .5, .05, .05, BRASS, .01, (0, i*math.pi/3, 0))
    for c, h in (('#d8432f', .1), ('#2fae9f', .22)): tube([(-2.3, .2, -.5), (-2.0, .5, -.2-h), (-1.4, .8, -.3-h), (-.8, .9, -.2-h)], .04, mat(c, .4, 0, 0))
    # Licht, Steuer, Arm
    cyl(.72, -.1, .35, .13, .6, STEEL); box(.72, -.1, .9, .6, .45, .5, mat('#3f6480', .5, .3, .2), .1); cyl(.72, -.35, .9, .18, .05, mat('#59e0c8', .3, 0, 0, emit=1.5), (math.pi/2, 0, 0)); tube([(.72, -.1, 1.1), (.72, -.1, 1.6)], .07, BRASS)
    box(2.65, .1, .33, .22, .3, .55, STEEL); torus(2.42, -.45, .62, .29, .045, WOOD); ball(2.42, -.45, .62, .07, BRASS)
    for i in range(3): tube([(2.42-math.cos(i*math.pi/3)*.41, -.45, .62-math.sin(i*math.pi/3)*.41), (2.42+math.cos(i*math.pi/3)*.41, -.45, .62+math.sin(i*math.pi/3)*.41)], .03, WOOD)
    box(2.2, .1, -.98, .85, .7, .5, mat('#3f6480', .5, .3, .2), .08)
    for x, c, l in ((2.0, '#d8432f', -.12), (2.42, '#f2b52b', .12)): tube([(x, 0, -.75), (x+l, -.1, -.42)], .035, STEEL); ball(x+l, -.1, -.4, .09, mat(c, .3, 0, 0, coat=1))
    figure(0, .12, .07, (.42, -.6, .62)); figure(1, 1.8, .07, (2.18, -.62, .66)); figure(2, -1.4, -1.23, (-1.74, -.5, -.66), -1); figure(3, 1.28, -1.23, (1.85, -.3, -.48))
    # Turm, Schraube, Lampe, Greifarm
    ball(0, .2, 2.32, 1.0, RED, (1.05, .8, .62)); cyl(0, -.62, 2.38, .27, .12, mat('#9fe6dc', .1, 0, 0, emit=.5, coat=1), (math.pi/2-.25, 0, 0)); torus(0, -.66, 2.38, .28, .06, BRASS, (math.pi/2-.25, 0, 0)); tube([(-.35, .2, 2.7), (-.35, .2, 3.35), (-.32, .2, 3.45), (.1, .2, 3.45)], .1, BRASS); cyl(.12, .2, 3.45, .15, .16, BRASS, (0, math.pi/2, 0))
    for s in (1, -1): shape([(-4.15, .25*s), (-5.0, 1.15*s), (-5.4, 1.0*s), (-5.05, .1*s)], RED, ext=.07, bev=.08, loc=(0, .3, 0))
    tube([(-4.3, 0, 0), (-5.3, 0, 0)], .15, BRASS)
    for s in (1, -1): ball(-5.38, -.1, .5*s, .5, BRASS, (.22, .3, 1), (.5*s, 0, 0))
    lx, lz = 4.72, .77; tube([(3.95, 0, 1.0), (4.4, 0, .92)], .15, STEEL); L = (0, math.pi/2-.19, 0); cyl(lx-.18, 0, lz-.03, .28, .55, BRASS, L, r2=.46); torus(lx+.09, 0, lz+.02, .46, .07, BRASS, L); cyl(lx+.07, 0, lz+.02, .42, .08, mat('#fff3c4', .2, 0, 0, emit=7), L)
    tube([(2.4, -.4, -1.8), (3.5, -.4, -2.62)], .13, STEEL); tube([(3.5, -.4, -2.62), (4.7, -.4, -2.15)], .11, STEEL)
    for x, z, r in ((2.4, -1.82, .25), (3.5, -2.62, .23), (4.7, -2.15, .17)): ball(x, -.4, z, r, BRASS)
    for p in ([(4.75, -2.05), (5.05, -1.62), (5.6, -1.6), (5.3, -1.85), (5.0, -2.08)], [(4.75, -2.25), (5.1, -2.52), (5.62, -2.36), (5.3, -2.28), (5.0, -2.16)]): shape(p, STEEL, ext=.05, bev=.05, loc=(0, -.4, 0))
    for o in set(D.objects)-start: o.location.x += bx; o.location.z += bz
    group('vorn')
    for i, (x, h) in enumerate([(-10, 1010), (70, 700), (1810, 500), (1905, 900)]): kelp(x, 1110, h, 50, i*2.3, -6, mat('#123048', .7, 0, .2), 2)
    group('grund_d'); box(0, 9, 0, 40, .1, 30, mat('#1a5590', 1, 0, 0, emit=.62), 0)
    group('grund_l'); box(0, 9, 0, 40, .1, 30, mat('#4cc4b8', 1, 0, 0, emit=1.0), 0)
    def lights(kind):
        for o in [o for o in S.objects if o.type == 'LIGHT']: D.objects.remove(o)
        if kind == 'dark': world('#2f6fb8', .75); light('AREA', (-3, -5, 12), 1500, '#4d8fe0', 14, (0, 0, 0)); light('AREA', (12, 5, 6), 900, '#3f7fd0', 6, (4, 0, 0))
        if kind == 'lit': world('#a8e8de', .8); light('SUN', (-10, -9, 2.5), 3.6, '#fff0cf', target=(4, 0, 0)).data.angle = .35; light('AREA', (6, -7, 11), 1100, '#aef0ff', 8, (6, 0, 0))
        if kind == 'boat':
            world('#4a86c8', .6); light('AREA', (-4, -11, 8), 2100, '#a8d0ff', 6, (bx, 0, bz)); light('AREA', (-12, 3, 4), 900, '#4f9fff', 5, (bx, 0, bz))
            for x, z in ((-2.6, 1.0), (.1, 1.1), (2.5, .9), (-1.6, -.35), (1.0, -.35)): light('POINT', (bx+x, -.9, bz+z), 58, '#ffc27a', .3)
    lights('dark'); shot('dunkel', ['welt', 'fern', 'grund_d'], False); lights('lit'); shot('hell', ['welt', 'grund_l'], False); lights('boat'); shot('boot', ['boot'], True); lights('dark'); shot('vorn', ['vorn'], True)
else:
    setup(1170, 2532, 8.44, 96); P = lambda x, y: ((x-195)/100, (422-y)/100); group('pult')
    box(0, .3, 0, 4.4, .4, 9, mat('#b83c2b', .42, 0, .22, scale=5, coat=.4), 0)
    for x in (-1.78, 1.78):
        for z in (4.02, -4.02): cyl(x, .05, z, .08, .08, BRASS, (math.pi/2, 0, 0)); box(x, .0, z, .11, .04, .02, DARK, 0, (0, x+z, 0))
    X, Z = P(46, 84); torus(X, .02, Z, .34, .045, BRASS); cyl(X, .08, Z, .33, .08, mat('#1f5f63', .5, 0, .15), (math.pi/2, 0, 0)); head(0, X, -.05, Z, .74)
    X, Z = P(317, 84); box(X, .06, Z, 1.12, .16, .46, DARK, .07)
    for i in range(4): cyl((309+i*15-195)/100, -.03, Z, .05, .22, mat('#4fe0c0', .3, 0, 0, emit=1.1) if i < 3 else mat('#33424d', .4, 0, 0), seg=20)
    X, Z = P(195, 150); box(X, .06, Z, 3.4, .14, .5, mat('#f0b62e', .4, 0, .12, coat=.5), .06)
    X, Z = P(195, 352); torus(X, .02, Z, 1.62, .16, BRASS); cyl(X, .12, Z, 1.6, .06, BLACK, (math.pi/2, 0, 0))
    for i in range(12): a = i*math.pi/6+.13; ball(X+1.62*math.cos(a), -.14, Z+1.62*math.sin(a), .045, STEEL)
    a = .37; hx, hz = X+1.62*math.cos(a), Z+1.62*math.sin(a); box(hx, -.2, hz, .4, .3, .56, CREAM, .12, (0, -a, 0))
    for d in (-.07, .07): box(hx+d*math.cos(a), -.36, hz+d*math.sin(a), .035, .04, .28, DARK, .01, (0, -a, 0))
    X, Z = P(133, 606); box(X, .1, Z, 2.24, .2, 1.0, DARK, .2); box(X, -.08, Z+.02, 2.04, .4, .82, mat('#2fae9f', .36, 0, .15, coat=.6), .18)
    X, Z = P(312, 606); box(X, .08, Z, 1.06, .16, 1.0, DARK, .12)
    for i in range(3): box((328-195)/100, -.04, (422-633+i*27)/100, .42, .12, .18, mat('#ffc53d', .3, 0, 0, emit=1.0) if i < 2 else mat('#33424d', .4, 0, 0), .05)
    X, Z = P(195, 750); shape([(-1.72, 0), (-1.5, .52), (0, .64), (1.5, .52), (1.72, 0), (1.5, -.54), (0, -.66), (-1.5, -.54)], BRASS, y=.1, ext=.04, bev=.08, loc=(X, 0, Z)); shape([(-1.6, 0), (-1.4, .44), (0, .55), (1.4, .44), (1.6, 0), (1.4, -.46), (0, -.57), (-1.4, -.46)], mat('#e9c690', .7, 0, .25), y=0, ext=.04, bev=.03, loc=(X, 0, Z))
    for x, c in ((82, 2), (160, 3), (238, 0), (313, 1)):
        X, Z = P(x, 738)
        if c == 0: box(X, -.04, Z-.13, .7, .1, .94, mat('#2fae9f', .4, 0, .1, coat=.5), .05)
        head(c, X, -.32, Z+.02, .74)
    world('#ffe6c8', .8); light('AREA', (-3, -7, 5), 800, '#fff1da', 2.2, (0, 0, .5)); light('AREA', (4, -4, -5), 120, '#7fb8ff', 3, (0, 0, 0)); shot('pult', ['pult'], False)
