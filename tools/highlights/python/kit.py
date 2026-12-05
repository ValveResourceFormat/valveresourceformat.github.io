"""Shared parts of the highlights kit: settings and game paths, the viewer's MCP client, viewer windows parked below
the desktop, window capture, ffmpeg encoding, the loop seam check and the site encode."""

import ctypes
import json
import math
import os
import re
import subprocess
import time
import urllib.error
import urllib.request
import winreg
from ctypes import wintypes as W
from pathlib import Path

import numpy as np

KIT = Path(__file__).resolve().parent.parent
SHOTS = json.loads((KIT / "config.json").read_text(encoding="utf-8"))
SHOTS["shots"] = {p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted((KIT / "shots").glob("*.json"))}
FPS = SHOTS["fps"]
PROTOCOL = "2026-07-28"
THEMES = {"light": "1", "dark": "2"}


def slot_of(item):
	"""Returns the slot of a slot name or of a shot file path; a file is loaded under its file name."""
	path = Path(item)
	if path.suffix == ".json":
		SHOTS["shots"][path.stem] = json.loads(path.read_text(encoding="utf-8"))
		return path.stem
	if item not in SHOTS["shots"]:
		raise KitError(f"No shot {item}.json in {KIT / 'shots'}.")
	return item


class KitError(RuntimeError):
	pass


class Config:
	"""Paths from command-line options, else environment variables, else defaults."""

	def __init__(self, viewer=None, cli=None, blender=None, steam=None, games=(), out=None, port=13700):
		self.viewer = Path(viewer or os.environ.get("S2V_EXE", ""))
		self.cli = Path(cli or os.environ.get("S2V_CLI", ""))
		self.blender = Path(blender or os.environ.get("BLENDER_EXE", ""))
		self.steam = Path(steam or os.environ.get("STEAM_LIBRARY") or steam_path())
		self.games = dict(g.split("=", 1) for g in games)
		self.out = Path(out or KIT / "takes")
		self.port = port
		self.tmp = self.out / "tmp"

	def game_root(self, key):
		root = self.games.get(key) or os.environ.get(f"S2V_GAME_{key.upper()}")
		return Path(root) if root else self.steam / "steamapps" / "common" / SHOTS["games"][key]["folder"]

	def link(self, spec):
		"""An open_file path: the package itself, or vpk:<package>:<entry> for a file inside it."""
		if "workshop" in spec:
			w = SHOTS["workshop"][spec["workshop"]]
			package = self.steam / "steamapps" / "workshop" / "content" / str(w["appid"]) / str(w["id"]) / w["file"]
		else:
			package = self.game_root(spec["game"]) / spec["package"]
		if not package.exists():
			raise KitError(f"{package} does not exist. Pass --steam-library or --game {spec.get('game', '')}=<game folder>.")
		package = package.as_posix()
		return f"vpk:{package}:{spec['entry']}" if "entry" in spec else package


def steam_path():
	try:
		with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Valve\Steam") as key:
			return winreg.QueryValueEx(key, "SteamPath")[0]
	except OSError:
		return "C:/Program Files (x86)/Steam"


def snippet(name, **subst):
	code = (KIT / "eval" / name).read_text(encoding="utf-8")
	for key, value in subst.items():
		code = code.replace(f"%{key}%", str(value))
	return code


class Mcp:
	def __init__(self, port):
		self.url = f"http://127.0.0.1:{port}/mcp"
		self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
		self.id = 0

	def call(self, tool, arguments=None, timeout=900):
		self.id += 1
		arguments = arguments or {}
		params = {"name": tool, "arguments": arguments,
				  "_meta": {"io.modelcontextprotocol/protocolVersion": PROTOCOL, "io.modelcontextprotocol/clientCapabilities": {}}}
		body = json.dumps({"jsonrpc": "2.0", "id": self.id, "method": "tools/call", "params": params}).encode()
		headers = {"Content-Type": "application/json", "Accept": "application/json", "MCP-Protocol-Version": PROTOCOL,
				   "Mcp-Method": "tools/call", "Mcp-Name": tool}
		request = urllib.request.Request(self.url, data=body, headers=headers, method="POST")
		try:
			with self.opener.open(request, timeout=timeout) as response:
				reply = json.load(response)
		except urllib.error.HTTPError as e:
			reply = json.load(e)
		if "error" in reply:
			raise KitError(f"{tool}: {reply['error'].get('message')}")
		result = reply["result"]
		text = next((c["text"] for c in result.get("content", []) if c.get("type") == "text"), "")
		if result.get("isError"):
			raise KitError(f"{tool}: {text}")
		try:
			return json.loads(text) if text else None
		except ValueError:
			return text


