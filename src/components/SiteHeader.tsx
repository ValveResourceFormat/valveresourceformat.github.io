import { DISCORD_URL, REPO_URL, SITE_URL } from '../../build/site.ts';

const ENGLISH_LABELS = {
	sites: 'Sites',
	releases: 'Releases',
	docs: 'Docs',
	repository: 'GitHub repository',
	download: 'Download',
	theme: 'Toggle dark theme',
};

type SiteHeaderLabels = typeof ENGLISH_LABELS;

interface SiteHeaderProps {
	/** Tag of the latest release, which the Releases link opens. */
	version: string;
	/** Marks the Releases link as the current page. */
	releasesCurrent?: boolean;
	/** Shows the Download button that links to the home page. */
	showDownload?: boolean;
	/** Translated texts; the product and site names stay English. */
	labels?: SiteHeaderLabels;
}

export function SiteHeader({
	version,
	releasesCurrent = false,
	showDownload = false,
	labels = ENGLISH_LABELS,
}: SiteHeaderProps) {
	return (
		<header className="site-header">
			<div className="site-lockup">
				<a className="site-brand" href="/" aria-label="Source 2 Viewer">
					<svg aria-hidden="true">
						<use href="#s2v-logo" />
					</svg>
					<span className="site-brand-name">Source 2 Viewer</span>
				</a>
			</div>
			<nav className="site-links" aria-label={labels.sites}>
				<a
					href={`/release/${version}/`}
					aria-current={releasesCurrent ? 'page' : undefined}
				>
					{labels.releases}
				</a>
				<a href={`${SITE_URL}ValveResourceFormat/`}>{labels.docs}</a>
				<a href={`${SITE_URL}SchemaExplorer/`}>Schema Explorer</a>
			</nav>
			<div className="site-icons">
				<div className="site-external">
					<a className="site-wiki" href="https://www.source2.wiki">
						Wiki
					</a>
					<a href={DISCORD_URL} aria-label="Discord">
						<svg>
							<title>Discord</title>
							<use href="#icon-discord" />
						</svg>
					</a>
					<a href={REPO_URL} aria-label={labels.repository}>
						<svg>
							<title>{labels.repository}</title>
							<use href="#icon-github" />
						</svg>
					</a>
				</div>
				<button
					className="site-theme"
					type="button"
					aria-label={labels.theme}
					title={labels.theme}
				>
					<svg
						className="site-theme-sun"
						viewBox="0 0 16 16"
						aria-hidden="true"
					>
						<circle cx="8" cy="8" r="2.5" />
						<path d="M8 1.5V3m0 10v1.5M1.5 8H3m10 0h1.5M3.4 3.4l1.06 1.06m7.08 7.08 1.06 1.06M3.4 12.6l1.06-1.06m7.08-7.08 1.06-1.06" />
					</svg>
					<svg
						className="site-theme-moon"
						viewBox="0 0 16 16"
						aria-hidden="true"
					>
						<path d="M8 2a4 4 0 0 0 6 6 6 6 0 1 1-6-6Z" />
					</svg>
				</button>
			</div>
			{showDownload && (
				<a className="site-download" href="/">
					{labels.download}
				</a>
			)}
		</header>
	);
}
