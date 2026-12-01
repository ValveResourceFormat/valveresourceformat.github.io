import { DISCORD_URL, REPO_URL } from '../../../build/site.ts';

export function ThankYouBanner() {
	return (
		<div className="thank-you-banner" id="js-thank-you">
			<h2>Thanks for downloading!</h2>
			<div className="thank-you-links">
				<a href={REPO_URL} target="_blank">
					<svg aria-hidden="true" viewBox="0 0 16 16" width="20" height="20">
						<path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
					</svg>{' '}
					Star on GitHub
				</a>
				<a href={DISCORD_URL} target="_blank">
					<svg aria-hidden="true" width="20" height="20">
						<use href="#icon-discord" />
					</svg>{' '}
					Join Discord
				</a>
				<a href={`${REPO_URL}/issues`} target="_blank">
					<svg aria-hidden="true" width="20" height="20">
						<use href="#icon-github" />
					</svg>{' '}
					Report Issues
				</a>
			</div>
		</div>
	);
}