user32 = ctypes.WinDLL("user32", use_last_error=True)
gdi32 = ctypes.WinDLL("gdi32")
dwmapi = ctypes.WinDLL("dwmapi")
H = W.HANDLE
user32.GetDC.restype = H
user32.GetDC.argtypes = [W.HWND]
user32.ReleaseDC.argtypes = [W.HWND, H]
user32.PrintWindow.argtypes = [W.HWND, H, W.UINT]
user32.SetWindowPos.argtypes = [W.HWND, W.HWND, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, W.UINT]
user32.GetWindowRect.argtypes = [W.HWND, ctypes.POINTER(W.RECT)]
user32.GetClassNameW.argtypes = [W.HWND, W.LPWSTR, ctypes.c_int]
user32.GetWindowTextW.argtypes = [W.HWND, W.LPWSTR, ctypes.c_int]
user32.GetWindowThreadProcessId.argtypes = [W.HWND, ctypes.POINTER(W.DWORD)]
user32.IsWindowVisible.argtypes = [W.HWND]
user32.SendMessageW.argtypes = [W.HWND, W.UINT, W.WPARAM, W.LPARAM]
user32.SendMessageW.restype = W.LPARAM
user32.GetScrollInfo.argtypes = [W.HWND, ctypes.c_int, ctypes.c_void_p]
user32.SetWindowPlacement.argtypes = [W.HWND, ctypes.c_void_p]
gdi32.CreateCompatibleDC.restype = H
gdi32.CreateCompatibleDC.argtypes = [H]
gdi32.CreateDIBSection.restype = H
gdi32.CreateDIBSection.argtypes = [H, ctypes.c_void_p, W.UINT, ctypes.POINTER(ctypes.c_void_p), H, W.DWORD]
gdi32.SelectObject.restype = H
gdi32.SelectObject.argtypes = [H, H]
gdi32.DeleteObject.argtypes = [H]
gdi32.DeleteDC.argtypes = [H]
dwmapi.DwmGetWindowAttribute.argtypes = [W.HWND, W.DWORD, ctypes.c_void_p, W.DWORD]
ENUM = ctypes.WINFUNCTYPE(W.BOOL, W.HWND, W.LPARAM)
SWP_NOZORDER, SWP_NOACTIVATE = 0x4, 0x10


class WINDOWPLACEMENT(ctypes.Structure):
	_fields_ = [("length", W.UINT), ("flags", W.UINT), ("showCmd", W.UINT), ("ptMinPosition", W.POINT), ("ptMaxPosition", W.POINT),
				("rcNormalPosition", W.RECT)]


class BITMAPINFOHEADER(ctypes.Structure):
	_fields_ = [("biSize", W.DWORD), ("biWidth", W.LONG), ("biHeight", W.LONG), ("biPlanes", W.WORD), ("biBitCount", W.WORD),
				("biCompression", W.DWORD), ("biSizeImage", W.DWORD), ("biXPelsPerMeter", W.LONG), ("biYPelsPerMeter", W.LONG),
				("biClrUsed", W.DWORD), ("biClrImportant", W.DWORD)]


class SCROLLINFO(ctypes.Structure):
	_fields_ = [("cbSize", W.UINT), ("fMask", W.UINT), ("nMin", ctypes.c_int), ("nMax", ctypes.c_int), ("nPage", W.UINT),
				("nPos", ctypes.c_int), ("nTrackPos", ctypes.c_int)]


def window_rect(hwnd):
	r = W.RECT()
	user32.GetWindowRect(hwnd, ctypes.byref(r))
	return r.left, r.top, r.right, r.bottom


def visible_rect(hwnd):
	"""The window without its invisible resize borders (DWMWA_EXTENDED_FRAME_BOUNDS)."""
	r = W.RECT()
	dwmapi.DwmGetWindowAttribute(hwnd, 9, ctypes.byref(r), ctypes.sizeof(r))
	return r.left, r.top, r.right, r.bottom


def park_origin():
	"""A point below the whole virtual desktop, so parked windows are never on any screen."""
	return user32.GetSystemMetrics(76), user32.GetSystemMetrics(77) + user32.GetSystemMetrics(79) + 200


