"""Records the s2v.app highlight tiles of shots/*.json, checks loop seams, and encodes the site files.

python -X utf8 highlights.py record <slot> [<slot> ...] [--theme light,dark] [options]
python -X utf8 highlights.py seam <video.mp4> [...]
python -X utf8 highlights.py compare <a.mp4> <b.mp4>
python -X utf8 highlights.py encode [<slot> ...] [--site DIR]

README.md lists the options and environment variables.
"""

import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from kit import FPS, KIT, SHOTS, Config, slot_of, Encoder, KitError, Viewer, compare, cos01, list_scroll, list_scroll_range, park_origin, process_windows, \
	decode, seam, site_encode, snippet, user32, window_rect

RECORDERS = {}


def recorder(kind):
	def register(function):
		RECORDERS[kind] = function
		return function
	return register


def run_actions(viewer, tab, actions, cameras=None):
	"""Runs setup or beat actions in order. Each action is an object with the keys README.md lists."""
	for action in actions:
		if "step" in action:
			viewer.call("step", tab=tab, seconds=action["step"])
		if "camera" in action:
			viewer.call("camera", tab=tab, **cameras[0])
		if "controls" in action:
			viewer.call("set_controls", tab=tab, changes=action["controls"])
		if "simulation" in action:
			viewer.call("simulation", tab=tab, state=action["simulation"])
		if "input" in action:
			arguments = {"id": entity_id(viewer, tab, action["targetname"]), "input": action["input"]}
			if "parameter" in action:
				arguments["parameter"] = action["parameter"]
			viewer.call("fire_input", tab=tab, **arguments)
		if "eval" in action:
			viewer.eval(snippet(action["eval"], **action.get("with", {})), tab=tab)
		if "tool_brushes" in action:
			show_tool_brushes(viewer, tab, action["tool_brushes"])


def show_tool_brushes(viewer, tab, groups):
	"""Show Tools with only these groups of the Tool Brushes vis group, or neither for no groups."""
	on = len(groups) > 0
	changes = [{"name": "Show Tools", "value": on}, {"name": "Auto Vis Groups", "item": "Tool Brushes", "value": on}]
	if on:
		controls = viewer.call("list_controls", tab=tab, items=True)
		items = next(c for g in controls for c in g["controls"] if c.get("name") == "Auto Vis Groups")["items"]
		for item in items:
			path = item.split("/")
			if len(path) == 2 and path[1] not in groups:
				changes.append({"name": "Auto Vis Groups", "item": item, "value": False})
	viewer.call("set_controls", tab=tab, changes=changes)


def sideways(camera, offset):
	"""The camera moved by offset units perpendicular to its look direction in the XY plane."""
	p, look = camera["position"], camera["look_at"]
	fx, fy = look[0] - p[0], look[1] - p[1]
	length = math.hypot(fx, fy)
	return {"position": [p[0] + fy / length * offset, p[1] - fx / length * offset, p[2]], "look_at": look, "fov": camera["fov"]}


def camera_path(shot, model_x=None):
	"""One camera per frame. An orbit with track_speed follows a model that walks along +X from model_x, its position
	after the setup."""
	c, n = shot["camera"], shot["frames"]
	cameras = []
	for i in range(n):
		if c["path"] == "dolly":
			offset = c["amplitude"] * (math.sin(2 * math.pi * i / n + c["phase"]) - (math.sin(c["phase"]) if c.get("from_start") else 0))
			cameras.append(sideways(c, offset))
		else:
			a = math.radians(c["angle"]) + 2 * math.pi * c["turns"] * i / n
			start = c.get("track_speed", 0) * c.get("track_from", 0) if model_x is None else model_x
			x = start + c.get("track_speed", 0) * (i + 1) / FPS
			lx, ly, lz = c["look_at"]
			cameras.append({"position": [x + lx + c["radius"] * math.cos(a), ly + c["radius"] * math.sin(a), c["height"]],
							"look_at": [x + lx, ly, lz], "fov": c["fov"]})
	return cameras


@recorder("viewport")
def record_viewport(config, slot, shot, theme, out):
	"""A 3D view rendered at 1920x1080 by record_video, the camera on a path, with beats between segments."""
	viewer = Viewer(config, theme)
	try:
		viewer.size(2300, 1400)
		tab = viewer.open(config.link(shot["file"]))
		viewer.call("set_viewport", tab=tab, width=1920, height=1080)
		viewer.call("set_controls", tab=tab, changes=shot.get("controls", []))
		cameras = camera_path(shot)
		run_actions(viewer, tab, shot.get("setup", []), cameras)
		if "track_speed" in shot["camera"]:
			model_x = viewer.eval('return Scene.AllNodes.First(n => n.GetType().Name.Contains("Model")).Transform.Translation.X;', tab=tab)
			cameras = camera_path(shot, model_x)
		if "world" in shot:
			start_world(viewer, tab, shot["world"], cameras, config.tmp / f"{slot}-{theme}-warm.mp4")
		beats = sorted(shot.get("beats", []), key=lambda b: b["frame"])
		starts = [0] + [b["frame"] for b in beats] + [shot["frames"]]
		for k in range(len(starts) - 1):
			if k > 0:
				run_actions(viewer, tab, [beats[k - 1]], cameras)
			viewer.call("record_video", tab=tab, path=str(out), cameras=cameras[starts[k]:starts[k + 1]], timestep=1 / FPS,
						crf=SHOTS["take"]["crf"], finish=k == len(starts) - 2)
	finally:
		viewer.close()


