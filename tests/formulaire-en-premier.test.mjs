// 31/12/2026 : sur chaque page qui a le formulaire, il vient juste après le titre, avant tout texte.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const page = lire("src/_includes/seo-page.njk");
const css = lire("src/assets/css/site.css");

test("pages trajet, ville, moto, plateau… : titre, formulaire, puis texte", () => {
  const [h1, sim, intro, chiffres] = ["<h1", 'include "simulateur.njk"', "seo-intro", "seo-chiffres"].map((x) => page.indexOf(x));
  assert.ok(h1 > 0 && h1 < sim && sim < intro && intro < chiffres);
  assert.equal(page.split('include "simulateur.njk"').length, 2, "un seul formulaire par page");
});

test("accueil sur téléphone : rien entre le titre et le formulaire", () => {
  const ordre = (c) => Number(css.match(new RegExp(`\\n  \\.${c}\\{order:(\\d)`))[1]);
  assert.ok(ordre("hero-title") < ordre("hero-right"));
  for (const c of ["hero-zero", "hero-desc", "hero-trust"]) assert.ok(ordre(c) > ordre("hero-right"), c);
});

test("le fil d'Ariane reste sur une ligne sans élargir l'écran du téléphone", () => {
  assert.match(css, /\.fil ol\{flex-wrap:nowrap;white-space:nowrap;min-width:0;max-width:100%;overflow:hidden;\}/);
});

test("page Professionnels sur téléphone : le formulaire avant les arguments", () => {
  assert.match(css, /\.pro-atouts\{order:5;/);
  assert.match(css, /\.pro-hero \.hero-cta\{order:6;\}/);
});
