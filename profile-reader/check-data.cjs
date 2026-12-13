// Run: node profile-reader/check-data.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const source = html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(source);
const context = vm.createContext({TextDecoder});
vm.runInContext(source.slice(source.indexOf('function finiteNumber'), source.indexOf('function binaryView')), context);
function parse(name, file) {
  const bytes = fs.readFileSync(path.join(__dirname, '..', 'settings', file));
  context.buffer = Uint8Array.from(bytes).buffer;
  return vm.runInContext(name + '(buffer)', context);
}
const fixtures = parse('parseFixtures', 'fixtures.dat');
assert.equal(fixtures.length, 254);
assert.equal(fixtures[0].code, 'G54');
assert.equal(fixtures[5].code, 'G59');
assert.equal(fixtures[5].values[0], -2673.51714693);
assert.equal(fixtures[5].values[1], -1216.10790116);
assert.equal(fixtures[5].values[2], -220.294);
assert.equal(fixtures[253].description, 'G59P254');
const tools = parse('parseTools', 'tools3.dat');
assert.equal(tools.length, 255);
assert.equal(tools[0].description, 'Empty');
assert.equal(tools[1].description, '3/16 DEEP Griz Combo');
assert.equal(tools[1].values[2], -248);
assert.equal(tools[2].values[2], -250.5);
assert.equal(tools[3].values[2], -243.4);
assert.equal(tools[4].values[2], -252.9);
context.buffer = new ArrayBuffer(10);
assert.throws(() => vm.runInContext('parseFixtures(buffer)', context), /truncated/);
assert.throws(() => vm.runInContext('parseTools(buffer)', context), /truncated/);
const fixturesBytes = fs.readFileSync(path.join(__dirname, '..', 'settings', 'fixtures.dat'));
context.buffer = Uint8Array.from(fixturesBytes).buffer;
new DataView(context.buffer).setFloat64(0, NaN, true);
assert.throws(() => vm.runInContext('parseFixtures(buffer)', context), /non-finite/);
for (const [id, filename] of [['supplied-fixtures','fixtures.dat'], ['supplied-tools','tools3.dat']]) {
  const embedded = html.match(new RegExp('<script id="' + id + '" type="application/octet-stream">([^<]+)'))[1];
  assert.deepEqual(Buffer.from(embedded, 'base64'), fs.readFileSync(path.join(__dirname, '..', 'settings', filename)));
}
console.log('Validated fixture/tool decoding, numbering, known offsets, malformed files, and embedded snapshots.');
