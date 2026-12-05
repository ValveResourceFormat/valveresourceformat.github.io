type ModalMedia = HTMLImageElement | HTMLVideoElement;

let mediaModal: HTMLDialogElement | null = null;

let modalMedia: ModalMedia | null = null;

let modalMediaWrapper: HTMLElement | null = null;

// The video was paused when the modal opened
let modalVideoWasPaused = false;

// Videos play muted only while on screen, so a page with many videos does not
// download them all at once.
export function PlayVideosOnScreen(selector: string) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return;
	}

	const observer = new IntersectionObserver(
		(entries) => {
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
					HandOverPlayTime(video);
				}
			}
		},
		{ threshold: 0.1 },
	);

	for (const video of document.querySelectorAll(selector)) {
		observer.observe(video);
	}
}

/**
 * A take hidden by the colour scheme hands its play time to the take shown in
 * its place.
 */
function HandOverPlayTime(video: HTMLVideoElement) {
	// Scrolled off screen, not hidden
	if (video.checkVisibility()) {
		return;
	}

	const frame = video.closest('.hl-frame');

	if (!frame) {
		return;
	}

	for (const other of frame.querySelectorAll('video')) {
		if (other !== video) {
			other.currentTime = video.currentTime;
		}
	}
}

export function InitMediaModal(selector: string) {
	document.addEventListener('click', (e) => {
		if (!(e.target instanceof Element)) {
			return;
		}

		const media = e.target.closest(selector);

		if (
			!(media instanceof HTMLImageElement || media instanceof HTMLVideoElement)
		) {
			return;
		}

		e.preventDefault();
		OpenMediaModal(media);
	});
}

function CreateMediaModal() {
	const modal = document.createElement('dialog');
	modal.className = 'media-modal';

	const closeBtn = document.createElement('button');
	closeBtn.className = 'media-modal-close';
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
function OpenMediaModal(media: ModalMedia) {
	const wrapper = media.parentElement;

	if (!wrapper) {
		return;
	}

	const modal = mediaModal ?? CreateMediaModal();
	mediaModal = modal;
	modalMedia = media;
	modalMediaWrapper = wrapper;
	modalVideoWasPaused = media instanceof HTMLVideoElement && media.paused;

	// A video with no poster shows the image beside it until its first frame.
	if (media instanceof HTMLVideoElement && !media.poster) {
		const image = wrapper.querySelector('img');

		if (image) {
			media.poster = image.currentSrc;
		}
	}

	// Hold the wrapper height so the article does not reflow without the media.
	wrapper.style.height = `${wrapper.getBoundingClientRect().height}px`;
	media.style.viewTransitionName = 'media-modal';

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

		if (modalVideoWasPaused) {
			media.pause();
		}
	}

	wrapper.appendChild(media);
	wrapper.style.height = '';

	return media;
}
