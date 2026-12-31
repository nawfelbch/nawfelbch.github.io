// 31/12/2026 : plus de code SMS. La demande part dès « Recevoir mes devis ».
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const chemin = (f) => new URL(`../${f}`, import.meta.url);
const lire = (f) => readFileSync(chemin(f), "utf8");
const js = lire("src/assets/js/simulateur.js"), gabarit = lire("src/_includes/simulateur.njk");
const envoi = js.slice(js.indexOf("async function envoyerDemande()"), js.indexOf("envoyer.addEventListener('click', envoyerDemande)"));

test("aucun code n'est demandé, ni envoyé, ni chargé", () => {
  assert.ok(!existsSync(chemin("src/assets/js/verif-tel.js")));
  for (const f of ["src/_includes/base.njk", "src/_includes/simulateur.njk", "src/assets/js/simulateur.js", "src/assets/js/site.js", "src/assets/css/site.css"]) assert.doesNotMatch(lire(f), /verif-tel|secotoVerifTel|mesurer\('code'\)/, f);
});

test("la demande part directement : un seul appel, à devis-vitrine", () => {
  assert.equal((envoi.match(/fetch\(/g) || []).length, 1);
  assert.match(envoi, /fetch\(APP_URL \+ '\.netlify\/functions\/devis-vitrine'/);
});

test("téléphone et e-mail restent obligatoires et vérifiés", () => {
  assert.match(envoi, /setErr\(fTel, telOk\(tel\) \? '' :/);
  assert.match(envoi, /setErr\(fEmail, emailOk\(email\) \? '' :/);
  assert.ok(envoi.indexOf("if (faux)") < envoi.indexOf("fetch("));
  // Sous le prix : deux cases, le budget est replié.
  assert.match(gabarit, /<div class="sim-field" id="sim-ideal-champ" hidden>/);
});

test("envoyée, la demande ne peut pas repartir par erreur : le menu se replie", () => {
  assert.match(envoi, /form\.classList\.add\('envoyee'\)/);
  assert.match(lire("src/assets/css/site.css"), /\.sim\.envoyee > \.sim-row,\.sim\.envoyee > \.sim-seg\{display:none;\}/);
});
