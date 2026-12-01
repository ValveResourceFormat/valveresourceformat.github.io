import { ShuffleContributors } from './contributors.ts';
import { InitSkybox } from './skybox.ts';

const LAST_VERSION_KEY = 's2v-last-version';

function CheckForUpdate() {
	const banner = document.getElementById('js-update-banner');
	const currentVersion = banner?.dataset.version;

	if (!banner || currentVersion === undefined) {
		return;
	}

	try {
		const storedVersion = localStorage.getItem(LAST_VERSION_KEY);

		if (storedVersion && storedVersion !== currentVersion) {
			banner.hidden = false;

			banner.addEventListener('click', () => {
				banner.hidden = true;
				localStorage.setItem(LAST_VERSION_KEY, currentVersion);
			});
		} else {
			localStorage.setItem(LAST_VERSION_KEY, currentVersion);
		}
	} catch (e) {
		console.error(e);
	}
}

document.getElementById('js-download')?.addEventListener('click', () => {
	document.getElementById('js-thank-you')?.classList.add('visible');
});

CheckForUpdate();

ShuffleContributors('#js-contributors');

InitSkybox();
