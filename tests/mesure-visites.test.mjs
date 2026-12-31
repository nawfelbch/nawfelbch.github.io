// Comptage anonyme des visites : rien de saisi n'est envoyé, le refus est respecté, chaque étape compte une fois.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const site = lire("src/assets/js/site.js");
const debut = site.indexOf("  const SANS_MESURE"), fin = site.indexOf("  const mesurer = window.secotoMesure;");
const stockage = (d = {}) => ({ getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = v; }, removeItem: (k) => { delete d[k]; } });

function monter({ prov = null, ua = "Mozilla/5.0 (iPhone)", refus = false, gpc = false } = {}) {
  const envois = [], window = { crypto: globalThis.crypto };
  const ctx = vm.createContext({ window, crypto: globalThis.crypto, prov, SUPA_URL: "https://base.test", SUPA_KEY: "cle", JSON, Boolean, location: { pathname: "/guides/" },
    navigator: { userAgent: ua, globalPrivacyControl: gpc }, sessionStorage: stockage(), localStorage: stockage(refus ? { secoto_sans_mesure: "1" } : {}),
    matchMedia: () => ({ matches: true }), fetch: async (u, o) => { envois.push([u, JSON.parse(o.body)]); return { ok: true }; } });
  vm.runInContext(site.slice(debut, fin), ctx);
  return { mesurer: window.secotoMesure, envois };
}

test("une étape compte une fois, avec la même visite, sans contenu saisi", () => {
  const { mesurer, envois } = monter({ prov: { type: "campagne", params: { utm_source: "google", utm_medium: "cpc", utm_campaign: "vitrine", utm_content: "moto_x", gclid: "SECRET" } } });
  ["visite", "prix", "visite"].forEach(mesurer);
  assert.equal(envois.length, 2);
  assert.equal(envois[0][0], "https://base.test/rest/v1/rpc/secoto_etape_site");
  assert.equal(envois[0][1].p_visite, envois[1][1].p_visite);
  assert.deepEqual(Object.keys(envois[0][1]).sort(), ["p_campagne", "p_contenu", "p_etape", "p_medium", "p_mobile", "p_page", "p_paye", "p_source", "p_visite"]);
  assert.equal(envois[0][1].p_paye, true);
  assert.doesNotMatch(JSON.stringify(envois), /SECRET/, "l'identifiant du clic ne part pas");
});
test("provenance : Google naturel, autre site, directe", () => {
  const source = (prov) => { const m = monter({ prov }); m.mesurer("visite"); return [m.envois[0][1].p_source, m.envois[0][1].p_medium]; };
  assert.deepEqual(source({ type: "google-naturel" }), ["google-naturel", null]);
  assert.deepEqual(source({ type: "referent", source: "chatgpt.com", medium: "ia", hote: "chatgpt.com" }), ["chatgpt.com", "ia"]);
  assert.deepEqual(source(null), [null, null]);
});
test("robot, refus ou signal de confidentialité du navigateur : rien n'est envoyé", () => {
  for (const o of [{ ua: "Googlebot/2.1" }, { refus: true }, { gpc: true }]) { const m = monter(o); m.mesurer("visite"); assert.equal(m.envois.length, 0); }
});
test("les étapes sont branchées et le refus est proposé dans les mentions légales", () => {
  const sim = lire("src/assets/js/simulateur.js");
  for (const e of ["simulateur", "contact", "demande"]) assert.ok(sim.includes(`mesurer('${e}')`), e);
  // 31/12/2026 : « contact » = numéro valide saisi, même si la demande ne part pas. L'étape « code » n'existe plus.
  assert.match(sim, /fTel\.addEventListener\('change', \(\) => \{ if \(telOk\(fTel\.value\.trim\(\)\)\) mesurer\('contact'\); \}\);/);
  const m = lire("src/mentions-legales.njk");
  assert.match(m, /id="mesure"/); assert.match(m, /id="refus-mesure" hidden/); assert.match(m, /90 jours/);
});
