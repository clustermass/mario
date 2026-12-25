import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {mkdtempSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {openStore} from '../server/store.js'
import {createApp} from '../server/app.js'

const dir = mkdtempSync(join(tmpdir(),'marat-ui-'))
const password = randomUUID()
const store = await openStore(dir)
const server = createApp(store,password).listen(0,'127.0.0.1')
await once(server,'listening')
const base = 'http://127.0.0.1:' + server.address().port
const errors = []
let browser
try {
  browser = await chromium.launch({executablePath:process.env.CHROME_PATH || '/usr/bin/google-chrome'})
  const page = await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(4000)
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', e => {
    if (e.type() === 'error' && !e.text().includes('401')) errors.push(e.text().slice(0,170))
  })
  const checkWidth = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), page.viewportSize().width)
  for (const width of [320, 375, 390, 740, 768, 1024, 1440]) {
    await page.setViewportSize({width,height:850})
    await page.goto(base)
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.locator('.card').count(), 6)
    await checkWidth()
    if (process.env.PREVIEWS) await page.screenshot({path:join(process.env.PREVIEWS, 'page'+width+'.png'),fullPage:true})
    await page.getByRole('button',{name:'EN',exact:true}).click()
    await page.getByText('Private tours', {exact:true}).waitFor()
    await checkWidth()
    if (width < 1001) await page.getByRole('button',{name:'Menu', exact:true}).click()
    await page.getByRole('link',{name:'Tours',exact:true}).click()
    await page.locator('#tours .card .details').first().click()
    await page.locator('dialog[open]').waitFor()
    const message = await page.locator('dialog .primary').getAttribute('href')
    assert.match(decodeURIComponent(message), /Private beaches/)
    await page.keyboard.press('Escape')
    await page.locator('dialog').waitFor({state:'detached'})
    console.log('Page OK', width)
  }
  await page.goto(base + '/admin')
  await page.locator('input[type=password]').fill(password)
  await page.getByText('Войти',{exact:true}).click()
  await page.locator('#editor').waitFor()
  await page.getByLabel('Телефон и Telegram').fill('+84867610433')
  await page.locator('[form=editor]').click()
  await page.locator('[form=editor]:disabled').waitFor()
  await page.getByRole('button',{name:'Экскурсии'}).click()
  const items = page.locator('.item-editor')
  await items.first().getByLabel('USD').fill('111')
  await items.nth(1).locator('.visibility').click()
  await items.first().locator('.expand').click()
  await items.first().getByLabel('Название EN').fill('Quiet beaches')
  await items.first().locator('input[type=file]').setInputFiles('seed/images/airport.jpg')
  await page.locator('[form=editor]:enabled').waitFor()
  await page.locator('[form=editor]').click()
  await page.locator('[form=editor]:disabled').waitFor()
  assert.equal(store.getPage().page.sections[0].items.length,2)
  assert.equal(store.getPage().page.sections[0].items[0].price.usd,111)
  assert.equal(store.getPage().page.sections[0].items[0].title.en,'Quiet beaches')
  assert.equal(store.getPage().page.phone,'+84867610433')
  if (process.env.PREVIEWS) await page.screenshot({path:join(process.env.PREVIEWS, 'admin.png')})
  await page.setViewportSize({width:360,height:740})
  await checkWidth()
  await page.locator('.mobile-add').click()
  await page.getByLabel('Заголовок RU').fill('Тест')
  await page.getByLabel('Заголовок EN').fill('Test')
  await page.getByLabel('В меню RU').fill('Тест')
  await page.getByLabel('В меню EN').fill('Test')
  await page.getByText('Добавить услугу',{exact:true}).click()
  await page.getByLabel('Название RU').fill('Новая поездка')
  await page.getByLabel('Название EN').fill('New trip')
  await page.getByLabel('Краткое описание RU').fill('Коротко')
  await page.getByLabel('Краткое описание EN').fill('Short')
  await page.locator('input[type=file]').setInputFiles('seed/images/beach.webp')
  await page.locator('[form=editor]:enabled').waitFor()
  await checkWidth()
  await page.locator('[form=editor]').click()
  await page.locator('[form=editor]:disabled').waitFor()
  await page.getByText('Выйти',{exact:true}).click()
  await page.locator('input[type=password]').waitFor()
  await page.goto(base)
  await page.getByText('Новая поездка',{exact:true}).waitFor()
  assert.equal(await page.locator('#tours .card').count(),2)
  assert.deepEqual(errors, [])
  console.log('Admin changes persist, images and mobile editor OK')
} finally {
  await browser?.close()
  server.close()
  store.close()
  rmSync(dir,{recursive:true,force:true})
}
