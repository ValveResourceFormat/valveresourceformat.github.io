export function FeatureGrid() {
	return (
		<div className="feature-grid">
			<div className="feature-card">
				<h3>3D Renderer</h3>
				<ul>
					<li>
						View{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Model.html">
							maps, models, physics, particles, and materials
						</a>{' '}
						from CS2, Dota 2, Deadlock, and other Source 2 games
					</li>
					<li>
						Reverse-engineered game shaders with dynamic shadows, lightmaps,
						light probes, and cubemaps
					</li>
					<li>
						GPU-driven{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.Renderer.html">
							OpenGL rendering
						</a>{' '}
						with frustum, occlusion, and meshlet culling
					</li>
					<li>Tiled light culling for maps with hundreds of lights</li>
					<li>Bloom, depth of field, auto exposure, and color correction</li>
					<li>Clutter, decals, and 3D skyboxes in maps</li>
					<li>Debug render modes, overdraw view, and a performance overlay</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Map Viewer</h3>
				<ul>
					<li>
						Click any{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.EntityLump.html">
							entity
						</a>{' '}
						to inspect its properties, inputs, and outputs
					</li>
					<li>
						Walk around maps with Counter-Strike movement: collisions, ladders,
						bunny hopping, and surfing
					</li>
					<li>First-person CS2 weapon viewmodel and crosshair in walk mode</li>
					<li>
						Doors, buttons, triggers, and logic entities work as they do in the
						game
					</li>
					<li>3D positional sound with soundscapes and sound events</li>
					<li>
						Toggle world layers and physics groups, and jump to map cameras
					</li>
					<li>
						Navigation meshes, visibility clusters, and CS2 bomb damage overlays
					</li>
					<li>WASD fly camera with orbit mode and customizable FOV</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Source 2 Decompiler</h3>
				<ul>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MapExtract.html">
							Maps
						</a>{' '}
						(vmap_c → vmap) for Hammer with entities, editable meshes, props,
						overlays, and ropes
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ModelExtract.html">
							Models
						</a>{' '}
						(vmdl_c → vmdl) for ModelDoc with animations, physics, hitboxes,
						morphs, and cloth
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MaterialExtract.html">
							Materials
						</a>{' '}
						(vmat_c → vmat) with textures unpacked to their original inputs
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.AnimationGraphExtract.html">
							Animation graphs
						</a>
						, clips, and skeletons
					</li>
					<li>
						Particles, post-processing, Panorama, choreo scenes, and closed
						captions
					</li>
					<li>Sounds with reconstructed lip-sync phonemes</li>
					<li>Produce editable assets for Source 2 Workshop Tools</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>glTF Export</h3>
				<ul>
					<li>
						Export maps, models,{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.PhysAggregateData.html">
							physics
						</a>
						, animations, and navigation meshes to{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.GltfModelExporter.html">
							glTF 2.0
						</a>
					</li>
					<li>Skinned meshes, morph targets, and material skins</li>
					<li>Root motion, additive animations, and morph weight animations</li>
					<li>
						Materials converted to glTF PBR, keeping the original Source 2
						parameters
					</li>
					<li>Opens in Blender, Unity, and Unreal Engine</li>
					<li>Batch export whole folders with textures as separate images</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Texture Viewer</h3>
				<ul>
					<li>
						View{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Texture.html">
							textures
						</a>
						, images, and SVGs per color channel or with all channels side by
						side
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.TextureExtract.html">
							Save textures
						</a>{' '}
						as PNG, JPG, or EXR for HDR, and export SVGs at any scale
					</li>
					<li>
						Mip levels, depth slices, cubemap faces, and equirectangular
						projection
					</li>
					<li>Animated sprite sheet playback with frame scrubbing</li>
					<li>Normal map, YCoCg, and color space conversion toggles</li>
					<li>GPU decoding with a software fallback</li>
					<li>Color correction lookup tables (vpost)</li>
					<li>UV tiling preview, zoom, and pan</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Particles & Materials</h3>
				<ul>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ParticleSystem.html">
							Particle systems
						</a>{' '}
						with sprites, trails, ropes, models, decals, and child systems
					</li>
					<li>
						Particle lighting, scene collisions, and detail level selection
					</li>
					<li>Operator list that flags unsupported operators</li>
					<li>Particle snapshots (vsnap)</li>
					<li>
						Live{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Material.html">
							material
						</a>{' '}
						editing with shader-defined parameter ranges
					</li>
					<li>
						Preview materials on different meshes and jump to their shader
					</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Audio</h3>
				<ul>
					<li>Built-in audio player with waveform, seeking, and looping</li>
					<li>
						Play WAV, MP3, and{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Sound.html">
							Source 2 sounds
						</a>{' '}
						(PCM, ADPCM, MP3, AAC)
					</li>
					<li>Sound events play in the map, model, and particle viewers</li>
					<li>Volume control and per-tab mute</li>
					<li>Keyboard controls and auto-play in preview mode</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Shader Packages</h3>
				<ul>
					<li>
						Browse Source 2{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.CompiledShader.html">
							shader files
						</a>{' '}
						(vcs) as a tree of static and dynamic combos
					</li>
					<li>Inspect parameters, combos, constraints, and render state</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ShaderExtract.html">
							Reconstruct VFX source
						</a>{' '}
						for whole shader collections
					</li>
					<li>Decompile Vulkan SPIR-V to readable HLSL or GLSL</li>
					<li>Open raw SPIR-V files and export shader bytecode</li>
					<li>Compiled shader versions 58 through 72</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Source 2 Resource Files</h3>
				<ul>
					<li>
						Open vtex_c, vmdl_c, vmat_c, vpcf_c, and all{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.Resource.html">
							Source 2 file types
						</a>
					</li>
					<li>View every resource block in its own tab</li>
					<li>Browse external references and open them with a double-click</li>
					<li>Decode binary data to readable KeyValues3 text</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>User Interface</h3>
				<ul>
					<li>Tabs with middle-click close, bulk close, and reload</li>
					<li>Dark and light themes, or follow the system setting</li>
					<li>
						Explorer lists VPKs, maps, shaders, and Workshop items from
						installed Steam games
					</li>
					<li>Recent files and bookmarks</li>
					<li>Drag and drop any file onto the window</li>
					<li>Keyboard shortcuts, with hints for the active viewer</li>
					<li>Register as the handler for .vpk files and vpk: links</li>
					<li>Built-in updater with stable and dev channels</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Additional File Formats</h3>
				<ul>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.NavMesh.NavMeshFile.html">
							Navigation meshes
						</a>{' '}
						(.nav) in 3D, grid navigation (.gnv), and ToolsAssetInfo (.bin)
						files
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.WorldNode.html">
							World nodes
						</a>{' '}
						(vwnod_c) and visibility data (vvis)
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.BinaryKV3.html">
							KeyValues3
						</a>{' '}
						binary and text, binary KeyValues1, and DMX files
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ClosedCaptions.html">
							Closed captions
						</a>
						, choreo scenes, and facial animation (.vfe) files
					</li>
					<li>PNG, JPG, GIF, and SVG images</li>
					<li>Hex viewer and text viewer with syntax highlighting</li>
				</ul>
			</div>
		</div>
	);
}
