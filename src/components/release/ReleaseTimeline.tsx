import type { ReactNode } from 'react';
import type { Release } from '../../../build/github-content.ts';

declare module 'react' {
	interface ButtonHTMLAttributes<T> {
		/** Id of the element the button controls. */
		commandFor?: string;
		/** Action the button runs on that element, like `toggle-popover`. */
		command?: string;
	}
}

const shortDateFormatter = new Intl.DateTimeFormat('en', {
	month: 'short',
	day: 'numeric',
	timeZone: 'UTC',
});

interface TimelineRowProps {
	tag: string;
	publishedAt: string;
	latest: boolean;
	/** Whether the page shows this release. */
	current: boolean;
}

function TimelineRow({ tag, publishedAt, latest, current }: TimelineRowProps) {
	let className = 'release-timeline-row';

	if (current) {
		className += ' is-current';
	}

	return (
		<a
			className={className}
			aria-current={current ? 'page' : undefined}
			href={`/release/${tag}/`}
		>
			<b>v{tag}</b>
			{latest && <em>Latest</em>}
			<span className="release-timeline-date">
				{shortDateFormatter.format(new Date(publishedAt))}
			</span>
		</a>
	);
}

interface ReleaseTimelineProps {
	/** Newest first. */
	releases: Pick<Release, 'tag' | 'publishedAt'>[];
	/** Tag of the release the page shows. */
	currentTag: string;
}

/** The button and popover menu that list every release by year, newest first. */
export function ReleaseTimeline({
	releases,
	currentTag,
}: ReleaseTimelineProps) {
	const items: ReactNode[] = [];
	let year = 0;

	for (let i = 0; i < releases.length; i++) {
		const release = releases[i];
		const releaseYear = new Date(release.publishedAt).getUTCFullYear();

		if (releaseYear !== year) {
			year = releaseYear;
			items.push(
				<div key={`year-${year}`} className="release-timeline-year">
					{year}
				</div>,
			);
		}

		items.push(
			<TimelineRow
				key={release.tag}
				tag={release.tag}
				publishedAt={release.publishedAt}
				latest={i === 0}
				current={release.tag === currentTag}
			/>,
		);
	}

	return (
		<>
			<button
				className="release-timeline-button"
				type="button"
				commandFor="release-timeline-menu"
				command="toggle-popover"
			>
				All releases
			</button>
			<div
				className="release-timeline-menu"
				id="release-timeline-menu"
				popover=""
			>
				<nav className="release-timeline" aria-label="All releases">
					<div className="release-timeline-list">{items}</div>
				</nav>
			</div>
		</>
	);
}
