import { type Attachment, loadAttachment } from './attachments.ts';
import {
	contributorAvatarUrl,
	loadAvatar,
	profileAvatarUrl,
} from './avatars.ts';
import {
	fetchContributors,
	fetchReleases,
	type GitHubRelease,
} from './github-api.ts';
import {
	cachePath,
	cacheUrl,
	forEachWithLimit,
	listCacheFiles,
	pruneCache,
	writeCacheFile,
} from './media-cache.ts';
import {
	readCardAssets,
	type ReleaseCardOptions,
	renderReleaseCard,
	SCREENSHOT_WIDTH,
} from './og-image.ts';
import {
	parseReleaseNotes,
	type ReleaseNotes,
	renderReleaseNotes,
} from './release-notes.ts';
import { REPO_URL } from './site.ts';

const DOWNLOAD_ASSET = 'Source2Viewer.exe';

interface CliSystemAssets {
	name: string;
	// Release asset name by architecture label.
	assets: Record<string, string>;
}

const CLI_SYSTEMS: CliSystemAssets[] = [
	{
		name: 'Windows',
		assets: {
			x64: 'cli-windows-x64.zip',
			arm64: 'cli-windows-arm64.zip',
		},
	},
	{
		name: 'Linux',
		assets: {
			x64: 'cli-linux-x64.zip',
			arm64: 'cli-linux-arm64.zip',
		},
	},
	{
		name: 'macOS',
		assets: {
			'Apple Silicon': 'cli-macos-arm64.zip',
		},
	},
];

export interface Person {
	login: string;
	/** Commits by a contributor, or the profile of a thanked person. */
	url: string;
	/** Root-absolute url of the cached 64px avatar. */
	avatar: string;
}

export interface CliSystem {
	/** Windows, Linux or macOS. */
	name: string;
	links: { label: string; url: string }[];
}

export interface Release {
	tag: string;
	/** ISO date. */
	publishedAt: string;
	/** GitHub release page. */
	url: string;
	/** Cleaned release notes without the thanks paragraph. */
	notesHtml: string;
	/** Text of the intro paragraph. */
	description: string;
	thanks: Person[];
	/** Root-absolute url of the social card. */
	cardUrl: string;
}

export interface GitHubContent {
	/** Tag of the latest release. */
	version: string;
	/** YYYY-MM-DD. */
	releaseDate: string;
	downloadUrl: string;
	cliDownloads: CliSystem[];
	contributors: Person[];
	/** Newest first. */
	releases: Release[];
}

function findAsset(release: GitHubRelease, name: string) {
	const asset = release.assets.find((candidate) => candidate.name === name);

	if (!asset) {
		throw new Error(`Release ${release.tag_name} has no ${name}`);
	}

	return asset;
}

/**
 * The file of the first image wide enough for the social card, or else the
 * poster of the first video. Returns undefined when the notes have neither.
 */
function findCardImage(
	links: { uuid: string }[],
	attachments: Map<string, Attachment>,
) {
	let poster: string | undefined;

	for (const { uuid } of links) {
		const attachment = attachments.get(uuid);

		if (!attachment) {
			throw new Error(`Attachment ${uuid} was not loaded`);
		}

		if (attachment.posterFile) {
			if (!poster) {
				poster = cachePath(attachment.posterFile);
			}
		} else if (attachment.width >= SCREENSHOT_WIDTH) {
			return cachePath(attachment.file);
		}
	}

	return poster;
}

function buildCliDownloads(latestRelease: GitHubRelease) {
	const systems: CliSystem[] = [];

	for (const system of CLI_SYSTEMS) {
		const links: CliSystem['links'] = [];

		for (const [label, assetName] of Object.entries(system.assets)) {
			const asset = findAsset(latestRelease, assetName);

			links.push({ label, url: asset.browser_download_url });
		}

		systems.push({ name: system.name, links });
	}

	return systems;
}

function findAvatar(avatars: Map<string, string>, login: string) {
	const avatar = avatars.get(login.toLowerCase());

	if (!avatar) {
		throw new Error(`Avatar of ${login} was not loaded`);
	}

	return avatar;
}

/**
 * Fetches releases and contributors from GitHub, downloads attachments and
 * avatars into the cache directory, and renders the social cards.
 */
