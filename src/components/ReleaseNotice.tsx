import { Chevron } from './Chevron.tsx';

interface ReleaseNoticeProps {
	/** Tag of the latest release. */
	version: string;
	/** Text that names the release. */
	title: string;
	/** Text of the link to the changelog. */
	more: string;
}

/** Link to the latest release, shown by the page script to returning visitors. */
export function ReleaseNotice({ version, title, more }: ReleaseNoticeProps) {
	return (
		<a
			className="release-notice"
			id="js-release-notice"
			href={`/release/${version}/`}
			data-version={version}
			hidden
		>
			<b>{title}</b>
			<span>
				{more} <Chevron right />
			</span>
		</a>
	);
}
