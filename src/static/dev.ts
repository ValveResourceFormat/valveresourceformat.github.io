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

/** Text like "2 hours ago" for a past date, in the language of the page. */
function FormatTimeAgo(date: Date) {
	const formatter = new Intl.RelativeTimeFormat(document.documentElement.lang, {
		numeric: 'auto',
	});
	const elapsedMinutes = (Date.now() - date.getTime()) / 60_000;
	const minutes = Math.max(0, Math.round(elapsedMinutes));

	if (minutes < 60) {
		return formatter.format(-minutes, 'minute');
	}

	const hours = Math.round(minutes / 60);

	if (hours < 24) {
		return formatter.format(-hours, 'hour');
	}

	const days = Math.round(hours / 24);

	return formatter.format(-days, 'day');
}

function ShowDevBuild(
	downloadLink: HTMLAnchorElement,
	buildLink: HTMLAnchorElement,
	buildNumber: HTMLElement,
	buildDate: HTMLElement,
	buildTitle: HTMLElement,
) {
	const isBot =
		navigator.webdriver || /bot|crawl|spider/i.test(navigator.userAgent);

	if (isBot) {
		buildNumber.textContent = 'Build history';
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
			const download = dev.assets?.['win-x64'];
			if (download) {
				downloadLink.href = download.url;
			}
			if (dev.runUrl) {
				buildLink.href = dev.runUrl;
			}
			buildNumber.textContent = `Build #${dev.buildNumber}`;
			buildDate.textContent = FormatTimeAgo(new Date(dev.date));
			buildTitle.textContent = dev.title ?? '';
		})
		.catch((e: unknown) => {
			buildNumber.textContent = 'Build history';
			buildTitle.textContent = e instanceof Error ? e.message : String(e);
		});
}

const downloadLink = document.getElementById('js-download');
const buildLink = document.getElementById('js-build-link');
const buildNumber = document.getElementById('js-build-number');
const buildDate = document.getElementById('js-build-date');
const buildTitle = document.getElementById('js-build-title');

if (
	downloadLink instanceof HTMLAnchorElement &&
	buildLink instanceof HTMLAnchorElement &&
	buildNumber &&
	buildDate &&
	buildTitle
) {
	ShowDevBuild(downloadLink, buildLink, buildNumber, buildDate, buildTitle);
}
