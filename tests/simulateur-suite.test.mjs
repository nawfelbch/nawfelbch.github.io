// Demande envoyée : le site ouvre la demande dans l'app (défi et offres), sans charger le jeu.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const js = lire("src/assets/js/simulateur.js"), gabarit = lire("src/_includes/simulateur.njk");
const bloc = js.slice(js.indexOf("  const defi = $('sim-defi')"), js.indexOf("  // Retour depuis l'app avec la flèche"));
const suivi = "00000000-0000-4000-8000-000000000008";

function page(reponse) {
  const el = {}, appels = [];
  const $ = (id) => (el[id] ??= { hidden: true });
  const ctx = vm.createContext({ $, APP_URL: "https://app.secoto-transport.fr/", eur: (n) => n + " €", String, JSON,
    fetch: async (url, o) => { appels.push([url, JSON.parse(o.body)]); if (!reponse) throw new Error("réseau"); return { ok: true, json: async () => reponse }; } });
  vm.runInContext(bloc + "; this.ouvrir = ouvrirSuite;", ctx);
  return { el, appels, ouvrir: async () => { ctx.ouvrir(suivi); await new Promise((r) => setTimeout(r, 5)); } };
}

test("les deux boutons ouvrent la demande du client dans l'app", async () => {
  const p = page({ etat: "a_jouer", taux: 5, plafond: 5000, restantes: 3 });
  await p.ouvrir();
  assert.equal(p.el["sim-defi-jouer"].href, `https://app.secoto-transport.fr/?suivi=jouer#devis=${suivi}`);
  assert.equal(p.el["sim-suivre"].href, `https://app.secoto-transport.fr/?suivi=voir#devis=${suivi}`);
  assert.deepEqual([p.el["sim-defi"].hidden, p.el["sim-suivre"].hidden, p.el["sim-defi-jouer"].textContent], [false, false, "Jouer maintenant"]);
  assert.deepEqual(p.appels, [["https://app.secoto-transport.fr/.netlify/functions/defi", { action: "etat", suivi }]]);
});

test("défi indisponible ou réseau coupé : « Suivre ma demande » reste seul", async () => {
  for (const r of [null, { etat: "offre", taux: 5, plafond: 5000 }, { etat: "termine", taux: 5, plafond: 5000 }, { etat: "indisponible" }]) {
    const p = page(r); await p.ouvrir();
    assert.deepEqual([p.el["sim-defi"].hidden, p.el["sim-suivre"].hidden], [true, false], r?.etat);
  }
});

test("retour après le jeu : défi à reprendre, ou gagné sans bouton de jeu", async () => {
  const repris = page({ etat: "a_jouer", commence: true, taux: 5, plafond: 5000, restantes: 1 }); await repris.ouvrir();
  assert.equal(repris.el["sim-defi-jouer"].textContent, "Reprendre le défi");
  assert.equal(repris.el["sim-defi-texte"].textContent, "Il vous reste 1 partie.");
  const gagne = page({ etat: "gagne", taux: 5, plafond: 5000 }); await gagne.ouvrir();
  assert.deepEqual([gagne.el["sim-defi"].hidden, gagne.el["sim-defi-jouer"].hidden], [false, true]);
});

test("aucun code de jeu sur le site, le lien personnel n'est envoyé à personne d'autre que l'app", () => {
  assert.ok(!js.includes("defi/defi.js") && !js.includes("import("));
  assert.match(gabarit, /<a class="btn btn-ghost sim-suivre" id="sim-suivre" hidden>Suivre ma demande<\/a>/);
  assert.match(js, /if \(recu\.suivi\) ouvrirSuite\(recu\.suivi\);/);
  assert.match(js, /suivi = null; defi\.hidden = suivre\.hidden = true;/);
});

test("carte du défi : fond sombre fixe, donc texte clair fixe, lisible dans les deux thèmes", () => {
  const css = lire("src/assets/css/site.css"), regle = /\.sim-defi\{([^}]*)\}/.exec(css)[1];
  assert.match(regle, /background:#0a1424;color:#e8edf5;/);
  assert.match(css, /\.sim-defi \.sim-legal\{color:#a9b4cc;\}/);
});
