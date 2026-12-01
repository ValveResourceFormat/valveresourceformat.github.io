import { ShuffleContributors } from './contributors.ts';
import { InitSkybox } from './skybox.ts';

type ChangelogMedia = HTMLImageElement | HTMLVideoElement;

const MEDIA_SELECTOR =
	'.changelog-media-wrapper > img, .changelog-media-wrapper > video';

function OnChangelogClick(e: MouseEvent) {
	if (!(e.target instanceof Element)) {
		return;
	}

	const media = e.target.closest(MEDIA_SELECTOR);

	if (
		!(media instanceof HTMLImageElement || media instanceof HTMLVideoElement)
	) {
		return;
	}

	e.preventDefault();
	OpenMediaModal(media);
}

let mediaModal: HTMLDialogElement | null = null;

let modalMedia: ChangelogMedia | null = null;

let modalMediaWrapper: HTMLElement | null = null;

function CreateMediaModal() {
	const modal = document.createElement('dialog');
	modal.className = 'changelog-modal';

	const closeBtn = document.createElement('button');
	closeBtn.className = 'changelog-modal-close';
	closeBtn.ariaLabel = 'Close';
	closeBtn.textContent = '×';
	closeBtn.addEventListener('click', CloseMediaModal);
	modal.appendChild(closeBtn);

	modal.addEventListener('click', (e) => {
		if (e.target === modal) CloseMediaModal();
	});

	// Escape closes through the view transition as well.
	modal.addEventListener('cancel', (e) => {
		e.preventDefault();
		CloseMediaModal();
	});

	// Browsers may close the dialog without a cancelable cancel event.
	modal.addEventListener('close', () => {
		const media = ReturnModalMedia();

		if (media) {
			media.style.viewTransitionName = '';
		}
	});

	document.body.appendChild(modal);

	return modal;
}

/**
 * Moves the media itself into the modal, so a video keeps playing from the
 * same frame.
 */
function OpenMediaModal(media: ChangelogMedia) {
	const wrapper = media.parentElement;

	if (!wrapper) {
		return;
	}

	const modal = mediaModal ?? CreateMediaModal();
	mediaModal = modal;
	modalMedia = media;
	modalMediaWrapper = wrapper;

	// Hold the wrapper height so the article does not reflow without the media.
	wrapper.style.height = `${wrapper.getBoundingClientRect().height}px`;
	media.style.viewTransitionName = 'changelog-media';

	document.startViewTransition(() => {
		if (media instanceof HTMLVideoElement) {
			media.controls = true;
			media.play().catch(() => {});
		}

		modal.appendChild(media);
		modal.showModal();
	});
}

function CloseMediaModal() {
	const media = modalMedia;

	if (!media) {
		return;
	}

	const transition = document.startViewTransition(() => {
		ReturnModalMedia();
		mediaModal?.close();
	});

	void transition.finished.then(() => {
		media.style.viewTransitionName = '';
	});
}

/**
 * Puts the media in the modal back into its wrapper in the article.
 * Returns the media, or null when the modal holds none.
 */
function ReturnModalMedia() {
	const media = modalMedia;
	const wrapper = modalMediaWrapper;

	if (!media || !wrapper) {
		return null;
	}

	modalMedia = null;

	if (media instanceof HTMLVideoElement) {
		media.controls = false;
		// Sound turned on in the modal stays off in the article.
		media.muted = true;
	}

	wrapper.appendChild(media);
	wrapper.style.height = '';

	return media;
}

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

// Videos play muted only while on screen, so a page with many videos does not
// download them all at once.
function AutoplayVideos() {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return;
	}

	const observer = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			const video = entry.target;

			if (!(video instanceof HTMLVideoElement)) {
				continue;
			}

			if (entry.isIntersecting) {
				// Browsers that still block muted autoplay leave the poster showing.
				video.play().catch(() => {});
			} else {
				video.pause();
			}
		}
	});

	for (const video of document.querySelectorAll(
		'.changelog-media-wrapper > video',
	)) {
		observer.observe(video);
	}
}

document
	.getElementById('changelog')
	?.addEventListener('click', OnChangelogClick);

AutoplayVideos();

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
