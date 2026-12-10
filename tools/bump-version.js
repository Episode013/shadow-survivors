// Tek komutla tum surum dosyalarini gunceller: node tools/bump-version.js 2.1.0
const fs = require('fs');
const path = require('path');

const arg = process.argv[2];
const root = path.join(__dirname, '..');
const pkgPath = path.join(root, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

let newVer = arg;
if (arg === 'patch' || arg === 'minor' || arg === 'major') {
  const [maj, min, pat] = pkg.version.split('.').map(Number);
  if (arg === 'patch') newVer = `${maj}.${min}.${pat + 1}`;
  else if (arg === 'minor') newVer = `${maj}.${min + 1}.0`;
  else newVer = `${maj + 1}.0.0`;
}

if (!newVer || !/^\d+\.\d+\.\d+$/.test(newVer)) {
  console.error('Kullanim: npm run bump -- patch | minor | major | 2.3.1');
  process.exit(1);
}

// 1. package.json
pkg.version = newVer;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

// 2. www/sw.js
const swPath = path.join(root, 'www', 'sw.js');
let sw = fs.readFileSync(swPath, 'utf8');
sw = sw.replace(/const CACHE_NAME = 'shadow-survivors-v[^']+';/, `const CACHE_NAME = 'shadow-survivors-v${newVer}';`);
fs.writeFileSync(swPath, sw);

// 3. www/version.json
const verPath = path.join(root, 'www', 'version.json');
const verObj = fs.existsSync(verPath) ? JSON.parse(fs.readFileSync(verPath, 'utf8')) : {};
verObj.version = newVer;
verObj.releasedAt = new Date().toISOString().slice(0, 10);
fs.writeFileSync(verPath, JSON.stringify(verObj, null, 2) + '\n');

// 4. www/index.html APP_VERSION
const htmlPath = path.join(root, 'www', 'index.html');
let html = fs.readFileSync(htmlPath, 'utf8');
html = html.replace(/const APP_VERSION = '[^']+';/, `const APP_VERSION = '${newVer}';`);
fs.writeFileSync(htmlPath, html);

// 5. android/app/build.gradle (varsa)
const gradlePath = path.join(root, 'android', 'app', 'build.gradle');
if (fs.existsSync(gradlePath)) {
  let g = fs.readFileSync(gradlePath, 'utf8');
  g = g.replace(/versionCode\s+(\d+)/, (_, n) => `versionCode ${Number(n) + 1}`);
  g = g.replace(/versionName\s+"[^"]+"/, `versionName "${newVer}"`);
  fs.writeFileSync(gradlePath, g);
}

console.log(`Tum dosyalar v${newVer} surumune guncellendi!`);
