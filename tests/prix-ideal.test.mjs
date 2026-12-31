// Prix idéal du client : facultatif, transmis en centimes, l'estimation du site ne change pas.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const site = lire("src/assets/js/site.js"), simulateur = lire("src/assets/js/simulateur.js");
const ctx = vm.createContext({ window: {}, String, Number, Math });
vm.runInContext(site.slice(site.indexOf("  window.secotoPrixIdeal ="), site.indexOf("  /* ── Nombre de visites, anonyme (247)")), ctx);
const prix = ctx.window.secotoPrixIdeal;

test("vide : rien ; prix écrit de plusieurs façons : centimes ; le reste à corriger", () => {
  for (const v of ["", "  ", undefined]) assert.equal(prix(v), null);
  assert.deepEqual(["450", "450 €", "1 200,50", "10"].map(prix), [45000, 45000, 120050, 1000]);
  for (const v of ["9", "gratuit", "4 à 500", "-20", "1000000"]) assert.equal(prix(v), undefined, v);
});

test("le simulateur l'annonce facultatif et ne l'envoie que s'il est rempli", () => {
  const html = lire("src/_includes/simulateur.njk");
  assert.match(html, /<label for="sim-ideal">Votre prix idéal[^<]*\(facultatif\)<\/label>/);
  assert.ok(!/id="sim-ideal"[^>]*required/.test(html));
  // Replié derrière un lien : deux cases seulement sous le prix.
  assert.match(html, /id="sim-budget" aria-expanded="false" aria-controls="sim-ideal-champ">J’ai un budget en tête/);
  assert.match(html, /Les transporteurs le voient et restent libres de leur prix\./);
  assert.match(simulateur, /\.\.\.\(ideal \? \{ prix_espere: ideal \} : \{\}\)/);
});
