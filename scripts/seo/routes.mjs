// SEO programmatique — trajets (vague 1) et vraies distances routières.
// 1. Choisit les paires de villes (demande réelle des devis SECOTO par
//    département + taille des villes + distance).
// 2. Calcule chaque itinéraire avec OSRM (moteur de routage utilisé en secours
//    par l'app) : distance, durée, autoroutes, km à péage, villes longées.
// Les résultats sont mis en cache dans src/_data/seo/routes.json : un trajet
// déjà calculé n'est jamais recalculé (relancer = compléter).
// Usage : node scripts/seo/routes.mjs
import { readFile, writeFile } from "node:fs/promises";

const villes = JSON.parse(await readFile("src/_data/seo/villes.json", "utf8"));
const FICHIER = "src/_data/seo/routes.json";
let cache = {};
try { cache = JSON.parse(await readFile(FICHIER, "utf8")); } catch {}

// Demande réelle : devis SECOTO des 12 derniers mois (départ + arrivée) par
// département, relevés le 01/12/2026 (300 devis). Sert seulement à classer.
const DEMANDE = { "75": 48, "92": 35, "13": 43, "06": 39, "33": 24, "83": 22, "78": 22, "69": 11, "67": 17, "93": 16,
  "12": 10, "16": 10, "25": 14, "34": 13, "52": 8, "59": 10, "57": 9, "95": 10, "94": 9, "77": 10, "31": 8, "60": 9,
  "73": 5, "64": 4, "91": 8, "14": 4, "72": 5, "28": 5, "79": 5, "87": 4, "40": 4, "84": 3 };

const rad = (x) => (x * Math.PI) / 180;
export function volOiseau(a, b) {
  const R = 6371, dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const paris = villes.find((v) => v.slug === "paris");
const grandes = villes.filter((v) => !v.idf);
const poids = (v) => Math.sqrt(v.population) * (1 + (DEMANDE[v.departement] || 0) / 10);

// Paires entre grandes villes : pour chaque ville, ses 8 meilleures
// destinations (gravité), entre 80 et 1 150 km de route estimée.
const paires = new Map();
for (const a of grandes) {
  const cand = grandes.filter((b) => b !== a).map((b) => {
    const est = volOiseau(a, b) * 1.25;
    return { b, est, score: (poids(a) * poids(b)) / Math.max(est, 150) };
  }).filter((x) => x.est >= 80 && x.est <= 1150).sort((x, y) => y.score - x.score).slice(0, 8);
  for (const { b } of cand) {
    const [p, q] = [a, b].sort((x, y) => poids(y) - poids(x) || x.slug.localeCompare(y.slug));
    paires.set(`${p.slug}|${q.slug}`, [p, q]);
  }
}
// Paris ↔ chaque grande ville.
for (const v of grandes) paires.set(`paris|${v.slug}`, [paris, v]);
// Villes d'Île-de-France → grandes destinations (tableaux des pages ville).
const DEST_IDF = ["lyon", "marseille", "bordeaux", "nice", "lille", "toulouse", "nantes", "strasbourg", "rennes", "montpellier"];
for (const v of villes.filter((x) => x.idf && x.slug !== "paris"))
  for (const d of DEST_IDF) paires.set(`${v.slug}|${d}`, [v, villes.find((x) => x.slug === d)]);

console.log(`${paires.size} itinéraires à connaître, ${Object.keys(cache).length} déjà en cache`);

const proches = (coords, a, b) => {
  const out = [];
  for (const v of grandes.concat([paris])) {
    if (v === a || v === b) continue;
    let best = Infinity, idx = -1;
    coords.forEach(([lng, lat], i) => { const d = volOiseau({ lat, lng }, v); if (d < best) { best = d; idx = i; } });
    if (best <= 12) out.push({ slug: v.slug, i: idx });
  }
  return out.sort((x, y) => x.i - y.i).map((x) => x.slug);
};

async function itineraire(a, b) {
  const url = `https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=simplified&geometries=geojson&steps=true`;
  for (let essai = 1; essai <= 4; essai++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "site-vitrine-build" } });
      if (r.ok) {
        const j = await r.json();
        if (j.code === "Ok") return j.routes[0];
      }
    } catch {}
    await new Promise((res) => setTimeout(res, 2000 * essai));
  }
  throw new Error(`OSRM indisponible pour ${a.nom} → ${b.nom}`);
}

let n = 0;
for (const [cle, [a, b]] of paires) {
  if (cache[cle]) continue;
  const r = await itineraire(a, b);
  const parRef = new Map();
  let peage = 0;
  for (const s of r.legs[0].steps) {
    if ((s.intersections || []).some((i) => (i.classes || []).includes("toll"))) peage += s.distance;
    for (const ref of String(s.ref || "").split(";").map((x) => x.trim().replace(/\s+/g, ""))) {
      const m = ref.match(/^A\d+$/);
      if (m) parRef.set(ref, (parRef.get(ref) || 0) + s.distance);
    }
  }
  cache[cle] = {
    de: a.slug, vers: b.slug,
    km: Math.round(r.distance / 1000),
    minutes: Math.round(r.duration / 60),
    autoroutes: [...parRef].filter(([, d]) => d >= 15000).map(([ref]) => ref.replace(/^A/, "A")),
    kmPeage: Math.round(peage / 1000),
    longe: proches(r.geometry.coordinates, a, b),
    source: "OSRM (OpenStreetMap)",
    calculeLe: new Date().toISOString().slice(0, 10),
  };
  n++;
  if (n % 25 === 0) { await writeFile(FICHIER, JSON.stringify(cache) + "\n"); console.log(`${n} calculés…`); }
  await new Promise((res) => setTimeout(res, 1100));
}
const tri = Object.fromEntries(Object.entries(cache).sort(([x], [y]) => x.localeCompare(y)));
await writeFile(FICHIER, JSON.stringify(tri, null, 0).replace(/\},"/g, '},\n"') + "\n");
console.log(`Terminé : ${n} nouveaux, ${Object.keys(tri).length} au total`);
