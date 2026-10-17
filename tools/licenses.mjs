// Writes the open-source notices shown in Settings from the app's runtime dependencies.
// Run after changing dependencies: node tools/licenses.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))

const rows = Object.keys(pkg.dependencies)
  .sort()
  .map((name) => {
    const meta = JSON.parse(
      readFileSync(path.join(root, 'node_modules', name, 'package.json'), 'utf8'),
    )
    const license =
      typeof meta.license === 'string' ? meta.license : (meta.license?.type ?? 'See package')
    return { name, version: meta.version, license }
  })

const assets = [
  { name: 'Nunito font', version: '', license: 'OFL-1.1' },
  { name: 'Weather data: MET Norway', version: '', license: 'CC-BY-4.0' },
]

writeFileSync(
  path.join(root, 'src/features/settings/licenses.json'),
  `${JSON.stringify([...assets, ...rows], null, 2)}\n`,
)
console.info(`Wrote ${rows.length + assets.length} notices`)
