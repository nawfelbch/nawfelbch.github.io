// Demande sur mesure : formulaire court, sans trajet, envoyé à SECOTO seulement.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const js = lire("src/assets/js/demande-pro.js"), html = lire("src/_includes/accueil-devis.njk");
const window = {};
vm.runInNewContext(js, { window, document: { getElementById: () => null } });
const { siretJuste, telJuste, aCorriger } = window.secotoDemandePro;
const complet = { siret: "732 829 320 00074", entreprise: "Garage Martin", nom: "Martin", prenom: "Léa", email: "lea@garage-martin.fr", tel: "03 28 55 29 29", message: "" };

test("SIRET et téléphone : espaces acceptés, faute de frappe repérée", () => {
  assert.ok(siretJuste("732 829 320 00074")); assert.ok(siretJuste("35600000000048"));
  for (const v of ["73282932000075", "732829320", "00000000000000", ""]) assert.ok(!siretJuste(v), v);
  for (const v of ["06 12 34 56 78", "+33612345678", "+32 470 12 34 56", "0033612345678"]) assert.ok(telJuste(v), v);
  for (const v of ["0612", "+336123", "bonjour"]) assert.ok(!telJuste(v), v);
});

test("le premier champ à corriger est dit ; sans SIRET, l'entreprise devient facultative", () => {
  assert.equal(aCorriger(complet), null);
  for (const [cle, champ] of [["siret", "f-siret"], ["entreprise", "f-societe"], ["nom", "f-nom"], ["prenom", "f-prenom"], ["email", "f-email"], ["tel", "f-tel"]]) assert.equal(aCorriger({ ...complet, [cle]: "" })[0], champ);
  assert.equal(aCorriger({ ...complet, siret: "", entreprise: "", sans_siret: true }), null);
});

test("sept champs visibles, rien sur le trajet, et plus d'envoi aux transporteurs", () => {
  const champs = [...html.matchAll(/<(?:input|textarea|select)[^>]* id="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(champs, ["f-siret", "f-societe", "f-sans-siret", "f-nom", "f-prenom", "f-email", "f-tel", "f-message", "f-piege"]);
  for (const id of champs.filter((c) => c !== "f-piege" && c !== "f-sans-siret")) assert.ok(html.includes(`<label for="${id}"`), id);
  assert.match(js, /functions\/demande-pro'/);
  assert.doesNotMatch(js + lire("src/assets/js/site.js"), /devis-vitrine|mission_requests/);
  assert.match(lire("src/_includes/base.njk"), /if page\.url == "\/" %\}\n  <script src="\/assets\/js\/demande-pro\.js/);
});
