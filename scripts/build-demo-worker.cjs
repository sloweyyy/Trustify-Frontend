// CRA only knows the hashed entry files after compilation. Do not cache route chunks,
// API responses, uploads, authenticated pages or the pitch deck.
const fs = require('node:fs');
const crypto = require('node:crypto');
const { files, entrypoints } = require('../build/asset-manifest.json');
const assets = [
  '/?offline',
  ...entrypoints.map((path) => '/' + path),
  ...Object.values(files).filter((path) => path.endsWith('.ttf')),
  '/brand/logo-color.svg',
  '/favicon.svg',
  '/favicon.ico',
  '/manifest.json',
  '/logo192.png',
];
const worker = fs.readFileSync('scripts/demo-worker.js', 'utf8');
const hash = crypto.createHash('sha256').update(worker);
for (const asset of assets)
  hash.update(asset).update(fs.readFileSync(asset === '/?offline' ? 'build/index.html' : 'build' + asset));
fs.writeFileSync(
  'build/demo-sw.js',
  'const CACHE = "trustify-demo-' +
    hash.digest('hex').slice(0, 16) +
    '";\nconst ASSETS = ' +
    JSON.stringify(assets) +
    ';\n' +
    worker,
);
