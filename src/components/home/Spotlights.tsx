export function Spotlights() {
	return (
		<div className="spotlights">
			<div className="spotlight">
				<div className="spotlight-media">
					<img
						src="/static/screen_map.png"
						width="820"
						height="520"
						alt="Screenshot of the 3D renderer displaying a Counter-Strike 2 player model on a grid"
						loading="lazy"
					/>
				</div>
				<div>
					<h3>Models & Animation</h3>
					<p>Preview any model with its animations, skeleton, and physics.</p>
					<ul>
						<li>
							<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.ModelAnimation.html">
								Animation
							</a>{' '}
							playback with scrubbing, slow motion, root motion, and additive
							layers
						</li>
						<li>Show skeletons, attachments, hitboxes, and physics shapes</li>
						<li>Switch LODs, mesh groups, and material skins</li>
						<li>Facial flexes, morph targets, bone constraints, and IK</li>
						<li>
							Animation clips and skeletons from AnimGraph 2 (vnmclip, vnmskel)
						</li>
					</ul>
				</div>
			</div>
			<div className="spotlight">
				<div className="spotlight-media">
					<img
						src="/static/screen_package.png"
						width="820"
						height="520"
						alt="Screenshot showing the VPK package explorer interface with a file tree and a list view"
						loading="lazy"
					/>
				</div>
				<div>
					<h3>VPK Viewer & Extractor</h3>
					<p>
						Open game archives without unpacking them, and extract single files
						or whole folders.
					</p>
					<ul>
						<li>
							Open VPK files from any Source 1 or Source 2 game, including VPKs
							inside VPKs
						</li>
						<li>
							Folder tree with a detail list or a grid of rendered thumbnails
						</li>
						<li>
							Search by name, path, regex, file contents, hex bytes, or asset
							info
						</li>
						<li>Back and forward navigation, path bar, and quick preview</li>
						<li>
							Export files as is or decompiled, choosing the output format per
							file type
						</li>
						<li>
							Background extraction with progress, time estimate, and cancel
						</li>
						<li>Recover deleted files left in VPK archives</li>
						<li>
							Build new VPKs from folders and files, and verify signatures and
							checksums
						</li>
						<li>
							Copy vpk: links that open a file directly in Source 2 Viewer
						</li>
					</ul>
				</div>
			</div>
			<div className="spotlight">
				<div className="spotlight-media">
					<img
						src="/static/screen_texture.png"
						width="820"
						height="520"
						alt="Screenshot of the animation graph viewer showing nodes"
						loading="lazy"
					/>
				</div>
				<div>
					<h3>Node Graph Viewers</h3>
					<p>
						Animation graphs, Pulse scripts, and map entity I/O drawn as node
						graphs.
					</p>
					<ul>
						<li>
							<a href="/ValveResourceFormat/api/ValveResourceFormat.ResourceTypes.AnimGraph.html">
								Animation graphs
							</a>{' '}
							(vanmgrph, vnmgraph) with expandable state machines
						</li>
						<li>Pulse graphs (vpulse) rebuilt from compiled bytecode</li>
						<li>Entity I/O graph for maps, linked to the 3D view</li>
						<li>
							Models and maps show their animation graphs and Pulse scripts as
							tabs
						</li>
						<li>Search, filter, auto layout, and export graphs as images</li>
					</ul>
				</div>
			</div>
		</div>
	);
}
