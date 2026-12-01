/** The parts of https://update.s2v.app/v1/latest.json this page reads. */
interface LatestManifest {
	dev?: {
		buildNumber: number;
		/** ISO date of the build. */
		date: string;
		title?: string;
		runUrl?: string;
		assets?: Record<string, { url: string } | undefined>;
	};
}

function ShowDevBuild(
	downloadLink: HTMLAnchorElement,
	buildLink: HTMLAnchorElement,
	buildTitle: HTMLElement,
) {
	const isBot =
		navigator.webdriver || /bot|crawl|spider/i.test(navigator.userAgent);

	if (isBot) {
		buildLink.textContent = 'Build history';
		buildTitle.textContent = '';
		return;
	}

	fetch('https://update.s2v.app/v1/latest.json')
		.then((r): Promise<LatestManifest> => {
			if (!r.ok) {
				throw new Error(
					`Failed to fetch the build manifest (HTTP ${r.status})`,
				);
			}
			return r.json();
		})
		.then((data) => {
			const dev = data.dev;
			if (!dev) {
				throw new Error('No dev build is available right now.');
			}
			const formatter = new Intl.DateTimeFormat(undefined, {
				year: 'numeric',
				month: 'short',
				day: 'numeric',
				hour: '2-digit',
				minute: '2-digit',
			});
			const download = dev.assets?.['win-x64'];
			if (download) {
				downloadLink.href = download.url;
			}
			if (dev.runUrl) {
				buildLink.href = dev.runUrl;
			}
			buildLink.textContent = `Build #${dev.buildNumber} — ${formatter.format(new Date(dev.date))}`;
			buildTitle.textContent = dev.title ?? '';
		})
		.catch((e: unknown) => {
			buildLink.textContent = 'Build history';
			buildTitle.textContent = e instanceof Error ? e.message : String(e);
		});
}

const downloadLink = document.getElementById('js-download');
const buildLink = document.getElementById('js-build-number');
const buildTitle = document.getElementById('js-build-title');

if (
	downloadLink instanceof HTMLAnchorElement &&
	buildLink instanceof HTMLAnchorElement &&
	buildTitle
) {
	ShowDevBuild(downloadLink, buildLink, buildTitle);
}
