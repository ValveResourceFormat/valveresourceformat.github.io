import {
	THEME_COLOR_DARK,
	THEME_COLOR_LIGHT,
	THEME_STORAGE_KEY,
} from '../../build/site.ts';

const prefersDark = matchMedia('(prefers-color-scheme: dark)');

/** Whether the page shows the dark scheme, from the chosen theme or else the system setting. */
function isDark() {
	const theme = document.documentElement.dataset.theme;

	if (theme === 'dark') {
		return true;
	}

	if (theme === 'light') {
		return false;
	}

	return prefersDark.matches;
}

/** Sets the browser chrome colour of the page's scheme-following theme-color tags. */
function setThemeColor(dark: boolean) {
	const color = dark ? THEME_COLOR_DARK : THEME_COLOR_LIGHT;

	for (const meta of document.querySelectorAll(
		'meta[name="theme-color"][media]',
	)) {
		meta.setAttribute('content', color);
	}
}

function toggleTheme() {
	const dark = !isDark();
	const theme = dark ? 'dark' : 'light';

	document.documentElement.dataset.theme = theme;
	setThemeColor(dark);

	try {
		localStorage.setItem(THEME_STORAGE_KEY, theme);
	} catch {
		// Storage is unavailable, so the choice only lasts until the page closes
	}
}

// A stored choice can differ from the system setting the theme-color media queries follow
if (document.documentElement.dataset.theme !== undefined) {
	setThemeColor(isDark());
}

document.querySelector('.site-theme')?.addEventListener('click', toggleTheme);
