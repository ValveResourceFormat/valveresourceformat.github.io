"""Blender side of the Blender tile: imports a glTF exported by the Source 2 Viewer CLI, shows one animation clip in the
Action Editor, and saves a window screenshot per frame while the clip loops and the view sways.

blender --factory-startup --enable-event-simulate --python clip_loop.py -- gltf=<file> theme=light|dark out=<folder>
	clip=<action> repeats=<n> yaw=<deg> yaw_amplitude=<deg> pitch=<deg> distance=<m> target=<x,y,z> frame_wait=<s> expand=<n>

expand: how many times to expand all channels of the Action Editor; each call opens one more level.

Writes out/f0000.png ... and out/result.json ({"status": "ok"|"error", "errors": [...]}), then quits.
"""

import hashlib
import json
import math
import os
import re
import sys
import traceback

import bpy
from mathutils import Euler, Vector

ARGS = dict(a.split("=", 1) for a in sys.argv[sys.argv.index("--") + 1:])
OUT = ARGS["out"]
RESULT = {"status": "running", "errors": [], "log": []}


def log(*parts):
	RESULT["log"].append(" ".join(str(p) for p in parts))


def window():
	return bpy.context.window_manager.windows[0]


def area(kind):
	return max((a for a in window().screen.areas if a.type == kind), key=lambda a: a.width * a.height)


def override(target=None):
	kw = {"window": window(), "screen": window().screen}
	if target is not None:
		kw["area"] = target
		kw["region"] = next(r for r in target.regions if r.type == 'WINDOW')
	return bpy.context.temp_override(**kw)


def screenshot(path):
	with override():
		bpy.ops.screen.screenshot(filepath=path, check_existing=False)


def wait_stable(view, timeout=120.0):
	"""Waits until no shader compiles for 2 s and two window screenshots in a row match."""
	previous, same, waited, quiet = None, 0, 0.0, 0.0
	tmp = os.path.join(OUT, "_stable.png")
	while waited < timeout:
		yield 0.5
		waited += 0.5
		if bpy.app.is_job_running('SHADER_COMPILATION'):
			quiet, previous, same = 0.0, None, 0
			continue
		quiet += 0.5
		if quiet < 2.0:
			continue
		screenshot(tmp)
		with open(tmp, "rb") as f:
			digest = hashlib.md5(f.read()).hexdigest()
		os.remove(tmp)
		same = same + 1 if digest == previous else 0
		previous = digest
		if same >= 2:
			return


def simulate(kind, value, x, y):
	win = window()
	win.event_simulate(kind, value, x=int(x), y=int(win.height - y))


