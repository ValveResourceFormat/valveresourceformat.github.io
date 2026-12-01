export const SITE_URL = 'https://s2v.app/';
export const REPO_URL =
	'https://github.com/ValveResourceFormat/ValveResourceFormat';
export const DISCORD_URL = 'https://discord.gg/s9QQ7Wg7r4';

// Social card size in pixels, a whole number of 64px cells.
export const CARD_WIDTH = 1216;
export const CARD_HEIGHT = 640;

// localStorage key holding `light` or `dark`; shared with Schema Explorer.
export const THEME_STORAGE_KEY = 'theme';

// Browser chrome colour per scheme, the page background.
export const THEME_COLOR_LIGHT = '#f8f9fb';
export const THEME_COLOR_DARK = '#0c121c';

export const longDateFormatter = new Intl.DateTimeFormat('en', {
	dateStyle: 'long',
	timeZone: 'UTC',
});
