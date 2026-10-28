// Turns a fresh copy of wellbits-base into a new Wellbits app.
// Usage: node tools/new-app.mjs <slug> "<Name>" "<#color>" "<emoji>"
// Example: node tools/new-app.mjs sipwell "Sipwell" "#4DB6F5" "💧"
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const [slug, name, color, emoji] = process.argv.slice(2)
if (!slug || !name || !/^#[0-9a-f]{6}$/i.test(color ?? '') || !emoji) {
  console.error('Usage: node tools/new-app.mjs <slug> "<Name>" "<#rrggbb>" "<emoji>"')
  process.exit(1)
}

const root = path.resolve(import.meta.dirname, '..')
const file = (name) => path.join(root, name)
const edit = (name, change) => writeFileSync(file(name), change(readFileSync(file(name), 'utf8')))

// Identity
const brand = JSON.parse(readFileSync(file('brand.json'), 'utf8'))
Object.assign(brand, {
  name,
  slug,
  scheme: slug,
  package: `com.khanhduc.${slug.replace(/[^a-z0-9]/g, '')}`,
  color,
  emoji,
})
writeFileSync(file('brand.json'), `${JSON.stringify(brand, null, 2)}\n`)
edit('package.json', (text) => text.replace(/"name": "[^"]*"/, `"name": "${slug}"`))

// Theme: the brand color becomes the primary color (a lighter tint in dark mode)
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const light = rgb(color)
const dark = light.map((v) => Math.round(v + (255 - v) * 0.15))
const triplet = (values) => values.join(' ')
for (const target of ['src/lib/theme/palette.ts', 'src/global.css']) {
  edit(target, (text) => {
    let seen = 0
    return text.replace(
      /((?:primary|ring)['"]?:\s*['"]?|--(?:primary|ring):\s*)\d+ \d+ \d+/g,
      (match, prefix) => {
        // light scheme comes first in both files, then dark
        const scheme = seen++ < 2 ? light : dark
        return `${prefix}${triplet(scheme)}`
      },
    )
  })
}

// Default artwork: a sparkle on the Wellbits face card, drawn here so no emoji font
// (whose glyphs are licensed) ends up in the icon. Replace it with the app's own drawing.
writeFileSync(
  file('assets/brand/art.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <circle cx="100" cy="104" r="70" fill="#fff"/>
  <path d="M100 52l9 26 26 9-26 9-9 26-9-26-26-9 26-9z" fill="${color}"/>
  <path d="M138 50l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#FFC857"/>
  <g transform="translate(100 150)"><circle cx="-11" cy="-2" r="4.5" fill="#4A2E22"/><circle cx="11" cy="-2" r="4.5" fill="#4A2E22"/><path d="M-7 6q7 7 14 0" stroke="#4A2E22" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-19" cy="5" r="4.5" fill="#FFB3A7"/><circle cx="19" cy="5" r="4.5" fill="#FFB3A7"/></g>
</svg>
`,
)

execFileSync('node', [file('tools/theme.mjs')], { stdio: 'inherit' })
execFileSync('node', [file('tools/icons.mjs')], { stdio: 'inherit' })
execFileSync('node', [file('tools/legal.mjs')], { stdio: 'inherit' })
console.info(`\n${name} is ready. Next:
  1. npx eas-cli@latest init   (creates the EAS project; put its id in .env.* EAS_PROJECT_ID)
  2. Replace src/app/(app)/index.tsx with the app's main feature
  3. Draw assets/brand/art.svg, then: node tools/icons.mjs`)
