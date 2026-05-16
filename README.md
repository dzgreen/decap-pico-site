# Hello CMS Site

A small static website with editable pages and posts.

- Static site generator: Eleventy
- Styling: Pico CSS at `css/pico.min.css`
- CMS: Decap CMS at `/admin/`
- Content: Markdown files in `src/content/pages` and `src/content/posts`

## Local development

Install dependencies:

```sh
npm install
```

Run the site:

```sh
npm run dev
```

Open `http://localhost:8080`.

## Local CMS editing

Decap's local backend requires its proxy server in a second terminal:

```sh
npm run cms
```

Then open `http://localhost:8080/admin/`.

## Deployment

Use these settings on Vercel or Cloudflare Pages:

- Build command: `npm run build`
- Output directory: `_site`

Before using `/admin/` in production, edit `src/admin/config.yml` and replace:

```yml
repo: YOUR_GITHUB_USERNAME/YOUR_REPOSITORY_NAME
```

with the GitHub repository that stores this site.

Decap CMS commits content changes back to the repository. On static hosts such as Vercel or Cloudflare Pages, production login also needs a GitHub OAuth flow for Decap. The site itself does not need Clerk or a database.

## Production CMS login

GitHub login uses Cloudflare Pages Functions in `functions/api`.

Create a GitHub OAuth App with:

- Homepage URL: `https://decap-pico-site.pages.dev`
- Authorization callback URL: `https://decap-pico-site.pages.dev/api/callback`

Then set these Cloudflare Pages environment variables:

- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`

For a private repository, also set `GITHUB_OAUTH_SCOPE` to `repo`. The default scope is `public_repo`.
