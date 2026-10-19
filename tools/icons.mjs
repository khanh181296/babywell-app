// Wellbits icon kit: draws every icon, splash and store image from one artwork.
// Artwork: assets/brand/art.svg, a 200×200 drawing on a transparent background
// (the app's object with the shared Wellbits face). The background color comes from brand.json.
// Usage: node tools/icons.mjs   (needs Google Chrome; renders headless, nothing is installed)
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const brand = JSON.parse(readFileSync(path.join(root, 'brand.json'), 'utf8'))
const art = readFileSync(path.join(root, 'assets/brand/art.svg'), 'utf8')
  .replace(/<\?xml[^>]*>/, '')
  .replace(/<svg[^>]*>/, '')
  .replace(/<\/svg>\s*$/, '')
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const work = mkdtempSync(path.join(tmpdir(), 'wellbits-icons-'))

/** `scale` is the share of the canvas the artwork fills */
const svg = (w, h, { scale, bg, dx = 0, extra = '' }) => {
  const size = Math.min(w, h) * scale
  const s = size / 200
  return `<!doctype html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${
    bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''
  }<g transform="translate(${(w - size) / 2 + dx} ${(h - size) / 2}) scale(${s})">${art}</g>${extra}</svg></body>`
}

const outputs = {
  'assets/images/icon.png': [1024, 1024, { scale: 0.86, bg: brand.color }],
  'assets/images/android-icon-foreground.png': [1024, 1024, { scale: 0.6 }],
  'assets/images/android-icon-background.png': [1024, 1024, { scale: 0, bg: brand.color }],
  'assets/images/splash-icon.png': [1024, 1024, { scale: 0.9 }],
  'assets/store/play-icon-512.png': [512, 512, { scale: 0.86, bg: brand.color }],
  'assets/store/feature-graphic.png': [
    1024,
    500,
    {
      scale: 0.86,
      bg: brand.color,
      dx: -250,
      extra: `<text x="560" y="270" font-family="Arial Rounded MT Bold,Arial" font-weight="800" font-size="96" fill="#fff">${brand.name}</text>`,
    },
  ],
}

try {
  for (const [file, [w, h, options]] of Object.entries(outputs)) {
    const html = path.join(work, 'page.html')
    writeFileSync(html, svg(w, h, options))
    execFileSync(
      chrome,
      [
        '--headless=new',
        `--user-data-dir=${path.join(work, 'profile')}`,
        '--hide-scrollbars',
        '--default-background-color=00000000',
        `--window-size=${w},${h}`,
        `--screenshot=${path.join(root, file)}`,
        `file://${html}`,
      ],
      { stdio: 'ignore' },
    )
  }
  // Android 13+ themed icons use a single-color silhouette of the artwork
  const mono = svg(1024, 1024, { scale: 0.6 }).replace(
    '<g transform',
    '<filter id="m"><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"/></filter><g filter="url(#m)" transform',
  )
  writeFileSync(path.join(work, 'mono.html'), mono)
  execFileSync(
    chrome,
    [
      '--headless=new',
      `--user-data-dir=${path.join(work, 'profile')}`,
      '--hide-scrollbars',
      '--default-background-color=00000000',
      '--window-size=1024,1024',
      `--screenshot=${path.join(root, 'assets/images/android-icon-monochrome.png')}`,
      `file://${path.join(work, 'mono.html')}`,
    ],
    { stdio: 'ignore' },
  )
  execFileSync(
    'sips',
    [
      '-Z',
      '48',
      path.join(root, 'assets/images/icon.png'),
      '--out',
      path.join(root, 'assets/images/favicon.png'),
    ],
    { stdio: 'ignore' },
  )
  console.info(`Drew ${Object.keys(outputs).length + 2} images for ${brand.name}`)
} finally {
  rmSync(work, { recursive: true, force: true })
}
