import { DatabaseSync } from 'node:sqlite'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { pageSchema, imageIds, publicContent } from './content.js'

export const dataDir = process.env.DATA_DIR || join(import.meta.dirname, '../data')

async function processImage(buffer, original = false) {
  const picture = sharp(buffer, { limitInputPixels: 36_000_000, failOn: 'error' })
  const { format } = await picture.metadata()
  if (!['png', 'jpeg', 'webp', 'avif', 'heif'].includes(format)) throw Error('Unsupported format')
  const large = original ? buffer : await picture.clone().rotate()
    .resize({width: 2400, height: 2000, fit: 'inside', withoutEnlargement: true})
    .webp({quality: 85}).toBuffer()
  const small = await picture.rotate().resize({width: 768, withoutEnlargement: true})
    .webp({quality: 80}).toBuffer()
  const id = createHash('sha256').update(large).digest('hex')
  return { id, large, small, type: original ? 'image/' + format : 'image/webp' }
}

export async function openStore(directory = dataDir) {
  mkdirSync(directory, {recursive: true, mode: 0o700})
  const db = new DatabaseSync(join(directory, 'site.sqlite'))
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS images (
      id TEXT PRIMARY KEY, mime TEXT NOT NULL, large BLOB NOT NULL, small BLOB NOT NULL,
      credit TEXT, created INTEGER DEFAULT (unixepoch())
    ) STRICT;
    CREATE TABLE IF NOT EXISTS site (
      id INTEGER PRIMARY KEY CHECK (id = 1), revision INTEGER NOT NULL,
      settings TEXT NOT NULL CHECK(json_valid(settings))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sections (
      id TEXT PRIMARY KEY, position INTEGER NOT NULL, visible INTEGER NOT NULL,
      content TEXT NOT NULL CHECK(json_valid(content))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY, section_id TEXT NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
      position INTEGER NOT NULL, visible INTEGER NOT NULL, image TEXT NOT NULL REFERENCES images(id),
      usd INTEGER NOT NULL, vnd INTEGER NOT NULL, rub INTEGER NOT NULL,
      content TEXT NOT NULL CHECK(json_valid(content))
    ) STRICT;
  `)

  function addImage({id, type, large, small}, credit) {
    db.prepare('INSERT OR IGNORE INTO images (id,mime,large,small,credit) VALUES (?,?,?,?,?)')
      .run(id, type, large, small, credit ? JSON.stringify(credit) : null)
    return id
  }

  function getPage(isAdmin = false) {
    const {revision, settings} = db.prepare('SELECT revision,settings FROM site').get()
    const sections = db.prepare('SELECT * FROM sections ORDER BY position').all()
      .map(({id, visible, content}) => ({id, visible: !!visible, ...JSON.parse(content), items: []}))
    const byId = new Map(sections.map(s => [s.id, s]))
    for (const {id, section_id, visible, image, usd, vnd, rub, content} of
      db.prepare('SELECT * FROM services ORDER BY position').all()) {
      byId.get(section_id).items.push({id, visible: !!visible, image, price: {usd, vnd, rub}, ...JSON.parse(content)})
    }
    const all = { ...JSON.parse(settings), sections }
    if (isAdmin) return { revision, page: all }
    const page = publicContent(all)
    const credits = {}
    for (const {id, credit} of db.prepare('SELECT id,credit FROM images WHERE credit IS NOT NULL').all()) {
      if (page.sections.some(s => s.items.some(item => item.image === id))) credits[id] = JSON.parse(credit)
    }
    return {page, credits}
  }

  function savePage(input, revision) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const current = db.prepare('SELECT revision FROM site').get()?.revision ?? 0
      if (current !== revision) throw Error('conflict')
      const available = new Set(db.prepare('SELECT id FROM images').all().map(row => row.id))
      const used = new Set(imageIds(input))
      for (const image of used) if (!available.has(image)) throw Error('image')
      const {sections, ...settings} = input
      db.prepare('INSERT OR REPLACE INTO site VALUES (1, ?, ?)').run(current + 1, JSON.stringify(settings))
      db.exec('DELETE FROM sections')
      const insertSection = db.prepare('INSERT INTO sections VALUES (?, ?, ?, ?)')
      const insertItem = db.prepare('INSERT INTO services VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      sections.forEach(({id, visible, items, ...fields}, position) => {
        insertSection.run(id, position, Number(visible), JSON.stringify(fields))
        items.forEach(({id: itemId, visible, image, price, ...fields}, index) => {
          insertItem.run(itemId, id, index, Number(visible), image, price.usd, price.vnd, price.rub, JSON.stringify(fields))
        })
      })
      // Allow other open editor tabs to finish uploading before collecting unused photos.
      const cleanup = db.prepare('DELETE FROM images WHERE id = ? AND created < unixepoch() - 86400')
      for (const id of available) if (!used.has(id)) cleanup.run(id)
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  if (!db.prepare('SELECT 1 FROM site').get()) {
    const { files, initialContent, airportCredit } = await import('../seed/content.js')
    const images = {}
    for (const [key, path] of Object.entries(files)) {
      const bytes = readFileSync(new URL('../seed/' + path, import.meta.url))
      images[key] = addImage(await processImage(bytes, true), key === 'airport' && airportCredit)
    }
    savePage(pageSchema.parse(initialContent(images)), 0)
  }

  return {
    getPage, savePage,
    async upload(buffer) { return addImage(await processImage(buffer)) },
    getImage(id, small) {
      if (small) return db.prepare("SELECT 'image/webp' AS mime, small AS bytes FROM images WHERE id = ?").get(id)
      return db.prepare('SELECT mime, large AS bytes FROM images WHERE id = ?').get(id)
    },
    close() { db.close() },
  }
}
