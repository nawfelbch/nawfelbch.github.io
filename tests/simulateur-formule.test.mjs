// Pages trajet : ouverture sur la formule la moins chère, l'autre à un geste.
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
const S = ctx.window.__secotoSim, js = lire("src/assets/js/simulateur.js");
const trajets = pages.toutes.filter((p) => p.famille === "trajets");
const nombre = (t) => Number(t.replace(/\D/g, ""));

test("chaque page trajet s'ouvre sur la formule la moins chère, prix du barème", () => {
  const vus = { convoyage: 0, plateau: 0 };
  for (const p of trajets) {
    const s = p.sim, [a, b] = s.lieux;
    const conv = prix.prixConvoyage("voiture", s.km), plat = globalThis.SecotoTarif.prixStandard(prix.bareme.v3, "citadine", s.km, true, a.d, b.d);
    assert.equal(s.mode, conv < plat ? "convoyage" : "plateau", p.url);
    assert.equal(nombre(s.prix), Math.min(conv, plat), p.url);
    assert.equal(nombre(s.autre.texte), Math.max(conv, plat), p.url);
    assert.notEqual(s.autre.mode, s.mode, p.url);
    assert.equal(Boolean(s.express), s.mode === "plateau", p.url);
    vus[s.mode]++;
  }
  assert.ok(vus.convoyage > 0 && vus.plateau > 0, JSON.stringify(vus));
});

test("le navigateur écrit le même texte que la page construite", () => {
  for (const p of trajets) {
    const s = p.sim, [a, b] = s.lieux;
    const f = (mode) => S.priceFor(mode, "citadine", s.km, true, a, b);
    const r = S.autreFormule(s.mode, f(s.mode), f(s.autre.mode));
    assert.equal(r.mode, s.autre.mode);
    assert.equal(r.texte.replace(/\s/g, " "), s.autre.texte.replace(/\s/g, " "), p.url);
    assert.ok(r.ecart <= 0, "la formule ouverte est déjà la moins chère");
  }
});

test("l'économie n'est annoncée qu'en faveur du client", () => {
  assert.equal(S.autreFormule("plateau", 276, 194).ecart, 82);
  assert.ok(S.autreFormule("convoyage", 194, 276).ecart < 0);
  assert.match(js, /autreVu\.ecart > 0 && !express/);
});

test("les pages plateau, moto et non roulant ne changent pas d'ouverture", () => {
  for (const p of pages.toutes) if (/^\/(transport-voiture-plateau|transport-moto|transport-vehicule-non-roulant|transport-vehicule-de-collection)\//.test(p.url)) assert.equal(p.sim.mode, "plateau", p.url);
});
