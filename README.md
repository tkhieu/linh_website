# Linh website

Static product site for [Linh](https://github.com/tkhieu/linh) at [linhbrowser.app](https://linhbrowser.app).

## Build

Use Node.js 24.21.0 (pinned in `.node-version`) and pnpm 12.11.2 (pinned in `packageManager`):

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm check
pnpm preview
```

The site is plain HTML and CSS. A small Node build script fetches the latest public release from GitHub, selects the exact DMG, RPM, DEB, and setup.exe assets, and writes static links into `dist/`. If GitHub's API or an asset is unavailable, that platform links to the stable [latest release](https://github.com/tkhieu/linh/releases/latest) page. Cloudflare's shared builders can receive a GitHub API 403 without `GITHUB_TOKEN`; then the download buttons link to the releases page instead of direct assets. Set `GITHUB_TOKEN` as a secret build variable using a fine-grained token scoped to the public `tkhieu/linh` repository with read-only Contents permission. No client-side JavaScript is needed for downloads or navigation. The only site script lets a future local screenshot replace a labelled product sample.

## Publishing

`.github/workflows/ci.yml` checks pull requests and pushes to `main`, including a local Wrangler deployment dry run. Cloudflare Workers Builds builds and deploys the connected Git repository as the existing `linh-website` Worker. `wrangler.jsonc` serves `dist/` as static assets without a Worker script. `public/_headers` is copied to `dist/` during the build; Workers applies its response headers and does not expose the file as an asset. `pnpm preview` starts local `wrangler dev` on port 5918.

The repository owner must connect the site in Cloudflare:

1. In **Workers & Pages → linh-website → Settings → Build**, connect `tkhieu/linh_website` if needed and select production branch `main`. Set the repository root to `/` (the repository root), build command to `pnpm build`, and production deploy command to `pnpm run deploy`. `npx wrangler deploy` is equivalent because Wrangler is pinned and `wrangler.jsonc` exists. No output directory setting is needed: `wrangler.jsonc` points to `./dist`.
2. Set the build variable `PNPM_VERSION=12.11.2` to match `packageManager` if the build image does not select it automatically. Set `GITHUB_TOKEN` as a secret build variable for direct download links (see above). No Cloudflare API token is needed in this repository's GitHub CI.
3. Enable preview builds for non-production branches if wanted. Keep the dashboard's default non-production deploy command `npx wrangler preview` (`pnpm exec wrangler preview` is equivalent). The empty `previews` block in `wrangler.jsonc` lets this command create isolated Worker Previews. `npx wrangler versions upload` is an alternative if a version URL rather than an isolated Preview is desired.
4. Under the `linh-website` Worker's **Custom domains**, attach `linhbrowser.app`. Remove or reassign any old Hello world Worker route or custom domain that conflicts with it.

Build-time release links refresh on a new deployment, not automatically when the app publishes a release.

The `picker` slot is a source-based sample of the incoming-link chooser. Replace it with a real picker screenshot showing a safe example URL and the installed browser/profile choices. The `rules` slot is a source-based sample of the Settings routes view. Replace it with a real rules screenshot showing a URL, its matching rule, and its destination. Both slots accept a screenshot through `window.hallmarkSlots({ picker: { src, alt }, rules: { src, alt } })`; static samples remain visible without JavaScript. Remove private account names or URLs from captures.
