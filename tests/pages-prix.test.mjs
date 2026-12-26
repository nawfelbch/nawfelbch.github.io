// Pages service « plateau », « panne » et « convoyage » : chaque prix affiché vient du barème.
import test from "node:test";
import assert from "node:assert/strict";
import prix from "../src/_data/prix.js";
import pages from "../src/_data/seoPages.js";

const liste = pages.toutes;
const page = (url) => { const p = liste.find((x) => x.url === url); assert.ok(p, url); return p; };
const T = globalThis.SecotoTarif, V = prix.bareme.v3;
const eur = (n) => `${Math.round(n).toLocaleString("fr-FR")} €`;
const km = (l) => Number(l[0].replace(/\D/g, ""));
const tableau = (p) => p.sections.find((s) => s.tableauPrix).tableauPrix;
const std = (g, d, roulant = true) => eur(T.prixStandard(V, g, d, roulant, "", ""));

test("plateau : le tableau par distance suit le barème", () => {
  const t = tableau(page("/services/transport-plateau/"));
  assert.ok(t.lignes.length >= 6);
  for (const l of t.lignes) assert.deepEqual(l.slice(1, 4), ["citadine", "berline", "grand"].map((g) => std(g, km(l))));
});

test("panne : le supplément non roulant vient du barème", () => {
  for (const l of tableau(page("/services/vehicule-accidente/")).lignes)
    assert.deepEqual(l.slice(1), [std("citadine", km(l)), std("citadine", km(l), false), std("grand", km(l), false), std("utilitaire", km(l), false)]);
});

test("convoyage : prise en charge + km, comparé au plateau", () => {
  for (const l of tableau(page("/services/convoyage/")).lignes)
    assert.deepEqual(l.slice(1), [eur(prix.prixConvoyage("voiture", km(l))), std("citadine", km(l)), eur(prix.prixConvoyage("utilitaire", km(l)))]);
});

test("chaque page trajet mène aux trois pages de prix", () => {
  const trajet = liste.find((p) => p.famille === "trajets");
  const urls = Object.values(trajet.liens).flat().map((l) => l.url);
  for (const u of ["/services/transport-plateau/", "/services/convoyage/", "/services/vehicule-accidente/"]) assert.ok(urls.includes(u), u);
});
