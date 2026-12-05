import { ShuffleContributors } from './contributors.ts';
import { InitMediaModal, PlayVideosOnScreen } from './media.ts';
import { InitSkybox } from './skybox.ts';

const LAST_VERSION_KEY = 's2v-last-version';

function CheckForUpdate() {
	const notice = document.getElementById('js-release-notice');
	const currentVersion = notice?.dataset.version;

	if (!notice || currentVersion === undefined) {
		return;
	}

	try {
		const storedVersion = localStorage.getItem(LAST_VERSION_KEY);

		if (storedVersion && storedVersion !== currentVersion) {
			notice.hidden = false;

			notice.addEventListener('click', () => {
				notice.hidden = true;
				localStorage.setItem(LAST_VERSION_KEY, currentVersion);
			});
		} else {
			localStorage.setItem(LAST_VERSION_KEY, currentVersion);
		}
	} catch (e) {
		console.error(e);
	}
}

function InitCopyCommand() {
	const button = document.getElementById('js-copy-command');
	const command = document.getElementById('js-winget-command')?.textContent;

	if (!button || !command) {
		return;
	}

	button.addEventListener('click', async () => {
		await navigator.clipboard.writeText(command);

		button.classList.add('copied');

		setTimeout(() => {
			button.classList.remove('copied');
		}, 2000);
	});
}

document.getElementById('js-download')?.addEventListener('click', () => {
	document.getElementById('js-thank-you')?.classList.add('visible');
});

CheckForUpdate();

InitCopyCommand();

ShuffleContributors('#js-contributors');

InitSkybox();

const HIGHLIGHT_VIDEOS = '.hl-take > video';

PlayVideosOnScreen(HIGHLIGHT_VIDEOS);

InitMediaModal(HIGHLIGHT_VIDEOS);
