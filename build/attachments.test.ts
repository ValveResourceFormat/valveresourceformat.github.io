import { describe, expect, it } from 'vite-plus/test';
import { parseAttachmentUrl } from './attachments.ts';

const UUID = 'be413d9b-5308-46e4-be63-590d750baeba';

describe('parseAttachmentUrl', () => {
	it('reads the uuid and download url of a user-attachments url', () => {
		const attachment = parseAttachmentUrl(
			`https://github.com/user-attachments/assets/${UUID}`,
		);

		expect(attachment).toEqual({
			uuid: UUID,
			downloadUrl: `https://github.com/user-attachments/assets/${UUID}`,
		});
	});

	it('maps a signed private-user-images url to the stable download url', () => {
		const attachment = parseAttachmentUrl(
			`https://private-user-images.githubusercontent.com/70418164/720606763-${UUID}.mp4?jwt=abc`,
		);

		expect(attachment?.uuid).toBe(UUID);
		expect(attachment?.downloadUrl).toBe(
			`https://github.com/user-attachments/assets/${UUID}`,
		);
	});

	it('downloads a repository attachment from its own url', () => {
		const url = `https://github.com/ValveResourceFormat/ValveResourceFormat/assets/123/${UUID}`;
		const attachment = parseAttachmentUrl(url);

		expect(attachment).toEqual({ uuid: UUID, downloadUrl: url });
	});

	it('returns nothing for unrelated urls', () => {
		expect(parseAttachmentUrl('https://example.com/image.png')).toBeUndefined();
		expect(
			parseAttachmentUrl(
				'https://github.com/user-attachments/assets/not-a-uuid',
			),
		).toBeUndefined();
	});

	it('returns nothing for a missing url', () => {
		expect(parseAttachmentUrl(null)).toBeUndefined();
		expect(parseAttachmentUrl('')).toBeUndefined();
	});
});
