import assert from 'node:assert/strict'
import test from 'node:test'
import { readdir, readFile } from 'node:fs/promises'
import { once } from 'node:events'
import { createPreview } from './serve.js'
import { games } from '../public/fixtures.js'
import { feature } from '../public/assets/geo.js'

const get = path => readFile(new URL('../' + path, import.meta.url))
const json = async path => JSON.parse(await get(path))

test('Vercel uses the site directory and no build step', async () => {
  const config = await json('vercel.json')
  assert.equal(config.framework, null)
  assert.equal(config.outputDirectory, 'public')
  assert.equal(config.buildCommand, '')
  assert.equal(config.installCommand, '')
})

test('the local server delivers the complete public site and keeps project files out', async t => {
  const server = await createPreview()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => { server.close(); server.closeAllConnections() })
  const base = 'http://127.0.0.1:' + server.address().port
  const html = await (await fetch(base + '/')).text()
  assert.match(html, /<title>CR7/)
  const refs = new Set([...html.matchAll(/(?:src|href)="([^"#]+)"/g)]
    .map(m => m[1]).filter(x => !x.startsWith('https://')))
  for (const path of ['public/', 'public/assets/']) {
    for (const entry of await readdir(new URL('../' + path, import.meta.url), {withFileTypes:true})) {
      if (entry.isFile()) refs.add(path.slice(7) + entry.name)
    }
  }
  for (const ref of refs) {
    const response = await fetch(base + '/' + ref)
    assert.equal(response.status, 200, ref)
    if (ref.endsWith('.js')) assert.match(response.headers.get('content-type'), /javascript/)
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await get('public/' + ref), ref)
  }
  for (const extra of ['README.md', 'package.json', 'scripts/serve.js', '.git/config', 'vercel.json']) {
    assert.equal((await fetch(base + '/' + extra)).status, 404)
  }
})

test('goal IDs, city coordinates, date links and the two globe resolutions are consistent', async () => {
  const { cities, matches } = await json('public/assets/goals.json')
  let next = 1
  const dates = new Set()
  for (const [date, club, opponent, minutes, city, first] of matches) {
    assert.equal(first, next)
    assert.ok(club && opponent && minutes.length && !Number.isNaN(Date.parse(date)))
    assert.ok(minutes.every(m => /^\d+(?:\+\d+)?$/.test(m)))
    const [country, longitude, latitude] = cities[city]
    assert.ok(country && Math.abs(longitude) <= 180 && Math.abs(latitude) <= 90)
    dates.add(date)
    next += minutes.length
  }
  const html = (await get('public/index.html')).toString()
  assert.equal(Number(html.match(/<b>(\d+)<\/b><span>Career goals/)[1]), next - 1)
  const js = (await get('public/main.js')).toString()
  for (const [, date] of js.matchAll(/,\s*['"](20\d\d-\d\d-\d\d)['"]\s*\]/g)) {
    assert(dates.has(date), 'Unknown map date ' + date)
  }
  for (const name of ['world', 'low']) {
    const map = await json('public/assets/' + name + '.json')
    assert.ok(feature(map, map.objects.countries).features.length > 100)
  }
})

test('fixture dates are ordered and times are either valid or unconfirmed', () => {
  assert.ok(games.length)
  for (const [i, [day, time, name, tournament]] of games.entries()) {
    assert.ok(!Number.isNaN(Date.parse(day)) && name.includes('Real Madrid') && tournament)
    assert.ok(time === null || /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))
    if (i) assert.ok(day >= games[i - 1][0])
  }
})
