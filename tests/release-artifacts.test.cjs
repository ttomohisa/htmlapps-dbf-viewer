function expandAboutSource() {
  const script = "$t=[IO.File]::ReadAllText((Join-Path $PWD 'src/index.template.html'));" +
    "$s=& ./scripts/expand-app-info.ps1 -Template $t;" +
    "[Console]::Write([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($s)))";
  const bytes = require('node:child_process').execFileSync('pwsh', ['-NoProfile','-Command',script],
    {cwd: root, encoding:'utf8', maxBuffer: 12 * 1024 * 1024});
  return Buffer.from(bytes, 'base64').toString('utf8');
}

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const vm = require('node:vm');
const root = path.join(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
function normalizeAboutBuild(value) {
  return value.replace(/ data-built="\d{4}-\d\d-\d\d \d\d:\d\d UTC" data-revision="(?:[a-f0-9]{40})?"/g, ' data-built="BUILD_TIME" data-revision=""')
    .replace(/(https:\/\/github\.com\/ttomohisa\/htmlapps-dbf-viewer)\/tree\/[0-9a-f]{40}(?=["<])/g, '$1')
    .replace(/(<span data-bk-en>Built<\/span><\/dt><dd(?: id="builtAt")?>)\d{4}-\d\d-\d\d \d\d:\d\d UTC<\/dd>/g, '$1BUILD_TIME</dd>');
}

const normalize = text => normalizeAboutBuild(text).replace(/\r\n/g,'\n').replace(/"generatedAtUtc"\s*:\s*"[^"]+"/g,'"generatedAtUtc":"BUILD_TIME"');

test('current release references in the spec and both READMEs match app.config.json', () => {
  const version = 'v' + JSON.parse(read('app.config.json')).version;
  assert.ok(read('APP_SPEC.md').includes('**Version:** ' + version));
  for (const file of ['README.md', 'README.ja.md']) {
    assert.equal(read(file).match(/DBF Viewer (v\d+\.\d+\.\d+)/)?.[1], version, file);
  }
});

test('generated release carries the current editable source',()=>{
  const template = text => normalize(text).replace(/const (APP_CONFIG|BUILD_MANIFEST|assetBundle) = [\s\S]*?;\n/g, 'const $1 = BUILD_VALUE;\n');
  assert.equal(template(read('dist/index.html')),template(expandAboutSource()));
});
test('root distribution matches the freshly generated readable release',()=>{
  assert.equal(normalize(read('dbf-viewer.html')),normalize(read('dist/index.html')));
});
test('self-extract release restores the readable release byte for byte',()=>{
  const wrapper=read('dist/index.self-extract.html');
  const payload=wrapper.match(/<script id="self-extract-payload"[^>]*>([\s\S]*?)<\/script>/)[1];
  assert.deepEqual(zlib.gunzipSync(Buffer.from(payload,'base64')),fs.readFileSync(path.join(root,'dist/index.html')));
  assert.match(wrapper,/DecompressionStream/);
});
test('all inline release scripts parse and no new runtime dependency is introduced',()=>{
  for(const file of ['dist/index.html','dbf-viewer.html','dist/index.self-extract.html']) {
    const html=read(file);assert.match(html,/connect-src 'none'/);
    for(const [,attrs,script] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
      if(/type="(?:application\/json|application\/octet-stream)"/.test(attrs)) continue;
      new vm.Script(script,{filename:file});
    }
  }
  assert.deepEqual(JSON.parse(read('dependencies.json')).dependencies,[]);
});
