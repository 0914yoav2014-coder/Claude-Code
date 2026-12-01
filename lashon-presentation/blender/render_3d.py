"""3D assets for the presentation "שני צדדים, מטבע אחד".

Run headless from this folder's parent or anywhere:
    blender -b -P render_3d.py -- [coin|stills|cubes|all] [--preview] [--out DIR]

Outputs (transparent background) into ../assets/3d by default:
    coin.webm   spinning coin loop (VP9 + alpha)     coin.png  still (face A)
    coin_a.png  face A ("ואהבת לרעך כמוך")            coin_b.png face B ("מה ששנוא עליך / אל תעשה לחברך")
    cubes.webm  six word cubes wobbling (VP9 + alpha) cubes.png still

Hebrew: Blender text objects lay glyphs out left-to-right only, so every line
is reversed before it is assigned (see rtl()).
"""
import bpy, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
WHAT = next((a for a in argv if a in ("coin", "stills", "cubes", "all")), "all")
PREVIEW = "--preview" in argv
OUT = os.path.abspath(argv[argv.index("--out") + 1]) if "--out" in argv else os.path.join(HERE, "..", "assets", "3d")
os.makedirs(OUT, exist_ok=True)

FONT_SERIF = os.path.join(HERE, "FrankRuhlLibre-Black.ttf")
FONT_SANS = os.path.join(HERE, "Rubik-ExtraBold.ttf")
FRAMES = 96 if not PREVIEW else 8


def rtl(s):
    """Reverse each line so Blender's LTR layout reads correctly right-to-left."""
    return "\n".join(line[::-1] for line in s.split("\n"))


def hexrgb(h, a=1.0):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*lin, a)


# ---------------------------------------------------------------- scene setup
def reset(res_x, res_y):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    sc.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
    if os.environ.get("RENDER_ENGINE"):
        sc.render.engine = os.environ["RENDER_ENGINE"]
    if sc.render.engine == "CYCLES":
        sc.cycles.samples = 24 if not PREVIEW else 8
        sc.cycles.use_denoising = True
    else:
        try:
            sc.eevee.taa_render_samples = 32 if not PREVIEW else 8
        except AttributeError:
            pass
    sc.render.resolution_x, sc.render.resolution_y = res_x, res_y
    sc.render.resolution_percentage = 100 if not PREVIEW else 50
    sc.render.film_transparent = True
    sc.render.fps = 24
    sc.frame_start, sc.frame_end = 1, FRAMES
    try:
        sc.view_settings.view_transform = "AgX"
        sc.view_settings.look = "AgX - Medium High Contrast"
    except TypeError:
        sc.view_settings.view_transform = "Filmic"
    # soft warm world for reflections (background itself is transparent)
    w = bpy.data.worlds.new("World"); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = hexrgb("#f3e6cf"); bg.inputs[1].default_value = 0.55
    return sc