def process_windows(pid):
	found = []

	def callback(hwnd, _):
		owner = W.DWORD()
		user32.GetWindowThreadProcessId(hwnd, ctypes.byref(owner))
		if owner.value == pid:
			found.append(hwnd)
		return True

	user32.EnumWindows(ENUM(callback), 0)
	return found


def class_and_title(hwnd):
	cls, title = ctypes.create_unicode_buffer(256), ctypes.create_unicode_buffer(256)
	user32.GetClassNameW(hwnd, cls, 256)
	user32.GetWindowTextW(hwnd, title, 256)
	return cls.value, title.value


def border_thickness(hwnd):
	"""Width in pixels of the border DWM draws inside the visible frame (DWMWA_VISIBLE_FRAME_BORDER_THICKNESS)."""
	thickness = W.UINT()
	dwmapi.DwmGetWindowAttribute(hwnd, 37, ctypes.byref(thickness), ctypes.sizeof(thickness))
	return thickness.value


def park(hwnd, width, height):
	"""Gives the window width x height inside its border, below the desktop, without activating it."""
	x, y = park_origin()
	border = border_thickness(hwnd)
	# The border runs along the left, right and bottom edges. The title bar covers the top edge.
	frame = (width + 2 * border, height + border)
	for _ in range(5):
		outer, visible = window_rect(hwnd), visible_rect(hwnd)
		dw = (outer[2] - outer[0]) - (visible[2] - visible[0])
		dh = (outer[3] - outer[1]) - (visible[3] - visible[1])
		user32.SetWindowPos(hwnd, None, x, y, frame[0] + dw, frame[1] + dh, SWP_NOZORDER | SWP_NOACTIVATE)
		time.sleep(0.3)
		visible = visible_rect(hwnd)
		if (visible[2] - visible[0], visible[3] - visible[1]) == frame:
			return
	raise KitError(f"Could not size the window to {width}x{height}.")


def print_window(hwnd):
	"""The window as DWM composes it (PrintWindow with PW_RENDERFULLCONTENT), without its border, as RGB.
	PrintWindow leaves the border black."""
	outer, visible = window_rect(hwnd), visible_rect(hwnd)
	border = border_thickness(hwnd)
	w, h = outer[2] - outer[0], outer[3] - outer[1]
	screen = user32.GetDC(None)
	memory = gdi32.CreateCompatibleDC(screen)
	header = BITMAPINFOHEADER(ctypes.sizeof(BITMAPINFOHEADER), w, -h, 1, 32, 0, 0, 0, 0, 0, 0)
	bits = ctypes.c_void_p()
	bitmap = gdi32.CreateDIBSection(screen, ctypes.byref(header), 0, ctypes.byref(bits), None, 0)
	old = gdi32.SelectObject(memory, bitmap)
	try:
		if not user32.PrintWindow(hwnd, memory, 2):
			raise KitError("PrintWindow failed")
		data = ctypes.string_at(bits, w * h * 4)
	finally:
		gdi32.SelectObject(memory, old)
		gdi32.DeleteObject(bitmap)
		gdi32.DeleteDC(memory)
		user32.ReleaseDC(None, screen)
	image = np.frombuffer(data, np.uint8).reshape(h, w, 4)
	x0, y0 = visible[0] - outer[0], visible[1] - outer[1]
	x1, y1 = x0 + visible[2] - visible[0], y0 + visible[3] - visible[1]
	return np.ascontiguousarray(image[y0:y1 - border, x0 + border:x1 - border, 2::-1])


def list_scroll_range(hwnd):
	"""Vertical scroll range of a list view in pixels: the largest position minus the page."""
	info = SCROLLINFO(ctypes.sizeof(SCROLLINFO), 0x17)
	user32.GetScrollInfo(hwnd, 1, ctypes.byref(info))
	return info.nMax - info.nPage + 1


def list_scroll(hwnd, dy):
	"""LVM_SCROLL: scrolls a list view by dy pixels, as the scroll bar does."""
	user32.SendMessageW(hwnd, 0x1014, 0, int(dy))


