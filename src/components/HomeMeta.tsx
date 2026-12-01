import { SITE_URL } from '../../build/site.ts';

const PREVIEW_URL = `${SITE_URL}static/preview.jpg`;
const LOGO_URL = `${SITE_URL}static/logo.png`;

interface HomeMetaProps {
	title: string;
	description: string;
	/** Absolute url of the page. */
	url: string;
	/** Description of the preview image. */
	imageAlt: string;
	/** Open Graph locale, like `en_US`. */
	locale: string;
}

/**
 * Head tags the home page shares with its translations: language alternates
 * and the search and social metadata.
 */
export function HomeMeta({
	title,
	description,
	url,
	imageAlt,
	locale,
}: HomeMetaProps) {
	return (
		<>
			<link rel="alternate" hrefLang="en" href={SITE_URL} />
			<link rel="alternate" hrefLang="ru" href={`${SITE_URL}ru.html`} />
			<link
				rel="alternate"
				hrefLang="zh-Hans"
				href={`${SITE_URL}zh-hans.html`}
			/>
			<link rel="alternate" hrefLang="x-default" href={SITE_URL} />
			<link rel="image_src" href={PREVIEW_URL} />
			<meta name="description" content={description} />
			<meta property="og:description" content={description} />
			<meta property="og:url" content={url} />
			<meta property="og:image" content={PREVIEW_URL} />
			<meta property="og:image:type" content="image/jpeg" />
			<meta property="og:image:width" content="1600" />
			<meta property="og:image:height" content="800" />
			<meta property="og:image:alt" content={imageAlt} />
			<meta property="og:logo" content={LOGO_URL} />
			<meta property="og:title" content={title} />
			<meta property="og:site_name" content="Source 2 Viewer" />
			<meta property="og:type" content="website" />
			<meta property="og:locale" content={locale} />
			<meta name="twitter:card" content="summary_large_image" />
		</>
	);
}
