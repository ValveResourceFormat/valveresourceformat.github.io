export function Spotlights() {
	return (
		<div className="spotlights">
			<div className="spotlight spotlight-wide">
				<h3 className="lead">
					Maps, Models & Animation.{' '}
					<span>
						Walk through whole maps with working entities, and preview any model
						with its animations, skeleton, and physics.
					</span>
				</h3>
				<div className="spotlight-media">
					<img
						src="/static/screen_map.png"
						width="820"
						height="520"
						alt="Screenshot of the 3D renderer displaying a Counter-Strike 2 player model on a grid"
						loading="lazy"
					/>
				</div>
			</div>
			<div className="spotlight">
				<h3 className="lead">
					VPK Viewer & Extractor.{' '}
					<span>
						Open game archives without unpacking them, and extract single files
						or whole folders.
					</span>
				</h3>
				<div className="spotlight-media">
					<img
						src="/static/screen_package.png"
						width="820"
						height="520"
						alt="Screenshot showing the VPK package explorer interface with a file tree and a list view"
						loading="lazy"
					/>
				</div>
			</div>
			<div className="spotlight">
				<h3 className="lead">
					Node Graph Viewers.{' '}
					<span>
						Animation graphs, Pulse scripts, and map entity I/O drawn as node
						graphs.
					</span>
				</h3>
				<div className="spotlight-media">
					<img
						src="/static/screen_texture.png"
						width="820"
						height="520"
						alt="Screenshot of the animation graph viewer showing nodes"
						loading="lazy"
					/>
				</div>
			</div>
		</div>
	);
}
