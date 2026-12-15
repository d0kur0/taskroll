import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { relative } from 'node:path'

const fonts = ['@fontsource-variable/manrope', '@fontsource/russo-one', '@fontsource/press-start-2p']
const licenses = await Promise.all(fonts.map(name => readFile('node_modules/' + name + '/LICENSE', 'utf8')))
await writeFile('dist/font-licenses.txt', licenses.join('\n\n'))

// The worker is generated after Vite hashes all chunks, including fonts.
const files: string[] = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile() && entry.name !== 'sw.js')
  .map(entry => relative('dist', entry.parentPath + '/' + entry.name).replaceAll('\\', '/'))
  .sort()

const template = await readFile('scripts/worker.js.txt', 'utf8')
const hash = createHash('sha256').update(template)
for (const path of files) hash.update(path).update(await readFile('dist/' + path))
const version = hash.digest('hex').slice(0, 16)
await writeFile('dist/sw.js', template
  .replace('__VERSION__', version)
  .replace('__FILES__', JSON.stringify(files)))
