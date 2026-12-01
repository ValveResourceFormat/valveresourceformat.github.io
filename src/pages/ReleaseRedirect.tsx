import type { GitHubContent } from '../../build/github-content.ts';
import type { PageRoute } from '../../build/pages.ts';
import { SITE_URL, THEME_COLOR_LIGHT } from '../../build/site.ts';
import { THEME_INIT_SCRIPT } from '../components/Document.tsx';

const STYLE = `
html {
	color-scheme: light dark;
	background: light-dark(${THEME_COLOR_LIGHT}, hsl(216 40% 8%));
}

html[data-theme="light"] {
	color-scheme: light;
}

html[data-theme="dark"] {
	color-scheme: dark;
}
`;

interface ReleaseRedirectProps {
	/** Root-absolute path of the newest release page. */
	path: string;
}

/** Sends /release/ to the newest release. */
export default function ReleaseRedirect({ path }: ReleaseRedirectProps) {
	return (
		<html lang="en">
			<head>
				<meta charSet="utf-8" />
				<meta name="color-scheme" content="light dark" />
				<title>Source 2 Viewer release notes</title>
				<script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
				<style dangerouslySetInnerHTML={{ __html: STYLE }} />
				<meta name="robots" content="noindex" />
				<link rel="canonical" href={SITE_URL + path.slice(1)} />
				<meta httpEquiv="refresh" content={`0; url=${path}`} />
			</head>
			<body>
				<a href={path}>Latest release notes</a>
			</body>
		</html>
	);
}

export function routes(data: GitHubContent): PageRoute<ReleaseRedirectProps>[] {
	const latest = data.releases[0];

	return [
		{
			path: 'release/index.html',
			props: { path: `/release/${latest.tag}/` },
			noindex: true,
		},
	];
}
