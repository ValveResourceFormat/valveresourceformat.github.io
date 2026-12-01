import { Spotlights } from './Spotlights.tsx';
import { FeatureGrid } from './FeatureGrid.tsx';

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
			<Spotlights />
			<FeatureGrid />
		</div>
	);
}
