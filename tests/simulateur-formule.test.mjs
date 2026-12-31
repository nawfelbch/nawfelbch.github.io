// Premier menu complet, puis les deux prix côte à côte (camion ou chauffeur). La date décide de l'Express.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import pages from "../src/_data/seoPages.js";
import prix from "../src/_data/prix.js";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const ctx = vm.createContext({ window: {}, document: { getElementById: () => null }, URLSearchParams, AbortController, setTimeout, clearTimeout, fetch: async () => ({ ok: false }) });
vm.runInContext(lire("src/assets/js/tarif.js"), ctx);
ctx.window.SecotoTarif = ctx.SecotoTarif;
ctx.window.SecotoBareme = JSON.parse(lire("src/_data/bareme.json"));
vm.runInContext(lire("src/assets/js/simulateur.js"), ctx);
const S = ctx.window.__secotoSim, js = lire("src/assets/js/simulateur.js"), gabarit = lire("src/_includes/simulateur.njk"), css = lire("src/assets/css/site.css");
const trajets = pages.toutes.filter((p) => p.famille === "trajets");
const nombre = (t) => Number(t.replace(/\D/g, ""));

test("chaque page trajet montre les deux prix du barème et s'ouvre sur le moins cher", () => {
  const vus = { convoyage: 0, plateau: 0 };
  for (const p of trajets) {
    const s = p.sim, [a, b] = s.lieux;
    const conv = prix.prixConvoyage("voiture", s.km), plat = globalThis.SecotoTarif.prixStandard(prix.bareme.v3, "citadine", s.km, true, a.d, b.d);
    assert.equal(s.mode, conv < plat ? "convoyage" : "plateau", p.url);
    assert.equal(nombre(s.prix), Math.min(conv, plat), p.url);
    assert.equal(nombre(s.convoyage), conv, p.url);
    assert.equal(nombre(s.plateau), plat, p.url);
    // Le navigateur recalcule exactement les mêmes prix.
    for (const [mode, vu] of [["convoyage", conv], ["plateau", plat]]) assert.equal(Math.round(S.priceFor(mode, "citadine", s.km, true, a, b)), vu, p.url);
    vus[s.mode]++;
  }
  assert.ok(vus.convoyage > 0 && vus.plateau > 0, JSON.stringify(vus));
});

test("les pages plateau, moto et non roulant ne changent pas d'ouverture", () => {
  for (const p of pages.toutes) if (/^\/(transport-voiture-plateau|transport-moto|transport-vehicule-non-roulant|transport-vehicule-de-collection)\//.test(p.url)) assert.equal(p.sim.mode, "plateau", p.url);
});

test("premier menu : trajet, marque et modèle, date ; le reste après le prix", () => {
  const menu = gabarit.slice(0, gabarit.indexOf('id="sim-go"')), suite = gabarit.slice(gabarit.indexOf('id="sim-result"'));
  for (const id of ["sim-from", "sim-to", "sim-modele", "sim-jour"]) { assert.ok(menu.includes(`id="${id}"`), id); assert.ok(!suite.includes(`id="${id}"`), id); }
  assert.ok(!menu.includes('name="sim-mode"') && suite.includes('name="sim-mode"'), "camion ou chauffeur : choisi en voyant les prix");
  assert.ok(suite.includes('id="sim-tel"') && suite.includes('id="sim-email"'));
});

test("modèle et date exigés avant le prix, et de nouveau à l'envoi", () => {
  const calcul = js.slice(js.indexOf("async function compute("), js.indexOf("const lent ="));
  assert.match(calcul, /if \(strict\) \{\s*setErr\(fModele, modeleErr\(\)\); setErr\(fJour, jourErr\(\)\);/);
  assert.match(js, /form\.addEventListener\('submit', e => \{ e\.preventDefault\(\); compute\(true, true\); \}\);/);
  const envoi = js.slice(js.indexOf("async function envoyerDemande()"), js.indexOf("const demande = {"));
  assert.match(envoi, /setErr\(fModele, modeleErr\(\)\);\s*setErr\(fJour, jourErr\(\)\);/);
});

test("après le clic, c'est le prix qui arrive en haut de l'écran, sous l'en-tête", () => {
  assert.match(js, /res\.scrollIntoView\(\{ behavior: 'smooth', block: 'start' \}\)/);
  assert.doesNotMatch(js, /res\.scrollIntoView\([^)]*block: 'center'/);
  // L'en-tête fixe fait 70 px : sans cette marge, il recouvrirait le prix.
  assert.ok(Number(css.match(/\.sim-result,[^{]*\{scroll-margin-top:(\d+)px/)[1]) > 70);
  // Dans le bloc, le prix passe avant tout le reste.
  const bloc = gabarit.slice(gabarit.indexOf('id="sim-result"'));
  assert.ok(bloc.indexOf('id="sim-formules"') < bloc.indexOf('id="sim-envoi"') && bloc.indexOf('id="sim-price"') < bloc.indexOf('id="sim-detail"'));
});

test("la date décide : Express sur camion aujourd'hui ou demain, jamais pour un convoyage", () => {
  assert.match(js, /const proche = km > 0 && departProche\(\);/);
  assert.match(js, /plateau: proche \? T\.prixExpress\(V3, standard, cat, km\) : standard/);
  assert.match(js, /express = plateau && proche;/);
  assert.doesNotMatch(gabarit, /sim-delai/);
});

test("la formule affichée ne change plus toute seule", () => {
  assert.match(js, /if \(convoyable\) modeVoulu = mode;/);
});
