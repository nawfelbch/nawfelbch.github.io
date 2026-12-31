// 31/12/2026 : décor du formulaire (choix du dirigeant) : véhicule posé sur une carte blanche en relief, paysage calme.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const css = lire("src/assets/css/site.css"), gabarit = lire("src/_includes/simulateur.njk"), js = lire("src/assets/js/simulateur.js");

test("un paysage par thème, dessiné dans la feuille de style : aucune image de plus à charger", () => {
  for (const v of ["paysage", "paysage-bande", "paysage-large"]) {
    const dessins = [...css.matchAll(new RegExp(`--${v}:url\\("data:image/svg\\+xml,([^"]+)"\\)`, "g"))].map((m) => decodeURIComponent(m[1]));
    assert.equal(dessins.length, 2, `${v} : un pour la nuit, un pour le jour`);
    for (const d of dessins) assert.match(d, /^<svg [^>]*viewBox=.*<\/svg>$/);
    // La colline du premier plan prend la couleur de la page : pas de bord visible sous le décor.
    assert.ok(dessins[0].endsWith("fill='#070b14'/></svg>") && dessins[1].endsWith("fill='#f0f3f8'/></svg>"), v);
  }
});

test("la carte du formulaire est la même dans les deux thèmes, ses textes restent foncés", () => {
  assert.match(css, /\n\.sim\{\n {2}--txt:#0a1628;--txt2:#3a4a6b;--txt3:#55617d;/);
  // Bouton « Suivre ma demande » : blanc sur blanc sans cette règle.
  assert.match(css, /\.sim \.btn-ghost\{color:#0a1628 !important;/);
});

test("le camion chargé par défaut ; le véhicule seul quand le client ou la page choisit le chauffeur", () => {
  assert.match(gabarit, /set prePlateau = pre\.mode != "convoyage" or /);
  assert.equal(js.match(/\? modeVoulu \|\| 'plateau' : 'plateau'\)/g).length, 3);
});

test("écran court : le véhicule laisse sa place au bouton", () => {
  const court = css.slice(css.lastIndexOf("@media(max-width:900px) and (max-height:650px){"));
  assert.match(court, /\.sim-visuel\{display:none;\}/);
});

test("bouton en relief : il s'enfonce au doigt, sans animation qui tourne", () => {
  assert.match(css, /\.sim \.btn:not\(\.btn-ghost\):active\{transform:translateY\(3px\);/);
  assert.doesNotMatch(css, /sim-lueur/);
});

test("« Gratuit et sans inscription » juste sous le bouton, caché avec lui", () => {
  assert.match(gabarit, /id="sim-go"[^\n]*<\/button>\n\s*<p class="sim-rassure">Gratuit et sans inscription<\/p>/);
  assert.match(css, /\.sim-go\[hidden\] \+ \.sim-rassure\{display:none;\}/);
});
