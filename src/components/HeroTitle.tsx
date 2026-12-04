import type { ReactNode } from 'react';

interface HeroTitleProps {
	/** Content after the name, like a badge. */
	children?: ReactNode;
}

export function HeroTitle({ children }: HeroTitleProps) {
	return (
		<h1>
			<svg className="main-logo" width="56" height="56" aria-hidden="true">
				<use href="#s2v-logo" />
			</svg>{' '}
			Source 2 Viewer
			{children}
		</h1>
	);
}