async function loadGitHubContent(): Promise<GitHubContent> {
	const [rawReleases, rawContributors] = await Promise.all([
		fetchReleases(),
		fetchContributors(),
	]);
	const humans = rawContributors.filter((c) => c.type !== 'Bot');

	const latestRelease = rawReleases[0];
	const downloadAsset = findAsset(latestRelease, DOWNLOAD_ASSET);

	// Avatar urls by lowercase login, since logins are case-insensitive and the
	// cached file names must not differ only in case.
	const avatarUrls = new Map<string, string>();
	for (const contributor of humans) {
		avatarUrls.set(
			contributor.login.toLowerCase(),
			contributorAvatarUrl(contributor.avatar_url),
		);
	}

	const notes: ReleaseNotes[] = [];
	const downloadUrls = new Map<string, string>();
	for (const release of rawReleases) {
		const parsed = parseReleaseNotes(release.body_html ?? '', release.tag_name);

		for (const login of parsed.thanks) {
			const key = login.toLowerCase();

			if (!avatarUrls.has(key)) {
				avatarUrls.set(key, profileAvatarUrl(login));
			}
		}

		for (const attachment of parsed.attachments) {
			downloadUrls.set(attachment.uuid, attachment.downloadUrl);
		}

		notes.push(parsed);
	}

	const attachments = new Map<string, Attachment>();
	const avatars = new Map<string, string>();
	const usedFiles = new Set<string>();
	const cachedFiles = listCacheFiles();

	const attachmentsLoaded = forEachWithLimit(
		[...downloadUrls],
		4,
		async ([uuid, url]) => {
			const attachment = await loadAttachment(uuid, url, cachedFiles);

			attachments.set(uuid, attachment);
			usedFiles.add(attachment.file);

			if (attachment.posterFile) {
				usedFiles.add(attachment.posterFile);
			}
		},
	);

	const avatarsLoaded = forEachWithLimit(
		[...avatarUrls],
		4,
		async ([key, url]) => {
			const name = await loadAvatar(key, url);

			avatars.set(key, cacheUrl(name));
			usedFiles.add(name);
		},
	);

	await Promise.all([attachmentsLoaded, avatarsLoaded]);

	const releases: Release[] = [];
	const cards: { name: string; options: ReleaseCardOptions }[] = [];
	for (let i = 0; i < rawReleases.length; i++) {
		const raw = rawReleases[i];
		const parsed = notes[i];
		const thanks: Person[] = [];

		for (const login of parsed.thanks) {
			thanks.push({
				login,
				url: `https://github.com/${login}`,
				avatar: findAvatar(avatars, login),
			});
		}

		const cardName = `og-${raw.tag_name}.png`;

		cards.push({
			name: cardName,
			options: {
				title: `v${raw.tag_name}`,
				publishedAt: raw.published_at,
				summary: parsed.description,
				imagePath: findCardImage(parsed.attachments, attachments),
			},
		});
		releases.push({
			tag: raw.tag_name,
			publishedAt: raw.published_at,
			url: raw.html_url,
			notesHtml: renderReleaseNotes(parsed.body, attachments),
			description: parsed.description,
			thanks,
			cardUrl: cacheUrl(cardName),
		});
	}

	const cardAssets = readCardAssets();

	await forEachWithLimit(cards, 4, async (card) => {
		const png = await renderReleaseCard(card.options, cardAssets);

		writeCacheFile(card.name, png);
		usedFiles.add(card.name);
	});

	pruneCache(cachedFiles, usedFiles);

	const contributors: Person[] = [];
	for (const contributor of humans) {
		contributors.push({
			login: contributor.login,
			url: `${REPO_URL}/commits?author=${contributor.login}`,
			avatar: findAvatar(avatars, contributor.login),
		});
	}

	const cliDownloads = buildCliDownloads(latestRelease);
	const releaseDate = latestRelease.published_at.substring(0, 10);

	return {
		version: latestRelease.tag_name,
		releaseDate,
		downloadUrl: downloadAsset.browser_download_url,
		cliDownloads,
		contributors,
		releases,
	};
}

let loading: Promise<GitHubContent> | undefined;

/** Loads the content on first call and returns the same promise afterwards. */
export function getGitHubContent(): Promise<GitHubContent> {
	loading ??= loadGitHubContent();

	return loading;
}
