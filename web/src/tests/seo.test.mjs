import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const html = read('../../index.html')
const robots = read('../../public/robots.txt')
const sitemap = read('../../public/sitemap.xml')
const canonical = 'https://gapfill.io/'

test('initial HTML exposes consistent search and sharing metadata', () => {
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1]
  assert.ok(title?.includes('GapFill') && title.includes('Anime Coloring'))
  assert.ok(description?.includes('unpainted regions'))
  assert.ok(title?.includes('塗り残し解消ツール'))
  assert.ok(description?.includes('アニメ・イラストの塗り残しを自動検出'))
  assert.ok(description?.includes('彩色支援ツール'))
  assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`))
  assert.ok(html.includes(`<meta property="og:url" content="${canonical}"`))
  assert.ok(html.includes(`<meta property="og:title" content="${title}"`))
  assert.ok(html.includes(`<meta property="og:description" content="${description}"`))
  assert.ok(html.includes(`<meta name="twitter:title" content="${title}"`))
  assert.ok(html.includes(`<meta name="twitter:description" content="${description}"`))
  assert.doesNotMatch(html, /<meta[^>]+noindex/i)

  const raw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]
  assert.ok(raw)
  const schema = JSON.parse(raw)
  assert.equal(schema['@context'], 'https://schema.org')
  assert.equal(schema['@type'], 'WebApplication')
  assert.equal(schema.name, 'GapFill')
  assert.equal(schema.url, canonical)
  assert.equal(schema.description, description)
})

test('robots and sitemap expose only the intended canonical entry point', () => {
  assert.match(robots, /^User-agent: \*$/m)
  assert.match(robots, /^Allow: \/$/m)
  assert.ok(robots.includes(`Sitemap: ${canonical}sitemap.xml`))
  assert.doesNotMatch(robots, /^Disallow:/m)
  assert.ok(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'))
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]), [canonical])
})
