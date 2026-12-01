import type { CliSystem } from '../../../build/github-content.ts';

interface CliDownloadsProps {
	systems: CliSystem[];
}

export function CliDownloads({ systems }: CliDownloadsProps) {
	return systems.map((system) => (
		<div className="cli-system" key={system.name}>
			<span>{system.name}</span>
			{system.links.map((link) => (
				<a key={link.label} href={link.url} download>
					{link.label}
				</a>
			))}
		</div>
	));
}
