// Simulateur : lieux étrangers et communes homonymes, sans réseau (la Base
// Adresse Nationale est simulée) et avec le barème du site.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const commune = (name, postcode, lat, lon) => ({ properties: { name, city: name, postcode, score: 0.95 }, geometry: { coordinates: [lon, lat] } });
const BAN = [commune("Cologne", "32430", 43.7214, 0.9778), commune("Condren", "02700", 49.6296, 3.2797), commune("Bruges", "33520", 44.8839, -0.6126), commune("Laval", "53000", 48.0607, -0.7661)];
const recherches = [];
const ctx = vm.createContext({
  window: {}, document: { getElementById: () => null }, URLSearchParams, AbortController, setTimeout, clearTimeout,
  fetch: async (url) => {
    const p = new URL(url).searchParams, q = p.get("q").toLowerCase();
    recherches.push(q);
    return { ok: true, json: async () => ({ features: BAN.filter((f) => f.properties.name.toLowerCase() === q && (!p.get("postcode") || p.get("postcode") === f.properties.postcode)) }) };
  },
});
vm.runInContext(lire("src/assets/js/tarif.js"), ctx);
ctx.window.SecotoTarif = ctx.SecotoTarif;
ctx.window.SecotoBareme = JSON.parse(lire("src/_data/bareme.json"));
vm.runInContext(lire("src/assets/js/simulateur.js"), ctx);
const S = ctx.window.__secotoSim, V3 = ctx.window.SecotoBareme.v3;
const prix = (a, b, mode = "plateau") => S.priceFor(mode, "berline", S.roadKm(a, b), true, a, b);

test("« Cologne » ne donne jamais un prix sans demander laquelle", async () => {
  const r = await S.resolvePlace("Cologne");
  assert.deepEqual([...r.ambigu], ["Cologne, Allemagne", "Cologne (32430)"]);
  for (const nom of ["Bruges", "Mons", "Fribourg", "Trèves", "Berne", "Venise"]) assert.ok((await S.resolvePlace(nom)).ambigu.length > 1, nom);
});

test("Cologne et Köln → Condren : calcul depuis l'Allemagne", async () => {
  const condren = await S.resolvePlace("Condren");
  const attendu = await S.resolvePlace("Cologne, Allemagne");
  assert.equal(attendu.pays, "DE");
  for (const nom of ["Köln", "Koeln", "Cologne (Allemagne)", "Köln, Deutschland", "cologne allemagne"]) assert.equal(await S.resolvePlace(nom), attendu, nom);
  const km = S.roadKm(attendu, condren);
  assert.ok(km > 340 && km < 380, `${km} km`);
  assert.equal(prix(attendu, condren), ctx.SecotoTarif.lireTable(V3.km, V3.prix.berline.normal, km));
});

test("Cologne (32430) reste la commune du Gers", async () => {
  const gers = await S.resolvePlace("Cologne (32430)"), condren = await S.resolvePlace("Condren");
  assert.equal(gers.d, "32");
  assert.equal(gers.pays, undefined);
  assert.ok(S.roadKm(gers, condren) > 750);
  assert.ok(prix(gers, condren) > prix(await S.resolvePlace("Köln"), condren) * 1.5);
});

test("Bruxelles → Lille, avec les noms locaux", async () => {
  const lille = await S.resolvePlace("Lille");
  for (const nom of ["Bruxelles", "Brussel", "Brussels", "Bruxelles, Belgique"]) {
    const b = await S.resolvePlace(nom);
    assert.equal(b.pays, "BE", nom);
    assert.ok(S.roadKm(b, lille) > 90 && S.roadKm(b, lille) < 130);
    assert.ok(prix(b, lille) >= V3.prix.berline.normal[0]);
  }
});

test("Pays hors barème : aucun prix et aucune recherche en France", async () => {
  recherches.length = 0;
  for (const nom of ["Milan, Italie", "Fribourg, Suisse", "Vienne (Autriche)", "Trèves, Allemagne"]) assert.equal(await S.resolvePlace(nom), null, nom);
  assert.deepEqual(recherches, []);
});

test("Trajets français : lieux et prix inchangés", async () => {
  const [paris, lyon, lille, bordeaux, valence, vienne, laval] = await Promise.all(["Paris", "Lyon", "Lille", "Bordeaux", "Valence", "Vienne", "Laval"].map(S.resolvePlace));
  for (const l of [paris, lyon, lille, bordeaux, valence, vienne, laval]) assert.equal(l.pays, undefined);
  assert.equal(valence.d, "26");
  assert.equal(vienne.d, "38");
  const T = ctx.SecotoTarif, C = ctx.window.SecotoBareme.convoyage;
  assert.equal(prix(paris, lyon), T.prixStandard(V3, "berline", S.roadKm(paris, lyon), true, "75", "69"));
  assert.equal(prix(lille, bordeaux), T.prixStandard(V3, "berline", S.roadKm(lille, bordeaux), true, "59", "33"));
  assert.equal(prix(lille, bordeaux, "convoyage"), C.prise_en_charge + S.roadKm(lille, bordeaux) * C.eur_per_km.voiture);
});
