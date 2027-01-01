// Builds the web version of the app into docs/, which GitHub Pages serves at
// https://dearth124.github.io/VitalTrend/
// Run it with:  npm run build:site   then commit and push.
// Hand-written pages in docs/ (about.html, privacy.html, 404.html, img/) are kept.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.join(__dirname, '..');
const docs = path.join(root, 'docs');
const GENERATED = ['_expo', 'assets', 'index.html', 'favicon.ico', 'metadata.json'];

// Build in a temporary folder first, so a failed build never breaks the site.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vitaltrend-site-'));
execFileSync(
  process.execPath,
  [path.join(root, 'node_modules', 'expo', 'bin', 'cli'), 'export', '--platform', 'web', '--output-dir', tmp],
  // WEB_BASE_URL is read by app.config.ts: the site lives under /VitalTrend.
  { cwd: root, stdio: 'inherit', env: { ...process.env, CI: '1', WEB_BASE_URL: '/VitalTrend' } },
);

const unexpected = fs.readdirSync(tmp).filter((name) => !GENERATED.includes(name));
if (unexpected.length > 0) throw new Error(`Unexpected build output: ${unexpected.join(', ')}`);
for (const name of GENERATED) {
  fs.rmSync(path.join(docs, name), { recursive: true, force: true });
  if (fs.existsSync(path.join(tmp, name))) fs.cpSync(path.join(tmp, name), path.join(docs, name), { recursive: true });
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log('Built the web app into docs/. Commit and push to publish it.');
