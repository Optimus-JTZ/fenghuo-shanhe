'use strict'

// Retrieve the verified Windows bundle without running its executable.
// Extract only assets explicitly named in the source distribution.
const fs = require('node:fs')
const path = require('node:path')
const { createHash, randomUUID } = require('node:crypto')
const { Readable } = require('node:stream')
const { pipeline } = require('node:stream/promises')
const { spawnSync } = require('node:child_process')
const { pathToFileURL } = require('node:url')
const manifest = require('../assets-manifest.json')
const root = path.resolve(__dirname, '..')
const assets = path.resolve(process.env.SIHANG_ASSET_DIR || path.join(root, 'assets'))
const cache = path.resolve(process.env.SIHANG_CACHE_DIR || path.join(root, '.cache'))

async function check(file, spec) {
  const st = fs.statSync(file, { throwIfNoEntry: false })
  if (!st?.isFile() || st.size !== spec.bytes) return false
  const sum = createHash('sha256')
  for await (const data of fs.createReadStream(file)) sum.update(data)
  return sum.digest('hex') === spec.sha256
}

async function prepareArchive(input) {
  if (input && path.extname(input).toLowerCase() === '.asar') {
    if (!(await check(input, manifest.asar))) throw Error('Not the published 0.33 ASAR. Your file was left unchanged.')
    return input
  }
  fs.mkdirSync(cache, { recursive: true })
  const dest = path.join(cache, manifest.asar.sha256 + '.asar')
  if (!input && await check(dest, manifest.asar)) return dest
  const zip = input || path.join(cache, manifest.archive.sha256 + '.zip')
  if (!(await check(zip, manifest.archive))) {
    if (input) throw Error('Wrong ZIP or incomplete download. Your file was left unchanged.')
    const part = zip + '.' + randomUUID() + '.partial'
    console.log('Downloading ' + manifest.archive.url)
    const res = await fetch(manifest.archive.url)
    if (!res.ok || !res.body) throw Error('Download failed with HTTP ' + res.status)
    await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(part, { flags: 'wx' }))
    if (!(await check(part, manifest.archive))) throw Error('ZIP integrity check failed')
    fs.renameSync(part, zip)
  }

  // Do not unpack paths supplied by the archive. Write one known entry
  // to our own cache, then validate its digest before asking ASAR to read it.
  const part = dest + '.' + randomUUID() + '.partial'
  let result
  if (process.platform === 'win32') {
    const code = [
      "$ErrorActionPreference='Stop'",
      'Add-Type -AssemblyName System.IO.Compression.FileSystem',
      '$z=[System.IO.Compression.ZipFile]::OpenRead($env:FH_ZIP)',
      'try { $entry=$z.GetEntry($env:FH_ENTRY); if(!$entry){throw "ASAR entry missing"}; [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$env:FH_OUT,$false) } finally { $z.Dispose() }'
    ].join('; ')
    result = spawnSync('powershell.exe', ['-NoProfile','-NonInteractive','-Command',code], {
      env: { ...process.env, FH_ZIP: zip, FH_ENTRY: manifest.asar.entry, FH_OUT: part },
      windowsHide: true, stdio: 'inherit'
    })
  } else {
    const fd = fs.openSync(part, 'wx')
    try {
      result = spawnSync('unzip', ['-p', zip, manifest.asar.entry], { stdio: ['ignore',fd,'inherit'] })
    } finally { fs.closeSync(fd) }
  }
  if (result.error) throw result.error
  if (result.status !== 0 || !(await check(part, manifest.asar))) throw Error('ASAR extraction or integrity check failed')
  fs.renameSync(part, dest)
  return dest
}

async function main() {
  const input = process.argv[2] && path.resolve(process.argv[2])
  const missing = []
  for (const [name, spec] of Object.entries(manifest.files)) {
    if (!/^[a-zA-Z0-9_]+\.(?:mp3|png|jpg|mesh|ttf)$/.test(name)) throw Error('Unsafe asset filename')
    const file = path.join(assets, name)
    if (!fs.existsSync(file)) missing.push(name)
    else if (!(await check(file, spec))) throw Error('Local file differs from manifest, refusing to replace ' + file)
  }
  if (missing.length) {
    const archive = await prepareArchive(input)
    const asar = await import(process.env.SIHANG_ASAR_PATH
      ? pathToFileURL(path.resolve(process.env.SIHANG_ASAR_PATH)).href
      : '@electron/asar')
    fs.mkdirSync(assets, {recursive:true})
    for (const name of missing) {
      const data = asar.extractFile(archive, 'assets/' + name)
      const spec = manifest.files[name]
      if (spec.bytes !== data.length || createHash('sha256').update(data).digest('hex') !== spec.sha256)
        throw Error('Asset integrity check failed for ' + name)
      fs.writeFileSync(path.join(assets, name), data, { flag: 'wx' })
    }
  }
  console.log('Verified ' + Object.keys(manifest.files).length + ' assets in ' + assets)
}

main().catch(e => { console.error(e.message); process.exitCode = 1 })
