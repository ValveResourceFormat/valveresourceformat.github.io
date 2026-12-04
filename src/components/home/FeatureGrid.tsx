export function FeatureGrid() {
	return (
		<div className="feature-grid">
			<div className="feature-card">
				<h3>3D Renderer</h3>
				<ul>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Model.html">
							Maps, models, and particles
						</a>{' '}
						from Source 2 games
					</li>
					<li>Dynamic shadows, lightmaps, and bloom</li>
					<li>Copy the 3D view as a screenshot</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.Renderer.html">
							OpenGL rendering
						</a>{' '}
						with debug render modes
					</li>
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
						to inspect its properties
					</li>
					<li>Walk around with Counter-Strike movement</li>
					<li>First-person CS2 weapon in walk mode</li>
					<li>Doors, buttons, and triggers work as in the game</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Models & Animation</h3>
				<ul>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ModelAnimation.html">
							Animation
						</a>{' '}
						playback with scrubbing and slow motion
					</li>
					<li>Show skeletons, hitboxes, and physics shapes</li>
					<li>Switch LODs, mesh groups, and material skins</li>
					<li>Facial flexes and morph targets</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>VPK Viewer & Extractor</h3>
				<ul>
					<li>Open VPK files from any Source 1 or Source 2 game</li>
					<li>Browse files as a grid of thumbnails</li>
					<li>Search by name, regex, or file contents</li>
					<li>Export files, build VPKs, and recover deleted files</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Source 2 Decompiler</h3>
				<ul>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MapExtract.html">
							Maps
						</a>{' '}
						(vmap_c → vmap) for Hammer
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ModelExtract.html">
							Models
						</a>{' '}
						(vmdl_c → vmdl) for ModelDoc
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.MaterialExtract.html">
							Materials
						</a>{' '}
						(vmat_c → vmat) with source textures
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.AnimationGraphExtract.html">
							Animation graphs
						</a>
						, particles, sounds, and Panorama
					</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>glTF Export</h3>
				<ul>
					<li>
						Maps, models,{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.PhysAggregateData.html">
							physics
						</a>
						, and animations as{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.GltfModelExporter.html">
							glTF 2.0
						</a>
					</li>
					<li>Skinned meshes, morph targets, and material skins</li>
					<li>Opens in Blender, Unity, and Unreal Engine</li>
					<li>Batch export whole folders</li>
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
						, images, and SVGs per color channel
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.TextureExtract.html">
							Save textures
						</a>{' '}
						as PNG, JPG, or EXR
					</li>
					<li>Mip levels, cubemap faces, and depth slices</li>
					<li>Animated sprite sheet playback</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Particles & Materials</h3>
				<ul>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ParticleSystem.html">
							Particle systems
						</a>{' '}
						with sprites, trails, and ropes
					</li>
					<li>Particle lighting and scene collisions</li>
					<li>
						Live{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Material.html">
							material
						</a>{' '}
						editing
					</li>
					<li>Preview materials on different meshes</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Shader Packages</h3>
				<ul>
					<li>
						Browse{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.CompiledShader.html">
							shader files
						</a>{' '}
						(vcs) and their combos
					</li>
					<li>Inspect parameters and render state</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.IO.ShaderExtract.html">
							Reconstruct VFX source
						</a>{' '}
						for whole collections
					</li>
					<li>Decompile Vulkan SPIR-V to HLSL or GLSL</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Node Graph Viewers</h3>
				<ul>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.AnimGraph.html">
							Animation graphs
						</a>{' '}
						with expandable state machines
					</li>
					<li>Pulse graphs rebuilt from compiled bytecode</li>
					<li>Entity I/O graph for maps, linked to the 3D view</li>
					<li>Search, auto layout, and export as images</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Audio</h3>
				<ul>
					<li>Audio player with waveform, seeking, and looping</li>
					<li>
						Play{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.Sound.html">
							Source 2 sounds
						</a>
						, WAV, and MP3
					</li>
					<li>Sound events play in the map and model viewers</li>
					<li>3D sound with soundscapes in maps</li>
				</ul>
			</div>
			<div className="feature-card">
				<h3>Source 2 Resource Files</h3>
				<ul>
					<li>
						Open vtex_c, vmdl_c, and all{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.Resource.html">
							Source 2 file types
						</a>
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.BinaryKV3.html">
							KeyValues3
						</a>
						, KeyValues1, and DMX as readable text
					</li>
					<li>
						<a href="/ValveResourceFormat/api/ValveResourceFormat.NavMesh.NavMeshFile.html">
							Nav meshes
						</a>
						,{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.WorldNode.html">
							world nodes
						</a>
						, and{' '}
						<a href="/ValveResourceFormat/api/ValveResourceFormat.ClosedCaptions.html">
							closed captions
						</a>
					</li>
					<li>Explorer lists your installed Steam games</li>
				</ul>
			</div>
		</div>
	);
}
