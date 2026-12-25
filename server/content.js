import { z } from 'zod'

const localized = (max, min = 1) => {
  const value = z.string().trim().min(min).max(max)
  return z.object({ ru: value, en: value })
}
const short = localized(90)
const text = localized(1200)
const imageId = z.string().regex(/^[a-f0-9]{64}$/)
const price = z.number().int().min(0).max(9999999999)
const block = {
  id: z.string().regex(/^[a-z][a-z0-9-]{0,63}$/).refine(id => !['top', 'contacts', 'root', 'content'].includes(id)),
  visible: z.boolean(),
  title: short,
}
const item = z.object({
  ...block, image: imageId, description: text, details: localized(2000, 0),
  price: z.object({ usd: price, vnd: price, rub: price }),
})
const section = z.object({
  ...block, theme: z.enum(['white', 'mint', 'sand', 'sky']),
  nav: short, badge: localized(60, 0), unit: localized(40, 0),
  items: z.array(item).max(100),
})

export const pageSchema = z.object({
  title: short,
  phone: z.string().trim().regex(/^\+[1-9]\d{6,14}$/),
  hero: z.object({
    visible: z.boolean(), portrait: imageId, background: imageId,
    greeting: short, name: short, location: short, caption: short, description: text,
  }),
  footer: z.object({ visible: z.boolean(), nav: short, title: short, description: text }),
  labels: z.object({
    telegram: short, call: short, top: short, close: short, menu: short,
    details: short, message: text, language: short, ru: short, en: short,
    vnd: short, usd: short, rub: short,
  }),
  sections: z.array(section).max(40),
}).refine(({sections}) => {
  const ids = sections.flatMap(section => [section.id, ...section.items.map(item => item.id)])
  return new Set(ids).size === ids.length
}, 'Each section and service needs a unique ID')

export function imageIds({hero, sections}) {
  return [hero.portrait, hero.background, ...sections.flatMap(s => s.items.map(item => item.image))]
}

export function publicContent(page) {
  const sections = page.sections.filter(s => s.visible)
    .map(s => ({ ...s, items: s.items.filter(item => item.visible) }))
    .filter(s => s.items.length)
  return {
    ...page, sections,
    hero: page.hero.visible ? page.hero : undefined,
    footer: page.footer.visible ? page.footer : undefined,
  }
}
