# Highlight tile recordings

The looping videos of the home page's highlight tiles (`src/static/highlights/<slot>.mp4` and `.webp`) are recorded by driving Source 2 Viewer through its MCP server. This folder records any tile again, checks that its loop has no visible seam, and encodes the site files.

- `shots/<slot>.json`: one file per tile; the file name is the slot. It names the file to open, the viewer setup, the camera path, the beats and their frame numbers, the length, the themes and the site encode settings of that tile.
- `config.json`: the settings all tiles share: the frame rate, the games and their Steam folders, the take encode (`take`) and the site encode defaults (`site`).
- `eval/`: C# snippets that the kit sends through the viewer's `eval` tool. `%NAME%` marks a value the kit fills in.
- `blender/clip_loop.py`: the Blender side of the Blender tile.
- `python/`: the kit. `kit.py` holds the shared parts and `highlights.py` is the entry script.

## Requirements

- Windows. The kit uses Win32 calls to park windows and capture them.
- A Debug build of Source 2 Viewer with the MCP tools `record_video`, `screenshot` (raw `.raw` output), `eval`, `step` and `camera`: `dotnet build GUI/GUI.csproj -c Debug` in the ValveResourceFormat repository.
- `ffmpeg` and `ffprobe` on the PATH, with `libx264` for the takes, and `libsvtav1` and `libwebp` for the site files.
- The games the tiles use: Counter-Strike 2, Deadlock and Half-Life: Alyx.
- The fonts Cascadia Mono and Segoe UI. Windows 11 ships both. The decompile tile draws its code panel with them.
- For the Blender tile: Blender 5.x and `Source2Viewer-CLI.exe`, which exports the model to glTF.
- Python 3.12 or newer with `numpy` and `Pillow`.
- The display scaling should be 100%. Window shots are cropped in pixels.

## Settings

| Option            | Environment variable | Meaning                                                                                                              |
| ----------------- | -------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `--viewer`        | `S2V_EXE`            | `Source2Viewer.exe` (Debug build)                                                                                    |
| `--cli`           | `S2V_CLI`            | `Source2Viewer-CLI.exe`, only for the Blender tile                                                                   |
| `--blender`       | `BLENDER_EXE`        | `blender.exe`, only for the Blender tile                                                                             |
| `--steam-library` | `STEAM_LIBRARY`      | Steam library folder (the one that contains `steamapps`). The default is the Steam install folder from the registry. |
| `--game cs2=D:/…` | `S2V_GAME_CS2`       | Root folder of one game that lives in another library. Use the keys `cs2`, `deadlock` and `hlvr`.                    |
| `--out`           |                      | Folder for the takes. The default is `tools/highlights/takes` (ignored by git).                                      |
| `--site`          |                      | Folder for the site files. The default is `src/static/highlights`.                                                   |
| `--port`          |                      | MCP port of the viewer. The default is 13700.                                                                        |

The kit loads `config.json` and every file in `shots/`. A command also takes the path of a shot file in place of a slot, for example a copy with other camera values; it is recorded under its file name. In a shot file, game files are paths relative to the game root (`game/csgo/maps/de_dust2.vpk`) plus the file inside the package.

## Recording

```bash
cd tools/highlights/python
python -X utf8 highlights.py record maps                 # one tile, in the themes its shot file lists
python -X utf8 highlights.py record vpk hero --theme light,dark
python -X utf8 highlights.py record D:/drafts/maps.json  # a shot file outside shots/
python -X utf8 highlights.py record                      # every tile
python -X utf8 highlights.py seam takes/vpk-light.mp4    # seam check of any video
python -X utf8 highlights.py compare a.mp4 b.mp4         # per-frame difference of two takes
python -X utf8 highlights.py encode                      # site files from the takes
```

Each take is written to `<out>/<slot>-<theme>.mp4` as 1920x1080 at 30 fps, H.264 CRF 8 with the `veryfast` preset (`take` in `config.json`). The site encode scales the takes down and encodes them again, so a take only needs to be clean, not small. `--draft` records at CRF 18 instead (`take.draft_crf`), for quick candidate takes. After recording, the kit prints the seam check for each take:

- `seam` is the mean absolute difference (0 to 255 per channel) from the last frame to the first.
- `max_step` and `median_step` are the largest and the typical difference between neighbouring frames.
- `ok` is true when the jump at the wrap is no bigger than the largest step inside the clip. A tile with hard cuts (render modes, channel views) has its seam on one of those cuts.

Each take starts its own viewer, with the theme the take needs, and closes it when the take ends. The viewer reads its theme once from `%LOCALAPPDATA%/Source2Viewer/settings.vdf` at startup and never saves the file when it runs with `--mcp`. The kit therefore swaps the `Theme` value for the launch and puts the file back byte for byte. A lock file next to it makes parallel launches wait for each other. The viewer starts minimized and inactive. Its window is then moved below the desktop and captured with `PrintWindow`, so it never covers the screen or takes focus. The capture leaves out the window border, which `PrintWindow` draws black. Blender windows are parked the same way.

