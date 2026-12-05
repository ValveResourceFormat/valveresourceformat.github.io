import { Chevron } from '../Chevron.tsx';
import { FeatureGrid } from './FeatureGrid.tsx';
import { HighlightMedia } from './HighlightMedia.tsx';
import { ShaderSource } from './ShaderSource.tsx';

export interface FeatureTileData {
	/** Base name of the media files in `static/highlights`. */
	id: string;
	title: string;
	text: string;
	alt: string;
}

const FEATURE_TILES: FeatureTileData[] = [
	{
		id: 'maps',
		title: 'Maps & playable entities.',
		text: 'Walk through maps with Counter-Strike movement while doors, buttons, and triggers work as in the game.',
		alt: 'A subway train crossing the canal bridge on Overpass after a relay starts it',
	},
	{
		id: 'models',
		title: 'Models & animation.',
		text: 'Step through and slow down animations, and show skeletons, hitboxes, and physics shapes.',
		alt: 'The Deadlock hero Mina running while the camera circles her, with her skeleton and then her hitboxes drawn over the model',
	},
	{
		id: 'particles',
		title: 'Particles.',
		text: 'Preview sprites, trails, and ropes with lighting and scene collisions.',
		alt: 'The C4 explosion particle system playing on Dust II',
	},
	{
		id: 'vpk',
		title: 'VPK explorer & editor.',
		text: 'Browse, search, and edit VPK archives from any Source 1 or Source 2 game, and extract files or folders.',
		alt: 'Deadlock item icons shown as a thumbnail grid inside a VPK',
	},
	{
		id: 'decompile',
		title: 'Decompile.',
		text: 'Turn maps, models, and materials back into source files for Hammer and ModelDoc.',
		alt: 'A Combine soldier switching body groups next to its decompiled model file',
	},
	{
		id: 'blender',
		title: 'Blender export.',
		text: 'Export maps, models, and animations as glTF for Blender, Unity, and Unreal Engine.',
		alt: 'A Counter-Strike 2 agent running with a knife in Blender after a glTF export',
	},
	{
		id: 'debug',
		title: 'Map debug views.',
		text: 'Switch render modes, and show collision, tool brushes, and the navigation mesh.',
		alt: 'Dust II cycling through debug render modes',
	},
	{
		id: 'graphs',
		title: 'Graphs.',
		text: 'View animation graphs, Pulse graphs, and map entity I/O.',
		alt: 'The animation graph of a Deadlock character drawn as connected nodes',
	},
	{
		id: 'textures',
		title: 'Textures & materials.',
		text: 'View textures per channel, cubemap face, and mip, and edit material parameters live.',
		alt: 'The Hyper Beast weapon finish from Counter-Strike 2 stepping through its colour channels',
	},
	{
		id: 'shaders',
		title: 'Shader packages.',
		text: 'Browse compiled shaders by program and combo, and decompile them to HLSL or GLSL.',
		alt: 'Decompiled shader source scrolling by',
	},
];

/** The shader tile shows page text, every other tile its recorded loop. */
function TileMedia({ tile }: { tile: FeatureTileData }) {
	if (tile.id === 'shaders') {
		return <ShaderSource label={tile.alt} className="feature-media" />;
	}

	return (
		<HighlightMedia id={tile.id} alt={tile.alt} className="feature-media" />
	);
}

/** Tiles with a lead above their media; the pages pass translated copies. */
export function FeatureTiles({ tiles }: { tiles: FeatureTileData[] }) {
	return (
		<div className="feature-tiles">
			{tiles.map((tile) => (
				<div key={tile.id} className="feature-tile">
					<h3 className="lead">
						{tile.title} <span>{tile.text}</span>
					</h3>
					<TileMedia tile={tile} />
				</div>
			))}
		</div>
	);
}

export function Features() {
	return (
		<div className="container feature-outline" id="features">
			<div className="section-head">
				<h2>One tool for every Source 2 asset</h2>
				<p className="section-lead">
					Render, inspect, extract, and decompile files from CS2, Dota 2,
					Deadlock, Half-Life: Alyx, and every other Source 2 game.
				</p>
			</div>
			<FeatureTiles tiles={FEATURE_TILES} />
			<details className="feature-list">
				<summary>
					Full feature list
					<Chevron />
				</summary>
				<FeatureGrid />
			</details>
		</div>
	);
}
