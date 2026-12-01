import type { CliSystem } from '../../../build/github-content.ts';
import { HeroTitle } from '../HeroTitle.tsx';
import { DownloadIcon } from '../DownloadIcon.tsx';
import { GameIcons } from '../GameIcons.tsx';
import { CliDownloads } from './CliDownloads.tsx';
import { ThankYouBanner } from './ThankYouBanner.tsx';
import { InfoIcon } from '../InfoIcon.tsx';

interface HeroProps {
	/** Tag of the latest release. */
	version: string;
	downloadUrl: string;
	cliDownloads: CliSystem[];
}

export function Hero({ version, downloadUrl, cliDownloads }: HeroProps) {
	return (
		<main className="hero" id="main">
			<div className="hero-left">
				<HeroTitle />
				<h2>
					Browse VPK archives, <strong>view</strong>, <strong>export</strong>,
					and <strong>decompile</strong> Source 2 assets, including maps,
					models, materials, textures, sounds.
				</h2>
				<h3>Fully open-source and reverse-engineered.</h3>
				<div className="download">
					<a href={downloadUrl} className="btn" id="js-download">
						<span className="download-text">Download v{version}</span>
						<DownloadIcon />
					</a>
					<div className="download-footer">
						<a href="/dev/">Download dev build</a>
						<span>
							OpenGL 4.6 · Windows 11{' '}
							<svg
								width="14"
								height="14"
								viewBox="0 0 36 36"
								aria-hidden="true"
							>
								<path
									fill="currentColor"
									d="M1 0h15c.6 0 1 .4 1 1v15c0 .6-.4 1-1 1H1a1 1 0 0 1-1-1V1c0-.6.4-1 1-1ZM19 16V1c0-.6.5-1 1-1h15c.6 0 1 .4 1 1v15c0 .5-.4 1-1 1H20a1 1 0 0 1-1-1ZM1 19h15c.6 0 1 .4 1 1v15c0 .6-.4 1-1 1H1a1 1 0 0 1-1-1V20c0-.6.4-1 1-1ZM19 35V20c0-.6.4-1 1-1h15c.6 0 1 .4 1 1v15c0 .6-.4 1-1 1H20a1 1 0 0 1-1-1Z"
								/>
							</svg>
						</span>
					</div>
				</div>
				<a
					className="update-banner"
					id="js-update-banner"
					href={`/release/${version}/`}
					data-version={version}
					hidden
				>
					New version released since your last visit — view changelog
				</a>
				<div className="supported">
					<span>Supports all Source 2 games</span>
					<GameIcons />
				</div>
				<button
					type="button"
					className="cli-trigger"
					popoverTarget="js-cli-popover"
				>
					Command-line version{' '}
					<svg
						width="12"
						height="12"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="3"
						strokeLinecap="round"
						strokeLinejoin="round"
						aria-hidden="true"
					>
						<path d="m6 9 6 6 6-6" />
					</svg>
				</button>
				<div className="cli-popover" id="js-cli-popover" popover="">
					<CliDownloads systems={cliDownloads} />
				</div>
			</div>
			<div className="hero-right">
				<img
					src="/static/screen_hero.webp"
					fetchPriority="high"
					alt="Screenshot of Source 2 Viewer displaying a 3D rendered map of Inferno Night with detailed lighting and textures"
					className="hero-screenshot"
				/>
				<ThankYouBanner />
				<div className="hero-screenshot-author">
					<InfoIcon />{' '}
					<a href="https://steamcommunity.com/workshop/filedetails/?id=3124567099">
						Inferno Night
					</a>{' '}
					by Angel, created by decompiling with S2V
				</div>
			</div>
		</main>
	);
}
