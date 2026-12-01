export function Skybox() {
	return (
		<div className="skybox" aria-hidden="true">
			<svg>
				<pattern
					id="skybox-tile"
					width="128"
					height="128"
					patternUnits="userSpaceOnUse"
				>
					<rect width="128" height="128" />
					<path d="M0.5 0V8M0 0.5H8M127.5 0V8M128 0.5H120M0.5 128V120M0 127.5H8M127.5 128V120M128 127.5H120" />
					<text x="64" y="68" textAnchor="middle">
						SKYBOX
					</text>
				</pattern>
				<rect width="100%" height="100%" fill="url(#skybox-tile)" />
			</svg>
		</div>
	);
}
