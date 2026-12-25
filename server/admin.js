import express from 'express'
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pageSchema } from './content.js'

export function adminPassword(directory) {
  if (process.env.ADMIN_PASSWORD !== undefined) {
    const value = process.env.ADMIN_PASSWORD
    if (value.length < 12 || value.length > 256) throw Error('ADMIN_PASSWORD must be 12–256 characters')
    return value
  }
  const file = join(directory, 'admin-password.txt')
  try {
    const password = readFileSync(file, 'utf8').trim()
    if (password.length < 12 || password.length > 256) throw Error('Invalid password file')
    return password
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    const password = randomBytes(24).toString('base64url')
    writeFileSync(file, password + '\n', {flag:'wx', mode:0o600})
    console.log('Пароль для /admin сохранён в', file)
    return password
  }
}

const lifetime = 8 * 60 * 60 * 1000
const digest = value => createHash('sha256').update(value).digest()
const sessionId = req => req.headers.cookie?.match(/(?:^|;\s*)marat_session=([a-f0-9]{64})(?:;|$)/)?.[1]

export function adminRouter(store, password) {
  const router = express.Router()
  const sessions = new Map()
  const attempts = new Map()
  const secret = digest(password)
  const cookie = req => ({
    path: '/api/admin', httpOnly: true, sameSite: 'strict',
    secure: req.secure || process.env.SECURE_COOKIE === '1',
  })
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    // Require a custom header for writes. Cross-origin requests cannot pass a CORS preflight.
    if (req.method !== 'GET' && req.get('X-Marat-Admin') !== '1') return res.sendStatus(403)
    for (const [id, expires] of sessions) if (expires <= Date.now()) sessions.delete(id)
    next()
  })
  router.post('/login', express.json({limit:'2kb'}), (req, res) => {
    for (const [ip, record] of attempts) if (record.until <= Date.now()) attempts.delete(ip)
    const record = attempts.get(req.ip) || {count: 0, until: Date.now() + 600000}
    if (record.count >= 8) return res.sendStatus(429)
    const input = req.body?.password
    if (typeof input !== 'string' || !timingSafeEqual(digest(input), secret)) {
      record.count++
      attempts.set(req.ip, record)
      return res.sendStatus(401)
    }
    attempts.delete(req.ip)
    sessions.delete(sessionId(req))
    const id = randomBytes(32).toString('hex')
    sessions.set(id, Date.now() + lifetime)
    res.cookie('marat_session', id, {...cookie(req), maxAge: lifetime})
    res.json(store.getPage(true))
  })
  router.use((req, res, next) => {
    if (!sessions.has(sessionId(req))) return res.sendStatus(401)
    next()
  })
  router.post('/logout', (req, res) => {
    sessions.delete(sessionId(req))
    res.clearCookie('marat_session', cookie(req)).sendStatus(204)
  })
  router.get('/page', (_req, res) => res.json(store.getPage(true)))
  router.put('/page', express.json({limit:'1mb'}), (req, res) => {
    const data = pageSchema.safeParse(req.body?.page)
    if (!data.success) return res.status(400).json({field: data.error.issues[0].path.join('.')})
    try {
      store.savePage(data.data, req.body.revision)
      res.json(store.getPage(true))
    } catch (error) {
      if (error.message === 'conflict') return res.sendStatus(409)
      if (error.message === 'image') return res.status(400).json({field:'image'})
      throw error
    }
  })
  router.post('/images', express.raw({type: 'image/*', limit: '8mb'}), async (req, res) => {
    if (!req.body?.length) return res.sendStatus(400)
    try {
      res.status(201).json({id: await store.upload(req.body)})
    } catch (error) {
      if (error.code?.startsWith('ERR_SQLITE')) throw error
      res.sendStatus(415)
    }
  })
  return router
}
