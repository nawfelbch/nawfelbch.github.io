// Contrôle qualité des pages SEO générées, sur le site construit (_site).
// Une page n'est publiée que si elle passe TOUS les tests :
//   1. au moins 600 mots de contenu utile (hors menu, pied de page, maillage) ;
//   2. similarité < 60 % avec toute autre page du site (Jaccard sur des
//      séquences de 5 mots, présélection MinHash puis calcul exact) ;
//   3. aucun champ vide, « undefined », « NaN » ou « null » ; distance, durée
//      et prix présents sur les pages trajet ;
//   4. title et meta description uniques sur tout le site ;
//   5. au moins 3 liens internes, et aucune page orpheline.
// Sortie : rapport (rapport-seo.md + rapport-seo.json) et code d'erreur si une
// page échoue. Avec --appliquer, les pages rejetées sont ajoutées à
// src/_data/seo/config.json (rejets) : elles ne sont plus construites.
import { readFile, writeFile, readdir } from "node:fs/promises";
import path from "node:path";
import * as cheerio from "cheerio";

const RACINE = "_site";
const MOTS_MIN = 600;
const SIMILARITE_MAX = 0.6;
const appliquer = process.argv.includes("--appliquer");

async function fichiers(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await fichiers(p)));
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}
const urlDe = (f) => "/" + path.relative(RACINE, f).replace(/index\.html$/, "").replace(/\\/g, "/");

const pages = [];
for (const f of await fichiers(RACINE)) {
  if (f.endsWith("404.html")) continue;
  const $ = cheerio.load(await readFile(f, "utf8"));
  const url = urlDe(f);
  const seo = $("article.seo").length > 0;
  const zone = seo ? $("article.seo").clone() : $("main").clone();
  zone.find(".seo-sim, .seo-maillage, .seo-note, .fil, script, style").remove();
  const texte = zone.text().replace(/\s+/g, " ").trim();
  const liensInternes = new Set();
  $("main a[href^='/']").each((_, a) => { const h = $(a).attr("href").split("#")[0]; if (h !== url) liensInternes.add(h); });
  pages.push({
    url, seo, texte,
    mots: texte.split(" ").filter((m) => /[\p{L}\p{N}]/u.test(m)).length,
    title: $("title").text().trim(),
    description: $('meta[name="description"]').attr("content") || "",
    liens: [...liensInternes],
    html: $("main").html() || "",
    trajet: url.startsWith("/transport-voiture/"),
  });
}

const rejets = new Map();
const rejeter = (url, raison) => { if (!rejets.has(url)) rejets.set(url, []); rejets.get(url).push(raison); };
const seoPages = pages.filter((p) => p.seo);

// 1. Longueur.
// Les pages de navigation (hubs, régions, à propos) ne sont pas des pages
// d'atterrissage : elles sont contrôlées sur tout le reste, pas sur la longueur.
const navigation = (u) => ["/trajets/", "/villes/", "/services/", "/a-propos/", "/avis/", "/guides/"].includes(u) || u.startsWith("/regions/");
for (const p of seoPages) if (!navigation(p.url) && p.mots < MOTS_MIN) rejeter(p.url, `${p.mots} mots (< ${MOTS_MIN})`);

// 3. Champs vides ou invalides.
for (const p of seoPages) {
  if (/\bundefined\b|\bNaN\b|\bnull\b|\[object Object\]/.test(p.texte)) rejeter(p.url, "valeur « undefined / NaN / null » dans le texte");
  if (/<(td|dd|th)[^>]*>\s*<\/\1>/.test(p.html)) rejeter(p.url, "cellule de tableau vide");
  if (/(?<!\d[\s\u00a0\u202f]?)€/.test(p.texte)) rejeter(p.url, "prix sans montant");
  if (p.trajet) {
    if (!/\d[\d\s ]* km/.test(p.texte)) rejeter(p.url, "distance absente");
    if (!/\d+ h( \d{2})?|\d+ min/.test(p.texte)) rejeter(p.url, "durée absente");
    if (!/\d[\d  ]* €/.test(p.texte)) rejeter(p.url, "prix absent");
  }
}

// 4. Unicité des title et descriptions (sur tout le site).
const doublons = (cle) => {
  const vus = new Map();
  for (const p of pages) { const k = p[cle].toLowerCase(); vus.set(k, [...(vus.get(k) || []), p.url]); }
  for (const [k, urls] of vus) if (!k || urls.length > 1) for (const u of urls) if (pages.find((p) => p.url === u)?.seo) rejeter(u, `${cle} ${k ? "en double" : "absent"}${urls.length > 1 ? ` (${urls.filter((x) => x !== u).slice(0, 2).join(", ")})` : ""}`);
};
doublons("title");
doublons("description");

// 5. Maillage : au moins 3 liens internes, aucune page orpheline.
const entrants = new Map(pages.map((p) => [p.url, 0]));
for (const p of pages) for (const l of p.liens) if (entrants.has(l)) entrants.set(l, entrants.get(l) + 1);
for (const p of seoPages) {
  if (p.liens.length < 3) rejeter(p.url, `${p.liens.length} lien(s) interne(s) (< 3)`);
  if (!entrants.get(p.url)) rejeter(p.url, "page orpheline (aucun lien entrant)");
}

