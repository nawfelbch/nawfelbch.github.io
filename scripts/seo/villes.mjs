// SEO programmatique — villes (vague 1).
// Liste choisie à la main (grandes villes + Île-de-France), coordonnées du
// centre-ville. Département, région et population viennent du découpage
// administratif officiel (Etalab / INSEE), jamais recopiés à la main.
// Usage : node scripts/seo/villes.mjs  →  src/_data/seo/villes.json
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const communes = require("@etalab/decoupage-administratif/data/communes.json");
const regions = require("@etalab/decoupage-administratif/data/regions.json");
const departements = require("@etalab/decoupage-administratif/data/departements.json");

// [nom, département, lat, lng, île-de-France ?]
const SOURCE = [
  ["Paris", "75", 48.8566, 2.3522, true],
  ["Marseille", "13", 43.2965, 5.3698], ["Lyon", "69", 45.764, 4.8357], ["Toulouse", "31", 43.6047, 1.4442],
  ["Nice", "06", 43.7102, 7.262], ["Nantes", "44", 47.2184, -1.5536], ["Montpellier", "34", 43.6108, 3.8767],
  ["Strasbourg", "67", 48.5734, 7.7521], ["Bordeaux", "33", 44.8378, -0.5792], ["Lille", "59", 50.6292, 3.0573],
  ["Rennes", "35", 48.1173, -1.6778], ["Reims", "51", 49.2583, 4.0317], ["Toulon", "83", 43.1242, 5.928],
  ["Saint-Étienne", "42", 45.4397, 4.3872], ["Le Havre", "76", 49.4944, 0.1079], ["Grenoble", "38", 45.1885, 5.7245],
  ["Dijon", "21", 47.322, 5.0415], ["Angers", "49", 47.4784, -0.5632], ["Nîmes", "30", 43.8367, 4.3601],
  ["Clermont-Ferrand", "63", 45.7772, 3.087], ["Aix-en-Provence", "13", 43.5297, 5.4474], ["Le Mans", "72", 48.0061, 0.1996],
  ["Brest", "29", 48.3904, -4.4861], ["Tours", "37", 47.3941, 0.6848], ["Amiens", "80", 49.8941, 2.2958],
  ["Limoges", "87", 45.8336, 1.2611], ["Annecy", "74", 45.8992, 6.1294], ["Perpignan", "66", 42.6887, 2.8948],
  ["Metz", "57", 49.1193, 6.1757], ["Besançon", "25", 47.2378, 6.0241], ["Orléans", "45", 47.903, 1.9093],
  ["Rouen", "76", 49.4431, 1.0993], ["Mulhouse", "68", 47.7508, 7.3359], ["Caen", "14", 49.1829, -0.3707],
  ["Nancy", "54", 48.6921, 6.1844], ["Avignon", "84", 43.9493, 4.8055], ["Poitiers", "86", 46.5802, 0.3404],
  ["Pau", "64", 43.2951, -0.3708], ["La Rochelle", "17", 46.1603, -1.1511], ["Cannes", "06", 43.5528, 7.0174],
  ["Bayonne", "64", 43.4929, -1.4748], ["Chambéry", "73", 45.5646, 5.9178], ["Valence", "26", 44.9334, 4.8924],
  ["Troyes", "10", 48.2973, 4.0744], ["Rodez", "12", 44.3506, 2.575], ["Angoulême", "16", 45.6484, 0.1562],
  // Île-de-France
  ["Boulogne-Billancourt", "92", 48.8397, 2.2399, true], ["Saint-Denis", "93", 48.9362, 2.3574, true],
  ["Argenteuil", "95", 48.9472, 2.2467, true], ["Montreuil", "93", 48.8638, 2.4485, true],
  ["Nanterre", "92", 48.8924, 2.2071, true], ["Vitry-sur-Seine", "94", 48.7875, 2.3928, true],
  ["Créteil", "94", 48.7904, 2.4556, true], ["Versailles", "78", 48.8049, 2.1204, true],
  ["Colombes", "92", 48.9226, 2.2522, true], ["Asnières-sur-Seine", "92", 48.9145, 2.2874, true],
  ["Courbevoie", "92", 48.8973, 2.2522, true], ["Rueil-Malmaison", "92", 48.8778, 2.1803, true],
  ["Aubervilliers", "93", 48.9146, 2.3821, true], ["Champigny-sur-Marne", "94", 48.8172, 2.5156, true],
  ["Saint-Maur-des-Fossés", "94", 48.7939, 2.4936, true], ["Cergy", "95", 49.0364, 2.0761, true],
  ["Évry-Courcouronnes", "91", 48.629, 2.441, true], ["Meaux", "77", 48.9601, 2.8788, true],
  ["Melun", "77", 48.5421, 2.6554, true], ["Massy", "91", 48.7309, 2.2713, true],
  ["Montrouge", "92", 48.8164, 2.3165, true], ["Issy-les-Moulineaux", "92", 48.8245, 2.27, true],
  ["Levallois-Perret", "92", 48.895, 2.2875, true], ["Saint-Germain-en-Laye", "78", 48.8989, 2.0938, true],
  ["Ivry-sur-Seine", "94", 48.8157, 2.3849, true],
];

export const slugifier = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/['’]/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const villes = SOURCE.map(([nom, dep, lat, lng, idf]) => {
  const c = communes.find((x) => x.type === "commune-actuelle" && x.nom === nom && x.departement === dep);
  if (!c) throw new Error(`Commune introuvable dans le référentiel INSEE : ${nom} (${dep})`);
  const r = regions.find((x) => x.code === c.region);
  const d = departements.find((x) => x.code === dep);
  return {
    slug: slugifier(nom), nom, insee: c.code, departement: dep, departementNom: d.nom,
    region: r.nom, regionSlug: slugifier(r.nom), population: c.population,
    codesPostaux: c.codesPostaux, lat, lng, idf: Boolean(idf),
    prefecture: d.chefLieu === c.code, capitaleRegion: r.chefLieu === c.code,
  };
});
const slugs = new Set(villes.map((v) => v.slug));
if (slugs.size !== villes.length) throw new Error("Deux villes ont le même slug");
await writeFile("src/_data/seo/villes.json", JSON.stringify(villes, null, 1) + "\n");
console.log(`${villes.length} villes (${villes.filter((v) => v.idf).length} en Île-de-France), ${new Set(villes.map((v) => v.region)).size} régions`);
