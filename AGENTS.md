# Building

The build fetches releases from the GitHub API. Pass a token so it is not rate limited:

```bash
GITHUB_TOKEN=$(gh auth token) npm run build
```

Check formatting, lint, types and tests:

```bash
npm test
```

# Structure

- Pages are React components in `src/pages`, rendered to static HTML at build time. React does not run in the browser.
- A page module default-exports its component and exports `routes(data)`, which lists the files it renders.
- Shared layout is in `src/components`: use `Document`, `Sprite` and `SiteHeader` on every page.
- Page behaviour is plain modules in `src/static`, loaded through the `scripts` prop of `Document`.
- URLs in components are root-absolute (`/static/...`).
- GitHub data, the media cache and the page renderer are in `build`.

# Shared with the other sites

The docs (in the ValveResourceFormat repo) and Schema Explorer (the SchemaExplorer repo) share this site's header, colours, font, logo and theme toggle. Make a change to any of these in all three.

# Translation guidelines

The localized pages `src/pages/HomeRu.tsx` and `src/pages/HomeZhHans.tsx` are based on `src/pages/Home.tsx`.

## Structure

- `Home.tsx` with its components in `src/components/home` is the English original and source of truth.
- Translated pages are simplified: no JSON-LD, no changelog, no libraries/code section.
- Translated pages pass their header text to `SiteHeader` through `labels`.
- SVG icons, logos, and game icons are shared components.

## Translation rules

1. **Do not leave English phrases inline in target-language grammar.** Use proper equivalents in the target language or established transliterations.
2. **Translate for the target audience, not word-for-word.** Adapt phrasing to sound natural.
3. **Use established gamedev/tech terminology in the target language.** Prefer terms that the local gamedev community actually uses over obscure native equivalents.
4. **Some technical names stay in English.** Product names, file extensions, library name, and format names are not translated.

## When updating translations

After any content change to the home page, check if translated pages need corresponding updates.
