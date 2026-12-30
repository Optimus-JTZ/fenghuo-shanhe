'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const esbuild = require('esbuild')
const manifest = require('../assets-manifest.json')
const root = path.resolve(__dirname,'..')
process.chdir(root)
assert.equal(require('../package.json').version, manifest.version)
assert.equal(Object.keys(manifest.files).length, 276)
for (const [name, meta] of Object.entries(manifest.files)) {
  assert.match(name, /^[A-Za-z0-9_]+\.(?:png|jpg|mp3|mesh|ttf)$/)
  assert.match(meta.sha256, /^[a-f0-9]{64}$/)
  assert.ok(Number.isSafeInteger(meta.bytes) && meta.bytes > 0)
}
for (const n of ['desktop.cjs','window.cjs','index.html','game.css','typography.css','chapters09.css']) {
  assert.ok(fs.statSync(path.join(root,'src',n)).isFile())
}
const options = {tsconfigRaw:{compilerOptions:{alwaysStrict:true}},bundle:true,write:false,format:'iife',target:'es2020',define:{__QA__:'false'},logLevel:'silent'}
const output = esbuild.buildSync({...options,entryPoints:['src/main.js']})
assert.ok(output.outputFiles[0].contents.length > 0)
const code = esbuild.buildSync({...options,globalName:'game',stdin:{
  resolveDir: root, contents: "export {fronts16} from './src/chapters16.js';export {still27} from './src/plates27.js'"
}}).outputFiles[0].text
const {fronts16,still27} = new Function(code + '\nreturn game')()
assert.equal(Object.keys(fronts16).length,12)
const seen = new Set()
let actions = 0
for (const [key,front] of Object.entries(fronts16)) {
  for (const [index,ch] of front.chapters.entries()) {
    assert.ok(ch.name && ch.zone && ch.steps.length, key + ' chapter ' + index)
    actions += ch.steps.length
    const file = still27(key,index).slice('assets/'.length)
    assert.ok(manifest.files[file], 'Missing chapter image ' + file)
    assert.ok(!seen.has(file), 'Reused chapter image ' + file)
    seen.add(file)
  }
}
assert.equal(seen.size,110)
assert.ok(manifest.files['plate16_sihang.jpg'])
console.log('OK: renderer bundle, 12 campaign entries, 110 chapter images, ' + actions + ' actions and warehouse cover.')
