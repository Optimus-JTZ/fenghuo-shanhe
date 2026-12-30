'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const { Readable } = require('node:stream')
const { pathToFileURL } = require('node:url')
const esbuild = require('esbuild')
const pkg = require('./package.json')

const root = __dirname
const assets = path.resolve(process.env.SIHANG_ASSET_DIR || path.join(root, 'assets'))
const output = path.resolve(process.env.SIHANG_OUTPUT_DIR || path.join(root, 'dist', 'Windows-x64'))
const runtime = path.resolve(process.env.SIHANG_ELECTRON_DIR || path.join(root, 'node_modules', 'electron', 'dist'))
const read = name => fs.readFileSync(path.join(root, name), 'utf8')
const sha256 = data => createHash('sha256').update(data).digest('hex')

// Only the files listed in the published manifest are part of the game.
// Keep their order stable when constructing the two renderer tables.
function renderer(media) {
  const library = ext => Object.fromEntries(media
    .filter(f => !f.startsWith('plate16_') && ext.test(f) && !['cover.png', 'title.png'].includes(f))
    .map(f => [path.parse(f).name, 'assets/' + f]))
  const scans = library(/\.(jpg|png|mesh)$/)
  const sounds = library(/\.mp3$/)
  const bundle = esbuild.buildSync({
    // Keep the renderer byte-identical even if the checkout is inside a different workspace.
    tsconfigRaw: { compilerOptions: { alwaysStrict: true } },
    absWorkingDir: root,
    entryPoints: ['src/main.js'], bundle: true, write: false, format: 'iife',
    target: 'es2020', charset: 'utf8', minify: true, legalComments: 'inline',
    define: { __QA__: 'false' }
  })
  const css = ['game.css', 'typography.css', 'chapters09.css'].map(f => read('src/' + f)).join('\n')
    .replace('__COVER__', 'assets/cover.png')
    .replace('__MARK__', 'assets/title.png')
    .replace(/__FONT_(\w+)__/g, (_, name) => 'assets/' + name + '.ttf')
  return {
    'index.html': read('src/index.html').replace('/*STYLE*/', () => css)
      .replace('<script>/*GAME*/</script>', '<script src="game.js"></script>'),
    'package.json': JSON.stringify({ name: pkg.name, productName: '烽火山河', version: pkg.version, main: 'desktop.cjs' }),
    'window.cjs': read('src/window.cjs'),
    'desktop.cjs': read('src/desktop.cjs'),
    'game.js': 'window.SCANS=' + JSON.stringify(scans) + ';window.SOUNDS=' + JSON.stringify(sounds) + ';\n' +
      bundle.outputFiles[0].text
  }
}

async function main() {
  if (fs.existsSync(output) && fs.readdirSync(output).length) {
    throw Error('Output must be empty. Choose a new SIHANG_OUTPUT_DIR: ' + output)
  }
  const { files } = require('./assets-manifest.json')
  const media = Object.keys(files)
  const entries = [{ type: 'directory', path: 'assets', unpacked: false }]
  const expected = new Map()
  function append(name, stat, streamGenerator, digest) {
    expected.set(name, digest)
    entries.push({ type: 'file', path: name, unpacked: false, stat, streamGenerator })
  }
  for (const [name, source] of Object.entries(renderer(media))) {
    const bytes = Buffer.from(source)
    append(name, { size: bytes.length, mode: 0o644 }, () => Readable.from([bytes]), sha256(bytes))
  }
  for (const name of media) {
    if (!/^[a-zA-Z0-9_]+\.(?:mp3|png|jpg|mesh|ttf)$/.test(name)) throw Error('Invalid asset name: ' + name)
    const file = path.join(assets, name)
    const stat = fs.statSync(file, { throwIfNoEntry: false })
    if (!stat?.isFile() || stat.size !== files[name].bytes) {
      throw Error('Missing or incomplete asset: ' + name + '. Run npm run assets or set SIHANG_ASSET_DIR.')
    }
    append('assets/' + name, stat, () => fs.createReadStream(file), files[name].sha256)
  }
  const version = fs.readFileSync(path.join(runtime, 'version'), 'utf8').trim()
  if (version !== pkg.devDependencies.electron || !fs.existsSync(path.join(runtime, 'electron.exe'))) {
    throw Error('Expected Electron ' + pkg.devDependencies.electron + ' for Windows x64 in ' + runtime)
  }
  const asar = await import(process.env.SIHANG_ASAR_PATH
    ? pathToFileURL(path.resolve(process.env.SIHANG_ASAR_PATH)).href
    : '@electron/asar')
  const copies = []
  for (const name of [
    'electron.exe', 'LICENSE', 'LICENSES.chromium.html', 'version',
    'chrome_100_percent.pak', 'chrome_200_percent.pak', 'd3dcompiler_47.dll',
    'dxcompiler.dll', 'dxil.dll', 'ffmpeg.dll', 'icudtl.dat', 'libEGL.dll', 'libGLESv2.dll',
    'resources.pak', 'snapshot_blob.bin', 'v8_context_snapshot.bin',
    'vk_swiftshader.dll', 'vk_swiftshader_icd.json', 'vulkan-1.dll',
    'locales/zh-CN.pak', 'locales/zh-TW.pak', 'locales/en-US.pak'
  ]) {
    const dest = name === 'electron.exe' ? '烽火山河.exe' : name === 'LICENSE' ? 'LICENSE-electron.txt' : name
    copies.push([path.join(runtime, name), dest])
  }
  for (const name of ['LICENSE', 'THIRD_PARTY.md', '先读我.txt']) copies.push([path.join(root, name), name])
  for (const name of fs.readdirSync(path.join(root, 'vendor')).filter(f => f.startsWith('LICENSE-'))) {
    copies.push([path.join(root, 'vendor', name), name])
  }
  for (const [file] of copies) fs.accessSync(file, fs.constants.R_OK)
  // Reserve new directories so an interrupted build cannot overwrite an existing game.
  fs.mkdirSync(output, { recursive: true })
  fs.mkdirSync(path.join(output, 'locales'))
  fs.mkdirSync(path.join(output, 'resources'))
  const archive = path.join(output, 'resources', 'app.asar')
  await asar.createPackageFromStreams(archive, entries)
  for (const [name, digest] of expected) {
    if (sha256(asar.extractFile(archive, name)) !== digest) throw Error('ASAR checksum mismatch: ' + name)
  }
  for (const [file, name] of copies) fs.copyFileSync(file, path.join(output, name), fs.constants.COPYFILE_EXCL)
  console.log('Verified ' + expected.size + ' packaged files. ' + path.join(output, '烽火山河.exe'))
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