class Viewer:
	"""A Source2Viewer.exe started for one take with --mcp=<port>, its theme, and its main window parked below the desktop."""

	def __init__(self, config, theme):
		port = config.port
		self.theme = theme
		self.mcp = Mcp(port)
		if self.answers():
			raise KitError(f"Something already answers on port {port}; pick other ports with --port.")
		if not config.viewer.is_file():
			raise KitError("No viewer: pass --viewer or set S2V_EXE to a Debug Source2Viewer.exe with the MCP tools.")
		startup = subprocess.STARTUPINFO()
		startup.dwFlags = subprocess.STARTF_USESHOWWINDOW
		startup.wShowWindow = 7
		with ThemeSwap(theme):
			self.process = subprocess.Popen([str(config.viewer), f"--mcp={port}"], cwd=config.viewer.parent, startupinfo=startup,
											stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
			deadline = time.time() + 180
			while not self.answers():
				if time.time() > deadline or self.process.poll() is not None:
					raise KitError(f"The viewer on port {port} did not start.")
				time.sleep(0.5)
		self.hwnd = self.main_window()
		x, y = park_origin()
		placement = WINDOWPLACEMENT(ctypes.sizeof(WINDOWPLACEMENT), 0, 4, W.POINT(), W.POINT(), W.RECT(x, y, x + 1936, y + 1127))
		user32.SetWindowPlacement(self.hwnd, ctypes.byref(placement))
		self.size(1920, 1119)
		self.eval("MainForm.OpenExplorer(); return 0;", ui=True)

	def answers(self):
		try:
			self.mcp.call("get_status", timeout=2)
			return True
		except (OSError, KitError, ValueError):
			return False

	def main_window(self):
		deadline = time.time() + 60
		while time.time() < deadline:
			for hwnd in process_windows(self.process.pid):
				cls, title = class_and_title(hwnd)
				if cls.startswith("WindowsForms10.Window") and "Source 2 Viewer" in title:
					return hwnd
			time.sleep(0.25)
		raise KitError("The viewer has no main window.")

	def call(self, tool, **arguments):
		return self.mcp.call(tool, arguments)

	def eval(self, code, ui=False, tab=None, timeout=300):
		arguments = {"code": code, "ui": ui, "timeout": timeout}
		if tab is not None:
			arguments["tab"] = tab
		return self.mcp.call("eval", arguments, timeout + 30)

	def size(self, width, height):
		park(self.hwnd, width, height)

	def capture(self):
		return print_window(self.hwnd)

	def open(self, link):
		"""Opens a file paused, so its scene starts at time zero, and returns its tab id."""
		self.call("pause")
		return self.call("open_file", path=link)["tab"]

	def close(self):
		try:
			self.mcp.call("quit", timeout=10)
		except (OSError, KitError, ValueError):
			pass
		try:
			self.process.wait(30)
		except subprocess.TimeoutExpired:
			self.process.kill()


class ThemeSwap:
	"""The viewer reads its theme once at startup from settings.vdf and never saves it when run with --mcp. This swaps
	the "Theme" value for one launch under a lock and puts the file back byte for byte."""

	def __init__(self, theme):
		self.theme = theme
		self.settings = Path(os.environ["LOCALAPPDATA"]) / "Source2Viewer" / "settings.vdf"
		self.lock = self.settings.with_name("highlights-theme.lock")

	def __enter__(self):
		self.settings.parent.mkdir(parents=True, exist_ok=True)
		deadline = time.time() + 600
		while True:
			try:
				self.fd = os.open(self.lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
				break
			except FileExistsError:
				if time.time() > deadline:
					raise KitError(f"{self.lock} is held; if no launch is running, check settings.vdf and delete the lock.") from None
				time.sleep(1)
		self.original = self.settings.read_bytes() if self.settings.exists() else None
		text = self.original.decode("utf-8") if self.original else '"ValveResourceFormat"\n{\n}\n'
		value = THEMES[self.theme]
		text, count = re.subn(r'("Theme"\s+")\d+(")', rf"\g<1>{value}\g<2>", text)
		if count == 0:
			text = text.replace("{", f'{{\n\t"Theme"\t"{value}"', 1)
		self.settings.write_bytes(text.encode("utf-8"))
		return self

	def __exit__(self, *_):
		if self.original is None:
			self.settings.unlink()
		else:
			self.settings.write_bytes(self.original)
		os.close(self.fd)
		self.lock.unlink()


class Encoder:
	"""Pipes 1920x1080 RGB frames into ffmpeg: H.264 yuv420p, the take settings of config.json."""

	def __init__(self, path):
		self.size = (1080, 1920)
		self.frames = 0
		take = SHOTS["take"]
		self.process = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1920x1080",
										 "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", str(take["crf"]),
										 "-preset", take["preset"], "-movflags", "+faststart", "-an", str(path)], stdin=subprocess.PIPE)

	def add(self, rgb):
		if rgb.shape[:2] != self.size:
			raise KitError(f"Frame is {rgb.shape[1]}x{rgb.shape[0]}, the video {self.size[1]}x{self.size[0]}.")
		self.process.stdin.write(np.ascontiguousarray(rgb, np.uint8).tobytes())
		self.frames += 1

	def close(self):
		self.process.stdin.close()
		if self.process.wait():
			raise KitError("ffmpeg failed")


