import type { ReactNode } from 'react';
import {
	REPO_URL,
	SITE_URL,
	THEME_COLOR_DARK,
	THEME_COLOR_LIGHT,
	THEME_STORAGE_KEY,
} from '../../build/site.ts';

/** Applies a stored light or dark choice before the stylesheet paints. */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}`;

interface DocumentProps {
	lang?: string;
	title: string;
	/** Page path from the site root, like `dev/`; builds the canonical url. */
	path: string;
	/** Keeps the page out of search results and leaves out the canonical url. */
	noindex?: boolean;
	/** Fixed theme colour for every scheme. Omit to follow the light or dark scheme. */
	themeColor?: string;
	/** Root-absolute url of the page stylesheet. */
	stylesheet?: string;
	/** Root-absolute urls of module scripts. */
	scripts?: string[];
	/** Head tags only this page has. */
	head?: ReactNode;
	children: ReactNode;
}

/**
 * The html document every page shares: the common head tags, the page's own
 * head tags and the body.
 */
export function Document({
	lang = 'en',
	title,
	path,
	noindex = false,
	themeColor,
	stylesheet = '/static/style.css',
	scripts = [],
	head,
	children,
}: DocumentProps) {
	return (
		<html lang={lang}>
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1.0" />
				<meta name="color-scheme" content="light dark" />
				{themeColor === undefined ? (
					<>
						<meta
							name="theme-color"
							media="(prefers-color-scheme: dark)"
							content={THEME_COLOR_DARK}
						/>
						<meta
							name="theme-color"
							media="(prefers-color-scheme: light)"
							content={THEME_COLOR_LIGHT}
						/>
					</>
				) : (
					<meta name="theme-color" content={themeColor} />
				)}
				<title>{title}</title>
				{noindex ? (
					<meta name="robots" content="noindex" />
				) : (
					<link rel="canonical" href={SITE_URL + path} />
				)}
				<link
					rel="preload"
					href="/static/fonts/Manrope.woff2"
					as="font"
					type="font/woff2"
					crossOrigin=""
				/>
				<script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
				<link rel="stylesheet" href={stylesheet} />
				<script src="/static/theme.ts" type="module" />
				{scripts.map((src) => (
					<script key={src} src={src} type="module" />
				))}
				{head}
				<link
					rel="icon"
					href="/favicon.ico"
					sizes="16x16 24x24 32x32 48x48 72x72 256x256"
				/>
				<link rel="icon" href="/static/logo.png" sizes="512x512" />
				<link
					rel="alternate"
					type="application/rss+xml"
					title="Source 2 Viewer Releases"
					href={`${REPO_URL}/releases.atom`}
				/>
			</head>
			<body>{children}</body>
		</html>
	);
}
