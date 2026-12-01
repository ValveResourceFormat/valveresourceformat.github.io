import {
	THEME_COLOR_DARK,
	THEME_COLOR_LIGHT,
	THEME_STORAGE_KEY,
} from '../../build/site.ts';

type Theme = 'light' | 'dark';

const prefersDark = matchMedia('(prefers-color-scheme: dark)');

/** The theme chosen on the site, or undefined while the page follows the system setting. */
function chosenTheme(): Theme | undefined {
	const theme = document.documentElement.dataset.theme;

	if (theme === 'light' || theme === 'dark') {
		return theme;
	}

	return undefined;
}

/** Whether the page shows the dark scheme. */
function isDark() {
	const theme = chosenTheme();

	if (theme === undefined) {
		return prefersDark.matches;
	}

	return theme === 'dark';
}

/** Sets the browser chrome colours used under the light and the dark system setting. */
function setThemeColors(underLight: string, underDark: string) {
	document
		.querySelector('meta[name="theme-color"][media*="light"]')
		?.setAttribute('content', underLight);
	document
		.querySelector('meta[name="theme-color"][media*="dark"]')
		?.setAttribute('content', underDark);
}

/** Shows the given theme, or the system setting when there is none. */
function applyTheme(theme: Theme | undefined) {
	if (theme === undefined) {
		delete document.documentElement.dataset.theme;
		setThemeColors(THEME_COLOR_LIGHT, THEME_COLOR_DARK);
		return;
	}

	const color = theme === 'dark' ? THEME_COLOR_DARK : THEME_COLOR_LIGHT;
	document.documentElement.dataset.theme = theme;
	setThemeColors(color, color);
}

/** Stores the chosen theme, or forgets it when there is none. */
function storeTheme(theme: Theme | undefined) {
	try {
		if (theme === undefined) {
			localStorage.removeItem(THEME_STORAGE_KEY);
		} else {
			localStorage.setItem(THEME_STORAGE_KEY, theme);
		}
	} catch {
		// Storage is unavailable, so the choice only lasts until the page closes
	}
}

/** Centres the theme reveal circle on the button and sizes it to reach the farthest corner. */
function setRevealOrigin(button: Element) {
	const rect = button.getBoundingClientRect();
	const x = rect.left + rect.width / 2;
	const y = rect.top + rect.height / 2;
	const radius = Math.hypot(
		Math.max(x, innerWidth - x),
		Math.max(y, innerHeight - y),
	);

	const style = document.documentElement.style;
	style.setProperty('--theme-reveal-origin', `${x}px ${y}px`);
	style.setProperty('--theme-reveal-radius', `${radius}px`);
}

function toggleTheme(button: Element) {
	const dark = !isDark();

	// A theme equal to the system setting is not kept, so the page follows the system again
	let theme: Theme | undefined;

	if (dark !== prefersDark.matches) {
		theme = dark ? 'dark' : 'light';
	}

	storeTheme(theme);
	setRevealOrigin(button);

	document.startViewTransition({
		update: () => applyTheme(theme),
		types: ['theme'],
	});
}

// A stored choice can differ from the system setting the theme-color media queries follow
const storedTheme = chosenTheme();

if (storedTheme !== undefined) {
	applyTheme(storedTheme);
}

const themeButton = document.querySelector('.site-theme');
themeButton?.addEventListener('click', () => toggleTheme(themeButton));