def decode(path):
	"""Yields the frames of a video as int16 RGB arrays at the video size."""
	probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0",
							str(path)], capture_output=True, text=True, check=True)
	w, h = map(int, probe.stdout.strip().split(","))
	args = ["ffmpeg", "-v", "error", "-i", str(path), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
	process = subprocess.Popen(args, stdout=subprocess.PIPE)
	size = w * h * 3
	while True:
		data = process.stdout.read(size)
		if len(data) < size:
			break
		yield np.frombuffer(data, np.uint8).reshape(h, w, 3).astype(np.int16)
	process.stdout.close()
	process.wait()


def seam(path):
	"""The loop seam: mean absolute difference from the last frame to the first, against the steps between neighbouring frames."""
	first = previous = None
	steps = []
	for frame in decode(path):
		if first is None:
			first = frame
		else:
			steps.append(float(np.abs(frame - previous).mean()))
		previous = frame
	wrap = float(np.abs(previous - first).mean())
	return {"frames": len(steps) + 1, "seam": round(wrap, 3), "max_step": round(max(steps), 3), "median_step": round(float(np.median(steps)), 3),
			"ok": wrap <= max(steps)}


def compare(a, b):
	"""Mean absolute difference of each pair of frames of two videos."""
	diffs = [float(np.abs(x - y).mean()) for x, y in zip(decode(a), decode(b))]
	return {"frames": len(diffs), "mean": round(float(np.mean(diffs)), 4), "max": round(max(diffs), 4), "max_at": int(np.argmax(diffs)),
			"identical": sum(d == 0 for d in diffs)}


def site_encode(slot, shot, takes, site):
	"""Writes <slot>.mp4 (AV1) and <slot>.webp (first frame) from the take of the shot's one theme.
	A themed shot writes <slot>-light.* and <slot>-dark.* from the light and dark takes."""
	settings = dict(SHOTS["site"], **shot.get("site", {}))
	site.mkdir(parents=True, exist_ok=True)
	themes = shot["themes"]
	if len(themes) > 1:
		for theme in themes:
			encode_take(takes / f"{slot}-{theme}.mp4", site, f"{slot}-{theme}", settings)
	else:
		encode_take(takes / f"{slot}-{themes[0]}.mp4", site, slot, settings)


def encode_take(take, site, name, settings):
	"""Encodes one take to <name>.mp4 and <name>.webp at the site size."""
	w, h = settings["size"]

	def scaled(scale_options, pixel_format):
		graph = f"[0]scale={w}:{h}:flags=lanczos{scale_options},format={pixel_format}[v]"
		return ["ffmpeg", "-v", "error", "-y", "-i", str(take), "-filter_complex", graph, "-map", "[v]", "-an"]

	# The takes are BT.601 without a tag. Browsers read an untagged HD video as BT.709, so the video is converted and tagged.
	# Without accurate_rnd and full_chroma_int the conversion tints neutral greys.
	to_bt709 = "+accurate_rnd+full_chroma_int:in_color_matrix=bt601:out_color_matrix=bt709"
	# Screen content mode, then BT.709 primaries, sRGB transfer and BT.709 matrix.
	params = "scm=1:color-primaries=1:transfer-characteristics=13:matrix-coefficients=1"
	if "av1_film_grain" in settings:
		params += f":film-grain={settings['av1_film_grain']}"
	av1_format = "yuv420p10le" if settings["av1_bit_depth"] == 10 else "yuv420p"
	av1 = [*scaled(to_bt709, av1_format), "-c:v", "libsvtav1", "-crf", str(settings["av1_crf"]), "-preset", "2", "-g", "150", "-svtav1-params", params]
	subprocess.run([*av1, "-movflags", "+faststart", str(site / f"{name}.mp4")], check=True)
	# WebP stores BT.601, the matrix of the takes.
	webp = [*scaled("", "yuv420p"), "-frames:v", "1", "-c:v", "libwebp", "-quality", str(settings["webp_quality"])]
	subprocess.run([*webp, str(site / f"{name}.webp")], check=True)


def cos01(i, n):
	"""0 at i = 0, 1 halfway, back to 0 at i = n, with eased ends."""
	return (1 - math.cos(2 * math.pi * i / n)) / 2
