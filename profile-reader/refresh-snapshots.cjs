// Run: node profile-reader/refresh-snapshots.cjs
// Updates only the embedded snapshots; original settings files are read-only.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const target = path.join(__dirname, 'index.html');
let html = fs.readFileSync(target, 'utf8');
for (const [id, filename] of [
  ['supplied', 'CNC 26-12-12.xml'],
  ['supplied-fixtures', 'fixtures.dat'],
  ['supplied-tools', 'tools3.dat'],
]) {
  let bytes = fs.readFileSync(path.join(root, 'settings', filename));
  if (id === 'supplied') {
    const text = bytes.toString('utf8');
    const start = text.indexOf('<profile>');
    const end = text.lastIndexOf('</profile>');
    if (start < 0 || end < start) throw Error('Missing complete profile element');
    bytes = Buffer.from(text.slice(start, end + 10));
  }
  const pattern = new RegExp('(<script id="' + id + '" type="application/octet-stream">)[\\s\\S]*?(</script>)');
  if (!pattern.test(html)) throw Error('Missing embedded slot: ' + id);
  html = html.replace(pattern, (_, before, after) => before + bytes.toString('base64') + after);
}
fs.writeFileSync(target, html);
console.log('Refreshed XML, fixture, and tool snapshots from settings/.');
