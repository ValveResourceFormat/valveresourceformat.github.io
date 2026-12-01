import { parseHTML } from 'linkedom';
import { describe, expect, it } from 'vite-plus/test';
import type { Attachment } from './attachments.ts';
import { cacheUrl } from './media-cache.ts';
import { parseReleaseNotes, renderReleaseNotes } from './release-notes.ts';

const IMAGE_UUID = '11111111-2222-4333-8444-555555555555';
const VIDEO_UUID = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
const IMAGE_URL = `https://github.com/user-attachments/assets/${IMAGE_UUID}`;
const VIDEO_URL = `https://github.com/user-attachments/assets/${VIDEO_UUID}`;

const imageAttachment: Attachment = {
	file: `${IMAGE_UUID}.webp`,
	width: 640,
	height: 360,
};

const videoAttachment: Attachment = {
	file: `${VIDEO_UUID}.mp4`,
	width: 1280,
	height: 720,
	posterFile: `${VIDEO_UUID}-poster.webp`,
};

const attachments = new Map([
	[IMAGE_UUID, imageAttachment],
	[VIDEO_UUID, videoAttachment],
]);

function parseBody(html: string) {
	const { document } = parseHTML(
		`<!doctype html><html><body>${html}</body></html>`,
	);

	return document.body;
}

function render(html: string) {
	const notes = parseReleaseNotes(html, 'test');
	const rendered = renderReleaseNotes(notes.body, attachments);

	return parseBody(rendered);
}

describe('parseReleaseNotes', () => {
	const mention = (login: string) =>
		`<a class="user-mention" data-hovercard-type="user" href="https://github.com/${login}">@${login}</a>`;

	it('removes the thanks paragraph and returns the mentioned logins', () => {
		const notes = parseReleaseNotes(
			`<p>Intro.</p><p>Thanks to ${mention('alice')} ${mention('bob')} ${mention('alice')}</p><p>Outro.</p>`,
			'test',
		);

		expect(notes.thanks).toEqual(['alice', 'bob']);
		expect(notes.body.textContent).not.toContain('Thanks to');
		expect(notes.body.querySelectorAll('p')).toHaveLength(2);
	});

	it('leaves a body without a thanks paragraph intact', () => {
		const notes = parseReleaseNotes(
			`<p>Intro.</p><p>Details ${mention('alice')}</p>`,
			'test',
		);

		expect(notes.thanks).toEqual([]);
		expect(notes.body.querySelectorAll('p')).toHaveLength(2);
	});

	it('uses the text of the first paragraph as the description', () => {
		const notes = parseReleaseNotes(
			'<h3>Title</h3><p>First   <code>line</code>\n text.</p><p>Second.</p>',
			'test',
		);

		expect(notes.description).toBe('First line text.');
	});

	it('skips paragraphs without text when picking the description', () => {
		const notes = parseReleaseNotes(
			`<p><img src="${IMAGE_URL}"></p><p>Intro.</p>`,
			'test',
		);

		expect(notes.description).toBe('Intro.');
	});

	it('throws when there is no paragraph with text', () => {
		expect(() => parseReleaseNotes('<h3>Title</h3>', 'v1')).toThrow(/v1/);
	});

	it('returns the attachment uuids of images and videos in order', () => {
		const notes = parseReleaseNotes(
			`<p>Intro.</p><video src="${VIDEO_URL}"></video><img src="${IMAGE_URL}"><img src="https://example.com/a.png">`,
			'test',
		);

		expect(notes.attachments.map((a) => a.uuid)).toEqual([
			VIDEO_UUID,
			IMAGE_UUID,
		]);
		expect(notes.attachments[0].downloadUrl).toBe(VIDEO_URL);
	});
});

