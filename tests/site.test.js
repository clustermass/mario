import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { createApp } from '../server/app.js'
import { openStore } from '../server/store.js'

test('published page and administration', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'marat-test-'))
  const password = randomUUID()
  let store = await openStore(directory)
  const server = createApp(store, password).listen(0, '127.0.0.1')
  t.after(() => {
    server.close()
    store.close()
    rmSync(directory, {recursive:true, force:true})
  })
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port
  const headers = {'X-Marat-Admin':'1', 'Content-Type':'application/json'}
  const api = (action, method = 'GET', body) => fetch(base + '/api/admin/' + action, {
    method, headers, body: JSON.stringify(body),
  })
  await t.test('server-rendered Russian and English data and local images', async () => {
    const ru = await (await fetch(base)).text()
    assert.match(ru, /<title>Туры с Маратом<\/title>/)
    assert.match(ru, /href="tel:\+84867610432"/)
    assert.match(ru, /https:\/\/t.me\/\+84867610432/)
    assert.equal((ru.match(/class="card"/g) || []).length, 6)
    const en = await (await fetch(base + '/?lang=en')).text()
    assert.match(en, /<html lang="en"/)
    assert.match(en, /<title>Tours with Marat<\/title>/)
    const image = store.getPage().page.hero.portrait
    assert.equal((await fetch(base + '/images/' + image)).headers.get('content-type'),'image/jpeg')
    assert.equal((await fetch(base + '/images/' + image + '?size=small')).headers.get('content-type'),'image/webp')
  })
  await t.test('authentication, request header, private files', async () => {
    assert.equal((await api('page')).status, 401)
    assert.equal((await fetch(base + '/data/admin-password.txt')).status, 404)
    assert.equal((await fetch(base + '/data/site.sqlite')).status, 404)
    assert.equal((await fetch(base + '/api/admin/login', {method:'POST'})).status, 403)
    const login = await api('login', 'POST', {password})
    assert.equal(login.status, 200)
    const cookie = login.headers.get('set-cookie')
    assert.match(cookie, /HttpOnly/)
    assert.match(cookie, /SameSite=Strict/)
    headers.Cookie = cookie.split(';')[0]
  })
  const state = await (await api('page')).json()
  const {page} = state
  const [tours, bikes, transfer] = page.sections
  await t.test('reject invalid prices, duplicate IDs and invalid images', async () => {
    const invalid = structuredClone(state)
    invalid.page.sections[1].items[0].price.usd = -1
    assert.equal((await api('page','PUT',invalid)).status,400)
    invalid.page.sections = [bikes,bikes]
    assert.equal((await api('page','PUT',invalid)).status,400)
    const response = await fetch(base + '/api/admin/images', {
      method:'POST', headers:{...headers, 'Content-Type':'image/jpeg'}, body:'Not an image',
    })
    assert.equal(response.status,415)
    assert.equal(store.getPage(true).revision,state.revision)
  })
  await t.test('add and reorder content, upload a replacement, hide items and prevent lost updates', async () => {
    const upload = await fetch(base + '/api/admin/images', {
      method:'POST', headers:{...headers, 'Content-Type':'image/jpeg'}, body:readFileSync('seed/images/airport.jpg'),
    })
    assert.equal(upload.status,201)
    const {id} = await upload.json()
    const item = {...bikes.items[0], id:'new-service', image:id, title:{ru:'Тест', en:'Test'}}
    item.price = {usd:77, rub:7700, vnd:2000000}
    page.sections.unshift({...bikes, id:'new-section', items:[item]})
    tours.items[0].visible = false
    transfer.items[0].visible = false
    bikes.visible = false
    page.hero.visible = false
    page.footer.visible = false
    assert.equal((await api('page','PUT',state)).status,200)
    assert.equal((await api('page','PUT',state)).status,409)
    const html = await (await fetch(base)).text()
    assert.doesNotMatch(html, /Камрань|Бензиновый байк|Приватные пляжи|Привет, я|Давайте спланируем/)
    assert.match(html, /Тест/)
    assert.match(html.replaceAll('<!-- -->',''), /\$77/)
    assert.match(html, new RegExp('/images/' + id))
    assert.deepEqual(store.getPage().page.sections.map(s => s.id),['new-section','tours'])
  })
  await t.test('logout revokes cookie and database survives restart', async () => {
    assert.equal((await api('logout','POST')).status,204)
    assert.equal((await api('page')).status,401)
    store.close()
    store = await openStore(directory)
    assert.deepEqual(store.getPage(true).page,page)
  })
})
