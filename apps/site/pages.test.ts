import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LOCALES, PAGES, sitemap } from './pages'

describe('sitemap', () => {
  it('lists every indexable page in every language with a real date, not in the future', () => {
    const dates = [...sitemap().matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((m) => m[1]!)
    const indexable = PAGES.filter((page) => !('noindex' in page))
    expect(dates).toHaveLength(indexable.length * LOCALES.length)
    const today = new Date().toISOString().slice(0, 10)
    for (const date of dates) {
      expect(date).toMatch(/^\d{4}-\d\d-\d\d$/)
      expect(date <= today).toBe(true)
    }
  })

  it('gives the privacy page the date it shows its readers', () => {
    const en = JSON.parse(readFileSync(new URL('./i18n/en.json', import.meta.url), 'utf8'))
    const shown = new Date(`${en.privacy.updated.replace('Last updated ', '')} UTC`)
    const page = PAGES.find((p) => p.id === 'privacy')!
    expect(shown.toISOString().slice(0, 10)).toBe(page.updated)
  })
})