describe('renderReleaseNotes', () => {
	it('points an image at the cache and sizes it', () => {
		const body = render(
			`<p>Intro.</p><p><img src="${IMAGE_URL}" style="max-height: 640px" class="x"></p>`,
		);
		const image = body.querySelector('img');

		expect(image?.getAttribute('src')).toBe(cacheUrl(imageAttachment.file));
		expect(image?.getAttribute('width')).toBe('640');
		expect(image?.getAttribute('height')).toBe('360');
		expect(image?.getAttribute('loading')).toBe('lazy');
		expect(image?.hasAttribute('style')).toBe(false);
		expect(image?.hasAttribute('class')).toBe(false);
	});

	it('gives an image without alt text an empty alt', () => {
		const body = render(`<p>Intro.</p><img src="${IMAGE_URL}">`);

		expect(body.querySelector('img')?.getAttribute('alt')).toBe('');
	});

	it('points a video at the cache with its poster and silent looping', () => {
		const body = render(
			`<p>Intro.</p><video src="${VIDEO_URL}" controls></video>`,
		);
		const video = body.querySelector('video');

		expect(video?.getAttribute('src')).toBe(cacheUrl(videoAttachment.file));
		expect(video?.getAttribute('poster')).toBe(
			cacheUrl(videoAttachment.posterFile ?? ''),
		);
		expect(video?.getAttribute('width')).toBe('1280');
		expect(video?.getAttribute('height')).toBe('720');
		expect(video?.getAttribute('loading')).toBe('lazy');
		expect(video?.getAttribute('preload')).toBe('none');
		expect(video?.hasAttribute('controls')).toBe(false);
		expect(video?.hasAttribute('muted')).toBe(true);
		expect(video?.hasAttribute('loop')).toBe(true);
		expect(video?.hasAttribute('playsinline')).toBe(true);
	});

	it('wraps a standalone image and drops the link around it', () => {
		const body = render(
			`<p>Intro.</p><p><a href="${IMAGE_URL}"><img src="${IMAGE_URL}" alt="Shot"></a></p>`,
		);
		const wrapper = body.querySelector('.changelog-media-wrapper');

		expect(wrapper?.querySelector('img')).not.toBeNull();
		expect(body.querySelector('a')).toBeNull();
	});

	it('keeps an image with a pixel width inline when it shares its block with text', () => {
		const body = render(
			`<p>Intro.</p><p>Click <a href="${IMAGE_URL}"><img src="${IMAGE_URL}" width="16" alt="icon"></a> here</p>`,
		);
		const image = body.querySelector('img');

		expect(body.querySelector('.changelog-media-wrapper')).toBeNull();
		expect(image?.parentElement?.localName).toBe('p');
		expect(image?.getAttribute('src')).toBe(cacheUrl(imageAttachment.file));
	});

	it('wraps an image with a pixel width that stands alone', () => {
		const body = render(
			`<p>Intro.</p><p><img src="${IMAGE_URL}" width="400" alt="Shot"></p>`,
		);

		expect(body.querySelector('.changelog-media-wrapper img')).not.toBeNull();
	});

	it('replaces the details block around a video with the media wrapper', () => {
		const body = render(
			`<p>Intro.</p><details><summary>clip.mp4</summary><video src="${VIDEO_URL}"></video></details>`,
		);

		expect(body.querySelector('details')).toBeNull();
		expect(body.textContent).not.toContain('clip.mp4');
		expect(body.querySelector('.changelog-media-wrapper video')).not.toBeNull();
	});

	it('shifts headings so the highest level present is h2', () => {
		const body = render(
			'<p>Intro.</p><h3 id="a">One</h3><h5>Deep</h5><h4>Mid</h4><h3>Two</h3>',
		);
		const levels = [...body.querySelectorAll('h1, h2, h3, h4, h5, h6')].map(
			(heading) => heading.localName,
		);

		expect(levels).toEqual(['h2', 'h4', 'h3', 'h2']);
	});

	it('shifts headings down when the highest level is h1', () => {
		const body = render('<p>Intro.</p><h1>Top</h1><h2>Sub</h2>');
		const levels = [...body.querySelectorAll('h1, h2, h3, h4, h5, h6')].map(
			(heading) => heading.localName,
		);

		expect(levels).toEqual(['h2', 'h3']);
	});

	it('keeps the attributes and content of shifted headings', () => {
		const body = render(
			'<p>Intro.</p><h3 id="install">Install <code>x</code></h3>',
		);
		const heading = body.querySelector('h2');

		expect(heading?.getAttribute('id')).toBe('install');
		expect(heading?.querySelector('code')?.textContent).toBe('x');
	});

	it('rejects notes that still link to an expiring attachment url', () => {
		const html = `<p>Intro.</p><p><a href="https://private-user-images.githubusercontent.com/1/2-${IMAGE_UUID}.png?jwt=abc">file</a></p>`;
		const notes = parseReleaseNotes(html, 'test');

		expect(() => renderReleaseNotes(notes.body, attachments)).toThrow(
			/expiring url/,
		);
	});
});
