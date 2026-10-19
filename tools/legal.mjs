// Bundles the privacy policy and terms (docs/*.md) into the app, so they can be read offline.
// Run after editing them: node tools/legal.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const brand = JSON.parse(readFileSync(path.join(root, 'brand.json'), 'utf8'))
const date = new Date().toISOString().slice(0, 10)
const read = (file) =>
  readFileSync(path.join(root, 'docs', file), 'utf8')
    .replaceAll('{{APP}}', brand.name)
    .replaceAll('{{DATE}}', date)

const documents = {
  privacy: { en: read('privacy-policy.md'), vi: read('privacy-policy.vi.md') },
  terms: { en: read('terms.md'), vi: read('terms.vi.md') },
}

writeFileSync(
  path.join(root, 'src/features/legal/documents.json'),
  `${JSON.stringify(documents)}\n`,
)
console.info('Wrote src/features/legal/documents.json')
