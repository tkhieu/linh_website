# Linh website

Static product site for [Linh](https://github.com/tkhieu/linh) at [linhbrowser.app](https://linhbrowser.app).

## Build

Use Node.js 24 and pnpm 12:

```sh
pnpm install
pnpm build
pnpm check
pnpm preview
```

The site is plain HTML and CSS. A small Node build script fetches the latest public release from GitHub, selects the exact DMG, RPM, DEB, and setup.exe assets, and writes static links into `dist/`. If GitHub's API or an asset is unavailable, that platform links to the stable [latest release](https://github.com/tkhieu/linh/releases/latest) page. No client-side JavaScript is needed for downloads or navigation. The only site script lets a future real screenshot replace a labelled product sample.

## Publishing

`.github/workflows/pages.yml` checks pull requests and publishes `dist/` on pushes to `main`. A daily run refreshes release links after Linh publishes a new release. Manual runs can refresh them sooner.

The repository owner must configure GitHub Pages and DNS:

1. In repository **Settings → Pages**, choose **GitHub Actions** as the source.
2. In the same settings, set the custom domain to `linhbrowser.app` and enable **Enforce HTTPS** once the certificate is ready. The `public/CNAME` file is included, but GitHub ignores it for Actions publishing; the setting is required.
3. In Cloudflare DNS, create **DNS only** apex records at `@`: A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`, and AAAA records `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`. Avoid a wildcard record. Check GitHub's current [custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) before applying DNS changes.

The `picker` slot is a source-based sample of the incoming-link chooser. Replace it with a real picker screenshot showing a safe example URL and the installed browser/profile choices. The `rules` slot is a source-based sample of the Settings routes view. Replace it with a real rules screenshot showing a URL, its matching rule, and its destination. Both slots accept a screenshot through `window.hallmarkSlots({ picker: { src, alt }, rules: { src, alt } })`; static samples remain visible without JavaScript. Remove private account names or URLs from captures.