def entity_id(viewer, tab, targetname):
	found = viewer.call("find_entities", tab=tab, targetname=targetname).get("entities", [])
	if not found:
		raise KitError(f"No entity matches targetname {targetname}.")
	return found[0]["id"]


def restart_world(viewer, tab):
	viewer.call("simulation", tab=tab, state="stopped")
	viewer.call("simulation", tab=tab, state="playing")
	viewer.call("pause")
	viewer.call("step", tab=tab, seconds=0.5)


def lock_exposure(viewer, tab):
	"""Steps until auto exposure settles at the current camera, then fixes the exposure at that value."""
	exposure = "var p = Renderer.Postprocess; return new { auto = p.State.ExposureSettings.AutoExposureEnabled, current = p.CurrentExposure, target = p.TargetExposure };"
	viewer.eval("Renderer.Postprocess.CustomExposure = -1; return 1;", tab=tab)
	for i in range(40):
		viewer.call("step", tab=tab, seconds=0.5)
		e = viewer.eval(exposure, tab=tab)
		if not e["auto"] or (i >= 5 and abs(math.log2(e["current"] / e["target"])) < 0.005):
			break
	viewer.eval("var p = Renderer.Postprocess; p.CustomExposure = p.TonemapScalar; return p.CustomExposure;", tab=tab)


def start_world(viewer, tab, world, cameras, warm):
	"""Plays the map's entity logic: locks auto exposure once it settles, restarts the world and fires the inputs until
	the check entity went the wanted way (a random logic_case may pick another), steps to the clip start, and renders
	the end of the camera path first, so effects that depend on the camera history match at the seam."""
	restart_world(viewer, tab)
	lock_exposure(viewer, tab)
	warm_frames = world["warm_frames"]
	check = world.get("check")
	for _ in range(16):
		restart_world(viewer, tab)
		for i in world["inputs"]:
			arguments = {"id": entity_id(viewer, tab, i["targetname"]), "input": i["input"], "delay": i.get("delay", 0)}
			if "parameter" in i:
				arguments["parameter"] = i["parameter"]
			viewer.call("fire_input", tab=tab, **arguments)
		viewer.call("step", tab=tab, seconds=world["pre"] - warm_frames / FPS)
		if not check:
			break
		position = viewer.call("get_entity", tab=tab, id=entity_id(viewer, tab, check["targetname"]))["position"]
		if position[check["axis"]] * check["sign"] > 0:
			break
	else:
		raise KitError(f"{check['targetname']} never went the wanted way.")
	viewer.call("record_video", tab=tab, path=str(warm), cameras=cameras[-warm_frames:], timestep=1 / FPS, crf=SHOTS["take"]["draft_crf"])
	warm.unlink()


