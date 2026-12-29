// Menu des villes : mêmes règles sur les trois formulaires, sans liste native du navigateur.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const feature = (city, postcode, context, lo, la) => ({ properties: { city, name: city, postcode, context }, geometry: { coordinates: [lo, la] } });
function charger(fetch) {
  const window = {};
  vm.runInNewContext(lire("src/assets/js/villes.js"), { window, document: { querySelectorAll: () => [] }, fetch, URLSearchParams, AbortController, setTimeout, clearTimeout, Map, Set, Math, String, Object });
  return window.secotoVilles;
}
const simple = (l) => l.map((x) => [x.v, x.detail]);

test("villes du site en premier, puis les communes, sans doublon", async () => {
  const S = charger(async () => ({ ok: true, json: async () => ({ features: [feature("Vitrolles", "13127", "13, Bouches-du-Rhône, Provence", 5.24, 43.45), feature("Vitrolles", "05110", "05, Hautes-Alpes, Provence", 5.94, 44.42), feature("Saint-Denis", "97400", "974, La Réunion", 55.4, -20.9)] }) }));
  const ban = await S.communes("vitro");
  assert.equal(ban.length, 2, "outre-mer écarté : aucune route");
  assert.deepEqual(simple(S.fusion([{ v: "Vitrolles", la: 43.46, lo: 5.25, detail: "13" }], ban)), [["Vitrolles", "Bouches-du-Rhône"], ["Vitrolles (05110)", "Hautes-Alpes"]]);
  assert.deepEqual(simple(S.fusion([], ban)), [["Vitrolles (13127)", "Bouches-du-Rhône"], ["Vitrolles (05110)", "Hautes-Alpes"]]);
  assert.deepEqual(simple(S.fusion([{ v: "Bruxelles, Belgique", pays: "BE" }], [])), [["Bruxelles, Belgique", ""]]);
});
test("premier service en panne : le second répond ; les deux en panne : liste vide, aucune erreur", async () => {
  const appels = [];
  const S = charger(async (u) => { appels.push(new URL(u).host); if (appels.length === 1) return { ok: false }; return { ok: true, json: async () => ({ features: [feature("Lyon", "69001", "69, Rhône", 4.8, 45.7)] }) }; });
  assert.equal((await S.communes("lyon")).length, 1);
  assert.deepEqual(appels, ["data.geopf.fr", "api-adresse.data.gouv.fr"]);
  assert.equal((await charger(async () => { throw new Error("réseau"); }).communes("lyon")).length, 0);
});
test("les six champs utilisent le menu, plus aucune liste native", () => {
  const sim = lire("src/_includes/simulateur.njk"), pro = lire("src/professionnels.njk"), long = lire("src/_includes/accueil-devis.njk");
  for (const [page, a, b] of [[sim, "sim-from", "sim-to"], [pro, "simpro-from", "simpro-to"], [long, "f-depart", "f-arrivee"]]) {
    assert.match(page, new RegExp(`id="${a}"[^\\n]* data-ville="${b}"`));
    assert.match(page, new RegExp(`id="${b}"[^\\n]* data-ville[ /]`));
    assert.ok(!page.includes("<datalist"));
  }
  const base = lire("src/_includes/base.njk");
  assert.ok(base.indexOf("villes.js") < base.indexOf("simulateur.js"), "villes.js écoute la touche Entrée en premier");
  assert.ok(!/fillList|datalist/.test(lire("src/assets/js/simulateur.js") + lire("src/assets/js/pro.js")));
});
test("une adresse complète part sous le nom de sa commune, jamais avec la rue", () => {
  const js = lire("src/assets/js/simulateur.js"), i = js.indexOf("    const lieu = (champ, ville) => {"), code = js.slice(i, js.indexOf("    };", i) + 6);
  const lieu = vm.runInNewContext(`const nomLieu = l => l.n + ', Belgique'; ${code}; lieu`);
  assert.equal(lieu({ value: "10 rue de Rivoli 75004 Paris" }, { n: "Paris", cp: "75004" }), "Paris (75004)");
  assert.equal(lieu({ value: "Vitrolles (13127)" }, { n: "Vitrolles", cp: "13127" }), "Vitrolles (13127)");
  assert.equal(lieu({ value: "13127" }, { n: "Vitrolles", cp: "13127" }), "13127");
  assert.equal(lieu({ value: "Lyon" }, { n: "Lyon" }), "Lyon");
  assert.equal(lieu({ value: "Bruxelles" }, { n: "Bruxelles", pays: "BE" }), "Bruxelles, Belgique");
});
