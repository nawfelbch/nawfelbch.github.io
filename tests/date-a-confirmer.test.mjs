// 258 : « J’ai ma date » / « Date à confirmer ». Une date à confirmer n’est pas envoyée aux transporteurs.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const html = lire("src/_includes/simulateur.njk"), js = lire("src/assets/js/simulateur.js");

test("deux boutons, mots du dirigeant, avant les coordonnées", () => {
  assert.match(html, /<span>J’ai ma date<\/span>[\s\S]*<span>Date à confirmer<\/span>/);
  assert.ok(html.indexOf('id="sim-date-choix"') < html.indexOf('id="sim-tel"'));
  assert.match(html, /id="sim-reponse-champ" hidden/);
});

test("choix obligatoire ; date à confirmer envoyée sans Express ; pas de défi", () => {
  assert.match(js, /if \(!choixDate\(\)\) \{ \$\('sim-date-err'\)\.textContent = 'Choisissez « J’ai ma date » ou « Date à confirmer »\.'/);
  assert.match(js, /express: express && !attente/);
  assert.match(js, /\.\.\.\(attente \? \{ date_fixee: false, \.\.\.\(reponse \? \{ date_reponse: reponse \} : \{\}\) \} : \{\}\)/);
  assert.match(js, /if \(recu\.suivi && attente\) \{[^}]*lienSuivi\('date'\)/);
  assert.match(js, /Elle n’est pas encore envoyée aux transporteurs/);
});