Time only advances in fixed steps (`step`, `record_video`), and files open while the viewer is paused, so a scene starts at time zero. A take recorded again matches the earlier one up to encoder noise. The hero shows the whole window, so for each frame it moves the camera, steps the scene by one frame and captures the window with `PrintWindow`. The Blender tile caches its glTF export and Blender profile in `<out>/tmp` for later takes.

## Tile kinds

| Kind                  | Tiles               | What the kit does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `viewport`            | maps, models, debug | Renders the 3D view at 1920x1080 with `record_video`, with one camera per frame. The camera path is a sideways `dolly` that returns to its start, or an `orbit` that can follow a model walking along +X. `setup` runs before recording. `beats` run between record segments.                                                                                                                                                                                                                                                                                    |
| `respawn`             | particles           | Spawns a seeded particle system in a map on a fixed frame cycle, steps a pre-roll until the scene repeats, records one cycle plus `crossfade` frames, and blends those frames into the first ones. Foliage and clouds run on shader time and never repeat, so the blend hides their jump at the wrap.                                                                                                                                                                                                                                                            |
| `package_grid`        | vpk                 | Shows a package folder as thumbnails, scrolls the list down its whole range and back, and captures the window.                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `decompile_composite` | decompile           | Decompiles the model through the library, renders the model per frame, and draws the source block beside it with the drawn body group choice highlighted.                                                                                                                                                                                                                                                                                                                                                                                                        |
| `blender`             | blender             | Exports the model to glTF with the CLI (`--gltf_export_animations --gltf_textures_adapt`), opens it in Blender, plays the clip in the Action Editor and saves a window screenshot per frame.                                                                                                                                                                                                                                                                                                                                                                     |
| `graph_pan`           | graphs              | Sizes the graph canvas to 1920x1080 and pans its view between two graph points, rendering each frame through `eval`.                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `texture`             | textures            | Hides the sidebar, holds each channel view for `hold` frames, and pans down the texture and back.                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `tabs`                | hero                | Opens one map per entry of `tabs` in one viewer, each in its own main tab. It fixes the sidebar, starting scene time and exposure of every tab, then slides each tab's camera straight forward from its `camera` over its `frames`, at its `speed` in units per second, with its `beats`, and cuts to the next tab. The tabs' frames add up to the shot's `frames`. While a tab records, the textures its camera path shows hold their whole mip chains. The take fails if a tab runs short of video memory, because the viewer then draws smaller texture mips. |

The actions that `setup` and `beats` may contain are applied in this order:

- `step` (seconds)
- `camera`: `"first"` for the first camera of the path
- `controls` (a `set_controls` list)
- `simulation` (`"playing"`, `"paused"` or `"stopped"`)
- `input` with `targetname` and optional `parameter`. This fires an entity input, so a beat can start particles through the map's entity I/O.
- `eval` with `with` (a snippet from `eval/` and its values)
- `tool_brushes`: a list of Tool Brushes groups, such as `["Clip", "Trigger"]`. This turns on Show Tools with only those groups. An empty list hides the tools.

A `viewport` shot with a `world` block plays the map's entity logic, as the maps tile does with the Overpass subway. The kit locks auto exposure once it settles. It then restarts the world, fires the `inputs` (`targetname` regex, `input`, optional `parameter` and `delay`) and steps `pre` seconds. With `check` (`targetname`, `axis`, `sign`), it restarts until that entity's position has the wanted sign on that axis, because a random `logic_case` can send the train the other way. Before recording, it renders the last `warm_frames` of the camera path into a throwaway video, so the fog and streaming state at the start matches the end. The `input` beat action fires inputs while recording.

## Site files

`encode` writes `<slot>.mp4` (AV1) and `<slot>.webp` (first frame) for each slot. The default size is 1280x720. The hero is 1600x900 at a lower quality, because it is long and full of UI. The AV1 encode uses a keyframe interval of 150 frames and screen content mode. It converts the takes from BT.601 to BT.709 and tags the video, because browsers read an untagged HD video as BT.709. The poster keeps BT.601, which WebP stores. The `av1_film_grain` site setting, when present, adds AV1 film grain synthesis at that level. `av1_bit_depth` 10 keeps a smooth background gradient from banding.

A tile with two `themes` writes `<slot>-light.mp4` and `.webp` from the light take and `<slot>-dark.mp4` and `.webp` from the dark take. A tile with one theme ships the take of that theme alone as `<slot>.mp4` and `.webp`. A themed tile must also be listed in `THEMED_MEDIA` in `src/components/home/HighlightMedia.tsx`.

To update the site, record the tile, run `encode <slot>`, and commit the three files in `src/static/highlights/`.
