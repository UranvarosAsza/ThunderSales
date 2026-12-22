// Build-idejű generálás: a War Thunder kliens nagy units.csv-jéből (src/assets/units.csv)
// egy kompakt JSON készül a public/units.json fájlba, csak a járműnevekkel (angol + magyar).
//
// Futás: npm run build / npm run dev előtt automatikusan (prebuild / predev hook).
// Kimenet formátuma: { "<id>": { "en": "...", "hu": "..." }, ... }

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Papa from 'papaparse'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcPath = path.join(root, 'src', 'assets', 'units.csv')
const outPath = path.join(root, 'public', 'units.json')

const csvText = readFileSync(srcPath, 'utf8')
const { data } = Papa.parse(csvText, {
  delimiter: ';',
  quoteChar: '"',
  escapeChar: '"',
  header: true,
  skipEmptyLines: true
})

const names = {}
for (const row of data) {
  const id = row['<ID|readonly|noverify>']
  // Csak a járműneveket: a "_shop" (hosszú) és a "_0" (rövid) változat
  if (!id || !(id.endsWith('_shop') || id.endsWith('_0'))) continue

  names[id] = {
    en: row['<English>'] || '',
    hu: row['<Hungarian>'] || ''
  }
}

mkdirSync(path.dirname(outPath), { recursive: true })
writeFileSync(outPath, JSON.stringify(names))

console.log(`units.json: ${Object.keys(names).length} bejegyzés -> public/units.json`)
