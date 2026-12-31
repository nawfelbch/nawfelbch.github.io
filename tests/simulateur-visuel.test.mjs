// Simulateur : image du véhicule choisi et départ animé à l'envoi.
// Des images fixes déjà légères, aucun moteur 3D : la page reste aussi rapide.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import vm from "node:vm";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const chemin = (f) => new URL(`../src/assets/img/${f}`, import.meta.url);
const ctx = vm.createContext({ window: {}, document: { getElementById: () => null }, URLSearchParams, AbortController, setTimeout, clearTimeout, fetch: async () => ({ ok: false }) });
vm.runInContext(lire("src/assets/js/tarif.js"), ctx);
ctx.window.SecotoTarif = ctx.SecotoTarif;
ctx.window.SecotoBareme = JSON.parse(lire("src/_data/bareme.json"));
vm.runInContext(lire("src/assets/js/simulateur.js"), ctx);
const S = ctx.window.__secotoSim;
const gabarit = lire("src/_includes/simulateur.njk"), js = lire("src/assets/js/simulateur.js"), css = lire("src/assets/css/site.css");
const types = [...gabarit.matchAll(/<option value="([a-z_]+)"/g)].map((m) => m[1]);

// Taille d'un fichier WebP (formats VP8, VP8L et VP8X).
function tailleWebp(f) {
  const b = readFileSync(chemin(f)), genre = b.toString("latin1", 12, 16);
  if (genre === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (genre === "VP8L") { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

test("chaque type de véhicule a son image, seul en convoyage et sur le camion en plateau", () => {
  assert.deepEqual(types, ["citadine", "berline", "grand", "utilitaire", "moto", "caravane", "camping_car"]);
  assert.equal(S.visuel("berline", "convoyage"), "vehicule-voiture.webp");
  assert.equal(S.visuel("citadine", "plateau"), "vehicule-plateau-voiture.webp");
  assert.equal(S.visuel("grand", "plateau"), "vehicule-plateau-voiture.webp");
  assert.equal(S.visuel("utilitaire", "convoyage"), "vehicule-utilitaire.webp");
  assert.equal(S.visuel("utilitaire", "plateau"), "vehicule-plateau-utilitaire.webp");
  assert.equal(S.visuel("moto", "plateau"), "vehicule-plateau-moto.webp");
  // Pas d'image de caravane ni de camping-car : le camion plateau seul, jamais un autre véhicule à leur place.
  for (const cat of ["caravane", "camping_car", "inconnu"]) for (const mode of ["convoyage", "plateau"]) assert.equal(S.visuel(cat, mode), "vehicule-camion-plateau.webp", cat);
});

test("toutes les images existent, au même format 432 × 240 et sous 25 ko", () => {
  const fichiers = new Set(types.flatMap((cat) => ["convoyage", "plateau"].map((mode) => S.visuel(cat, mode))));
  assert.equal(fichiers.size, 7);
  for (const f of fichiers) {
    assert.ok(existsSync(chemin(f)), f);
    assert.deepEqual(tailleWebp(f), [432, 240], f);
    assert.ok(statSync(chemin(f)).size < 25_000, `${f} : ${statSync(chemin(f)).size} octets`);
  }
});

test("l'image du simulateur ne décale pas la page et ne retarde pas son affichage", () => {
  const img = gabarit.match(/<img id="sim-visuel-img"[^>]*>/)[0];
  for (const attr of ['width="432"', 'height="240"', 'loading="lazy"', 'decoding="async"', 'alt=""']) assert.ok(img.includes(attr), attr);
  assert.match(gabarit, /<div class="sim-visuel" id="sim-visuel" aria-hidden="true">/);
  // Le titre du simulateur reste un H2, avec la même ancre.
  assert.match(gabarit, /<h2 class="sim-title vh" id="sim-title">Votre prix en 30 secondes<\/h2>/);
  // Image posée au-dessus de la carte, dans une place réservée : elle ne pousse rien en arrivant.
  assert.match(css, /\n\.sim-visuel\{position:absolute;/);
  assert.match(css, /#simulateur,#sim-pro\{position:relative;padding-top:92px;\}/);
});

test("aucun moteur 3D sur le site : des images et du CSS seulement", () => {
  assert.doesNotMatch(js, /three|WebGL|<canvas|createElement\('canvas'\)/i);
  assert.doesNotMatch(gabarit, /<canvas|three/i);
  assert.match(css, /@keyframes sim-depart\{/);
  assert.match(css, /@keyframes sim-arrive\{/);
});

test("mouvement réduit : pas d'animation, le message s'affiche tout de suite", () => {
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.sim-depart\{display:none;\}\.sim-merci-part > span:first-child,\.sim-visuel img\.arrive\{animation:none;\}\}/);
});

test("l'animation ne touche ni au prix ni à la demande envoyée", () => {
  // La demande part avec les mêmes champs qu'avant : l'image n'en fait pas partie.
  const demande = js.slice(js.indexOf("const demande = {"), js.indexOf("const empreinte = JSON.stringify(demande);"));
  assert.match(demande, /depart: lieu\(fFrom, trajetVu\.de\), arrivee: lieu\(fTo, trajetVu\.vers\), modele, cat: trajetVu\.cat,/);
  assert.match(demande, /roulant: trajetVu\.rolling, jour: fJour\.value, mode: trajetVu\.mode, express: express && !attente, tel, email, contact: email,/); // 258
  assert.doesNotMatch(demande, /visuel|image/);
  assert.match(js, /body: JSON\.stringify\(\{ cle, \.\.\.demande, origine: origine\(\) \}\)/);
  // Une course Express part sur plateau : c'est le camion qui s'en va.
  assert.match(js, /departImg\.src = vBase \+ visuel\(trajetVu\.cat, express \? 'plateau' : trajetVu\.mode\);/);
  // Image pas encore chargée : le message s'affiche sans attendre.
  assert.match(js, /const pret = departImg\.complete && departImg\.naturalWidth > 0;/);
});