def material(name, color, metallic=0.0, rough=0.4, coat=0.0, emission=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = hexrgb(color)
    p.inputs["Metallic"].default_value = metallic
    p.inputs["Roughness"].default_value = rough
    for key in ("Coat Weight", "Clearcoat"):
        if key in p.inputs:
            p.inputs[key].default_value = coat; break
    if emission:
        p.inputs["Emission Color"].default_value = hexrgb(emission[0])
        p.inputs["Emission Strength"].default_value = emission[1]
    return m


def hide_from_camera(ob):
    for attr in ("visible_camera",):
        if hasattr(ob, attr):
            setattr(ob, attr, False)


def light_rig(target=(0, 0, 0)):
    def area(name, loc, energy, size, color="#fff4e0"):
        bpy.ops.object.light_add(type="AREA", location=loc)
        l = bpy.context.object; l.name = name
        l.data.energy, l.data.size = energy, size
        l.data.color = hexrgb(color)[:3]
        c = l.constraints.new("TRACK_TO"); c.target = tgt
        c.track_axis, c.up_axis = "TRACK_NEGATIVE_Z", "UP_Y"
    bpy.ops.object.empty_add(location=target); tgt = bpy.context.object
    area("Key", (-4, -5, 4), 900, 4)
    area("Fill", (5, -4, 1), 350, 5, "#e8f6f6")
    area("Rim", (0, 5, 3), 700, 3)
    # big soft emissive strips: give metal something bright to reflect
    for i, (x, z) in enumerate([(-3.5, 2.5), (3.5, -1.5)]):
        bpy.ops.mesh.primitive_plane_add(size=1, location=(x, -4, z))
        p = bpy.context.object; p.scale = (1.2, 6, 1)
        p.rotation_euler = (math.radians(70), 0, math.radians(30 if x < 0 else -30))
        p.data.materials.append(material(f"strip{i}", "#ffffff", emission=("#fff1d6", 6)))
        hide_from_camera(p)
    return tgt


def camera(loc, target, lens):
    bpy.ops.object.camera_add(location=loc)
    cam = bpy.context.object; cam.data.lens = lens
    c = cam.constraints.new("TRACK_TO"); c.target = target
    c.track_axis, c.up_axis = "TRACK_NEGATIVE_Z", "UP_Y"
    bpy.context.scene.camera = cam
    return cam


def text_obj(s, font_path, size, extrude, mat, bevel=0.004):
    curve = bpy.data.curves.new("txt", "FONT")
    curve.body = rtl(s)
    curve.font = bpy.data.fonts.load(font_path, check_existing=True)
    curve.size = size
    curve.extrude = extrude
    curve.bevel_depth = bevel
    curve.bevel_resolution = 2
    curve.align_x, curve.align_y = "CENTER", "CENTER"
    curve.space_line = 1.05
    ob = bpy.data.objects.new("txt", curve)
    bpy.context.collection.objects.link(ob)
    ob.data.materials.append(mat)
    return ob


def fit_text(ob, max_w, max_h):
    bpy.context.view_layer.update()
    w, h = ob.dimensions.x, ob.dimensions.y
    k = min(max_w / w, max_h / h, 1.0) if w and h else 1.0
    ob.scale = (k, k, 1)


def render_still(path, frame=1):
    sc = bpy.context.scene
    sc.frame_set(frame)
    try:
        sc.render.image_settings.media_type = "IMAGE"  # Blender 5.x: undo VIDEO from render_webm
    except (AttributeError, TypeError):
        pass
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("wrote", path)


def render_webm(path):
    sc = bpy.context.scene
    ims = sc.render.image_settings
    try:
        ims.media_type = "VIDEO"  # Blender 5.x
    except (AttributeError, TypeError):
        pass
    ims.file_format = "FFMPEG"
    sc.render.ffmpeg.format = "WEBM"
    sc.render.ffmpeg.codec = "WEBM"  # VP9
    ims.color_mode = "RGBA"
    sc.render.ffmpeg.constant_rate_factor = "HIGH"
    sc.render.ffmpeg.ffmpeg_preset = "GOOD"
    sc.render.filepath = path
    bpy.ops.render.render(animation=True)
    print("wrote", path)


# ---------------------------------------------------------------- coin
def build_coin():
    sc = reset(1080, 1080)
    gold = material("gold", "#E0A23B", metallic=1.0, rough=0.24)
    gold_hi = material("gold_hi", "#F2BE58", metallic=1.0, rough=0.16)
    navy = material("enamel_navy", "#1E1B2E", rough=0.25, coat=1.0)
    teal = material("enamel_teal", "#1F6F78", rough=0.25, coat=1.0)

    bpy.ops.object.empty_add(location=(0, 0, 0)); pivot = bpy.context.object; pivot.name = "CoinPivot"

    # body: axis along Y so face A looks at the camera (-Y)
    bpy.ops.mesh.primitive_cylinder_add(vertices=160, radius=1.0, depth=0.18, rotation=(math.radians(90), 0, 0))
    body = bpy.context.object; body.data.materials.append(gold)
    bev = body.modifiers.new("bevel", "BEVEL"); bev.width = 0.035; bev.segments = 4; bev.limit_method = "ANGLE"
    bpy.ops.object.shade_smooth()
    body.parent = pivot

    # milled edge ridges
    ridges = 90
    for i in range(ridges):
        a = 2 * math.pi * i / ridges
        bpy.ops.mesh.primitive_cube_add(size=1, location=(math.cos(a) * 1.0, 0, math.sin(a) * 1.0))
        r = bpy.context.object; r.scale = (0.012, 0.075, 0.03)
        r.rotation_euler = (0, -a, 0); r.data.materials.append(gold); r.parent = pivot

    for side, enamel, txt in ((-1, navy, "ואהבת\nלרעך כמוך"), (1, teal, "מה ששנוא עליך\nאל תעשה לחברך")):
        y = side * 0.09
        # enamel field
        bpy.ops.mesh.primitive_cylinder_add(vertices=160, radius=0.82, depth=0.012, location=(0, y, 0), rotation=(math.radians(90), 0, 0))
        f = bpy.context.object; f.data.materials.append(enamel); f.parent = pivot
        # raised rims
        for rad, minor in ((0.86, 0.035), (0.74, 0.008)):
            bpy.ops.mesh.primitive_torus_add(major_radius=rad, minor_radius=minor, location=(0, y, 0), rotation=(math.radians(90), 0, 0),
                                             major_segments=160, minor_segments=16)
            t = bpy.context.object; t.data.materials.append(gold_hi); t.parent = pivot
            bpy.ops.object.shade_smooth()
        # little stars at top/bottom of the field
        for zz in (0.62, -0.62):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.035, location=(0, y + side * 0.01, zz))
            s = bpy.context.object; s.data.materials.append(gold_hi); s.parent = pivot
        # engraved words
        t = text_obj(txt, FONT_SERIF, 0.34, 0.018, gold_hi)
        fit_text(t, 1.22, 0.9)
        t.location = (0, y + side * 0.012, -0.02)
        t.rotation_euler = (math.radians(90), 0, 0 if side < 0 else math.radians(180))
        t.parent = pivot

    tgt = light_rig()
    camera((0, -7.2, 0.9), tgt, 85)
    pivot.rotation_euler = (math.radians(6), 0, 0)
    return sc, pivot


