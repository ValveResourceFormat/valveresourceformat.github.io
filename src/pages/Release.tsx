import type { GitHubContent, Release } from '../../build/github-content.ts';
import type { PageRoute } from '../../build/pages.ts';
import {
	CARD_HEIGHT,
	CARD_WIDTH,
	longDateFormatter,
	SITE_URL,
} from '../../build/site.ts';
import { BackgroundPattern } from '../components/BackgroundPattern.tsx';
import { Document } from '../components/Document.tsx';
import { ReleaseThanks } from '../components/release/ReleaseThanks.tsx';
import { ReleaseTimeline } from '../components/release/ReleaseTimeline.tsx';
import { SiteHeader } from '../components/SiteHeader.tsx';
import { Skybox } from '../components/Skybox.tsx';
import { Sprite } from '../components/Sprite.tsx';

const dateFormatter = new Intl.DateTimeFormat('en', {
	dateStyle: 'medium',
	timeZone: 'UTC',
});

interface ReleasePageProps {
	release: Release;
	/** Every release, newest first. */
	releases: Release[];
	/** Renders the layout without the notes and refreshes to the release page. */
	redirect?: boolean;
}

export default function ReleasePage({
	release,
	releases,
	redirect,
}: ReleasePageProps) {
	const title = `Source 2 Viewer v${release.tag}`;
	const path = `release/${release.tag}/`;
	const published = new Date(release.publishedAt);
	const imageUrl = new URL(release.cardUrl, SITE_URL).href;
	const imageAlt = `${title}, released ${longDateFormatter.format(published)}`;

	return (
		<Document
			title={title}
			path={path}
			noindex={redirect}
			themeColor="#458fff"
			stylesheet="/static/release.css"
			scripts={['/static/changelog.ts']}
			head={
				<>
					<meta name="description" content={release.description} />
					<meta property="og:title" content={title} />
					<meta property="og:description" content={release.description} />
					<meta property="og:url" content={SITE_URL + path} />
					<meta property="og:site_name" content="Source 2 Viewer" />
					<meta property="og:type" content="article" />
					<meta property="og:locale" content="en_US" />
					<meta property="og:image" content={imageUrl} />
					<meta property="og:image:type" content="image/png" />
					<meta property="og:image:width" content={String(CARD_WIDTH)} />
					<meta property="og:image:height" content={String(CARD_HEIGHT)} />
					<meta property="og:image:alt" content={imageAlt} />
					<meta
						property="article:published_time"
						content={release.publishedAt}
					/>
					<meta name="twitter:card" content="summary_large_image" />
					{redirect && (
						<>
							<link rel="canonical" href={SITE_URL + path} />
							<meta httpEquiv="refresh" content={`0; url=/${path}`} />
						</>
					)}
				</>
			}
		>
			<BackgroundPattern />
			<Sprite />
			<SiteHeader version={releases[0].tag} releasesCurrent showDownload />
			<div className="release-layout">
				<aside className="release-sidebar">
					<ReleaseTimeline releases={releases} currentTag={release.tag} />
				</aside>
				<main className="release-main" id="changelog">
					{!redirect && (
						<article className="release-post">
							<header className="release-post-header">
								<time className="release-date" dateTime={release.publishedAt}>
									{dateFormatter.format(published)}
								</time>
								<h1>{title}</h1>
								<div className="release-meta">
									<a href={release.url}>View on GitHub</a>
								</div>
							</header>
							<div
								className="release-content"
								dangerouslySetInnerHTML={{ __html: release.notesHtml }}
							/>
							<ReleaseThanks people={release.thanks} />
						</article>
					)}
				</main>
			</div>
			<Skybox />
		</Document>
	);
}

export function routes(data: GitHubContent): PageRoute<ReleasePageProps>[] {
	const latest = data.releases[0];
	const pages = data.releases.map((release) => ({
		path: `release/${release.tag}/index.html`,
		props: { release, releases: data.releases },
		lastModified: release.publishedAt,
	}));

	return [
		...pages,
		{
			path: 'release/index.html',
			props: { release: latest, releases: data.releases, redirect: true },
			noindex: true,
		},
	];
}
