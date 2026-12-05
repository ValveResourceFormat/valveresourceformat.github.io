import { HighlightMedia } from './HighlightMedia.tsx';
import type { CliSystem } from '../../../build/github-content.ts';
import { Chevron } from '../Chevron.tsx';
import { HeroTitle } from '../HeroTitle.tsx';
import { DownloadIcon } from '../DownloadIcon.tsx';
import { GameIcons } from '../GameIcons.tsx';
import { ReleaseNotice } from '../ReleaseNotice.tsx';
import { CliDownloads } from './CliDownloads.tsx';
import { ThankYouBanner } from './ThankYouBanner.tsx';
import { InfoIcon } from '../InfoIcon.tsx';

/** Shows the winget command row in the download list. */
const WINGET_PUBLISHED = false;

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
				<ReleaseNotice
					version={version}
					title={`v${version} is out`}
					more="See what's new"
				/>
				<HeroTitle />
				<h2>
					Browse VPK archives, <strong>view</strong>, <strong>export</strong>,
					and <strong>decompile</strong> Source 2 assets, including maps,
					models, materials, textures, sounds.
				</h2>
				<h3>Fully open-source and reverse-engineered.</h3>
				<div className="download">
					<a
						href={downloadUrl}
						className="download-row download-main"
						id="js-download"
					>
						<b>Download v{version}</b>
						<span className="download-requirements">
							OpenGL 4.6 · Windows 11
						</span>
						<span className="download-icon">
							<DownloadIcon size={24} />
						</span>
					</a>
					{WINGET_PUBLISHED && (
						<div className="download-row download-command">
							<code id="js-winget-command">
								winget install -e --id ValveResourceFormat.Source2Viewer
							</code>
							<button
								type="button"
								className="download-icon download-copy"
								id="js-copy-command"
								aria-label="Copy command"
							>
								<svg viewBox="0 0 24 24" aria-hidden="true">
									<rect x="9" y="9" width="11" height="11" rx="2" />
									<path d="M5 15V6a2 2 0 0 1 2-2h9" />
								</svg>
								<svg viewBox="0 0 24 24" aria-hidden="true">
									<path d="m5 12 5 5 9-10" />
								</svg>
							</button>
						</div>
					)}
					<div className="download-links">
						<a className="download-row" href="/dev/">
							<b>Dev build</b>
							<span className="download-icon">
								<Chevron right />
							</span>
						</a>
						<button
							type="button"
							className="download-row"
							popoverTarget="js-cli-popover"
						>
							<b>Command line</b>
							<span className="download-icon">
								<Chevron />
							</span>
						</button>
					</div>
				</div>
				<div className="cli-popover" id="js-cli-popover" popover="">
					<CliDownloads systems={cliDownloads} />
				</div>
				<div className="supported">
					<span>Supports all Source 2 games</span>
					<GameIcons />
				</div>
			</div>
			<div className="hero-right">
				<HighlightMedia
					id="hero"
					alt="Source 2 Viewer switching between Counter-Strike 2, Deadlock and Half-Life: Alyx maps in tabs, with clip brushes shown on Inferno"
					width={1600}
					className="hero-screenshot"
					priority
				/>
				<ThankYouBanner />
				<div className="hero-screenshot-author">
					<InfoIcon />{' '}
					<a href="https://steamcommunity.com/workshop/filedetails/?id=3124567099">
						Inferno Night
					</a>
					, created by decompiling with S2V
				</div>
			</div>
			<a className="hero-scroll" href="#features" aria-label="Scroll down">
				<Chevron />
			</a>
		</main>
	);
}
