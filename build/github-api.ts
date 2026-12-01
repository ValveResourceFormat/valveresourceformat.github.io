const REPO_API = 'https://api.github.com/repositories/42366054';
const PER_PAGE = 100;
const REQUEST_TIMEOUT = 30_000;

// Tags become directory names and urls of the release pages.
const SAFE_TAG = /^[\w.-]+$/;

interface GitHubAsset {
	name: string;
	browser_download_url: string;
}

export interface GitHubRelease {
	tag_name: string;
	draft: boolean;
	published_at: string;
	html_url: string;
	body_html?: string;
	assets: GitHubAsset[];
}

interface GitHubContributor {
	login: string;
	type: string;
	avatar_url: string;
}

async function fetchGitHub<T>(path: string): Promise<T> {
	const headers: Record<string, string> = {
		Accept: 'application/vnd.github.html+json',
		'X-GitHub-Api-Version': '2022-11-28',
	};

	if (process.env.GITHUB_TOKEN) {
		headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
	}

	const response = await fetch(`${REPO_API}/${path}`, {
		headers,
		signal: AbortSignal.timeout(REQUEST_TIMEOUT),
	});

	if (!response.ok) {
		throw new Error(
			`GitHub API request ${path} failed: ${response.status} ${response.statusText}`,
		);
	}

	return response.json();
}

/** Fetches every page of a list endpoint. */
async function fetchAllPages<T>(path: string): Promise<T[]> {
	const items: T[] = [];

	for (let page = 1; ; page++) {
		const batch = await fetchGitHub<T[]>(
			`${path}?per_page=${PER_PAGE}&page=${page}`,
		);

		items.push(...batch);

		if (batch.length < PER_PAGE) {
			return items;
		}
	}
}

/** Fetches every published release, newest first. */
export async function fetchReleases() {
	const releases = await fetchAllPages<GitHubRelease>('releases');

	// Drafts are only listed when the token can push to the repository.
	const published = releases.filter((release) => !release.draft);

	if (published.length === 0) {
		throw new Error('GitHub returned no releases');
	}

	for (const release of published) {
		if (!SAFE_TAG.test(release.tag_name)) {
			throw new Error(`Release tag ${release.tag_name} is not a safe path`);
		}
	}

	return published;
}

export function fetchContributors() {
	return fetchAllPages<GitHubContributor>('contributors');
}
