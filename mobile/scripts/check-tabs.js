// Alt menüde yalnız 6 sekme olmalı. (app) altındaki her ekran _layout.tsx'te ya bu 6 sekmeden biri
// ya da href: null olmalı; listelenmeyen ekran Expo Router'da kendiliğinden yeni sekme olur.
const fs = require('fs');
const path = require('path');

const TABS = ['dashboard', 'words', 'game', 'leaderboard', 'schedule', 'profile'];
const dir = path.join(__dirname, '..', 'src', 'app', '(app)');
const layout = fs.readFileSync(path.join(dir, '_layout.tsx'), 'utf8');

const screens = fs
  .readdirSync(dir, { withFileTypes: true })
  .filter((e) => e.isDirectory() || (/\.tsx?$/.test(e.name) && !e.name.startsWith('_')))
  .map((e) => e.name.replace(/\.tsx?$/, ''));

const bad = screens.filter(
  (name) => !TABS.includes(name) && !layout.includes(`<Tabs.Screen name="${name}" options={{ href: null`),
);

if (bad.length) {
  console.error(`Alt menüde fazladan sekme açacak ekran(lar): ${bad.join(', ')}. _layout.tsx'e href: null ile ekleyin.`);
  process.exit(1);
}
console.log(`Alt menü tamam: ${TABS.length} sekme, ${screens.length - TABS.length} gizli ekran.`);
