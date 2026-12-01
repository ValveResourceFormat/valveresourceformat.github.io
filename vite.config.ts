import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite-plus';
import { getGitHubContent } from './build/github-content.ts';
import { pages } from './build/pages.ts';
import { SITE_URL } from './build/site.ts';

// Meta tags and JSON-LD need absolute urls, which vite does not rewrite, so they
// would keep pointing at the unhashed paths. Emit those files as hashed assets
// and patch the urls into the built html.
function absoluteAssetUrls(): Plugin {
	const pattern = new RegExp(`${SITE_URL}static/([\\w.-]+(?:/[\\w.-]+)*)`, 'g');
	const refs = new Map<string, string>();

	return {
		name: 'absolute-asset-urls',
		apply: 'build',
		enforce: 'post',
		transform: {
			// Runs on the html as loaded, before vite's html processing replaces it.
			order: 'pre',
			handler(code, id) {
				if (!id.endsWith('.html')) {
					return;
				}

				for (const [, name] of code.matchAll(pattern)) {
					if (refs.has(name)) {
						continue;
					}

					refs.set(
						name,
						this.emitFile({
							type: 'asset',
							name,
							source: readFileSync(resolve('src/static', name)),
						}),
					);
				}
			},
		},
		generateBundle(_options, bundle) {
			for (const asset of Object.values(bundle)) {
				if (asset.type !== 'asset' || !asset.fileName.endsWith('.html')) {
					continue;
				}

				const html =
					typeof asset.source === 'string'
						? asset.source
						: new TextDecoder().decode(asset.source);

				asset.source = html.replaceAll(pattern, (_url, name: string) => {
					const ref = refs.get(name);

					if (!ref) {
						throw new Error(`Asset ${name} was not emitted`);
					}

					return SITE_URL + this.getFileName(ref);
				});
			}
		},
	};
}

const IGNORE_PATTERNS = ['**/dist', 'src/static/github'];

export default defineConfig({
	fmt: {
		singleQuote: true,
		tabWidth: 2,
		printWidth: 80,
		ignorePatterns: IGNORE_PATTERNS,
		overrides: [
			{
				files: ['**/*.css', '**/*.yml'],
				options: { singleQuote: false },
			},
		],
	},
	lint: {
		plugins: ['oxc', 'typescript', 'unicorn', 'jsx-a11y'],
		ignorePatterns: IGNORE_PATTERNS,
		options: { typeAware: true, typeCheck: true },
	},
	// Resolved against the root, which is src.
	test: { include: ['../build/**/*.test.ts'] },
	appType: 'mpa',
	root: 'src',
	publicDir: '../public',
	cacheDir: '../node_modules/.vite',
	// The release content loads when pages first need it, never while the config loads.
	plugins: [absoluteAssetUrls(), pages(getGitHubContent)],
	build: {
		outDir: '../dist',
		emptyOutDir: true,
		// Emit every asset as a file, small ones like avatars are not inlined into the html.
		assetsInlineLimit: 0,
		modulePreload: { polyfill: false },
	},
});
