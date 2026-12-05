import { ShuffleContributors } from './contributors.ts';
import { InitMediaModal, PlayVideosOnScreen } from './media.ts';
import { InitSkybox } from './skybox.ts';

function ScrollTimelineToCurrent() {
	const timeline = document.querySelector('.release-timeline');
	const current = timeline?.querySelector('.is-current');

	if (!(timeline instanceof HTMLElement) || !(current instanceof HTMLElement)) {
		return;
	}

	if (timeline.clientHeight) {
		timeline.scrollTop = current.offsetTop - timeline.clientHeight / 2;
	}
}

PlayVideosOnScreen('.changelog-media-wrapper > video');

InitMediaModal(
	'.changelog-media-wrapper > img, .changelog-media-wrapper > video',
);

ScrollTimelineToCurrent();

ShuffleContributors('.release-thanks .contributor-list');

const timelineMenu = document.querySelector('.release-timeline-menu');
if (timelineMenu instanceof HTMLElement) {
	timelineMenu.addEventListener('toggle', (e) => {
		if (e.newState === 'open') {
			ScrollTimelineToCurrent();
		}
	});

	// The menu is only a popover below the sidebar breakpoint.
	matchMedia('(min-width: 900px)').addEventListener('change', () =>
		timelineMenu.hidePopover(),
	);
}

InitSkybox();