@recorder("respawn")
def record_respawn(config, slot, shot, theme, out):
	"""A particle system spawned on a fixed frame cycle in a map, so the scene repeats with that period, recorded after a
	pre-roll. What runs on shader time (foliage, clouds) never repeats, so the last frames are cross-blended into the first."""
	viewer = Viewer(config, theme)
	try:
		viewer.size(2300, 1400)
		tab = viewer.open(config.link(shot["file"]))
		viewer.call("set_viewport", tab=tab, width=1920, height=1080)
		viewer.call("set_controls", tab=tab, changes=shot.get("controls", []))
		c, period, blend = shot["camera"], shot["frames"], shot["crossfade"]
		p, t = c["position"], c["target"]
		yaw0 = math.atan2(t[1] - p[1], t[0] - p[0])
		horizontal = math.hypot(t[0] - p[0], t[1] - p[1])
		cameras = []
		for i in range(period):
			phase = 2 * math.pi * i / period
			yaw = yaw0 + math.radians(c["yaw_amplitude"]) * math.sin(phase)
			cameras.append({"position": p, "look_at": [p[0] + horizontal * math.cos(yaw), p[1] + horizontal * math.sin(yaw), t[2] + c["height_amplitude"] * math.sin(2 * phase)],
							"fov": c["fov"]})
		nodes = []

		def spawn():
			particle = shot["particle"]
			nodes.append(viewer.call("spawn_particle", tab=tab, path=particle["path"], position=particle["position"], seed=particle["seed"])["node"])
			if len(nodes) > particle["keep"]:
				viewer.call("set_particles", tab=tab, nodes=[nodes.pop(0)], remove=True)

		chunk = shot["preroll_chunk"]
		for g in range(0, shot["preroll"], chunk):
			if g % period == 0:
				spawn()
			viewer.call("camera", tab=tab, **cameras[(g + chunk - 1) % period])
			viewer.call("step", tab=tab, seconds=chunk / FPS, timestep=1 / FPS)
		raw = config.tmp / f"{slot}-{theme}-raw.mp4"
		g, end = shot["preroll"], shot["preroll"] + period + blend
		while g < end:
			stop = min(end, (g // period + 1) * period)
			if g % period == 0:
				spawn()
			viewer.call("record_video", tab=tab, path=str(raw), timestep=1 / FPS, crf=0, finish=stop == end, cameras=[cameras[k % period] for k in range(g, stop)])
			g = stop
	finally:
		viewer.close()
	crossfade(raw, out, period, blend)
	raw.unlink()


def crossfade(source, out, period, blend):
	"""source has period + blend frames whose camera repeats with the period. Writes frames blend .. period - 1, then
	frames period .. period + blend - 1 faded into frames 0 .. blend - 1, so the clip is one period long and wraps smoothly."""
	video = Encoder(out)
	head = []
	for i, frame in enumerate(decode(source)):
		if i < blend:
			head.append(frame.astype(np.float32))
		elif i < period:
			video.add(frame.astype(np.uint8))
		elif i < period + blend:
			x = (i - period + 0.5) / blend
			x = x * x * (3 - 2 * x)
			video.add(np.clip(frame * (1 - x) + head[i - period] * x + 0.5, 0, 255).astype(np.uint8))
	video.close()


@recorder("package_grid")
def record_package_grid(config, slot, shot, theme, out):
	"""The package viewer window with a folder of texture thumbnails, its grid scrolled down its full range and back."""
	viewer = Viewer(config, theme)
	try:
		tab = viewer.open(config.link(shot["file"]))
		listview = viewer.eval(snippet("package_folder.cs", FOLDER=shot["folder"]), ui=True, tab=tab)
		time.sleep(8)
		thumbnails = snippet("package_thumbnails.cs")
		list_scroll(listview, -100000)
		time.sleep(0.5)
		amplitude = list_scroll_range(listview)
		for y in range(0, amplitude + 400, 400):
			list_scroll(listview, -100000)
			list_scroll(listview, y)
			viewer.eval(thumbnails, ui=True, tab=tab)
			time.sleep(3)
		list_scroll(listview, -100000)
		viewer.eval(thumbnails, ui=True, tab=tab)
		time.sleep(3)
		video = Encoder(out)
		position = 0
		for i in range(shot["frames"]):
			target = round(amplitude * cos01(i, shot["frames"]))
			if target != position:
				list_scroll(listview, target - position)
				position = target
			video.add(viewer.capture()[:1080])
		video.close()
	finally:
		viewer.close()


def fit_gl_view(viewer, tab, width, height, collapse=False):
	"""Sizes the parked window so the GL view is width x height."""
	viewer.size(1922, 1119)
	rect = viewer.eval(snippet("control_rect.cs", COLLAPSE=str(collapse).lower()), ui=True, tab=tab)
	for _ in range(4):
		if (rect["w"], rect["h"]) == (width, height):
			return
		frame = viewer.capture().shape
		viewer.size(frame[1] + width - rect["w"], frame[0] + height - rect["h"])
		time.sleep(0.4)
		rect = viewer.eval(snippet("control_rect.cs", COLLAPSE="false"), ui=True, tab=tab)
	raise KitError(f"The GL view is {rect['w']}x{rect['h']}, not {width}x{height}.")


def read_bgra(path, width, height):
	return np.fromfile(path, np.uint8).reshape(height, width, 4)[:, :, 2::-1]


@recorder("texture")
def record_texture(config, slot, shot, theme, out):
	"""A texture tab without its sidebar: channel views held in turn while the view pans down the texture and back."""
	viewer = Viewer(config, theme)
	try:
		tab = viewer.open(config.link(shot["file"]))
		time.sleep(1)
		fit_gl_view(viewer, tab, 1920, 1080, collapse=True)
		pixels = config.tmp / f"{slot}-{theme}.raw"
		video = Encoder(out)
		cache, state = {}, None
		for i in range(shot["frames"]):
			wanted = shot["states"][(i // shot["hold"]) % len(shot["states"])]
			y = round(shot["y_from"] + (shot["y_to"] - shot["y_from"]) * cos01(i, shot["frames"]), 2)
			key = (wanted, y)
			if key not in cache:
				if wanted != state:
					viewer.eval(snippet("select_dropdown.cs", ITEM=wanted), ui=True, tab=tab)
					state = wanted
				size = viewer.eval(snippet("texture_frame.cs", X=shot["x"], Y=y, SCALE=shot["scale"], OUT=pixels), tab=tab)
				cache[key] = read_bgra(pixels, size["w"], size["h"])[:1080, :1920].copy()
			video.add(cache[key])
		video.close()
		pixels.unlink()
	finally:
		viewer.close()


@recorder("graph_pan")
def record_graph_pan(config, slot, shot, theme, out):
	"""A node graph canvas sized to 1920x1080, its view centre moving between two graph points and back."""
	viewer = Viewer(config, theme)
	try:
		tab = viewer.open(config.link(shot["file"]))
		viewer.call("select_sub_tab", tab=tab, name=shot["sub_tab"])
		viewer.eval("return System.Threading.Tasks.Task.Run(() => GUI.Types.GLViewers.RenderLoopThread.DrawFrames(Viewer, "
					f"{shot['warmup_frames']}, TimeSpan.FromSeconds(50), default)).GetAwaiter().GetResult();", ui=True, tab=tab)
		fit_gl_view(viewer, tab, 1920, 1080)
		bounds = viewer.eval("var b = ((GUI.Types.GLViewers.GLGraphViewer)Viewer).graphBounds; return new { b.Left, b.Top };", tab=tab)
		pixels = config.tmp / f"{slot}-{theme}.raw"
		a, b, scale, n = shot["from"], shot["to"], shot["scale"], shot["frames"]
		video = Encoder(out)
		for i in range(n):
			k = cos01(i, n)
			x = (a[0] + (b[0] - a[0]) * k - bounds["left"]) * scale - 960
			y = (a[1] + (b[1] - a[1]) * k - bounds["top"]) * scale - 540
			size = viewer.eval(snippet("graph_frame.cs", X=repr(x), Y=repr(y), SCALE=scale, OUT=pixels), tab=tab)
			video.add(read_bgra(pixels, size["w"], size["h"]))
		video.close()
		pixels.unlink()
	finally:
		viewer.close()


@recorder("decompile_composite")
def record_decompile_composite(config, slot, shot, theme, out):
	"""The model on the left switching a body group, its decompiled source on the right with the drawn choice highlighted."""
	viewer = Viewer(config, theme)
	try:
		viewer.size(1920, 1300)
		link = config.link(shot["file"])
		source = config.tmp / f"{slot}-{theme}.txt"
		tab = viewer.open(link)
		viewer.eval(snippet("decompile.cs", OUT=source), ui=True, tab=tab)
		viewer.call("close_tab", tab=tab)
		tab = viewer.open(link)
		width = shot["model_width"]
		viewer.call("set_viewport", tab=tab, width=width, height=1080)
		viewer.call("set_controls", tab=tab, changes=shot["controls"])
		viewer.call("step", tab=tab, seconds=shot["pose_time"])
		panel = CodePanel(shot, theme, source.read_text(encoding="utf-8"))
		pixels = config.tmp / f"{slot}-{theme}.raw"
		c, n = shot["camera"], shot["frames"]
		video = Encoder(out)
		shown = None
		for i in range(n):
			k, nxt, f = panel.state(i / FPS)
			if shot["choices"][k] != shown:
				shown = shot["choices"][k]
				viewer.eval(f'Viewer.modelSceneNode.SetBodyGroupChoice("{shot["body_group"]}", {shown}); return 0;', tab=tab)
			yaw = math.radians(c["yaw"] + c["yaw_amplitude"] * math.sin(2 * math.pi * i / n))
			pitch = math.radians(c["pitch"] + c["pitch_amplitude"] * math.sin(4 * math.pi * i / n))
			la = c["look_at"]
			position = [la[0] + c["distance"] * math.cos(yaw) * math.cos(pitch), la[1] + c["distance"] * math.sin(yaw) * math.cos(pitch),
						la[2] + c["distance"] * math.sin(pitch)]
			viewer.call("camera", tab=tab, position=position, look_at=la, fov=c["fov"])
			viewer.call("screenshot", tab=tab, path=str(pixels), raw=True)
			frame = panel.draw(k, nxt, f)
			frame.paste(Image.fromarray(np.ascontiguousarray(read_bgra(pixels, width, 1080))), (0, 0))
			video.add(np.asarray(frame))
		video.close()
		pixels.unlink()
		source.unlink()
	finally:
		viewer.close()


class CodePanel:
	"""Draws the decompiled block beside the render: header, line numbers, KV3 colouring and the highlighted choice."""

	def __init__(self, shot, theme, text):
		self.shot, self.p = shot, {k: tuple(v) for k, v in shot["palette"][theme].items()}
		self.x0, self.pad, self.head = shot["model_width"], 44, 132
		lines = text.splitlines()
		start = next(i for i, line in enumerate(lines) if line.strip() == shot["block"]) - 2
		depth = len(lines[start]) - len(lines[start].lstrip("\t"))
		end = next(i for i in range(start + 1, len(lines)) if lines[i].startswith("\t" * depth + "}"))
		self.first_line = start + 1
		self.block = [line[depth:] for line in lines[start:end + 1]]
		self.choices = []
		for i, line in enumerate(self.block):
			if '_class = "BodyGroupChoice"' in line:
				j = i + 1
				while not re.match(r"^\t{2}\},?$", self.block[j]):
					j += 1
				self.choices.append((i - 1, j))
		fonts = Path("C:/Windows/Fonts")
		self.sans, self.sans_bold = str(fonts / shot["fonts"]["sans"]), str(fonts / shot["fonts"]["sans_bold"])
		mono = str(fonts / shot["fonts"]["mono"])
		size = 40
		longest = max(len(line.replace("\t", "  ")) for line in self.block)
		while True:
			self.font = ImageFont.truetype(mono, size)
			self.gutter = int(self.font.getlength("000")) + 28
			if self.gutter + self.font.getlength("x" * longest) <= 1920 - self.x0 - self.pad * 2:
				break
			size -= 1
		self.line_height = int(size * 1.38)
		self.visible = (1080 - self.head - self.pad) / self.line_height

	def state(self, t):
		"""The choice drawn at time t, the next one, and how far the highlight has glided towards it."""
		seconds, glide, count = self.shot["seconds_per_choice"], self.shot["glide"], len(self.shot["choices"])
		k = int(t // seconds) % count
		into = t - k * seconds
		if into > seconds - glide:
			x = (into - (seconds - glide)) / glide
			return k, (k + 1) % count, x * x * (3 - 2 * x)
		return k, k, 0.0

	def focus(self, k):
		a, b = self.choices[self.shot["choices"][k]]
		return (a + b) / 2

	def draw(self, k, nxt, f):
		p, x0, pad = self.p, self.x0, self.pad
		frame = Image.new("RGB", (1920, 1080), p["panel"])
		d = ImageDraw.Draw(frame)
		d.line((x0, 0, x0, 1080), fill=p["dim"], width=1)
		header = self.shot["header"]
		d.text((x0 + pad, 44), header["title"], font=ImageFont.truetype(self.sans_bold, 40), fill=p["fg"])
		d.text((x0 + pad, 94), header["subtitle"], font=ImageFont.truetype(self.sans, 26), fill=p["dim"])
		d.text((1920 - pad, 52), header["game"], font=ImageFont.truetype(self.sans, 26), fill=p["dim"], anchor="ra")
		position = self.focus(k) * (1 - f) + self.focus(nxt) * f
		top = max(0.0, position - self.visible / 2 + 0.5)
		highlight = {}
		for index in range(len(self.choices)):
			weight = 1.0 if k == nxt and self.shot["choices"][k] == index else 0.0
			if k != nxt:
				weight = (1 - f) * (self.shot["choices"][k] == index) + f * (self.shot["choices"][nxt] == index)
			a, b = self.choices[index]
			for line in range(a, b + 1):
				highlight[line] = max(highlight.get(line, 0), weight)
		self.draw_code(frame, (x0 + pad - 20, self.head + 14, 1920 - pad + 20, 1080), top, highlight)
		return frame

	def draw_code(self, image, box, top, highlight, fade=40):
		x0, y0, x1, y1 = box
		p, font, lh = self.p, self.font, self.line_height
		layer = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0))
		d = ImageDraw.Draw(layer)
		first = int(top) - 1
		shift = -(top - int(top)) * lh
		for row in range(int((y1 - y0) / lh) + 3):
			index = first + row
			y = shift + (row - 1) * lh
			if index < 0 or index >= len(self.block):
				continue
			alpha = highlight.get(index, 0)
			if alpha > 0:
				d.rectangle((0, y, x1 - x0, y + lh), fill=p["hl"][:3] + (int(p["hl"][3] * alpha),))
				d.rectangle((0, y, 6, y + lh), fill=p["hlbar"] + (int(255 * alpha),))
			number = str(index + self.first_line)
			d.text((self.gutter - 16 - font.getlength(number), y + (lh - font.size) / 2 - 2), number, font=font, fill=p["dim"])
			x = self.gutter
			for text, colour in tokens(self.block[index].replace("\t", "  "), p):
				if text.strip():
					d.text((x, y + (lh - font.size) / 2 - 2), text, font=font, fill=colour)
				x += font.getlength(text)
		alpha = np.asarray(layer.getchannel("A"), np.float32)
		ramp = 1 - (1 - np.arange(fade) / fade) ** 2
		alpha[:fade] *= ramp[:, None]
		alpha[-fade:] *= ramp[::-1, None]
		layer.putalpha(Image.fromarray(alpha.astype(np.uint8)))
		image.paste(layer, (x0, y0), layer)


def tokens(line, p):
	"""Splits a KV3 line into (text, colour) runs: keys, strings, numbers and literals, punctuation, comments."""
	out, i, n = [], 0, len(line)
	while i < n:
		c = line[i]
		if line.startswith("//", i):
			out.append((line[i:], p["comment"]))
			break
		if c == '"':
			j = line.find('"', i + 1)
			j = n - 1 if j < 0 else j
			rest = line[j + 1:].lstrip()
			key = rest.startswith("=") or (rest.startswith('"') and not any(t.strip() for t, _ in out))
			out.append((line[i:j + 1], p["key"] if key else p["str"]))
			i = j + 1
		elif c.isalpha() or c == "_":
			j = i
			while j < n and (line[j].isalnum() or line[j] in "_:."):
				j += 1
			word = line[i:j]
			out.append((word, p["num"] if word in ("true", "false", "null") else p["key"]))
			i = j
		elif c.isdigit() or (c == "-" and i + 1 < n and line[i + 1].isdigit()):
			j = i + 1
			while j < n and (line[j].isdigit() or line[j] in ".e-"):
				j += 1
			out.append((line[i:j], p["num"]))
			i = j
		else:
			j = i
			while j < n and not (line[j] == '"' or line[j].isalnum() or line[j] == "_" or line.startswith("//", j)):
				j += 1
			j = max(j, i + 1)
			out.append((line[i:j], p["punct"]))
			i = j
	return out


SELECT_TAB = "MainForm.Tabs.SelectedTab = Tab; return 0;"


def select_tab(viewer, tab):
	"""Brings a main tab to the front. It must run on the UI thread."""
	viewer.eval(SELECT_TAB, ui=True, tab=tab)


def keep_drawing(viewer, tab, on):
	viewer.eval(snippet("keep_drawing.cs", ON=str(on).lower()), tab=tab)


def tab_cameras(spec):
	"""One camera per frame of a tab: a slide forward from the camera position at the tab's speed in units per second, with fixed angles."""
	camera = spec["camera"]
	pitch = math.radians(camera["angles"][0])
	yaw = math.radians(camera["angles"][1])
	direction = [math.cos(pitch) * math.cos(yaw), math.cos(pitch) * math.sin(yaw), -math.sin(pitch)]
	cameras = []
	for i in range(spec["frames"]):
		distance = spec["speed"] * i / FPS
		position = [camera["position"][axis] + direction[axis] * distance for axis in range(3)]
		cameras.append({"position": position, "angles": camera["angles"], "fov": camera["fov"]})
	return cameras


def prepare_tab(viewer, tab, spec):
	"""The tab in front gets the chrome fix, its scene time, drawing kept on, textures streamed in, tools hidden and the exposure fixed."""
	viewer.eval(snippet("hero_chrome.cs"), ui=True, tab=tab)
	viewer.call("pause", paused=False)
	viewer.call("camera", tab=tab, **spec["camera"])
	viewer.call("step", tab=tab, seconds=1.0)
	viewer.call("pause")
	keep_drawing(viewer, tab, True)
	viewer.eval(snippet("texture_streaming.cs"), tab=tab)
	for beat in spec.get("beats", []):
		if "tool_brushes" in beat:
			show_tool_brushes(viewer, tab, beat["tool_brushes"])
			settle(viewer)
	show_tool_brushes(viewer, tab, [])
	if "exposure" in spec:
		viewer.eval(f"Renderer.Postprocess.CustomExposure = {spec['exposure'][viewer.theme]}f; return 0;", tab=tab)
	else:
		lock_exposure(viewer, tab)
	settle(viewer)


def draw_camera_path(viewer, tab, cameras, previous):
	"""Draws every tenth camera of the path and the last one, so texture streaming has measured the textures the path shows."""
	for camera in cameras[::10] + [cameras[-1]]:
		viewer.call("camera", tab=tab, **camera)
		previous = capture_moved(viewer, previous)


def whole_textures(viewer, tab, on):
	"""Makes the streamed textures the tab has drawn hold their whole mip chains, or returns them to demand streaming."""
	viewer.eval(snippet("whole_textures.cs", ON=str(on).lower()), tab=tab)


def check_video_memory(viewer, tab, name):
	"""Fails if texture streaming of the tab ran short of video memory, because its textures then lose detail."""
	if viewer.eval(snippet("low_video_memory.cs"), tab=tab):
		raise KitError(f"The tab {name} ran short of video memory. Free video memory and record again.")


def wait_for_switch(viewer, previous):
	"""Waits until the window differs from the previous frame and two captures in a row match, so a tab switch has drawn."""
	deadline = time.time() + 15
	previous = previous.astype(np.int16)
	last = viewer.capture()[:1080].astype(np.int16)
	while time.time() < deadline:
		time.sleep(0.05)
		frame = viewer.capture()[:1080].astype(np.int16)
		changed = np.abs(frame - previous).mean() > 5
		steady = np.abs(frame - last).mean() < 0.1
		if changed and steady:
			return
		last = frame
	raise KitError("The window did not show the selected tab.")


def capture_moved(viewer, previous):
	"""Captures the window until it differs from the previous frame, so the view of the moved camera has drawn."""
	deadline = time.time() + 15
	sample = previous[::4, ::4].astype(np.int16)
	while time.time() < deadline:
		frame = viewer.capture()[:1080]
		if np.abs(frame[::4, ::4] - sample).mean() >= 0.1:
			return frame
	raise KitError("The window did not show the moved camera.")


@recorder("tabs")
def record_tabs(config, slot, shot, theme, out):
	"""Several maps in tabs of one viewer window. Each tab's camera slides over its frames, then the next tab is
	selected, so the clip cuts from tab to tab."""
	specs = shot["tabs"]
	total = sum(spec["frames"] for spec in specs)
	if total != shot["frames"]:
		raise KitError(f"The tabs have {total} frames, the shot {shot['frames']}.")
	viewer = Viewer(config, theme)
	try:
		ids = []
		for spec in specs:
			link = config.link(spec["file"] if "file" in spec else spec["files"][theme])
			ids.append(viewer.open(link))
		current = None
		for index, spec in enumerate(specs):
			if current is not None:
				keep_drawing(viewer, current, False)
			current = ids[index]
			select_tab(viewer, current)
			prepare_tab(viewer, current, spec)
			check_video_memory(viewer, current, spec["name"])
		video = Encoder(out)
		last = viewer.capture()[:1080]
		for index, spec in enumerate(specs):
			keep_drawing(viewer, current, False)
			current = ids[index]
			select_tab(viewer, current)
			keep_drawing(viewer, current, True)
			cameras = tab_cameras(spec)
			draw_camera_path(viewer, current, cameras, last)
			whole_textures(viewer, current, True)
			viewer.call("camera", tab=current, **cameras[0])
			wait_for_switch(viewer, last)
			beats = {}
			for beat in spec.get("beats", []):
				beats.setdefault(beat["frame"], []).append(beat)
			for i, camera in enumerate(cameras):
				viewer.call("camera", tab=current, **camera)
				run_actions(viewer, current, beats.get(i, []))
				viewer.call("step", tab=current, seconds=1 / FPS, timestep=1 / FPS)
				last = capture_moved(viewer, last)
				video.add(last)
			check_video_memory(viewer, current, spec["name"])
			whole_textures(viewer, current, False)
		video.close()
	finally:
		viewer.close()


def settle(viewer):
	"""Waits until two window captures in a row match, so shaders are compiled and textures streamed."""
	previous = None
	for _ in range(10):
		frame = viewer.capture()[:1080].astype(np.int16)
		if previous is not None and np.abs(frame - previous).mean() < 0.1:
			return
		previous = frame
		time.sleep(0.7)


@recorder("blender")
def record_blender(config, slot, shot, theme, out):
	"""The model exported to glTF by the CLI, imported into Blender, an animation clip looping in the Action Editor."""
	gltf = export_gltf(config, slot, shot)
	frames = config.tmp / f"{slot}-{theme}"
	if frames.exists():
		shutil.rmtree(frames)
	frames.mkdir(parents=True)
	if not config.blender.is_file():
		raise KitError("No Blender: pass --blender or set BLENDER_EXE.")
	w, h = shot["window"]
	x, y = park_origin()
	screen_height = user32.GetSystemMetrics(1)
	arguments = [f"{k}={shot[k]}" for k in ("clip", "repeats", "yaw", "yaw_amplitude", "pitch", "distance", "frame_wait", "expand")]
	arguments += [f"target={','.join(map(str, shot['target']))}", f"gltf={gltf}", f"theme={theme}", f"out={frames}"]
	profile = config.tmp / "blender-profile"
	env = dict(os.environ, BLENDER_USER_RESOURCES=str(profile))
	process = subprocess.Popen([str(config.blender), "--factory-startup", "--no-window-focus", "-p", str(x), str(screen_height - y - h), str(w), str(h),
								"--enable-event-simulate", "--python-exit-code", "3", "--python", str(KIT / "blender" / "clip_loop.py"), "--", *arguments],
							   env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=subprocess.CREATE_NO_WINDOW)
	while process.poll() is None:
		for hwnd in process_windows(process.pid):
			if window_rect(hwnd)[1] < y - 100 and user32.IsWindowVisible(hwnd):
				user32.SetWindowPos(hwnd, None, x, y, 0, 0, 0x1 | 0x4 | 0x10)
		time.sleep(0.02)
	result = json.loads((frames / "result.json").read_text(encoding="utf-8"))
	if result["status"] != "ok":
		raise KitError("Blender: " + "\n".join(result["errors"]))
	take = SHOTS["take"]
	subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(frames / "f%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p",
					"-crf", str(take["crf"]), "-preset", take["preset"], "-movflags", "+faststart", "-an", str(out)], check=True)
	shutil.rmtree(frames)


def export_gltf(config, slot, shot):
	folder = config.tmp / f"{slot}-gltf"
	gltf = folder / Path(shot["file"]["entry"]).with_suffix(".gltf")
	if gltf.exists():
		return gltf
	if not config.cli.is_file():
		raise KitError("No CLI: pass --cli or set S2V_CLI to Source2Viewer-CLI.exe.")
	package = config.link({k: v for k, v in shot["file"].items() if k != "entry"})
	result = subprocess.run([str(config.cli), "-i", package, "--vpk_filepath", shot["file"]["entry"], "-o", str(folder), "--gltf_export_format", "gltf",
					"--gltf_export_animations", "--gltf_textures_adapt"], capture_output=True, text=True, errors="replace")
	if result.returncode:
		raise KitError("The CLI export failed:\n" + result.stderr[-2000:])
	return gltf


def record(config, slots, themes_override):
	for slot in slots:
		shot = SHOTS["shots"][slot]
		themes = themes_override or shot["themes"]
		config.out.mkdir(parents=True, exist_ok=True)
		config.tmp.mkdir(parents=True, exist_ok=True)
		outs = {theme: config.out / f"{slot}-{theme}.mp4" for theme in themes}
		started = time.time()
		for theme in themes:
			RECORDERS[shot["kind"]](config, slot, shot, theme, outs[theme])
		for theme, path in outs.items():
			print(slot, theme, path, json.dumps(seam(path)), flush=True)
		print(slot, "recorded in", round(time.time() - started), "s", flush=True)
	if config.tmp.exists() and not any(config.tmp.iterdir()):
		config.tmp.rmdir()


def main():
	parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
	parser.add_argument("command", choices=["record", "seam", "compare", "encode"])
	parser.add_argument("items", nargs="*", help="slots (shot file names) or shot file paths; default: every file in shots/")
	parser.add_argument("--theme", help="light, dark or light,dark; default: the shot's themes")
	parser.add_argument("--viewer", help="Source2Viewer.exe with the MCP tools (S2V_EXE)")
	parser.add_argument("--cli", help="Source2Viewer-CLI.exe, for the Blender shot (S2V_CLI)")
	parser.add_argument("--blender", help="blender.exe (BLENDER_EXE)")
	parser.add_argument("--steam-library", help="Steam library folder that holds steamapps (STEAM_LIBRARY); default: the Steam install")
	parser.add_argument("--game", action="append", default=[], help="<game>=<game folder> for a game outside that library (S2V_GAME_<GAME>)")
	parser.add_argument("--out", help="folder for the takes, <slot>-<theme>.mp4; default: tools/highlights/takes")
	parser.add_argument("--site", help="folder for the site files; default: src/static/highlights")
	parser.add_argument("--port", type=int, default=13700, help="MCP port of the viewer")
	parser.add_argument("--draft", action="store_true", help="record at the draft CRF of config.json, for quick candidate takes")
	args = parser.parse_args()
	if args.draft:
		SHOTS["take"]["crf"] = SHOTS["take"]["draft_crf"]
	config = Config(args.viewer, args.cli, args.blender, args.steam_library, args.game, args.out, args.port)
	if args.command == "record":
		record(config, [slot_of(i) for i in args.items] or list(SHOTS["shots"]), args.theme.split(",") if args.theme else None)
	elif args.command == "seam":
		for path in args.items:
			print(path, json.dumps(seam(path)))
	elif args.command == "compare":
		print(json.dumps(compare(*args.items)))
	else:
		site = Path(args.site) if args.site else KIT.parent.parent / "src" / "static" / "highlights"
		for slot in [slot_of(i) for i in args.items] or list(SHOTS["shots"]):
			site_encode(slot, SHOTS["shots"][slot], config.out, site)
			print(slot, "->", site, flush=True)


if __name__ == "__main__":
	try:
		main()
	except KitError as e:
		sys.exit(str(e))
