# Shanjeev S. — Product Designer Portfolio

Static, framework-free portfolio: HTML5, CSS3 and vanilla JavaScript. No build step is required to run or edit it.

## Run it

Open `index.html` in a browser, or serve the folder locally:

```bash
npx serve .        # or: python3 -m http.server
```

## Add your details: `js/config.js`

Email, LinkedIn, GitHub, resume and the optional hero status label all live in **one file**.
While a value is empty, the site shows a "coming soon" state instead of a dead link (Resume links are hidden entirely). Fill it in and every page updates.

- **Resume:** put the PDF at e.g. `assets/resume/shanjeev-s-resume.pdf` and set `resume` to that path. Until then every Resume button, link and row is hidden; they all appear once the path is set.
- **Status label:** set `availability.enabled: true` only when it is true.
- **Copy-email** button on the Contact page appears automatically once `email` is set.

## Structure

```
index.html  work.html  about.html  contact.html
projects/   assetiq-installation · assetiq-ecosystem · friction-design-system · matrix
css/        style.css (tokens, components, pages) · responsive.css (1280/1024/768/480)
js/         config.js · theme.js · main.js · interactions.js
assets/     images/ (portrait, OG, project screens) · icons/ · source exports (Matrix/, Friction/, AssetiQ Ecosystem/ — local only, git-ignored)
```

## Design system

- Tokens are CSS custom properties at the top of `css/style.css`: light in `:root`, dark in `[data-theme="dark"]`.
- Colour: **Cobalt Editorial**. Warm paper (`#F6F4EF`), near-black ink (`#16161A`) and one cobalt accent (`#2F45D6`); in dark mode, charcoal with periwinkle (`#8C9DFF`). Keep the accent rare: about 90% neutrals, 10% blue.
- Type: Geist and Geist Mono (Google Fonts). Icons: Lucide paths, inlined as SVG (no runtime dependency).
- Theme: follows the OS on the first visit and remembers the visitor's choice in `localStorage`. `?theme=dark` / `?theme=light` forces it for previews.

## Editing content

Pages are plain HTML. Sections that need your input are marked with `<!-- EDIT: … -->` comments.
Search for `EDIT:` to find them, especially the AssetiQ 3.0 role/progress (keep only implemented features).

## Images

See **IMAGE-GUIDE.md** for which image belongs where and how screens were prepared.

## Accessibility & motion

Semantic landmarks, skip link, visible focus, keyboard-operable menu (focus trap, Esc), tabs (arrow keys), and diagram nodes.
`prefers-reduced-motion` disables reveals, the cursor label and the badge rotation.

## Deploying to GitHub Pages

A static site: no build step, no framework. Step-by-step instructions are in **DEPLOY.md**.

What's set up for Pages:
- `.nojekyll`: Pages serves the files exactly as they are, without running Jekyll.
- `404.html`: styled not-found page that works at any URL depth. A small script sets `<base>` to `/shanjeev_s/` on the current project-site address and to `/` on a user site or custom domain. If the repo is renamed, change `REPO` in that script.
- `robots.txt`: allows indexing. Add the `Sitemap:` line once the domain is final.
- `.gitignore`: keeps the source exports (`assets/Matrix/`, `assets/Friction/`, `assets/AssetiQ Ecosystem/`) and the original portrait files out of the repo. Only `assets/images/` is published.

`og:url`, `og:image` and `twitter:image` are absolute URLs based on `https://shanjeev-s.github.io/shanjeev_s/`. If the address changes (new repo name or a custom domain), find and replace that base in every page's `<head>`.

Test locally: `npx serve .` or `python3 -m http.server`.
