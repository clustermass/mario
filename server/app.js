import express from 'express'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {adminRouter} from './admin.js'
import {render} from '../dist/ssr/render.js'

const client = join(import.meta.dirname, '../dist/client')
const template = readFileSync(join(client, 'index.html'), 'utf8')
const escapeHTML = str => str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

export function createApp(store, password) {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 'loopback')
  app.use((_req, res, next) => {
    res.set({
      'X-Content-Type-Options':'nosniff',
      'Referrer-Policy':'strict-origin-when-cross-origin',
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'",
    })
    next()
  })
  app.use('/assets', express.static(join(client, 'assets'), { maxAge:'1y', immutable:true }))
  app.get('/favicon.svg', (_req, res) => res.sendFile(join(client, 'favicon.svg')))
  app.get('/images/:id', (req, res) => {
    const file = store.getImage(req.params.id, req.query.size === 'small')
    if (!file) return res.sendStatus(404)
    res.set('Cache-Control','public,max-age=31536000,immutable').type(file.mime).send(Buffer.from(file.bytes))
  })
  app.use('/api/admin', adminRouter(store, password))
  app.get(['/', '/admin'], (req, res) => {
    const admin = req.path !== '/'
    const lang = !admin && req.query.lang === 'en' ? 'en' : 'ru'
    const data = admin ? {admin} : {...store.getPage(), lang}
    const values = {
      language: lang,
      title: admin ? 'Управление сайтом' : escapeHTML(data.page.title[lang]),
      description: admin ? '' : escapeHTML(data.page.hero?.description[lang] ?? data.page.title[lang]),
      state: JSON.stringify(data).replaceAll('<', '\\u003c'),
      markup: admin ? '' : render(data),
    }
    if (admin) res.set('X-Robots-Tag','noindex')
    res.set('Cache-Control','no-store')
    res.send(template.replace(/__([a-z]+)__/g, (_, key) => values[key] ?? _))
  })
  app.use((error, _req, res, _next) => {
    if (error.status === 413 || error.status === 400) return res.sendStatus(error.status)
    console.error(error)
    res.sendStatus(500)
  })
  return app
}
