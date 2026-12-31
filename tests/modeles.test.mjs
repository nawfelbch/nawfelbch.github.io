// Type de véhicule reconnu d'après le modèle : il change l'estimation, donc aucun modèle ambigu n'est deviné.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const ctx = vm.createContext({ window: {} });
vm.runInContext(lire("src/assets/js/modeles.js"), ctx);
const M = ctx.window.secotoModele;

const CAS = {
  citadine: ["Peugeot 208", "208", "Clio 4", "Citroën C3", "Fiat 500", "Audi A1", "Mini Cooper", "Dacia Sandero", "VW Polo", "Peugeot 206+", "Renault 5 E-Tech"],
  berline: ["Peugeot 3008", "3008", "BMW 320d", "BMW série 1", "Golf 8", "Golf 2008", "Audi A3 1.9 TDI 105", "Mercedes C220", "Classe A", "Renault Captur", "Volkswagen T-Roc", "C5 Aircross", "Range Rover Evoque", "Porsche 911", "Tesla Model 3", "Dodge Challenger", "Corvette C3", "Honda Civic", "Fiat 500X"],
  grand: ["Defender 110", "Range Rover", "BMW X5", "BMW X3", "Peugeot 5008", "Renault Espace", "Renault Scénic", "Citroën C4 Picasso", "Ford Ranger", "Nissan X-Trail", "Mercedes GLE", "Porsche Cayenne", "Volkswagen Touran"],
  utilitaire: ["Renault Trafic", "Master L3H2", "Fiat Ducato", "Ford Transit Custom", "Mercedes Sprinter", "Peugeot Boxer", "Renault Express Van", "Kangoo Express"],
  moto: ["Yamaha MT-07", "Yamaha R1", "BMW GS 1250", "BMW R 1300 RT", "Kawasaki Z900", "Vespa", "Peugeot Metropolis 400", "Harley Davidson 883", "Triumph Bonneville", "Honda CB500", "Suzuki GSX-R 750", "Moto électrique"],
  caravane: ["Caravane Hobby 460"],
  camping_car: ["Camping-car Rapido 640", "Volkswagen California", "Fourgon aménagé", "Challenger 260"],
};

test("les modèles courants sont reconnus, avec ou sans marque, accents ou chiffres en plus", () => {
  for (const [type, modeles] of Object.entries(CAS)) for (const m of modeles) assert.equal(M.type(m), type, m);
});

test("dans le doute, le client choisit : aucun type deviné", () => {
  for (const m of ["", "Renault", "Kangoo", "Kangoo 2", "Citroën Berlingo", "Mercedes Classe V", "Volkswagen Caddy", "Triumph Spitfire", "Honda Prélude", "Quad", "Voiture"]) assert.equal(M.type(m), "", m);
});

test("une marque seule ou un mot vague ne suffit pas", () => {
  for (const m of ["", "a", "Renault", "Mercedes-Benz", "Alfa Romeo", "voiture", "Moto", "une voiture", "Inconnu", "Land Rover"]) assert.equal(M.incomplet(m), true, m);
  for (const m of ["Clio", "208", "Renault Clio", "Mini", "R1", "Land Rover Defender", "Kangoo", "Moto 125"]) assert.equal(M.incomplet(m), false, m);
});

test("les types reconnus sont ceux de la liste du simulateur", () => {
  const liste = [...lire("src/_includes/simulateur.njk").matchAll(/<option value="([a-z_]+)"/g)].map((m) => m[1]);
  assert.deepEqual(Object.keys(CAS).sort(), liste.sort());
});

test("chargé avant le simulateur", () => {
  const base = lire("src/_includes/base.njk");
  assert.ok(base.indexOf("modeles.js") > 0 && base.indexOf("modeles.js") < base.indexOf("simulateur.js"));
});
