// Une demande envoyée du simulateur porte la même provenance que les liens vers l'app.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

// Charge site.js puis simulateur.js comme dans une page, pour une visite donnée.
function visite({ search = "", referrer = "", campagne } = {}) {
  const memoire = new Map();
  const noeud = () => null;
  let charge = false; // la page « sim » n'est lue qu'au moment de l'envoi
  const document = {
    referrer, documentElement: { classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, getAttribute: noeud, dataset: {}, style: {} }, body: { classList: { add() {}, remove() {} } },
    getElementById: (id) => (charge && id === "sim" && campagne ? { dataset: { campagne } } : null), querySelector: noeud, querySelectorAll: () => [], addEventListener() {},
  };
  const window = { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), document };
  const ctx = vm.createContext({
    window, document, location: { search, pathname: "/", hash: "", hostname: "secoto-transport.fr" }, URL, URLSearchParams, AbortController, setTimeout, clearTimeout, console,
    sessionStorage: { getItem: (k) => memoire.get(k) ?? null, setItem: (k, v) => memoire.set(k, v) }, localStorage: { getItem: () => null, setItem() {} },
    navigator: { userAgent: "" }, matchMedia: window.matchMedia, fetch: async () => ({ ok: false }), addEventListener() {},
  });
  const site = lire("src/assets/js/site.js");
  const debut = site.indexOf("const CLES_PAYANT"), fin = site.indexOf("const marquerLiens");
  assert.ok(debut > 0 && fin > debut);
  vm.runInContext(`(() => { const APP = 'https://app.secoto-transport.fr'; ${site.slice(debut, fin)} })()`, ctx);
  vm.runInContext(lire("src/assets/js/tarif.js"), ctx);
  window.SecotoTarif = ctx.SecotoTarif;
  window.SecotoBareme = JSON.parse(lire("src/_data/bareme.json"));
  vm.runInContext(lire("src/assets/js/simulateur.js"), ctx);
  charge = true;
  return { ...window.__secotoSim.origine() };
}

test("Google naturel, avec la page d'arrivée", () => {
  assert.deepEqual(visite({ referrer: "https://www.google.com/", campagne: "transport-moto-nantes" }),
    { utm_source: "site", utm_medium: "organic_page", utm_campaign: "transport-moto-nantes", utm_content: "google-naturel" });
});

test("ChatGPT, réseaux sociaux et visite directe", () => {
  assert.equal(visite({ referrer: "https://chatgpt.com/" }).utm_source, "chatgpt.com");
  assert.equal(visite({ referrer: "https://www.instagram.com/" }).utm_source, "instagram");
  assert.equal(visite({ search: "?fbclid=abc" }).utm_source, "facebook");
  assert.deepEqual(visite(), { utm_source: "site", utm_medium: "organic_page", utm_campaign: "accueil" });
});

test("publicité : notée google / cpc, sans jamais transmettre l'identifiant de clic", () => {
  const o = visite({ search: "?gclid=IDENTIFIANT", referrer: "https://www.google.com/" });
  assert.deepEqual([o.utm_source, o.utm_medium], ["google", "cpc"]);
  assert.doesNotMatch(JSON.stringify(o), /IDENTIFIANT|clid/);
  assert.equal(visite({ search: "?utm_source=linkedin&utm_medium=social&utm_campaign=posts_janvier" }).utm_campaign, "posts_janvier");
});

test("l'origine reste hors de la clé anti-doublon", () => {
  const js = lire("src/assets/js/simulateur.js");
  assert.match(js, /const empreinte = JSON\.stringify\(demande\);/);
  assert.match(js, /JSON\.stringify\(\{ cle, \.\.\.demande, origine: origine\(\) \}\)/);
});