def move_edge(target, edge, delta):
	"""Drags the top or bottom border of an area by delta pixels (positive is up) with simulated mouse input."""
	win = window()
	x, y, w, h = target.x, win.height - (target.y + target.height), target.width, target.height
	y0 = y - 2 if edge == 'TOP' else y + h + 1
	x0 = x + w // 2
	simulate('MOUSEMOVE', 'NOTHING', x0, y0)
	yield 0.1
	simulate('LEFTMOUSE', 'PRESS', x0, y0)
	yield 0.1
	for i in range(1, 11):
		simulate('MOUSEMOVE', 'NOTHING', x0, y0 - delta * i / 10)
		yield 0.03
	simulate('LEFTMOUSE', 'RELEASE', x0, y0 - delta)
	yield 0.2
	view = area('VIEW_3D')
	simulate('MOUSEMOVE', 'NOTHING', view.x + view.width // 3, win.height - (view.y + view.height) + view.height // 3)
	yield 0.1


def view_angle(yaw, pitch, distance, target):
	r3d = area('VIEW_3D').spaces.active.region_3d
	r3d.view_perspective = 'PERSP'
	r3d.view_rotation = Euler((math.radians(90 - pitch), 0.0, math.radians(yaw)), 'XYZ').to_quaternion()
	r3d.view_distance = distance
	r3d.view_location = Vector(target)


def light_theme():
	path = next(os.path.join(d, "Blender_Light.xml") for d in bpy.utils.preset_paths("interface_theme")
				if os.path.exists(os.path.join(d, "Blender_Light.xml")))
	bpy.ops.script.execute_preset(filepath=path, menu_idname="USERPREF_MT_interface_theme_presets")


def name_actions(gltf):
	"""Blender cuts action names at 63 characters; renames each action to its clip file name, matched by name prefix
	and length against the glTF animations."""
	with open(gltf, encoding="utf-8") as f:
		g = json.load(f)
	animations = [(a["name"], max(g["accessors"][s["input"]]["max"][0] for s in a["samplers"])) for a in g["animations"]]
	fps = bpy.context.scene.render.fps
	for action in list(bpy.data.actions):
		base = re.sub("[.][0-9]{3}$", "", action.name)
		length = action.frame_range[1] - action.frame_range[0]
		hits = [n for n, t in animations if n[:len(base)] == base and abs(t * fps - length) < 0.6]
		if len(hits) == 1:
			action.name = hits[0].rsplit("/", 1)[-1]


def import_model():
	"""Imports the agent and keeps only its body: first person meshes hidden, the clips' weapon skeletons and the bone
	shape collection unlinked."""
	for o in list(bpy.data.objects):
		bpy.data.objects.remove(o, do_unlink=True)
	for c in list(bpy.data.collections):
		bpy.data.collections.remove(c)
	bpy.data.orphans_purge(do_local_ids=True, do_linked_ids=True, do_recursive=True)
	with override(area('VIEW_3D')):
		bpy.ops.import_scene.gltf(filepath=ARGS["gltf"], bone_heuristic='BLENDER', bone_shape_scale_factor=0.3)
	name_actions(ARGS["gltf"])
	body = max((o for o in bpy.data.objects if o.type == 'ARMATURE'), key=lambda o: len(o.data.bones))
	for o in bpy.data.objects:
		if o.type == 'MESH' and "firstperson" in o.name:
			o.hide_set(True)
	for o in list(bpy.context.scene.collection.objects):
		if o.type == 'ARMATURE' and o is not body or "empty_mesh_reference" in o.name:
			bpy.context.scene.collection.objects.unlink(o)
	shapes = bpy.data.collections.get("glTF_not_exported")
	if shapes and shapes.name in bpy.context.scene.collection.children:
		bpy.context.scene.collection.children.unlink(shapes)
	body.show_in_front = False
	return body


def set_clip(body, action):
	data = body.animation_data or body.animation_data_create()
	data.action = action
	data.action_slot = next(s for s in action.slots if s.target_id_type == 'OBJECT')
	start, end = action.frame_range
	scene = bpy.context.scene
	scene.frame_start, scene.frame_end = int(math.floor(start)), max(int(math.ceil(end)), int(start) + 1)
	return start, end - start


def set_time(frame):
	bpy.context.scene.frame_set(int(math.floor(frame)), subframe=frame - math.floor(frame))


def main():
	if ARGS["theme"] == "light":
		light_theme()
	body = import_model()
	for o in bpy.context.view_layer.objects:
		o.select_set(False)
	bpy.context.view_layer.objects.active = body
	view = area('VIEW_3D')
	view.spaces.active.shading.type = 'MATERIAL'
	view.spaces.active.overlay.show_bones = False
	view.spaces.active.overlay.show_outline_selected = False
	yield 0.5
	with override(area('OUTLINER')):
		bpy.ops.outliner.show_one_level(open=True)
	yield from move_edge(area('OUTLINER'), 'BOTTOM', -260)
	area('PROPERTIES').spaces.active.context = 'DATA'
	bottom = area('DOPESHEET_EDITOR')
	bottom.ui_type = 'DOPESHEET'
	bottom.spaces.active.ui_mode = 'ACTION'
	bottom.spaces.active.dopesheet.show_only_selected = False
	bottom.spaces.active.show_region_channels = True
	yield 0.25
	yield from move_edge(bottom, 'TOP', 300)
	yield 0.5
	start, length = set_clip(body, bpy.data.actions[ARGS["clip"]])
	repeats = int(ARGS["repeats"])
	n = round(repeats * length / bpy.context.scene.render.fps * 30.0)
	set_time(start)
	for _ in range(int(ARGS.get("expand", 1))):
		with override(bottom):
			bpy.ops.anim.channels_expand(all=True)
		yield 0.25
	with override(bottom):
		bpy.ops.action.view_all()
	yaw, amplitude = float(ARGS["yaw"]), float(ARGS["yaw_amplitude"])
	pitch, distance = float(ARGS["pitch"]), float(ARGS["distance"])
	target = [float(x) for x in ARGS["target"].split(",")]
	view_angle(yaw, pitch, distance, target)
	yield from wait_stable(view)
	log("frames", n, "clip length", length)
	for i in range(n):
		set_time(start + (i * repeats * length / n) % length)
		view_angle(yaw + amplitude * math.sin(2 * math.pi * i / n), pitch, distance, target)
		yield float(ARGS["frame_wait"])
		screenshot(os.path.join(OUT, f"f{i:04d}.png"))


def finish(status):
	RESULT["status"] = status
	with open(os.path.join(OUT, "result.json"), "w", encoding="utf-8") as f:
		json.dump(RESULT, f, indent=1)
	with override():
		bpy.ops.wm.quit_blender()


def run(steps):
	def tick():
		try:
			delay = next(steps)
		except StopIteration:
			finish("ok")
			return None
		except Exception:
			RESULT["errors"].append(traceback.format_exc())
			finish("error")
			return None
		for a in window().screen.areas:
			a.tag_redraw()
		return 0.25 if delay is None else float(delay)

	bpy.app.timers.register(tick, first_interval=1.0)


prefs = bpy.context.preferences
prefs.use_preferences_save = False
prefs.view.show_splash = False
prefs.view.render_display_type = 'NONE'
run(main())
