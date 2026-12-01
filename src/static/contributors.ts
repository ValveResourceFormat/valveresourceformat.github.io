/** Shows the contributors in the element matching the selector in a random order, so nobody is always first. */
export function ShuffleContributors(selector: string) {
	const container = document.querySelector(selector);

	if (!container) {
		return;
	}

	const contributors = [...container.children];

	for (let i = contributors.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[contributors[i], contributors[j]] = [contributors[j], contributors[i]];
	}

	container.append(...contributors);
}
