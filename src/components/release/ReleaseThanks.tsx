import type { Person } from '../../../build/github-content.ts';
import { Contributor } from '../Contributor.tsx';

interface ReleaseThanksProps {
	people: Person[];
}

/** The people thanked in the release notes; renders nothing when there are none. */
export function ReleaseThanks({ people }: ReleaseThanksProps) {
	if (people.length === 0) {
		return null;
	}

	return (
		<section className="release-thanks">
			<h2>Thanks to</h2>
			<div className="contributor-list">
				{people.map((person) => (
					<Contributor key={person.login} person={person} />
				))}
			</div>
		</section>
	);
}
