// Ajoute ?v=<horodatage> aux CSS/JS des pages : à lancer avant de publier, pour que les navigateurs
// ne mélangent pas anciens et nouveaux fichiers.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const version = new Date().toISOString().replace(/\D/g, "").slice(0, 12);
let count = 0;
for (const file of fs.readdirSync(root).filter((f) => f.endsWith(".html"))) {
  const full = path.join(root, file);
  const html = fs.readFileSync(full, "utf8");
  const next = html.replace(/((?:src|href)="\.\/assets\/[^"?]+\.(?:js|css))(?:\?v=\d+)?"/g, `$1?v=${version}"`);
  if (next !== html) {
    fs.writeFileSync(full, next);
    count++;
  }
}
console.log(`Version ${version} appliquée à ${count} pages.`);
