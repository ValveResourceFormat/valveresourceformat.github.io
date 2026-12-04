import type { GitHubContent } from '../../build/github-content.ts';
import type { PageRoute } from '../../build/pages.ts';
import { REPO_URL, SITE_URL } from '../../build/site.ts';
import { BackgroundPattern } from '../components/BackgroundPattern.tsx';
import { Chevron } from '../components/Chevron.tsx';
import { Document } from '../components/Document.tsx';
import { DownloadIcon } from '../components/DownloadIcon.tsx';
import { HeroTitle } from '../components/HeroTitle.tsx';
import { SiteHeader } from '../components/SiteHeader.tsx';
import { Sprite } from '../components/Sprite.tsx';

const TITLE = 'Dev Build — Source 2 Viewer';
const DESCRIPTION =
	'Download the latest dev build of Source 2 Viewer to test new features and bug fixes.';
const PAGE_URL = `${SITE_URL}dev/`;
const LOGO_URL = `${SITE_URL}static/logo.png`;
const BUILD_HISTORY_URL = `${REPO_URL}/actions/workflows/build.yml?query=branch%3Amaster`;

interface DevProps {
	/** Tag of the latest release. */
	version: string;
}

export default function Dev({ version }: DevProps) {
	return (
		<Document
			title={TITLE}
			path="dev/"
			stylesheet="/static/dev.css"
			scripts={['/static/dev.ts']}
			head={
				<>
					<link rel="preconnect" href="https://update.s2v.app" crossOrigin="" />
					<meta name="description" content={DESCRIPTION} />
					<meta property="og:description" content={DESCRIPTION} />
					<meta property="og:url" content={PAGE_URL} />
					<meta property="og:image" content={LOGO_URL} />
					<meta property="og:image:type" content="image/png" />
					<meta property="og:image:width" content="512" />
					<meta property="og:image:height" content="512" />
					<meta property="og:image:alt" content="Source 2 Viewer logo" />
					<meta property="og:title" content={TITLE} />
					<meta property="og:type" content="website" />
					<meta property="og:locale" content="en" />
				</>
			}
		>
			<Sprite />
			<SiteHeader version={version} />
			<BackgroundPattern />
			<div className="border-v"></div>
			<main>
				<div className="hero-left">
					<HeroTitle>
						<span className="badge">Dev</span>
					</HeroTitle>
					<h2>
						Dev builds are automatically compiled from the latest commit and
						include features and fixes not yet in an official release.
					</h2>
					<h3>
						Before{' '}
						<a href={`${REPO_URL}/issues/new?template=bug_report.yml`}>
							reporting a bug or issue
						</a>
						, always try the latest dev build first as it may already be fixed.
					</h3>
					<p className="dev-warning">
						Dev builds may be unstable or contain incomplete features.
					</p>
					<div className="download">
						<a
							id="js-download"
							className="download-row download-main"
							href={BUILD_HISTORY_URL}
							rel="nofollow"
						>
							<b>Download dev build</b>
							<span className="download-icon">
								<DownloadIcon size={24} />
							</span>
						</a>
						<a
							id="js-build-link"
							className="download-row"
							href={BUILD_HISTORY_URL}
						>
							<span className="download-build">
								<b id="js-build-number">…</b>
								<span id="js-build-date"></span>
								<span className="download-build-title" id="js-build-title">
									…
								</span>
							</span>
							<span className="download-icon">
								<Chevron right />
							</span>
						</a>
					</div>
				</div>
			</main>
			<img
				className="under-construction"
				alt=""
				aria-hidden="true"
				width="38"
				height="38"
				src="/static/under-construction.gif"
			/>
		</Document>
	);
}

export function routes(data: GitHubContent): PageRoute<DevProps>[] {
	return [{ path: 'dev/index.html', props: { version: data.version } }];
}
