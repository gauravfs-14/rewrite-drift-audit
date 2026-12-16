// Runs before dev and build. Reads the top-level repo folders (the single source
// of truth), writes a file manifest for the Data section, and copies the paper
// PDF and figure exports into public/ so the links resolve on Pages.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const site = join(here, '..')
const repo = join(site, '..')

const sizeLabel = (bytes) =>
  bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} kB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`

const manifest = {}
for (const folder of ['data', 'figures', 'paper', 'scripts']) {
  const dir = join(repo, folder)
  if (!existsSync(dir)) continue
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name)
    if (!statSync(full).isFile()) continue
    manifest[`${folder}/${name}`] = sizeLabel(statSync(full).size)
  }
}
mkdirSync(join(site, 'src', 'generated'), { recursive: true })
writeFileSync(join(site, 'src', 'generated', 'files.json'), JSON.stringify(manifest, null, 2) + '\n')

const pub = join(site, 'public')
mkdirSync(join(pub, 'figures'), { recursive: true })
cpSync(join(repo, 'paper', 'paper.pdf'), join(pub, 'paper.pdf'))
for (const name of readdirSync(join(repo, 'figures'))) {
  if (/\.(svg|png)$/.test(name)) cpSync(join(repo, 'figures', name), join(pub, 'figures', name))
}
console.log(`prepare-data: ${Object.keys(manifest).length} files listed`)
