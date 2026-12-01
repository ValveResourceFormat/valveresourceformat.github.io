interface DownloadIconProps {
	/** Width and height in pixels. */
	size?: number;
}

export function DownloadIcon({ size = 32 }: DownloadIconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M12 17V3" />
			<path d="m6 11 6 6 6-6" />
			<path d="M19 21H5" />
		</svg>
	);
}