// 2. Similarité (Jaccard sur 5-grammes de mots).
function shingles(t) {
  const m = t.toLowerCase().split(/\s+/).filter(Boolean);
  const s = new Set();
  for (let i = 0; i + 5 <= m.length; i++) s.add(m.slice(i, i + 5).join(" "));
  return s;
}
function h32(str, graine) {
  let h = graine >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const NH = 96;
const graines = Array.from({ length: NH }, (_, i) => (2166136261 ^ Math.imul(i + 1, 2654435761)) >>> 0);
const sig = new Map();
const sh = new Map();
for (const p of pages) {
  const s = shingles(p.texte); sh.set(p.url, s);
  const v = new Uint32Array(NH).fill(0xffffffff);
  for (const x of s) for (let i = 0; i < NH; i++) { const h = h32(x, graines[i]); if (h < v[i]) v[i] = h; }
  sig.set(p.url, v);
}
const jaccard = (a, b) => { let inter = 0; const [p, q] = a.size < b.size ? [a, b] : [b, a]; for (const x of p) if (q.has(x)) inter++; return inter / (a.size + b.size - inter || 1); };
const maxSim = new Map();
for (let i = 0; i < pages.length; i++) {
  for (let j = i + 1; j < pages.length; j++) {
    const A = pages[i], B = pages[j];
    if (!A.seo && !B.seo) continue;
    const va = sig.get(A.url), vb = sig.get(B.url);
    let eg = 0; for (let k = 0; k < NH; k++) if (va[k] === vb[k]) eg++;
    if (eg / NH < SIMILARITE_MAX - 0.12) continue;
    const j2 = jaccard(sh.get(A.url), sh.get(B.url));
    for (const [x, y] of [[A, B], [B, A]]) if (!maxSim.has(x.url) || maxSim.get(x.url).v < j2) maxSim.set(x.url, { v: j2, avec: y.url });
  }
}
// Entre deux pages trop proches, on ne rejette que la seconde (ordre d'URL),
// sauf si la première est déjà rejetée pour une autre raison.
const deja = new Set();
for (const p of seoPages) {
  const m = maxSim.get(p.url);
  if (m && m.v >= SIMILARITE_MAX) {
    const autreSeo = pages.find((x) => x.url === m.avec)?.seo;
    if (!autreSeo || deja.has(m.avec) || p.url > m.avec) { rejeter(p.url, `similarité ${Math.round(m.v * 100)} % avec ${m.avec}`); deja.add(p.url); }
  }
}

// Rapport.
const familles = (u) => u.startsWith("/transport-voiture/") ? "trajets" : u.startsWith("/transport-vehicule/") ? "villes" : /^\/transport-(moto|utilitaire|vehicule-)/.test(u) ? "vehicules" : u.startsWith("/services/") || u === "/a-propos/" || u === "/avis/" ? "services" : "hubs";
const stats = {};
for (const p of seoPages) {
  const f = familles(p.url);
  stats[f] ||= { pages: 0, rejetees: 0, motsMin: Infinity, motsMoy: 0, simMax: 0 };
  const s = stats[f];
  s.pages++; s.motsMoy += p.mots; s.motsMin = Math.min(s.motsMin, p.mots); s.simMax = Math.max(s.simMax, maxSim.get(p.url)?.v || 0);
  if (rejets.has(p.url)) s.rejetees++;
}
for (const s of Object.values(stats)) { s.motsMoy = Math.round(s.motsMoy / s.pages); s.simMax = `${Math.round(s.simMax * 100)} %`; }
const total = seoPages.length, nbRejets = [...rejets.keys()].length;
const md = [
  `# Contrôle qualité SEO — ${new Date().toISOString().slice(0, 10)}`,
  "",
  `Pages générées contrôlées : **${total}** · acceptées : **${total - nbRejets}** · rejetées : **${nbRejets}**`,
  "",
  "| Famille | Pages | Rejetées | Mots (min) | Mots (moyenne) | Similarité max |",
  "|---|---|---|---|---|---|",
  ...Object.entries(stats).map(([f, s]) => `| ${f} | ${s.pages} | ${s.rejetees} | ${s.motsMin} | ${s.motsMoy} | ${s.simMax} |`),
  "",
  "Règles : ≥ 600 mots utiles · similarité < 60 % (Jaccard, 5-grammes) · aucun champ vide · title et description uniques · ≥ 3 liens internes · aucune page orpheline.",
  "",
  nbRejets ? "## Pages rejetées" : "Aucune page rejetée.",
  ...[...rejets].map(([u, r]) => `- \`${u}\` : ${r.join(" ; ")}`),
  "",
].join("\n");
await writeFile("rapport-seo.md", md);
await writeFile("rapport-seo.json", JSON.stringify({ date: new Date().toISOString(), total, rejetees: nbRejets, stats, rejets: Object.fromEntries(rejets) }, null, 1));
console.log(md.split("\n").slice(0, 12 + Object.keys(stats).length).join("\n"));
if (nbRejets) console.log(`… ${nbRejets} rejets détaillés dans rapport-seo.md`);

if (appliquer && nbRejets) {
  const cf = "src/_data/seo/config.json";
  const config = JSON.parse(await readFile(cf, "utf8"));
  config.rejets = [...new Set([...config.rejets, ...rejets.keys()])].sort();
  await writeFile(cf, JSON.stringify(config, null, 1) + "\n");
  console.log(`${nbRejets} page(s) ajoutée(s) aux rejets : relancer la construction.`);
} else if (nbRejets) process.exit(1);
