interface ChevronProps {
	/** Points right instead of down. */
	right?: boolean;
}

export function Chevron({ right = false }: ChevronProps) {
	const path = right ? 'm9 6 6 6-6 6' : 'm6 9 6 6 6-6';

	return (
		<svg
			className="chevron"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={path} />
		</svg>
	);
}
