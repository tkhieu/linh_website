import { access, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const dist = resolve(import.meta.dirname, '..', 'dist')
const pages = ['index.html', 'privacy/index.html', '404.html']
for (const page of pages) {
  const html = await readFile(join(dist, page), 'utf8')
  if (/{{[A-Z_]+}}/.test(html)) throw new Error(`Unresolved token in ${page}`)
  for (const [, kind, raw] of html.matchAll(/\b(href|src)="([^"]+)"/g)) {
    const url = new URL(raw, `https://linhbrowser.app/${page}`)
    if (url.origin !== 'https://linhbrowser.app') continue
    let path = url.pathname
    if (path.endsWith('/')) path += 'index.html'
    const target = join(dist, path.slice(1))
    await access(target).catch(() => { throw new Error(`${page}: missing ${kind} target ${raw}`) })
    if (url.hash && target.endsWith('.html')) {
      const content = await readFile(target, 'utf8')
      const id = decodeURIComponent(url.hash.slice(1))
      if (!content.includes(`id="${id}"`)) throw new Error(`${page}: missing anchor ${raw}`)
    }
  }
}
console.log(`Internal links and assets resolve in ${pages.join(', ')}`)
