import type {
	CliSystem,
	GitHubContent,
	Person,
} from '../../build/github-content.ts';
import type { PageRoute } from '../../build/pages.ts';
import { DISCORD_URL, REPO_URL, SITE_URL } from '../../build/site.ts';
import { BackgroundPattern } from '../components/BackgroundPattern.tsx';
import { Document } from '../components/Document.tsx';
import { Features } from '../components/home/Features.tsx';
import { Hero } from '../components/home/Hero.tsx';
import { Libraries } from '../components/home/Libraries.tsx';
import { HomeMeta } from '../components/HomeMeta.tsx';
import { SiteHeader } from '../components/SiteHeader.tsx';
import { Skybox } from '../components/Skybox.tsx';
import { Sprite } from '../components/Sprite.tsx';

const TITLE = 'Source 2 Viewer (S2V) — VPK Viewer & Decompiler';
const DESCRIPTION =
	'Browse VPK archives, view, extract, and decompile Source 2 assets. Supports CS2, Dota 2, Deadlock, Half-Life: Alyx, and more.';
const IMAGE_ALT =
	'Source 2 Viewer logo over a Counter-Strike 2 map fading into a wireframe render';

const WEBSITE_JSON_LD = `{
	"@context": "https://schema.org",
	"@type": "WebSite",
	"name": "Source 2 Viewer",
	"alternateName": ["S2V", "Source2Viewer", "VRF", "ValveResourceFormat"],
	"url": "${SITE_URL}"
}`;

function softwareJsonLd(version: string, releaseDate: string) {
	return `{
	"@context": "https://schema.org",
	"@type": "SoftwareApplication",
	"name": "Source 2 Viewer",
	"alternateName": ["S2V", "Source2Viewer", "VRF", "ValveResourceFormat"],
	"description": "A powerful tool that allows you to browse VPK archives, view, extract, and decompile Source 2 assets, including maps, models, materials, textures, sounds, and more.",
	"url": "${SITE_URL}",
	"operatingSystem": "Windows 11",
	"applicationCategory": "https://schema.org/DeveloperApplication",
	"isAccessibleForFree": true,
	"offers": {
		"@type": "Offer",
		"price": "0",
		"priceCurrency": "USD"
	},
	"downloadUrl": "${REPO_URL}/releases",
	"releaseNotes": "${SITE_URL}release/${version}/",
	"screenshot": [
		"${SITE_URL}static/highlights/maps.webp",
		"${SITE_URL}static/highlights/particles.webp",
		"${SITE_URL}static/highlights/debug.webp",
		"${SITE_URL}static/highlights/textures.webp"
	],
	"image": "${SITE_URL}static/preview.jpg",
	"license": "${REPO_URL}/blob/master/LICENSE",
	"softwareHelp": "${REPO_URL}/issues",
	"softwareRequirements": "Windows 11, OpenGL 4.6",
	"softwareVersion": "${version}",
	"dateModified": "${releaseDate}",
	"author": {
		"@type": "Organization",
		"name": "ValveResourceFormat Contributors",
		"url": "${REPO_URL}/graphs/contributors"
	},
	"publisher": {
		"@type": "Organization",
		"name": "ValveResourceFormat Contributors",
		"url": "${REPO_URL}/graphs/contributors"
	}
}`;
}

const DISCORD_EMBED = `{
	"component": {
		"type": 17,
		"accent_color": 4558847,
		"components": [
			{
				"type": 9,
				"components": [
					{
						"type": 10,
						"content": "# [Source 2 Viewer](${SITE_URL})\\nBrowse VPK archives, view, extract, and decompile Source 2 assets. Supports CS2, Dota 2, Deadlock, Half-Life: Alyx, and more."
					}
				],
				"accessory": {
					"type": 11,
					"media": {
						"url": "${SITE_URL}static/logo.png"
					}
				}
			},
			{
				"type": 12,
				"items": [
					{
						"media": {
							"url": "${SITE_URL}static/highlights/maps.webp"
						},
						"description": "A subway train crossing the canal bridge on Overpass after a relay starts it"
					},
					{
						"media": {
							"url": "${SITE_URL}static/highlights/particles.webp"
						},
						"description": "The C4 explosion particle system playing on Dust II"
					},
					{
						"media": {
							"url": "${SITE_URL}static/highlights/debug.webp"
						},
						"description": "Dust II drawn in a debug render mode"
					},
					{
						"media": {
							"url": "${SITE_URL}static/highlights/textures.webp"
						},
						"description": "The Hyper Beast weapon finish from Counter-Strike 2 open in the texture viewer"
					}
				]
			},
			{
				"type": 1,
				"components": [
					{
						"type": 2,
						"style": 5,
						"url": "${SITE_URL}",
						"label": "Download"
					},
					{
						"type": 2,
						"style": 5,
						"url": "${DISCORD_URL}",
						"label": "Join Discord"
					},
					{
						"type": 2,
						"style": 5,
						"url": "${REPO_URL}/issues",
						"label": "Report Bug"
					}
				]
			}
		]
	}
}`;

interface HomeProps {
	/** Tag of the latest release. */
	version: string;
	/** YYYY-MM-DD. */
	releaseDate: string;
	downloadUrl: string;
	cliDownloads: CliSystem[];
	contributors: Person[];
}

export default function Home({
	version,
	releaseDate,
	downloadUrl,
	cliDownloads,
	contributors,
}: HomeProps) {
	return (
		<Document
			title={TITLE}
			path=""
			scripts={['/static/main.ts']}
			head={
				<>
					<HomeMeta
						title={TITLE}
						description={DESCRIPTION}
						url={SITE_URL}
						imageAlt={IMAGE_ALT}
						locale="en_US"
					/>
					<script
						type="application/ld+json"
						dangerouslySetInnerHTML={{ __html: WEBSITE_JSON_LD }}
					/>
					<script
						type="application/ld+json"
						dangerouslySetInnerHTML={{
							__html: softwareJsonLd(version, releaseDate),
						}}
					/>
					<script
						id="discord:component-embed"
						type="application/json"
						dangerouslySetInnerHTML={{ __html: DISCORD_EMBED }}
					/>
				</>
			}
		>
			<Sprite />
			<SiteHeader version={version} />
			<BackgroundPattern />
			<Hero
				version={version}
				downloadUrl={downloadUrl}
				cliDownloads={cliDownloads}
			/>
			<Features />
			<Libraries />
			<div className="container" id="contributors">
				<div className="wordmark" aria-hidden="true">
					Source 2 Viewer
				</div>
				<div className="contributor-list" id="js-contributors">
					{contributors.map((person) => (
						<a
							key={person.login}
							href={person.url}
							target="_blank"
							rel="noopener"
							title={person.login}
						>
							<img
								src={person.avatar}
								alt={person.login}
								width="44"
								height="44"
								loading="lazy"
							/>
						</a>
					))}
				</div>
			</div>
			<footer className="footer">
				<div className="container">
					This project is not affiliated with Valve Corporation. Source is a
					trademark and/or registered trademark of Valve Corporation.
				</div>
			</footer>
			<Skybox />
		</Document>
	);
}

export function routes(data: GitHubContent): PageRoute<HomeProps>[] {
	return [
		{
			path: 'index.html',
			props: {
				version: data.version,
				releaseDate: data.releaseDate,
				downloadUrl: data.downloadUrl,
				cliDownloads: data.cliDownloads,
				contributors: data.contributors,
			},
		},
	];
}
