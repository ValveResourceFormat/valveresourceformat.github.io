import { parseHTML } from 'linkedom';
import { type Attachment, parseAttachmentUrl } from './attachments.ts';
import { cacheUrl } from './media-cache.ts';

const EXPIRING_HOST = 'private-user-images.githubusercontent.com';

/**
 * Parses an html fragment into the body of a new document.
 */
function parseFragment(html: string) {
	const { document } = parseHTML('<!doctype html><html><body></body></html>');
	document.body.innerHTML = html;

	return document.body;
}

/**
 * The paragraph of release notes that thanks people, made of "Thanks to" and
 * their mentions.
 */
function findThanksParagraph(body: HTMLElement) {
	for (const paragraph of body.querySelectorAll('p')) {
		if (/^\s*Thanks to\b/.test(paragraph.textContent ?? '')) {
			return paragraph;
		}
	}

	return undefined;
}

/**
 * Logins of the users mentioned in an element, in order and without repeats.
 */
function mentionedLogins(element: HTMLElement) {
	const logins = new Set<string>();

	for (const mention of element.querySelectorAll(
		'a.user-mention[data-hovercard-type="user"]',
	)) {
		const href = mention.getAttribute('href');

		if (!href) {
			throw new Error('A user mention has no link');
		}

		logins.add(new URL(href).pathname.substring(1));
	}

	return [...logins];
}

/**
 * The text of the first paragraph of release notes that has any, skipping
 * paragraphs that only hold an image.
 */
function firstParagraph(body: HTMLElement) {
	for (const paragraph of body.querySelectorAll('p')) {
		const text = (paragraph.textContent ?? '').replace(/\s+/g, ' ').trim();

		if (text) {
			return text;
		}
	}

	return '';
}

/**
 * Release notes split into what the page shows. The thanks paragraph is
 * removed from the notes, the page shows the thanked people as a grid.
 */
export interface ReleaseNotes {
	body: HTMLElement;
	/** Logins from the "Thanks to" paragraph. */
	thanks: string[];
	/** The intro paragraph. */
	description: string;
	/** Attachments the notes show, in order. */
	attachments: { uuid: string; downloadUrl: string }[];
}

/** Splits release notes as rendered by GitHub. */
export function parseReleaseNotes(html: string, tag: string): ReleaseNotes {
	const body = parseFragment(html);
	const thanksParagraph = findThanksParagraph(body);
	let thanks: string[] = [];

	if (thanksParagraph) {
		thanks = mentionedLogins(thanksParagraph);
		thanksParagraph.remove();
	}

	const attachments: ReleaseNotes['attachments'] = [];

	for (const media of body.querySelectorAll('img, video')) {
		const attachment = parseAttachmentUrl(media.getAttribute('src'));

		if (attachment) {
			attachments.push(attachment);
		}
	}

	const description = firstParagraph(body);

	if (!description) {
		throw new Error(
			`Release ${tag} has no intro paragraph for its description`,
		);
	}

	return { body, thanks, description, attachments };
}

/**
 * Whether an image is an icon within a sentence: the author gave it a pixel
 * width and it shares its block with text. The element is the image or the
 * link around it.
 */
function isInlineIcon(image: Element, element: Element) {
	const authorWidth = Number(image.getAttribute('width'));
	const block = element.parentElement;

	if (!authorWidth || !block || block.localName === 'body') {
		return false;
	}

	return (block.textContent ?? '').trim() !== '';
}

/**
 * Moves the headings of the notes up or down so the top level is h2, under
 * the page's h1.
 */
