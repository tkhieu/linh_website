# Linh website

Static product site for [Linh](https://github.com/tkhieu/linh) at [linhbrowser.app](https://linhbrowser.app).

## Build

Use Node.js 24.21.0 (pinned in `.node-version`) and pnpm 12.11.2 (pinned in `packageManager`):

```sh
pnpm install
pnpm build
pnpm check
pnpm preview
```

The site is plain HTML and CSS. A small Node build script fetches the latest public release from GitHub, selects the exact DMG, RPM, DEB, and setup.exe assets, and writes static links into `dist/`. If GitHub's API or an asset is unavailable, that platform links to the stable [latest release](https://github.com/tkhieu/linh/releases/latest) page. Cloudflare builds do not need a GitHub token; `GITHUB_TOKEN` is an optional build variable that raises the API rate limit on shared builders. No client-side JavaScript is needed for downloads or navigation. The only site script lets a future local screenshot replace a labelled product sample.

## Publishing

`.github/workflows/ci.yml` checks pull requests and pushes to `main`. Cloudflare Pages builds and deploys the connected Git repository. New Linh releases need a fresh Cloudflare deployment to update the site's direct asset links; the stable latest-release page always remains available.

The repository owner must connect the site in Cloudflare:

1. Go to **Workers & Pages → Create → Connect to Git** and choose `tkhieu/linh_website`.
2. Set the production branch to `main`, build command to `pnpm build`, and output directory to `dist`. Set the build variable `PNPM_VERSION=12.11.2` to match `packageManager`; Cloudflare's build image may have an older pnpm preinstalled. `GITHUB_TOKEN` is optional.
3. Under **Custom domains**, add `linhbrowser.app`. Because the domain is a zone in the same Cloudflare account, Cloudflare creates the DNS record when you confirm it; do not add GitHub Pages A or AAAA records.

Cloudflare Pages provides preview deployments and PR links for non-production branches after the Git integration is connected. Build-time release links refresh on a new deployment, not automatically when the app publishes a release.

The `picker` slot is a source-based sample of the incoming-link chooser. Replace it with a real picker screenshot showing a safe example URL and the installed browser/profile choices. The `rules` slot is a source-based sample of the Settings routes view. Replace it with a real rules screenshot showing a URL, its matching rule, and its destination. Both slots accept a screenshot through `window.hallmarkSlots({ picker: { src, alt }, rules: { src, alt } })`; static samples remain visible without JavaScript. Remove private account names or URLs from captures.
