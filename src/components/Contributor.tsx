import type { Person } from '../../build/github-content.ts';

interface ContributorProps {
	person: Person;
}

export function Contributor({ person }: ContributorProps) {
	return (
		<a href={person.url} target="_blank" rel="noopener" className="contributor">
			<img src={person.avatar} alt="" width="32" height="32" loading="lazy" />
			<span className="contributor-name">{person.login}</span>
		</a>
	);
}