function promoteHeadings(body: HTMLElement) {
	const headings = body.querySelectorAll('h1, h2, h3, h4, h5, h6');

	if (headings.length === 0) {
		return;
	}

	let topLevel = 6;

	for (const heading of headings) {
		topLevel = Math.min(topLevel, Number(heading.localName[1]));
	}

	const shift = topLevel - 2;

	if (shift === 0) {
		return;
	}

	for (const heading of headings) {
		const level = Math.min(6, Number(heading.localName[1]) - shift);
		const replacement = body.ownerDocument.createElement(`h${level}`);

		for (const attribute of heading.attributes) {
			replacement.setAttribute(attribute.name, attribute.value);
		}

		replacement.append(...heading.childNodes);
		heading.replaceWith(replacement);
	}
}

/**
 * Throws if any link or media source still uses the signed attachment urls,
 * which stop working a few minutes after they were fetched.
 */
function assertNoExpiringUrls(body: HTMLElement) {
	for (const element of body.querySelectorAll('[src], [href], [srcset]')) {
		const urls: string[] = [];

		for (const attribute of ['src', 'href']) {
			const value = element.getAttribute(attribute);

			if (value) {
				urls.push(value);
			}
		}

		const srcset = element.getAttribute('srcset');

		if (srcset) {
			for (const candidate of srcset.split(',')) {
				urls.push(candidate.trim().split(/\s+/)[0]);
			}
		}

		for (const url of urls) {
			if (URL.canParse(url) && new URL(url).hostname === EXPIRING_HOST) {
				throw new Error(`Release notes still link to an expiring url: ${url}`);
			}
		}
	}
}

/**
 * Points attachments at the downloaded files, sizes them from those files,
 * and puts every image and video that stands on its own in a wrapper, in
 * place of the link or collapsible block GitHub puts around it. Returns the
 * cleaned html.
 */
export function renderReleaseNotes(
	body: HTMLElement,
	attachments: Map<string, Attachment>,
) {
	for (const media of body.querySelectorAll('img, video')) {
		const uuid = parseAttachmentUrl(media.getAttribute('src'))?.uuid;
		const attachment = uuid ? attachments.get(uuid) : undefined;

		if (attachment) {
			media.setAttribute('src', cacheUrl(attachment.file));
			media.removeAttribute('data-canonical-src');
		}

		// Drop GitHub's inline sizing, which caps media at its height in pixels.
		media.removeAttribute('style');
		media.removeAttribute('class');
		media.setAttribute('loading', 'lazy');

		let replaced: Element = media;

		if (media.localName === 'img') {
			// Images written as html in the notes have no text to describe them.
			if (!media.hasAttribute('alt')) {
				media.setAttribute('alt', '');
			}

			// GitHub links images to themselves, vite would not rewrite that link.
			const parent = media.parentElement;
			const parentUuid = parent
				? parseAttachmentUrl(parent.getAttribute('href'))?.uuid
				: undefined;

			if (parent && parent.localName === 'a' && uuid && parentUuid === uuid) {
				replaced = parent;
			}

			// Icons keep flowing with the text at the size the author gave,
			// without the self link.
			if (isInlineIcon(media, replaced)) {
				if (replaced !== media) {
					replaced.replaceWith(media);
				}

				continue;
			}
		} else {
			// Controls show only in the modal.
			media.removeAttribute('controls');
			media.setAttribute('preload', 'none');
			media.setAttribute('muted', '');
			media.setAttribute('loop', '');
			media.setAttribute('playsinline', '');
			replaced = media.closest('details') ?? media;

			if (attachment?.posterFile) {
				media.setAttribute('poster', cacheUrl(attachment.posterFile));
			}
		}

		// The wrapper scales media to its width, the file gives the aspect ratio.
		if (attachment) {
			media.setAttribute('width', String(attachment.width));
			media.setAttribute('height', String(attachment.height));
		}

		// A span keeps paragraphs valid, the stylesheet displays it as a block.
		const wrapper = body.ownerDocument.createElement('span');
		wrapper.className = 'changelog-media-wrapper';
		replaced.replaceWith(wrapper);
		wrapper.append(media);
	}

	promoteHeadings(body);
	assertNoExpiringUrls(body);

	return body.innerHTML;
}
