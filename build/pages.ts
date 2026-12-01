import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { type ComponentType, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
	createServer,
	isRunnableDevEnvironment,
	normalizePath,
	type Plugin,
	type ViteDevServer,
} from 'vite-plus';
import type { GitHubContent } from './github-content.ts';
import { SITE_URL } from './site.ts';

/** A page of the site: the file under the root and the props to render it with. */
export interface PageRoute<Props extends object = object> {
	/** Output path relative to the root, like `dev/index.html`. */
	path: string;
	props: Props;
	/** Leaves the page out of the sitemap. */
	noindex?: boolean;
	/** ISO date the page content last changed, the sitemap `lastmod`. */
	lastModified?: string;
}

/** What a module in `src/pages` exports. */
interface PageModule {
	default: ComponentType<object>;
	routes(data: GitHubContent): PageRoute[];
}

interface ResolvedRoute extends PageRoute {
	Page: ComponentType<object>;
}

function getRunner(server: ViteDevServer) {
	const environment = server.environments.ssr;

	if (!isRunnableDevEnvironment(environment)) {
		throw new Error('The ssr environment cannot run modules in Node');
	}

	return environment.runner;
}

/** Imports every page module and lists the routes they return for the data. */
async function collectRoutes(
	runner: ReturnType<typeof getRunner>,
	pagesDir: string,
	data: GitHubContent,
) {
	const routes: ResolvedRoute[] = [];

	for (const file of readdirSync(pagesDir)) {
		if (!file.endsWith('.tsx')) {
			continue;
		}

		const module = await runner.import<PageModule>(`/pages/${file}`);

		for (const route of module.routes(data)) {
			routes.push({ ...route, Page: module.default });
		}
	}

	return routes;
}

function renderRoute(route: ResolvedRoute) {
	return `<!doctype html>${renderToStaticMarkup(createElement(route.Page, route.props))}`;
}

/** The route path of a request path: `/dev/` is `dev/index.html`. */
function routePathOf(pathname: string) {
	if (pathname.endsWith('/')) {
		return `${pathname.substring(1)}index.html`;
	}

	return pathname.substring(1);
}

/** The sitemap xml listing the routes that are not marked noindex. */
function renderSitemap(routes: ResolvedRoute[]) {
	let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
	xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

	for (const route of routes) {
		if (route.noindex) {
			continue;
		}

		const path = route.path.replace(/(^|\/)index\.html$/, '$1');
		xml += `\t<url><loc>${SITE_URL}${path}</loc>`;

		if (route.lastModified) {
			xml += `<lastmod>${route.lastModified}</lastmod>`;
		}

		xml += '</url>\n';
	}

	xml += '</urlset>\n';

	return xml;
}

/**
 * Renders the React page modules in `pages` under the vite root to html at
 * build time. In build the rendered html is served to vite as the content of
 * the page's `.html` entry, so it goes through the same html processing as a
 * file on disk, and the sitemap of the routes is emitted. In dev a request for
 * a route renders the current source of the page. `loadData` resolves to the
 * argument of `routes`.
 */
export function pages(loadData: () => Promise<GitHubContent>): Plugin[] {
	let root = '';

	// Rendered html by the normalized absolute path of its entry.
	const rendered = new Map<string, string>();
	let sitemap = '';

	const build: Plugin = {
		name: 'pages',
		apply: 'build',
		enforce: 'pre',
		configResolved(config) {
			root = config.root;
		},
		async options(options) {
			const dataPromise = loadData();
			const server = await createServer({
				configFile: false,
				root,
				appType: 'custom',
				logLevel: 'warn',
				server: { middlewareMode: true, ws: false, watch: null },
				optimizeDeps: { noDiscovery: true },
			});

			try {
				const data = await dataPromise;
				const routes = await collectRoutes(
					getRunner(server),
					resolve(root, 'pages'),
					data,
				);

				for (const route of routes) {
					rendered.set(
						normalizePath(join(root, route.path)),
						renderRoute(route),
					);
				}

				sitemap = renderSitemap(routes);
			} finally {
				await server.close();
			}

			return { ...options, input: [...rendered.keys()] };
		},
		resolveId(source) {
			const id = normalizePath(source);

			if (rendered.has(id)) {
				return id;
			}

			return undefined;
		},
		load(id) {
			return rendered.get(id);
		},
		generateBundle() {
			this.emitFile({
				type: 'asset',
				fileName: 'sitemap.xml',
				source: sitemap,
			});
		},
	};

	const serve: Plugin = {
		name: 'pages-dev',
		apply: 'serve',
		enforce: 'pre',
		configureServer(server) {
			const runner = getRunner(server);
			const pagesDir = resolve(server.config.root, 'pages');
			const componentsDir = resolve(server.config.root, 'components');

			// Components are only imported by the server, so nothing else reloads the page.
			server.watcher.on('change', (file) => {
				const path = resolve(file);

				if (path.startsWith(pagesDir) || path.startsWith(componentsDir)) {
					server.ws.send({ type: 'full-reload' });
				}
			});

			server.middlewares.use(async (req, res, next) => {
				const url = req.url ?? '/';
				const { pathname } = new URL(url, 'http://localhost');

				if (!pathname.endsWith('/') && !pathname.endsWith('.html')) {
					next();
					return;
				}

				try {
					const path = routePathOf(pathname);
					const data = await loadData();
					const routes = await collectRoutes(runner, pagesDir, data);
					const route = routes.find((r) => r.path === path);

					if (!route) {
						next();
						return;
					}

					const html = await server.transformIndexHtml(
						url,
						renderRoute(route),
						req.originalUrl,
					);

					res.setHeader('Content-Type', 'text/html');
					res.end(html);
				} catch (error) {
					next(error);
				}
			});
		},
	};

	return [build, serve];
}
