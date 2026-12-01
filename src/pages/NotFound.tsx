import type { GitHubContent } from '../../build/github-content.ts';
import type { PageRoute } from '../../build/pages.ts';
import { BackgroundPattern } from '../components/BackgroundPattern.tsx';
import { Document } from '../components/Document.tsx';
import { SiteHeader } from '../components/SiteHeader.tsx';
import { Sprite } from '../components/Sprite.tsx';

interface NotFoundProps {
	/** Tag of the latest release. */
	version: string;
}

export default function NotFound({ version }: NotFoundProps) {
	return (
		<Document
			title="Page Not Found"
			path="404.html"
			noindex
			head={<meta httpEquiv="refresh" content="1;url=/" />}
		>
			<Sprite />
			<SiteHeader version={version} />
			<BackgroundPattern />
			<main className="not-found">
				<h1>404</h1>
				<h2>
					Page not found. <a href="/">Return to the homepage</a>.
				</h2>
			</main>
		</Document>
	);
}

export function routes(data: GitHubContent): PageRoute<NotFoundProps>[] {
	return [
		{ path: '404.html', props: { version: data.version }, noindex: true },
	];
}
