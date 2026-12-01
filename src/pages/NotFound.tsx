import type { PageRoute } from '../../build/pages.ts';
import { BackgroundPattern } from '../components/BackgroundPattern.tsx';
import { Document } from '../components/Document.tsx';
import { SiteHeader } from '../components/SiteHeader.tsx';
import { Sprite } from '../components/Sprite.tsx';

export default function NotFound() {
	return (
		<Document
			title="Page Not Found"
			path="404.html"
			noindex
			head={<meta httpEquiv="refresh" content="1;url=/" />}
		>
			<Sprite />
			<SiteHeader />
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

export function routes(): PageRoute[] {
	return [{ path: '404.html', props: {}, noindex: true }];
}