def animate_coin(pivot):
    # spin with a gentle dwell on each face: θ(t) = 2πt − ½·sin(4πt)
    for f in range(1, FRAMES + 2):
        t = (f - 1) / FRAMES
        theta = 2 * math.pi * t - 0.5 * math.sin(4 * math.pi * t)
        pivot.rotation_euler = (math.radians(6), 0, theta)
        pivot.location = (0, 0, 0.04 * math.sin(2 * math.pi * t))
        pivot.keyframe_insert("rotation_euler", frame=f)
        pivot.keyframe_insert("location", frame=f)
    for fc in pivot.animation_data.action.fcurves if hasattr(pivot.animation_data.action, "fcurves") else []:
        for k in fc.keyframe_points:
            k.interpolation = "LINEAR"


def do_coin():
    sc, pivot = build_coin()
    animate_coin(pivot)
    render_webm(os.path.join(OUT, "coin.webm"))
    render_still(os.path.join(OUT, "coin.png"), frame=1)


def do_stills():
    sc, pivot = build_coin()
    for name, z in (("coin_a", -18), ("coin_b", 180 + 18)):
        pivot.rotation_euler = (math.radians(8), 0, math.radians(z))
        render_still(os.path.join(OUT, name + ".png"))


# ---------------------------------------------------------------- cubes
def do_cubes():
    sc = reset(1080, 1000)
    gold = material("cube_gold", "#E0A23B", metallic=0.85, rough=0.28)
    teal = material("cube_teal", "#1F6F78", rough=0.22, coat=1.0)
    ink = material("ink", "#1E1B2E", rough=0.4)
    cream = material("cream", "#F6EFE3", rough=0.35)
    words = [("לעזור", gold, ink), ("לשתף", gold, ink), ("לכבד", gold, ink),
             ("לא\nלהעליב", teal, cream), ("לא\nלדחוף", teal, cream), ("לא\nלקחת", teal, cream)]
    xs = (1.45, 0, -1.45)  # right → left, like Hebrew reading order
    cubes = []
    for i, (w, m, tm) in enumerate(words):
        x, z = xs[i % 3], (0.85 if i < 3 else -0.85)
        bpy.ops.object.empty_add(location=(x, 0, z)); piv = bpy.context.object
        bpy.ops.mesh.primitive_cube_add(size=1.15, location=(x, 0, z))
        c = bpy.context.object; c.data.materials.append(m)
        b = c.modifiers.new("bevel", "BEVEL"); b.width = 0.12; b.segments = 6
        bpy.ops.object.shade_smooth()
        c.parent = piv; c.matrix_parent_inverse = piv.matrix_world.inverted()
        for side in (-1, 1):
            t = text_obj(w, FONT_SANS, 0.36, 0.03, tm, bevel=0.003)
            fit_text(t, 0.86, 0.78)
            t.location = (x, side * 0.575, z)
            t.rotation_euler = (math.radians(90), 0, 0 if side < 0 else math.radians(180))
            t.parent = piv; t.matrix_parent_inverse = piv.matrix_world.inverted()
        cubes.append(piv)
    tgt = light_rig()
    camera((0, -9.5, 0.6), tgt, 60)
    for i, piv in enumerate(cubes):
        ph = i * 0.9
        for f in range(1, FRAMES + 2):
            t = 2 * math.pi * (f - 1) / FRAMES
            piv.rotation_euler = (math.radians(14 * math.sin(t + ph)), math.radians(8 * math.sin(2 * t + ph)),
                                  math.radians(26 * math.sin(t + ph + 1.3)))
            piv.location.y = 0.12 * math.sin(t + ph)
            piv.keyframe_insert("rotation_euler", frame=f)
            piv.keyframe_insert("location", frame=f)
    render_webm(os.path.join(OUT, "cubes.webm"))
    render_still(os.path.join(OUT, "cubes.png"), frame=1)


if WHAT in ("coin", "all"):
    do_coin()
if WHAT in ("stills", "all"):
    do_stills()
if WHAT in ("cubes", "all"):
    do_cubes()
print("DONE", WHAT, "->", OUT)
