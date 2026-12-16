# Publishing on GitHub Pages

The site is plain HTML, CSS and JS. GitHub Pages serves it as it is. There is no build step.

## Before you publish

- [ ] **Hash8 permission.** The AssetiQ case studies show real product screens with sample data. Confirm that you are allowed to show them publicly.
- [ ] **Push the clean copy, not this folder's history.** Older commits in this folder contain AssetiQ screens from before the names were replaced. Push the single-commit copy in `../portfolio-publish/` (see below). Keep this folder as your private working copy.

## 1. Choose the address

| Repo name | Site address | 404 page |
|---|---|---|
| `USERNAME.github.io` **(recommended)** | `https://USERNAME.github.io/` | Works as it is |
| Any other name, e.g. `portfolio` | `https://USERNAME.github.io/portfolio/` | In `404.html`, set `REPO` in the base script to the repo name (currently `shanjeev_s`) |
| Custom domain (either repo type) | `https://yourdomain.com/` | Works as it is |

On the free GitHub plan the repo must be **public** for Pages to work.

## 2. Create the repo and push

1. On github.com: **New repository**, name it as chosen above, **Public**, and **don't** add a README, licence or .gitignore.
2. In a terminal:

   ```bash
   cd "C:/Users/shanj/Desktop/portfolio-publish"
   git remote add origin https://github.com/USERNAME/REPO.git
   git push -u origin main
   ```

## 3. Turn on Pages

Repo → **Settings → Pages → Build and deployment**

- Source: **Deploy from a branch**
- Branch: **main** · folder **/ (root)** → **Save**

After a minute or two the address appears at the top of that page. Later pushes to `main` redeploy automatically.

## 4. Optional: custom domain

1. Settings → Pages → **Custom domain**: enter it and save. GitHub adds a `CNAME` file to the repo, so pull it before your next push.
2. At your domain provider:
   - Apex domain (`yourdomain.com`): four `A` records pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`.
   - `www` subdomain: a `CNAME` record pointing to `USERNAME.github.io`.
3. Once the DNS check passes, tick **Enforce HTTPS**.

## 5. After it's live

- **Social previews:** `og:image`, `twitter:image` and `og:url` are already full URLs based on `https://shanjeev-s.github.io/shanjeev_s/`. If the address changes, replace that base in each page's `<head>`.
- **robots.txt:** add `Sitemap: https://YOUR-ADDRESS/sitemap.xml` once a sitemap exists, or delete the commented line.
- **Check:** every page, the four case studies, light and dark theme, a made-up URL (to see the 404 page), and a phone-width window.

## Updating the site later

Work in this folder as usual. To publish, copy the changed files into `portfolio-publish`, then commit and push there. Or ask Claude to refresh the publish copy.
