const MEDIA_URL = '/static/highlights/';

/** Media recorded once per colour scheme, as `<id>-light` and `<id>-dark`. */
const THEMED_MEDIA = new Set([
	'hero',
	'models',
	'vpk',
	'decompile',
	'blender',
	'graphs',
]);

interface HighlightTakeProps {
	/** Root-absolute URL of the media files, without the extension. */
	base: string;
	alt: string;
	width: number;
	priority: boolean;
	className: string;
}

function HighlightTake({
	base,
	alt,
	width,
	priority,
	className,
}: HighlightTakeProps) {
	const height = (width * 9) / 16;

	return (
		<div className={className}>
			<img
				src={`${base}.webp`}
				width={width}
				height={height}
				alt={alt}
				loading="lazy"
				fetchPriority={priority ? 'high' : 'auto'}
				decoding="async"
			/>
			<video
				aria-hidden="true"
				width={width}
				height={height}
				muted
				loop
				playsInline
				preload="none"
			>
				<source src={`${base}.mp4`} type="video/mp4" />
			</video>
		</div>
	);
}

interface HighlightMediaProps {
	/** Base name of the media files in `static/highlights`. */
	id: string;
	alt: string;
	/** Width in pixels; the media is 16:9. */
	width?: number;
	className: string;
	/** Fetches the poster at high priority, for media above the fold. */
	priority?: boolean;
}

/**
 * A muted loop over its poster; `media.ts` plays it and opens it in the media modal. Themed media render one take
 * per colour scheme, and the stylesheet hides the take of the other scheme so it never loads.
 */
export function HighlightMedia({
	id,
	alt,
	width = 1280,
	className,
	priority = false,
}: HighlightMediaProps) {
	const base = MEDIA_URL + id;
	const frameClass = `hl-frame ${className}`;

	if (!THEMED_MEDIA.has(id)) {
		return (
			<div className={frameClass}>
				<HighlightTake
					base={base}
					alt={alt}
					width={width}
					priority={priority}
					className="hl-take"
				/>
			</div>
		);
	}

	return (
		<div className={frameClass}>
			<HighlightTake
				base={`${base}-light`}
				alt={alt}
				width={width}
				priority={priority}
				className="hl-take only-light"
			/>
			<HighlightTake
				base={`${base}-dark`}
				alt={alt}
				width={width}
				priority={priority}
				className="hl-take only-dark"
			/>
		</div>
	);
}
