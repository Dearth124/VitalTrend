// Builds the web version of the app into docs/app, which GitHub Pages serves at
// https://dearth124.github.io/VitalTrend/app/
// Run it with:  npm run build:site   then commit and push.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'docs', 'app');

fs.rmSync(out, { recursive: true, force: true }); // docs/app holds only generated files
execFileSync(
  process.execPath,
  [path.join(root, 'node_modules', 'expo', 'bin', 'cli'), 'export', '--platform', 'web', '--output-dir', out],
  // WEB_BASE_URL is read by app.config.ts: the app lives in a sub-folder of the site.
  { cwd: root, stdio: 'inherit', env: { ...process.env, CI: '1', WEB_BASE_URL: '/VitalTrend/app' } },
);
console.log('Built docs/app. Commit and push to publish it.');
