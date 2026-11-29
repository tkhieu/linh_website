import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const out = join(root, 'dist')
const fallback = 'https://github.com/tkhieu/linh/releases/latest'
const assets = { mac: /_universal\.dmg$/i, fedora: /\.x86_64\.rpm$/i, deb: /_amd64\.deb$/i, windows: /_x64-setup\.exe$/i }

async function latest() {
  try {
    const response = await fetch('https://api.github.com/repos/tkhieu/linh/releases/latest', {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'linh-website-build', ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) },
      signal: AbortSignal.timeout(12000),
    })
    if (!response.ok) throw new Error(`GitHub API ${response.status}`)
    const release = await response.json()
    if (!/^v\d+\.\d+\.\d+$/.test(release.tag_name) || !Array.isArray(release.assets)) throw new Error('Unexpected release data')
    return release
  } catch (error) {
    console.warn(`Release API unavailable: ${error.message}. Using latest-release links.`)
    return null
  }
}

const release = await latest()
const links = Object.fromEntries(Object.entries(assets).map(([platform, pattern]) => {
  const asset = release?.assets.find((item) => pattern.test(item.name) && item.size > 0 && item.browser_download_url?.startsWith('https://github.com/tkhieu/linh/releases/download/'))
  return [platform, asset?.browser_download_url ?? fallback]
}))

await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })
await cp(join(root, 'src'), out, { recursive: true })
await cp(join(root, 'public'), out, { recursive: true })

for (const file of ['index.html', 'privacy/index.html', '404.html']) {
  let html
  try { html = await readFile(join(out, file), 'utf8') } catch (error) { if (error.code === 'ENOENT') continue; throw error }
  for (const [key, value] of Object.entries({
    MAC_URL: links.mac, FEDORA_URL: links.fedora, DEB_URL: links.deb, WINDOWS_URL: links.windows,
    LATEST_URL: fallback, LATEST_LABEL: release?.tag_name ?? 'latest release',
  })) html = html.replaceAll(`{{${key}}}`, value)
  if (/{{[A-Z_]+}}/.test(html)) throw new Error(`Unresolved build token in ${file}`)
  await writeFile(join(out, file), html)
}
console.log(`Built site with ${release?.tag_name ?? 'fallback'} release links`)
