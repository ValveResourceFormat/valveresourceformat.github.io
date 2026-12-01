export function BackgroundPattern() {
	return (
		<svg className="background-pattern" aria-hidden="true">
			<defs>
				<pattern
					id="grid"
					width="64"
					height="64"
					x="-1"
					y="-1"
					patternUnits="userSpaceOnUse"
				>
					<path d="M.5 200V.5H200" fill="none" />
				</pattern>
			</defs>
			<rect width="100%" height="100%" strokeWidth="0" fill="url(#grid)" />
		</svg>
	);
}
