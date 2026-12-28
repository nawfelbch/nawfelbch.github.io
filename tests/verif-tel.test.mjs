// Code SMS avant l'envoi : le module décide seulement si la demande part. Aucun appel réel.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
async function verifier(reponse) {
  const ctx = vm.createContext({ window: {}, document: {}, AbortController, setTimeout, clearTimeout, JSON, Object,
    fetch: async () => { if (!reponse) throw new Error("réseau"); return reponse; } });
  vm.runInContext(lire("src/assets/js/verif-tel.js"), ctx);
  return ctx.window.secotoVerifTel({ tel: "0639980001", email: "a@exemple.fr", trajet: "A → B" });
}
const rep = (etat) => ({ ok: true, json: async () => ({ etat }) });
test("panne, réseau coupé ou service absent : la demande part quand même", async () => {
  for (const r of [null, { ok: false }, rep("passe"), rep("deja")]) assert.equal((await verifier(r)).ok, true);
});
test("numéro fixe : annoncé au service, texte pour l'e-mail", () => {
  const js = lire("src/assets/js/verif-tel.js");
  assert.match(js, /trajet, fixe: true/); assert.match(js, /canal === 'email'/); assert.match(js, /Confirmez votre e-mail/);
});
test("e-mail invalide avec un fixe, ou trop de codes : rien n'est envoyé, le visiteur sait pourquoi", async () => {
  for (const e of ["fixe", "trop"]) { const v = await verifier(rep(e)); assert.equal(v.ok, false); assert.ok(v.message.length > 20); }
});
test("les deux formulaires du site passent par le code, avant l'envoi", () => {
  for (const f of ["src/assets/js/simulateur.js", "src/assets/js/site.js"]) {
    const js = lire(f);
    assert.ok(js.indexOf("window.secotoVerifTel(") > 0 && js.indexOf("window.secotoVerifTel(") < js.indexOf("functions/devis-vitrine"), f);
  }
  const base = lire("src/_includes/base.njk");
  assert.ok(base.indexOf("verif-tel.js") < base.indexOf("/site.js"));
});
