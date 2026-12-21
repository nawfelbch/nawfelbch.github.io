// SEO programmatique SECOTO — vague 1.
// ----------------------------------------------------------------------------
// Toutes les pages « trajet », « ville », « véhicule × ville », « service »,
// « région » et les pages hub sont construites ici, à partir de faits :
//   - villes : référentiel officiel INSEE / Etalab (seo/villes.json) ;
//   - distances, durées, autoroutes, péages : itinéraires OSRM (seo/routes.json) ;
//   - prix : barème réel de l'app (bareme.json, relu chaque nuit), avec le même
//     calcul que le simulateur (assets/js/tarif.js) ;
//   - missions : commandes SECOTO réellement livrées (seo/missions.json).
// Aucun prix, aucun avis, aucune statistique n'est écrit à la main.
// Règle juridique : SECOTO met en relation, un transporteur professionnel
// indépendant et vérifié exécute le transport.
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import prix from "./prix.js";
import site from "./site.js";

const require = createRequire(import.meta.url);
const VILLES = require("./seo/villes.json");
const ROUTES = require("./seo/routes.json");
const MISSIONS = require("./seo/missions.json").missions;
const CONFIG = require("./seo/config.json");

const T = globalThis.SecotoTarif;
const V = prix.bareme.v3;
const C = prix.bareme.convoyage;
const L = prix.libelles;
const euros = (n) => `${Math.round(n).toLocaleString("fr-FR")} €`;
const nf = (n) => Math.round(n).toLocaleString("fr-FR");

// Date réelle de dernière modification du contenu généré (historique git).
function dateGit(...chemins) {
  try {
    const d = execSync(`git log -1 --format=%cI -- ${chemins.join(" ")}`, { encoding: "utf8" }).trim();
    if (d) return d.slice(0, 10);
  } catch {}
  return new Date().toISOString().slice(0, 10);
}
const LASTMOD = dateGit("src/_data/seoPages.js", "src/_data/seo", "src/_includes/seo-page.njk");

// ---------------------------------------------------------------- outils texte
function hash(s) {
  let h = 2166136261;
  for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
// Choix déterministe d'une formulation (la même page garde toujours la même).
const un = (graine, liste) => liste[hash(graine) % liste.length];
const duree = (min) => {
  const total = Math.round(min / 5) * 5;
  const h = Math.floor(total / 60), m = total % 60;
  if (h === 0) return `${m} min`;
  return m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`;
};
const liste = (arr) => arr.length <= 1 ? (arr[0] || "") : `${arr.slice(0, -1).join(", ")} et ${arr[arr.length - 1]}`;
const voyelle = (s) => /^[aeiouyàâéèêîïôûhAEIOUYÀÂÉÈÊÎÏÔÛH]/.test(s);
const de = (nom) => (voyelle(nom) ? `d’${nom}` : `de ${nom}`);
const aVille = (nom) => (/^Le /.test(nom) ? `au ${nom.slice(3)}` : /^La /.test(nom) ? `à ${nom}` : `à ${nom}`);
const deVille = (nom) => (/^Le /.test(nom) ? `du ${nom.slice(3)}` : de(nom));
const PREPOSITION_REGION = {
  "Île-de-France": "en Île-de-France", "Provence-Alpes-Côte d'Azur": "en Provence-Alpes-Côte d’Azur",
  "Auvergne-Rhône-Alpes": "en Auvergne-Rhône-Alpes", "Occitanie": "en Occitanie", "Nouvelle-Aquitaine": "en Nouvelle-Aquitaine",
  "Hauts-de-France": "dans les Hauts-de-France", "Grand Est": "dans le Grand Est", "Bretagne": "en Bretagne",
  "Pays de la Loire": "dans les Pays de la Loire", "Normandie": "en Normandie",
  "Bourgogne-Franche-Comté": "en Bourgogne-Franche-Comté", "Centre-Val de Loire": "en Centre-Val de Loire",
};
const enRegion = (r) => PREPOSITION_REGION[r] || `en ${r}`;
const nomRegion = (r) => r.replace("'", "’");
// Première formulation qui tient dans la limite (title 60, description 155).
function borne(max, ...candidats) {
  const ok = candidats.find((c) => c && c.length <= max);
  if (ok) return ok;
  const c = candidats[candidats.length - 1];
  return c.slice(0, c.lastIndexOf(" ", max - 1)) + "…";
}

// ---------------------------------------------------------------- repères
// Caractéristiques géographiques stables, utilisées pour les conseils.
const MONTAGNE = new Set(["grenoble", "annecy", "chambery", "clermont-ferrand"]);
const LITTORAL = new Set(["marseille", "nice", "toulon", "le-havre", "brest", "la-rochelle", "cannes", "bayonne"]);
const FRONTIERE = {
  strasbourg: "l’Allemagne", mulhouse: "la Suisse et l’Allemagne", lille: "la Belgique", metz: "le Luxembourg",
  nice: "l’Italie et Monaco", bayonne: "l’Espagne", perpignan: "l’Espagne", annecy: "la Suisse", besancon: "la Suisse",
};
const CENTRE_DENSE = new Set(["paris", "lyon", "marseille", "lille", "bordeaux", "toulouse", "nice", "strasbourg", "nantes"]);

const ville = Object.fromEntries(VILLES.map((v) => [v.slug, v]));
const paris = ville.paris;
const GRANDES = VILLES.filter((v) => !v.idf || v.slug === "paris");
const IDF = VILLES.filter((v) => v.idf && v.slug !== "paris");

const rad = (x) => (x * Math.PI) / 180;
function volOiseau(a, b) {
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
const voisines = (v, n = 3) => VILLES.filter((x) => x !== v).map((x) => ({ x, d: volOiseau(v, x) })).sort((p, q) => p.d - q.d).slice(0, n);

// Portrait factuel d'une ville (INSEE + itinéraires) : plusieurs phrases,
// formulées selon la page, pour que chaque page parle vraiment de ses villes.
function portrait(v, graine, role) {
  const statut = v.capitaleRegion ? `capitale régionale ${nomRegion(v.region).match(/^[AEIOUYÎ]/) ? "d’" : "de "}${nomRegion(v.region)}` : v.prefecture ? `préfecture du département ${v.departementNom} (${v.departement})` : `une ville du département ${v.departementNom} (${v.departement})`;
  const vs = voisines(v, 3).map(({ x, d }) => `${x.nom} (${nf(d)} km à vol d’oiseau)`);
  const cps = v.codesPostaux.length > 1 ? `${v.codesPostaux.length} codes postaux (${v.codesPostaux[0]} à ${v.codesPostaux[v.codesPostaux.length - 1]})` : `le code postal ${v.codesPostaux[0]}`;
  const tags = [];
  if (LITTORAL.has(v.slug)) tags.push("sur le littoral");
  if (MONTAGNE.has(v.slug)) tags.push("au contact du relief");
  if (FRONTIERE[v.slug]) tags.push(`près de ${FRONTIERE[v.slug]}`);
  const lieu = tags.length ? `, ${liste(tags)}` : "";
  const phrases = un(graine + role + v.slug, [
    [`${v.nom}, ${statut}${lieu}, compte ${nf(v.population)} habitants selon l’INSEE.`, `Le transporteur peut intervenir à toute adresse de la commune, qui couvre ${cps}.`, `Villes les plus proches parmi celles que nous présentons : ${liste(vs)}.`],
    [`Avec ${nf(v.population)} habitants (INSEE), ${v.nom} est ${statut}${lieu}.`, `Ses voisines les plus proches sur ce site sont ${liste(vs)}.`, `Enlèvement ou livraison possibles partout dans la commune (${cps}).`],
    [`${v.nom} (${v.departement}) : ${nf(v.population)} habitants, ${statut.replace(/ \(\d+[AB]?\)$/, "")}${lieu}, ${enRegion(v.region)}.`, `La commune compte ${cps} ; l’adresse exacte se précise à la réservation.`, `À proximité : ${liste(vs)}.`],
  ]);
  return phrases.join(" ");
}

// Itinéraire entre deux villes, dans un sens ou dans l'autre.
function route(a, b) {
  return ROUTES[`${a}|${b}`] || ROUTES[`${b}|${a}`] || null;
}

// ---------------------------------------------------------------- prix
// Prix Standard / Express d'un gabarit sur un trajet (barème réel).
function tarif(gabarit, km, roulant, a, b) {
  const std = T.prixStandard(V, gabarit, km, roulant, a.departement, b.departement);
  if (!std) return null;
  return { standard: std, express: T.prixExpress(V, std, gabarit, km) };
}
const convoyage = (classe, km) => prix.prixConvoyage(classe, km);
function casZone(a, b) {
  const da = a.departement, db = b.departement;
  if (V.axe_departements.includes(da) && V.axe_departements.includes(db)) return "axe";
  if (!V.grandes_zones.includes(da) || !V.grandes_zones.includes(db)) return "hors_zone";
  return "normal";
}
const couloirMoto = (a, b) => {
  const z = V.moto_couloir;
  return (z.zone_a.includes(a.departement) && z.zone_b.includes(b.departement)) || (z.zone_b.includes(a.departement) && z.zone_a.includes(b.departement));
};

function grillePrix(a, b, km) {
  const lignes = [
    ["Citadine (Clio, 208, Polo…)", "citadine", true],
    ["Berline ou SUV compact", "berline", true],
    ["4x4 ou grand SUV", "grand", true],
    ["Moto ou scooter", "moto", true],
    ["Utilitaire (jusqu’à 3,5 t)", "utilitaire", true],
    ["Citadine non roulante", "citadine", false],
  ];
  return lignes.map(([libelle, g, roulant]) => {
    const t = tarif(g, km, roulant, a, b);
    return { libelle, standard: euros(t.standard), express: euros(t.express), brut: t };
  });
}

// ---------------------------------------------------------------- liens
const urlTrajet = (a, b) => `/transport-voiture/${a.slug}-${b.slug}/`;
const urlVille = (v) => `/transport-vehicule/${v.slug}/`;
const urlRegion = (slugRegion) => `/regions/${slugRegion}/`;
const VEHICULES = {
  moto: { un: "une moto", mon: "ma moto", enleve: "enlevée", court: "Transport moto", slug: "transport-moto", libelle: "moto", titre: "Transport de moto", gabarit: "moto", roulant: true },
  utilitaire: { un: "un utilitaire", mon: "mon utilitaire", enleve: "enlevé", court: "Transport utilitaire", slug: "transport-utilitaire", libelle: "utilitaire", titre: "Transport d’utilitaire", gabarit: "utilitaire", roulant: true },
  nonRoulant: { un: "un véhicule non roulant", mon: "mon véhicule", enleve: "enlevé", court: "Véhicule non roulant", slug: "transport-vehicule-non-roulant", libelle: "véhicule non roulant", titre: "Transport de véhicule non roulant", gabarit: "citadine", roulant: false },
  collection: { un: "un véhicule de collection", mon: "mon véhicule de collection", enleve: "enlevé", court: "Voiture de collection", slug: "transport-vehicule-de-collection", libelle: "véhicule de collection", titre: "Transport de véhicule de collection", gabarit: "berline", roulant: true },
};
const urlVehiculeVille = (cle, v) => `/${VEHICULES[cle].slug}/${v.slug}/`;
const SERVICES = {
  plateau: { url: "/services/transport-plateau/", nom: "Transport sur plateau" },
  porteVoitures: { url: "/services/porte-voitures/", nom: "Transport en porte-voitures" },
  convoyage: { url: "/services/convoyage/", nom: "Convoyage par chauffeur" },
  accidente: { url: "/services/vehicule-accidente/", nom: "Véhicule en panne ou accidenté" },
};

// ---------------------------------------------------------------- missions
function missionsProches(deps) {
  return MISSIONS.filter((m) => deps.includes(m.depDe) || deps.includes(m.depVers)).slice(0, 3);
}
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const texteMission = (m) => {
  const [an, mo] = m.mois.split("-");
  const veh = m.vehicule === "moto" ? "une moto" : m.vehicule === "utilitaire" ? "un utilitaire" : "une voiture";
  const etat = m.roulant ? "" : m.vehicule === "utilitaire" ? " non roulant" : " non roulante";
  return `${m.de} → ${m.vers} : ${veh}${etat}, ${m.mode === "convoyage" ? "en convoyage" : "sur plateau"} (${MOIS[Number(mo) - 1]} ${an})`;
};

// ---------------------------------------------------------------- bloc commun
// Déroulement : quatre étapes, formulées de trois façons selon la page.
function deroulement(graine, a, b, decal = 0) {
  const variante = (hash(graine) + decal) % 3;
  if (variante === 0) return [
    `Vous saisissez l’adresse de départ ${aVille(a.nom).replace(/^à /, "à ")}, l’adresse d’arrivée et le type de véhicule : le prix s’affiche aussitôt, sans inscription.`,
    "Vous laissez votre e-mail ou votre téléphone, sans compte. La demande part aux transporteurs vérifiés compatibles, qui vous envoient leur prix sous 24 h.",
    "Le transporteur qui accepte la mission vous contacte, réalise un état des lieux photo au chargement, puis charge le véhicule sur son plateau ou prend le volant en convoyage.",
    `À l’arrivée ${aVille(b.nom).replace(/^à /, "à ")}, un second état des lieux photo est fait avec vous ; vous réglez seulement à ce moment-là.`,
  ];
  if (variante === 1) return [
    `Prix immédiat : renseignez le trajet ${deVille(a.nom)} ${aVille(b.nom)} dans l’application et choisissez votre offre (Standard, Express, ou convoyage pour un véhicule roulant).`,
    "Réservation sans paiement : votre carte bancaire est seulement enregistrée en garantie, rien n’est débité tant que le véhicule n’est pas livré.",
    "Prise en charge : un transporteur professionnel indépendant, dont SECOTO a vérifié l’immatriculation, l’inscription au registre et l’assurance, vient chercher le véhicule et fait l’état des lieux photo.",
    "Livraison : état des lieux d’arrivée et remise des clés. Vous réglez directement le transporteur que vous avez choisi, selon les modalités de son offre (virement, espèces…). SECOTO n’encaisse rien.",
  ];
  return [
    `Étape 1 — le devis : adresse exacte ${deVille(a.nom)} et ${deVille(b.nom)}, gabarit du véhicule, roulant ou non. Le prix calculé par l’application tient compte de tout cela.`,
    "Étape 2 — la réservation : vous choisissez la date d’enlèvement souhaitée et enregistrez une carte. Aucun prélèvement à la commande.",
    "Étape 3 — l’enlèvement : le transporteur arrive au rendez-vous convenu, photographie le véhicule sous tous les angles et le sangle sur le plateau (ou prend la route en convoyage).",
    "Étape 4 — la remise : vérification contradictoire à l’arrivée, puis règlement. Vous suivez l’avancement dans l’application à chaque étape.",
  ];
}

// ================================================================ PAGES TRAJET
function pageTrajet(a, b, r, lot) {
  const km = r.km, g = `${a.slug}-${b.slug}`;
  // Les deux sens d'un même trajet prennent toujours des formulations différentes.
  const tri = [a.slug, b.slug].sort(), paire = tri.join("|"), decal = a.slug === tri[0] ? 0 : 1;
  const U = (k, l) => l[(hash(paire + k) + decal) % l.length];
  const grille = grillePrix(a, b, km);
  const cit = grille[0].brut, moto = grille[3].brut, util = grille[4].brut, nr = grille[5].brut;
  const convV = convoyage("voiture", km), convU = convoyage("utilitaire", km);
  const zone = casZone(a, b);
  const autoroutes = r.autoroutes || [];
  const longe = (r.longe || []).map((s) => ville[s]?.nom).filter(Boolean);
  const titreCourt = `${a.nom} → ${b.nom}`;

  const intro = [
    U("i1", [
      `${b.nom} se trouve à ${nf(km)} km ${deVille(a.nom)} par la route, soit environ ${duree(r.minutes)} de conduite${autoroutes.length ? `, principalement par ${liste(autoroutes.slice(0, 3).map((x) => `l’${x}`))}` : ""}.`,
      `Entre ${a.nom} et ${b.nom}, l’itinéraire routier le plus court compte ${nf(km)} km et demande environ ${duree(r.minutes)} au volant${autoroutes.length ? ` (${liste(autoroutes.slice(0, 3))})` : ""}.`,
      `Comptez ${nf(km)} km de route ${deVille(a.nom)} ${aVille(b.nom)}, environ ${duree(r.minutes)} sans les pauses${autoroutes.length ? `, en empruntant surtout ${liste(autoroutes.slice(0, 3).map((x) => `l’${x}`))}` : ""}.`,
    ]),
    U("i2", [
      `Avec SECOTO, vous obtenez le prix exact de ce transport en quelques secondes, puis un transporteur professionnel indépendant et vérifié prend en charge votre voiture, votre moto ou votre utilitaire. Rien n’est payé avant la livraison.`,
      `SECOTO calcule le prix de ce trajet immédiatement et transmet votre demande à des transporteurs professionnels vérifiés : c’est l’un d’eux qui exécute le transport, sur plateau ou en convoyage. Vous ne réglez qu’à l’arrivée.`,
      `Le prix se calcule en ligne en quelques secondes. SECOTO organise ensuite la mise en relation avec un transporteur professionnel indépendant, contrôlé avant chaque ouverture de compte, et vous ne payez qu’une fois le véhicule livré.`,
    ]),
  ];

  // Prix et explication de la zone.
  const zoneTexte = {
    axe: `${a.nom} et ${b.nom} sont toutes deux sur l’axe Île-de-France – Lyon – Marseille – Côte d’Azur, le plus desservi par les transporteurs : pour une voiture, c’est la grille la moins chère du barème.`,
    normal: `${a.nom} (${a.departement}) et ${b.nom} (${b.departement}) sont deux zones bien desservies par les transporteurs : le prix d’une voiture suit la grille standard du barème, sans majoration.`,
    hors_zone: `L’un des deux départements (${a.departement === b.departement ? a.departement : `${a.departement} ou ${b.departement}`}) compte moins de transporteurs réguliers : pour une voiture, le barème applique la grille « hors grandes zones », qui tient compte du retour à vide probable du camion.`,
  }[zone];
  const prixParas = [
    U("p1", [
      `Pour une citadine qui roule, le transport sur plateau ${deVille(a.nom)} ${aVille(b.nom)} coûte ${euros(cit.standard)} en Standard (enlèvement sous ${L.standardDelai}) et ${euros(cit.express)} en Express (sous ${L.expressDelai}). ${zoneTexte}`,
      `${zoneTexte} Résultat pour une citadine roulante : ${euros(cit.standard)} avec un enlèvement sous ${L.standardDelai}, ou ${euros(cit.express)} si elle doit partir sous ${L.expressDelai}.`,
    ]),
    couloirMoto(a, b)
      ? `Pour une moto, ce trajet relie l’Île-de-France à la Provence ou à la Côte d’Azur : le prix est plafonné à ${L.plafondMoto} en Standard, ici ${euros(moto.standard)}.`
      : U("p2", [
        `Une moto ou un scooter voyage sanglé sur un plateau pour ${euros(moto.standard)} en Standard ; un utilitaire jusqu’à 3,5 t revient à ${euros(util.standard)}, selon le barème des véhicules lourds.`,
        `Autres véhicules sur ce trajet : ${euros(util.standard)} pour un utilitaire de 3,5 t au plus (barème des véhicules lourds) et ${euros(moto.standard)} pour une moto ou un scooter, toujours en Standard.`,
      ]),
    `Ces montants sont ceux du barème en vigueur, pour des adresses en ville et sans remise. Le prix définitif s’affiche dans l’application pour vos adresses exactes : il ne change plus une fois la commande passée.`,
  ];

  // Plateau ou convoyage : comparaison chiffrée sur ce trajet.
  const ecart = convV - cit.standard;
  const choix = [
    `En convoyage, un chauffeur professionnel conduit votre voiture jusqu’${b.nom.startsWith("Le ") ? "au " + b.nom.slice(3) : "à " + b.nom} : ${euros(convV)} pour ${nf(km)} km (${L.convoyagePriseEnCharge} de prise en charge + ${L.convoyageKm} par km, carburant et péages inclus). Pour un utilitaire, le convoyage revient à ${euros(convU)}.`,
    ecart > 0
      ? U("c2", [`Sur cette distance, le plateau Standard est donc moins cher que le convoyage de ${euros(ecart)} pour une citadine, et votre compteur n’augmente pas d’un kilomètre. Le convoyage reste utile si vous êtes pressé et que le véhicule est roulant, assuré et en règle.`,
          `Le calcul est vite fait : ${euros(ecart)} d’écart en faveur du plateau Standard pour une citadine, sans aucun kilomètre ajouté au compteur. Le convoyage se justifie surtout pour un départ rapide d’un véhicule roulant, assuré et en règle.`])
      : U("c2", [`Sur cette distance, le convoyage est moins cher que le plateau Standard de ${euros(-ecart)} pour une citadine roulante, assurée et en règle. Le plateau reste indispensable pour une moto, un véhicule non roulant, sans contrôle technique ou de valeur.`,
          `Ici, le convoyage l’emporte de ${euros(-ecart)} sur le plateau Standard pour une citadine en état de rouler et assurée. Pour une moto, un véhicule en panne, sans contrôle technique ou de valeur, le plateau reste la seule bonne solution.`]),
    `Véhicule en panne ou accidenté : seul le plateau convient. Pour une citadine non roulante, comptez ${euros(nr.standard)} en Standard sur ce trajet ; précisez dans l’application si le véhicule peut être poussé ou s’il faut un treuil.`,
  ];

  // Itinéraire.
  const itin = [];
  if (autoroutes.length) itin.push(`L’itinéraire calculé emprunte ${liste(autoroutes.map((x) => `l’${x}`))}. Les éventuels péages ne vous sont jamais refacturés : ils sont compris dans le prix du convoyage et à la charge du transporteur sur plateau.`);
  else itin.push("Le trajet se fait surtout par le réseau national et départemental, sans longue section d’autoroute.");
  if (longe.length) itin.push(`La route passe à proximité ${deVille(liste(longe.slice(0, 5)))} : les transporteurs qui desservent déjà ces villes peuvent intégrer votre véhicule à leur tournée.`);
  itin.push(a.region === b.region
    ? `Le trajet reste ${enRegion(a.region)}, du département ${a.departement} (${a.departementNom}) au ${b.departement} (${b.departementNom}).`
    : `Il relie ${a.departementNom} (${a.departement}, ${nomRegion(a.region)}) à ${b.departementNom} (${b.departement}, ${nomRegion(b.region)}).`);

  // Conseils propres au trajet.
  const conseils = [];
  if (km >= 700) conseils.push(U("c1", [
    `Sur plus de ${nf(Math.floor(km / 100) * 100)} km, réservez quelques jours à l’avance en Standard : la fenêtre d’enlèvement de ${L.standardDelai} laisse au transporteur le temps de regrouper votre véhicule avec d’autres sur le même axe, ce qui explique un prix plus bas qu’en Express.`,
    `Pour un trajet aussi long, l’offre Standard est la plus intéressante : le transporteur dispose de ${L.standardDelai} pour organiser l’enlèvement et optimiser son chargement.`,
  ]));
  else if (km <= 250) conseils.push(`Sur un trajet court comme celui-ci (${nf(km)} km), l’écart entre plateau et convoyage est faible : choisissez selon l’état du véhicule et votre délai.`);
  else conseils.push(U("c3", [`À ${nf(km)} km, la date exacte de chargement se cale avec le transporteur dans la fenêtre que vous avez choisie ; vous êtes prévenu à chaque étape dans l’application.`, `Pour ${nf(km)} km, réservez dès que votre date est connue : le transporteur fixe avec vous le jour de chargement dans la fenêtre Standard ou Express.`]));
  if (CENTRE_DENSE.has(a.slug) || CENTRE_DENSE.has(b.slug)) {
    const dense = [a, b].filter((v) => CENTRE_DENSE.has(v.slug)).map((v) => v.nom);
    conseils.push(`À ${liste(dense)}, un camion plateau ne peut pas toujours s’arrêter devant chez vous : indiquez dans la commande une adresse où il peut stationner quelques minutes (parking, rue large, zone de livraison).`);
  }
  for (const v of [a, b]) {
    if (MONTAGNE.has(v.slug)) { conseils.push(`${v.nom} est au pied du relief : de novembre à mars, gardez un peu de souplesse sur la date, la neige peut décaler un chargement ou une livraison.`); break; }
  }
  for (const v of [a, b]) {
    if (FRONTIERE[v.slug]) { conseils.push(`${v.nom} est proche de ${FRONTIERE[v.slug]} : si votre véhicule part ou arrive de l’autre côté de la frontière, le prix se calcule aussi dans l’application ou sur demande.`); break; }
  }
  conseils.push(U("c9", [
    "Videz le véhicule de vos effets personnels, laissez un double des clés au transporteur et prévenez la personne qui le réceptionnera.",
    "Retirez les objets de valeur, notez le kilométrage et vérifiez que la carte grise est dans le véhicule ou remise au transporteur.",
    "Avant l’enlèvement, lavez le véhicule si possible : l’état des lieux photo n’en sera que plus précis, au départ comme à l’arrivée.",
  ]));

  // Sens du trajet par rapport à Paris : contenu propre à l'enlèvement ou à la livraison.
  const sens = [];
  const idfLiens = (n, dec) => IDF.slice(dec, dec + n).map((v) => v.nom);
  if (a.slug === "paris") sens.push({ h2: "Enlèvement à Paris et en Île-de-France", p: [
    `Le transporteur vient chercher le véhicule à l’adresse que vous indiquez dans Paris (${paris.codesPostaux.length} codes postaux, du ${paris.codesPostaux[0]} au ${paris.codesPostaux[paris.codesPostaux.length - 1]}) ou en proche banlieue. Pour un départ de ${liste(idfLiens(4, hash(g) % 20))}, le prix vers ${b.nom} se calcule de la même façon dans l’application.`,
    `Dans Paris, le stationnement d’un camion plateau est souvent le point délicat : un parking public, une contre-allée ou une zone de livraison facilite le chargement. Si le véhicule est en parking souterrain, vérifiez qu’il peut en sortir par ses propres moyens ; sinon, signalez-le comme non roulant.`,
  ] });
  if (b.slug === "paris") sens.push({ h2: "Livraison à Paris et en Île-de-France", p: [
    `À l’arrivée, le véhicule est livré à l’adresse de votre choix dans Paris ou ailleurs en Île-de-France (${liste(idfLiens(4, hash(g) % 20))}…). Une personne doit être présente pour l’état des lieux d’arrivée et la remise des clés : vous pouvez désigner un proche dans la commande.`,
    `Le paiement se fait à ce moment-là, une fois le véhicule contrôlé. Si l’adresse de livraison ne permet pas à un camion de s’arrêter, convenez avec le transporteur d’un point proche, à indiquer dans l’application.`,
  ] });

  // Missions réelles à proximité.
  const missions = missionsProches([a.departement, b.departement]);

  // FAQ (formulations variées, réponses chiffrées).
  const faq = [
    { q: U("q1", [`Quel est le prix d’un transport de voiture ${deVille(a.nom)} ${aVille(b.nom)} ?`, `Combien coûte le transport d’une voiture entre ${a.nom} et ${b.nom} ?`, `Quel budget prévoir pour faire transporter une voiture ${deVille(a.nom)} ${aVille(b.nom)} ?`]),
      r: U("r1", [`Sur plateau, ${euros(cit.standard)} en Standard et ${euros(cit.express)} en Express pour une citadine roulante, d’après le barème actuel ; ${euros(convV)} en convoyage. Le prix exact pour vos adresses s’affiche dans l’application, sans inscription.`,
        `${euros(convV)} en convoyage, ou sur plateau ${euros(cit.standard)} (Standard) et ${euros(cit.express)} (Express) pour une citadine. L’application donne le prix au centime près pour vos adresses, sans créer de compte.`]) },
    { q: U("q2", [`Quelle distance entre ${a.nom} et ${b.nom} ?`, `Combien de kilomètres ${deVille(a.nom)} ${aVille(b.nom)} ?`]),
      r: `${nf(km)} km par la route, soit environ ${duree(r.minutes)} de conduite${autoroutes.length ? `, surtout par ${liste(autoroutes.slice(0, 2).map((x) => `l’${x}`))}` : ""}.` },
    { q: U("q3", [`Sous quel délai mon véhicule est-il enlevé ${aVille(a.nom)} ?`, `Quand le transporteur passe-t-il prendre le véhicule ${aVille(a.nom)} ?`]),
      r: U("r3", [`En Standard, l’enlèvement a lieu sous ${L.standardDelai} ; en Express, sous ${L.expressDelai}. La demande part aux transporteurs vérifiés dès la réservation, et vous êtes prévenu dès qu’un transporteur l’accepte.`,
        `Sous ${L.expressDelai} en Express, sous ${L.standardDelai} en Standard. Dès votre réservation, les transporteurs vérifiés reçoivent la demande ; une notification vous prévient quand l’un d’eux l’accepte.`]) },
    { q: U("q4", [`Ma moto peut-elle faire ${a.nom} – ${b.nom} ?`, `Et pour une moto ou un scooter ?`]),
      r: `Oui, sur plateau, sanglée : ${euros(moto.standard)} en Standard sur ce trajet${couloirMoto(a, b) ? ` (prix plafonné à ${L.plafondMoto} entre l’Île-de-France et la Provence ou la Côte d’Azur)` : ""}.` },
    { q: "Quand est-ce que je paie ?", r: "Vous réglez directement le transporteur que vous avez choisi, selon les modalités de son offre (virement, espèces…). SECOTO n’encaisse rien." },
  ];

  const liens = {
    "Le trajet dans l’autre sens": [{ url: urlTrajet(b, a), nom: `Transport ${deVille(b.nom)} ${aVille(a.nom)}` }],
    [`Autres trajets au départ ${deVille(a.nom)}`]: [],
    "Pour aller plus loin": [
      { url: urlVille(a), nom: `Transport de véhicule ${aVille(a.nom)}` },
      { url: urlVille(b), nom: `Transport de véhicule ${aVille(b.nom)}` },
      { url: SERVICES.plateau.url, nom: SERVICES.plateau.nom },
      { url: SERVICES.convoyage.url, nom: SERVICES.convoyage.nom },
      { url: urlRegion(b.regionSlug), nom: `Transport de véhicule ${enRegion(b.region)}` },
    ],
  };

  return {
    famille: "trajets", lot, cle: g,
    url: urlTrajet(a, b),
    a: a.slug, b: b.slug,
    title: borne(60, `Transport voiture ${a.nom} → ${b.nom} : ${nf(km)} km, dès ${euros(cit.standard)} | SECOTO`,
      `Transport voiture ${a.nom} → ${b.nom}, dès ${euros(cit.standard)} | SECOTO`, `Voiture ${a.nom} → ${b.nom} : dès ${euros(cit.standard)} | SECOTO`,
      `${a.nom} → ${b.nom} : transport dès ${euros(cit.standard)} | SECOTO`, `${a.nom} → ${b.nom} | SECOTO`),
    description: borne(155, `Transport de voiture ${deVille(a.nom)} ${aVille(b.nom)} (${nf(km)} km) : ${euros(cit.standard)} sur plateau, ${euros(convV)} en convoyage. Prix immédiat, paiement à la livraison.`,
      `Voiture ${deVille(a.nom)} ${aVille(b.nom)} (${nf(km)} km) : ${euros(cit.standard)} sur plateau, ${euros(convV)} en convoyage. Paiement à la livraison.`),
    h1: `Transport de voiture ${deVille(a.nom)} ${aVille(b.nom)}`,
    intro,
    chiffres: [
      { v: `${nf(km)} km`, l: "par la route" },
      { v: duree(r.minutes), l: "de conduite" },
      { v: `dès ${euros(cit.standard)}`, l: "sur plateau (Standard)" },
      { v: `sous ${L.standardDelai}`, l: `enlèvement (${L.expressDelai} en Express)` },
    ],
    sections: [
      { h2: `Prix du transport ${titreCourt}`, p: prixParas, tableau: { titre: `Prix ${deVille(a.nom)} ${aVille(b.nom)} (${nf(km)} km), barème actuel`, lignes: grille } },
      { h2: "Plateau ou convoyage sur ce trajet ?", p: choix },
      { h2: `L’itinéraire ${deVille(a.nom)} ${aVille(b.nom)}`, p: itin },
      { h2: U("hd", [`Au départ ${deVille(a.nom)}`, `Enlèvement ${aVille(a.nom)}`, `${a.nom}, ville de départ`]), p: [portrait(a, g, "depart")] },
      { h2: U("ha", [`À l’arrivée ${aVille(b.nom)}`, `Livraison ${aVille(b.nom)}`, `${b.nom}, ville d’arrivée`]), p: [portrait(b, g, "arrivee")] },
      ...sens,
      { h2: "Comment se passe le transport", ol: deroulement(paire, a, b, decal) },
      { h2: "Nos conseils pour ce trajet", ul: conseils },
      ...(missions.length ? [{ h2: "Missions récentes dans ces départements", p: ["Exemples de transports organisés par SECOTO et réellement livrés, au départ ou à l’arrivée de ces départements :"], ul: missions.map(texteMission) }] : []),
    ],
    faq,
    liens,
    fil: [{ nom: "Trajets", url: "/trajets/" }, { nom: titreCourt, url: urlTrajet(a, b) }],
    cta: { texte: `Calculer mon prix ${titreCourt}`, slug: `trajet-${g}` },
    renovation: false,
    schema: serviceSchema(`Transport de véhicule ${deVille(a.nom)} ${aVille(b.nom)}`, Math.min(cit.standard, convV), [a, b]),
    source: `Distance et durée : itinéraire OSRM (données OpenStreetMap) calculé le ${r.calculeLe.split("-").reverse().join("/")}. Prix : barème SECOTO en vigueur.`,
  };
}

function serviceSchema(nom, minimum, villes) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: nom,
    serviceType: "Transport de véhicules",
    provider: { "@id": `${site.url}/#organisation` },
    areaServed: villes.map((v) => ({ "@type": "City", name: v.nom })),
    offers: { "@type": "Offer", priceCurrency: "EUR", priceSpecification: { "@type": "PriceSpecification", minPrice: minimum, priceCurrency: "EUR" } },
  };
}

// ================================================================ PAGES VILLE
function destinationsDe(v, n = 10) {
  const out = [];
  for (const [cle, r] of Object.entries(ROUTES)) {
    const [x, y] = cle.split("|");
    if (x === v.slug) out.push({ autre: ville[y], r });
    else if (y === v.slug) out.push({ autre: ville[x], r });
  }
  return out.filter((d) => d.autre && (!d.autre.idf || d.autre.slug === "paris"))
    .sort((p, q) => (q.autre.population - p.autre.population)).slice(0, n)
    .sort((p, q) => p.r.km - q.r.km);
}

function pageVille(v, lot) {
  const g = `ville-${v.slug}`;
  const dests = destinationsDe(v, v.idf ? 10 : 12);
  const lignes = dests.map(({ autre, r }) => {
    const t = tarif("citadine", r.km, true, v, autre);
    const m = tarif("moto", r.km, true, v, autre);
    const aPage = !v.idf && TRAJETS_INDEX.has(`${v.slug}|${autre.slug}`);
    return { nom: autre.nom, url: aPage ? urlTrajet(v, autre) : (TRAJETS_INDEX.has(`${autre.slug}|${v.slug}`) && !v.idf ? urlTrajet(autre, v) : urlVille(autre)), km: `${nf(r.km)} km`, duree: duree(r.minutes), voiture: euros(t.standard), moto: euros(m.standard), convoyage: euros(convoyage("voiture", r.km)) };
  });
  const autorDep = [...new Set(dests.map((d) => (d.r.autoroutes || [])[0]).filter(Boolean))].slice(0, 4);
  const plusProche = dests[0], plusLoin = dests[dests.length - 1];
  const statut = v.capitaleRegion ? `capitale de la région ${nomRegion(v.region)}` : v.prefecture ? `préfecture du département ${v.departementNom}` : `commune du département ${v.departementNom}`;
  const cps = v.codesPostaux.length > 1 ? `${v.codesPostaux.length} codes postaux, de ${v.codesPostaux[0]} à ${v.codesPostaux[v.codesPostaux.length - 1]}` : `code postal ${v.codesPostaux[0]}`;

  const intro = [
    `${v.nom}, ${statut} (${v.departement}), compte ${nf(v.population)} habitants (${cps}). SECOTO y organise le transport de voitures, motos, utilitaires et véhicules non roulants, au départ comme à l’arrivée, avec des transporteurs professionnels indépendants et vérifiés.`,
    un(g, [
      `Le prix de chaque transport s’affiche immédiatement dans l’application, pour vos adresses exactes. Vous réservez sans rien payer : le règlement se fait à la livraison.`,
      `Indiquez votre trajet, votre véhicule et s’il roule : le prix tombe en quelques secondes. Les transporteurs vérifiés vous envoient ensuite leur prix sous 24 h.`,
    ]),
  ];
  const sections = [];
  sections.push({
    h2: `Prix depuis ${v.nom} vers les grandes villes`,
    p: [
      `Les prix ci-dessous sont calculés avec le barème actuel, pour des adresses en ville, sur les vraies distances routières. Du plus proche (${plusProche.autre.nom}, ${nf(plusProche.r.km)} km) au plus éloigné (${plusLoin.autre.nom}, ${nf(plusLoin.r.km)} km), le prix d’une citadine sur plateau va de ${lignes[0].voiture} à ${lignes[lignes.length - 1].voiture} en Standard.`,
    ],
    tableauVille: lignes,
  });
  const p2 = [];
  if (v.idf) {
    const rp = route(v.slug, "lyon");
    p2.push(`Depuis ${v.nom}, les transporteurs rejoignent le réseau autoroutier francilien en quelques minutes${autorDep.length ? ` (${liste(autorDep)} vers les grandes destinations)` : ""}. ${rp ? `Pour Lyon, comptez ${nf(rp.km)} km depuis ${v.nom}.` : ""}`.trim());
    p2.push(`Comme pour Paris, ${v.nom} est desservie par de nombreux transporteurs : ${v.departement} fait partie des départements de l’axe le moins cher du barème pour les voitures vers Lyon, Marseille et la Côte d’Azur.`);
  } else {
    if (autorDep.length) p2.push(`Les grands départs ${deVille(v.nom)} se font par ${liste(autorDep.map((x) => `l’${x}`))}, d’après les itinéraires calculés vers les principales villes.`);
    const rp = route(v.slug, "paris");
    if (rp) p2.push(`Paris est à ${nf(rp.km)} km, environ ${duree(rp.minutes)} de route : ${euros(tarif("citadine", rp.km, true, v, paris).standard)} pour une citadine sur plateau en Standard, ${euros(convoyage("voiture", rp.km))} en convoyage.`);
    if (V.axe_departements.includes(v.departement)) p2.push(`Le département ${v.departement} fait partie de l’axe Île-de-France – Lyon – Marseille – Côte d’Azur : entre deux départements de cet axe, les voitures bénéficient de la grille la moins chère.`);
    else if (!V.grandes_zones.includes(v.departement)) p2.push(`Le département ${v.departement} est moins desservi que les grandes métropoles : pour une voiture, le barème applique une grille un peu plus élevée, qui couvre le trajet à vide du transporteur.`);
    else p2.push(`Le département ${v.departement} fait partie des grandes zones desservies par les transporteurs : pas de majoration de zone pour les voitures.`);
    if (FRONTIERE[v.slug]) p2.push(`${v.nom} est proche de ${FRONTIERE[v.slug]} : les transports vers ou depuis l’étranger se chiffrent dans l’application ou sur demande.`);
    if (MONTAGNE.has(v.slug)) p2.push(`En hiver, les conditions de route autour ${deVille(v.nom).replace(/^de /, "de ").replace(/^d’/, "d’")} peuvent décaler un chargement : prévoir un peu de souplesse sur la date.`);
    if (LITTORAL.has(v.slug)) p2.push(`Ville littorale, ${v.nom} voit beaucoup de transports saisonniers (motos, voitures de résidences secondaires) : en été, réservez quelques jours avant la date voulue.`);
  }
  p2.push(portrait(v, g, "ville").split(". ").slice(-1)[0]);
  p2.push(`Les ${dests.length} destinations du tableau ne sont que des repères : pour toute autre adresse au départ ou à l’arrivée ${deVille(v.nom)}, le prix se calcule de la même manière dans l’application, en quelques secondes.`);
  sections.push({ h2: `Partir ou arriver ${aVille(v.nom)}`, p: p2 });
  sections.push({
    h2: "Quel transport pour quel véhicule ?",
    ul: [
      `Voiture roulante : plateau ou convoyage. Le convoyage coûte ${L.convoyagePriseEnCharge} de prise en charge + ${L.convoyageKm}/km, à partir de ${L.convoyageMin}, carburant et péages inclus.`,
      `Moto ou scooter : toujours sur plateau, sanglé, à partir de ${L.motoMin}.`,
      `Utilitaire, caravane, camping-car : barème des véhicules lourds, à partir de ${L.utilitaireMin}.`,
      "Véhicule en panne, accidenté, sans contrôle technique ou non assuré : plateau uniquement, chargement poussé ou au treuil.",
    ],
    liensListe: Object.keys(VEHICULES).filter(() => !v.idf).map((k) => ({ url: urlVehiculeVille(k, v), nom: `${VEHICULES[k].titre} ${aVille(v.nom)}` })),
  });
  sections.push({ h2: `Comment se passe un transport ${aVille(v.nom)}`, ol: deroulement(g, v, dests[0].autre) });
  const missions = missionsProches([v.departement]);
  if (missions.length) sections.push({ h2: "Missions récentes", p: [`Transports organisés par SECOTO et livrés, au départ ou à l’arrivée du département ${v.departement} :`], ul: missions.map(texteMission) });

  const faq = [
    { q: un(g + "q1", [`Combien coûte un transport de voiture depuis ${v.nom} ?`, `Quel prix pour faire transporter une voiture ${aVille(v.nom)} ?`]), r: `Cela dépend surtout de la distance : de ${lignes[0].voiture} vers ${lignes[0].nom} à ${lignes[lignes.length - 1].voiture} vers ${lignes[lignes.length - 1].nom} pour une citadine sur plateau en Standard. Le prix exact s’affiche dans l’application.` },
    { q: `Le transporteur vient-il dans tous les quartiers ${deVille(v.nom)} ?`, r: `Oui, l’enlèvement et la livraison se font à l’adresse que vous indiquez (${cps}). Si la rue ne permet pas l’arrêt d’un camion, convenez d’un point de rendez-vous proche.` },
    { q: "Qui réalise le transport ?", r: "Un transporteur professionnel indépendant, dont SECOTO a vérifié l’immatriculation, l’inscription au registre des transporteurs et l’assurance responsabilité civile et marchandises transportées. SECOTO organise la mise en relation." },
    { q: "Quand est-ce que je paie ?", r: "Vous réglez directement le transporteur que vous avez choisi, selon les modalités de son offre (virement, espèces…). SECOTO n’encaisse rien." },
  ];
  const liens = {
    [`Trajets au départ ${deVille(v.nom)}`]: lignes.slice(0, 8).map((l) => ({ url: l.url, nom: `${v.nom} → ${l.nom}` })),
    "Services": Object.values(SERVICES).map((s) => ({ url: s.url, nom: s.nom })),
    "Autour": [{ url: urlRegion(v.regionSlug), nom: `Transport de véhicule ${enRegion(v.region)}` }, { url: "/villes/", nom: "Toutes les villes" }],
  };
  return {
    famille: "villes", lot, cle: g, url: urlVille(v), ville: v.slug,
    title: borne(60, `Transport de véhicule ${aVille(v.nom)} (${v.departement}) : prix immédiat | SECOTO`, `Transport de véhicule ${aVille(v.nom)} (${v.departement}) | SECOTO`, `Transport véhicule ${v.nom} (${v.departement}) | SECOTO`),
    description: borne(155, `Transport de voiture, moto ou utilitaire au départ ou à l’arrivée ${deVille(v.nom)} : ${lignes[0].voiture} vers ${lignes[0].nom}, prix immédiat en ligne, paiement à la livraison.`,
      `Voiture, moto ou utilitaire au départ ${deVille(v.nom)} : ${lignes[0].voiture} vers ${lignes[0].nom}, prix immédiat, paiement à la livraison.`),
    h1: `Transport de véhicule ${aVille(v.nom)}`,
    intro,
    chiffres: [
      { v: nf(v.population), l: "habitants (INSEE)" },
      { v: `${dests.length}`, l: "grandes destinations chiffrées" },
      { v: `dès ${lignes[0].voiture}`, l: `vers ${lignes[0].nom}` },
      { v: `sous ${L.standardDelai}`, l: "enlèvement en Standard" },
    ],
    sections, faq, liens,
    fil: [{ nom: "Villes", url: "/villes/" }, { nom: nomRegion(v.region), url: urlRegion(v.regionSlug) }, { nom: v.nom, url: urlVille(v) }],
    cta: { texte: `Calculer mon prix ${aVille(v.nom)}`, slug: `ville-${v.slug}` },
    renovation: v.idf,
    schema: serviceSchema(`Transport de véhicule ${aVille(v.nom)}`, Math.min(...dests.map((d) => tarif("citadine", d.r.km, true, v, d.autre).standard)), [v]),
    source: "Population et codes postaux : référentiel INSEE (Etalab). Distances : itinéraires OSRM. Prix : barème SECOTO en vigueur.",
  };
}

// ================================================================ VÉHICULE × VILLE
const TEXTES_VEHICULE = {
  moto: {
    intro: (v) => [
      `Faire transporter une moto ${aVille(v.nom)}, c’est la confier à un transporteur équipé pour les deux-roues : chargement sur plateau, roue avant calée, sanglage aux points d’ancrage. La moto ne roule pas un seul kilomètre.`,
      `Scooter, roadster, trail, sportive ou grosse routière : le prix dépend de la distance et du trajet, jamais de la cylindrée.`,
    ],
    conseils: ["Laissez le réservoir à moitié plein au plus, retirez les sacoches non fixées et l’antivol de disque.", "Signalez une béquille fragile, un carénage déjà abîmé ou une moto non roulante : le transporteur s’organise en conséquence.", "Gardez la clé de contact et les papiers à portée de main pour l’état des lieux photo."],
    bonASavoir: [
      "Plusieurs motos qui font le même trajet peuvent partir sur le même plateau : chaque moto en plus bénéficie d’un tarif réduit, calculé automatiquement dans l’application. Pratique pour un retour de vacances à deux ou l’achat de deux machines chez le même vendeur.",
      "Une moto sans assurance, sans contrôle technique ou en panne voyage sans difficulté sur plateau : elle ne circule pas. Précisez seulement si elle roule, pour que le transporteur prévoie de quoi la charger.",
      "Pour un achat à distance, vous pouvez faire enlever la moto chez le vendeur et la recevoir chez vous : indiquez simplement les deux adresses et le contact sur place à l’enlèvement.",
    ],
    faq: (v, d) => ({ q: `Le prix change-t-il selon la cylindrée de ma moto ${aVille(v.nom)} ?`, r: `Non : le barème moto dépend de la distance et du trajet. Exemple depuis ${v.nom} : ${d}.` }),
  },
  utilitaire: {
    intro: (v) => [
      `Un utilitaire (fourgon, camionnette, plateau, jusqu’à 3,5 t) part ${deVille(v.nom)} sur un porte-engin ou un plateau adapté à son gabarit, ou en convoyage s’il roule et qu’il est assuré.`,
      `Le prix suit le barème des véhicules lourds : il dépend de la distance, de l’état du véhicule (roulant ou non) et du délai choisi. En convoyage, un utilitaire roulant et assuré est facturé ${L.convoyagePriseEnCharge} de prise en charge plus ${C.eur_per_km.utilitaire.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} € par kilomètre, carburant et péages inclus.`,
    ],
    conseils: ["Indiquez la longueur et la hauteur exactes : un utilitaire long ou surélevé ne monte pas sur tous les plateaux.", "Videz la caisse : le transport concerne le véhicule, pas son chargement.", "Pour un utilitaire roulant, comparez avec le convoyage, souvent plus économique sur courte distance."],
    bonASavoir: [
      `Au-delà de 3,5 t (porteur, camion, bus), le transport ne suit plus le barème : le prix est établi sur devis. Jusqu’à 3,5 t, il s’affiche immédiatement dans l’application.`,
      "Un utilitaire aménagé (atelier, frigorifique, plateau à ridelles) se transporte de la même façon : précisez ses dimensions et son poids réel à la réservation pour que le bon camion soit envoyé.",
      "Les professionnels qui déplacent régulièrement des utilitaires (loueurs, concessions, flottes) peuvent ouvrir un compte entreprise pour centraliser leurs commandes.",
    ],
    faq: (v, d) => ({ q: `Peut-on transporter un utilitaire non roulant depuis ${v.nom} ?`, r: `Oui, sur plateau, chargé au treuil s’il le faut. Exemple depuis ${v.nom} : ${d}.` }),
  },
  nonRoulant: {
    intro: (v) => [
      `Panne moteur, boîte cassée, accident, absence de contrôle technique ou d’assurance : un véhicule non roulant ${aVille(v.nom)} ne peut voyager que sur plateau. Le transporteur le charge poussé ou au treuil.`,
      `Le supplément « non roulant » est déjà inclus dans les prix ci-dessous ; il dépend du gabarit et de la distance.`,
    ],
    conseils: ["Précisez dans la commande si les roues tournent et si la direction répond : c’est ce qui décide entre chargement poussé et treuil.", "Si le véhicule est dans un parking souterrain ou une cour étroite, indiquez-le : il faut parfois le sortir avant l’arrivée du camion.", "Laissez la clé et la carte grise au transporteur ; un véhicule sans batterie peut quand même être chargé."],
    bonASavoir: [
      "Un véhicule non roulant n’a pas besoin d’être assuré ni d’avoir un contrôle technique à jour pour voyager sur plateau : il ne circule pas.",
      "Si votre assurance prévoit un remorquage après un accident, vérifiez d’abord ce qu’elle couvre ; pour un déplacement que vous organisez vous-même (garage de votre choix, vente, retour à domicile), le prix s’affiche immédiatement.",
      "Pour un véhicule vendu en l’état, l’acheteur peut réserver lui-même le transport depuis l’adresse du vendeur : il suffit d’indiquer le contact sur place.",
    ],
    faq: (v, d) => ({ q: `Combien coûte le transport d’une voiture en panne depuis ${v.nom} ?`, r: `Selon la distance et le gabarit, supplément non roulant inclus. Exemple pour une citadine depuis ${v.nom} : ${d}.` }),
  },
  collection: {
    intro: (v) => [
      `Une voiture de collection ${aVille(v.nom)} voyage sur plateau : pas un kilomètre au compteur, pas d’usure mécanique, pas d’exposition à la circulation. C’est la solution la plus sûre pour une ancienne, un youngtimer ou une sportive.`,
      `Le prix est celui du barème selon le gabarit (ici une berline) et la distance ; les précautions propres à votre véhicule se signalent dans la commande.`,
    ],
    conseils: ["Signalez une garde au sol basse, un spoiler ou un échappement fragile : le transporteur prévoit des rampes adaptées.", "Pour une ancienne, notez les particularités de démarrage (starter, coupe-circuit) et laissez la batterie chargée.", "Faites vos propres photos en plus de l’état des lieux : détails de carrosserie, chromes, jantes."],
    bonASavoir: [
      "Pour un achat en salle des ventes ou chez un particulier éloigné, le transport peut partir directement de l’adresse du vendeur : indiquez le contact sur place à la réservation.",
      "Un véhicule de collection non immatriculé ou sans contrôle technique peut voyager sur plateau, puisqu’il ne circule pas sur la route.",
      "Pour un rassemblement ou une exposition, prévoyez la date d’arrivée avec de la marge : choisissez Express si l’enlèvement doit avoir lieu sous 48 h.",
    ],
    faq: (v, d) => ({ q: `Une voiture ancienne peut-elle partir ${deVille(v.nom)} en convoyage ?`, r: `C’est possible si elle est roulante, assurée et en règle, mais le plateau est recommandé pour préserver la mécanique. Exemple sur plateau depuis ${v.nom} : ${d}.` }),
  },
};

function pageVehiculeVille(cle, v, lot) {
  const veh = VEHICULES[cle];
  const g = `${cle}-${v.slug}`;
  const dests = destinationsDe(v, 10);
  const lignes = dests.map(({ autre, r }) => {
    const t = tarif(veh.gabarit, r.km, veh.roulant, v, autre);
    return { nom: autre.nom, url: TRAJETS_INDEX.has(`${v.slug}|${autre.slug}`) ? urlTrajet(v, autre) : urlVille(autre), km: `${nf(r.km)} km`, duree: duree(r.minutes), standard: euros(t.standard), express: euros(t.express) };
  });
  const T0 = TEXTES_VEHICULE[cle];
  // Trajet de référence : vers Paris (ou vers Lyon depuis Paris), avec l'itinéraire réel.
  function versCapitale() {
    const cible = v.slug === "paris" ? ville.lyon : paris;
    const r = route(v.slug, cible.slug);
    if (!r) return "";
    const t = tarif(veh.gabarit, r.km, veh.roulant, v, cible);
    const autor = (r.autoroutes || []).slice(0, 3);
    return `${deVille(v.nom).replace(/^d/, "D")} ${aVille(cible.nom)}, l’itinéraire compte ${nf(r.km)} km (environ ${duree(r.minutes)} de route${autor.length ? `, par ${liste(autor.map((x) => `l’${x}`))}` : ""}) : ${euros(t.standard)} en Standard, ${euros(t.express)} en Express pour ${veh.un}.`;
  }
  const exemple = `${lignes[0].standard} vers ${lignes[0].nom} (${lignes[0].km}), ${lignes[lignes.length - 1].standard} vers ${lignes[lignes.length - 1].nom} (${lignes[lignes.length - 1].km})`;
  const p1 = [];
  if (cle === "moto") {
    const couloir = dests.filter((d) => couloirMoto(v, d.autre)).map((d) => d.autre.nom);
    p1.push(couloir.length ? `Depuis ${v.nom}, les trajets vers ${liste(couloir)} profitent du plafond moto : jamais plus de ${L.plafondMoto} en Standard entre l’Île-de-France et les Bouches-du-Rhône, le Var ou les Alpes-Maritimes.` : `Depuis ${v.nom}, le prix d’une moto en Standard va de ${lignes[0].standard} (${lignes[0].nom}) à ${lignes[lignes.length - 1].standard} (${lignes[lignes.length - 1].nom}).`);
    const r0 = dests[0];
    p1.push(`En convoyage, un motard professionnel peut aussi conduire une moto roulante et assurée : ${euros(convoyage("moto", r0.r.km))} pour ${r0.autre.nom}, contre ${lignes[0].standard} sur plateau.`);
  } else if (cle === "utilitaire") {
    const r0 = dests[0];
    p1.push(`Exemple : ${v.nom} → ${r0.autre.nom}, ${nf(r0.r.km)} km. Sur plateau, ${lignes[0].standard} en Standard et ${lignes[0].express} en Express (${L.expressLourds}) ; en convoyage, ${euros(convoyage("utilitaire", r0.r.km))}.`);
    p1.push(`Non roulant, le même utilitaire coûte ${euros(tarif("utilitaire", r0.r.km, false, v, r0.autre).standard)} sur ce trajet, chargement au treuil compris.`);
  } else if (cle === "nonRoulant") {
    const r0 = dests[0];
    const roul = tarif("citadine", r0.r.km, true, v, r0.autre).standard;
    p1.push(`Exemple : ${v.nom} → ${r0.autre.nom}, ${nf(r0.r.km)} km. Une citadine non roulante coûte ${lignes[0].standard} en Standard, contre ${euros(roul)} si elle roulait : l’écart correspond au chargement poussé ou au treuil.`);
    p1.push(`Un SUV ou un 4x4 non roulant suit la même logique, à partir de ${euros(tarif("grand", r0.r.km, false, v, r0.autre).standard)} sur ce trajet.`);
  } else {
    const r0 = dests[0];
    p1.push(`Exemple : ${v.nom} → ${r0.autre.nom}, ${nf(r0.r.km)} km. Une berline de collection roulante voyage sur plateau pour ${lignes[0].standard} en Standard ; un coupé compact suit la grille citadine, à ${euros(tarif("citadine", r0.r.km, true, v, r0.autre).standard)}.`);
    p1.push(`Une ancienne qui ne démarre plus est traitée comme un véhicule non roulant : ${euros(tarif("berline", r0.r.km, false, v, r0.autre).standard)} sur le même trajet.`);
  }
  // Prix au kilomètre : il baisse avec la distance (vraies valeurs du barème).
  const parKm = dests.filter(({ autre }) => !(veh.gabarit === "moto" && couloirMoto(v, autre))).map(({ autre, r }) => ({ nom: autre.nom, km: r.km, eurKm: tarif(veh.gabarit, r.km, veh.roulant, v, autre).standard / r.km }));
  const court = parKm[0], long = parKm[parKm.length - 1], milieu = parKm[Math.floor(parKm.length / 2)];
  const pKm = (x) => `${x.eurKm.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €/km`;
  const sections = [
    { h2: `Prix ${veh.libelle} au départ ${deVille(v.nom)}`, p: p1, tableauVehicule: lignes },
    { h2: un(g + "km", ["Le prix au kilomètre", "Pourquoi les longs trajets reviennent moins cher au km", "Distance et prix"]), p: [
      `Le prix pour ${veh.un} ne suit pas la distance de façon linéaire : depuis ${v.nom}, il revient à ${pKm(court)} vers ${court.nom} (${nf(court.km)} km), ${pKm(milieu)} vers ${milieu.nom} (${nf(milieu.km)} km) et ${pKm(long)} vers ${long.nom} (${nf(long.km)} km).`,
      un(g + "km2", [
        "Sur un trajet court, le chargement, le sanglage et l’état des lieux pèsent autant que la route ; sur un long trajet, ils sont répartis sur plus de kilomètres.",
        "Le temps passé au chargement et au déchargement est le même quel que soit le trajet : c’est pourquoi le prix au kilomètre diminue quand la distance augmente.",
      ]),
    ] },
    { h2: `${v.nom} en bref`, p: [portrait(v, g, "veh"), versCapitale()] },
    { h2: "Bon à savoir", p: [un(g + "bs", T0.bonASavoir)] },
    { h2: "À préparer avant l’enlèvement", ul: T0.conseils },
    { h2: "Déroulement", ol: deroulement(g, v, dests[0].autre) },
  ];
  const missions = MISSIONS.filter((m) => (m.depDe === v.departement || m.depVers === v.departement)).slice(0, 3);
  if (missions.length) sections.push({ h2: "Missions récentes", p: [`Transports organisés par SECOTO et livrés, au départ ou à l’arrivée du département ${v.departement} :`], ul: missions.map(texteMission) });
  const faq = [
    T0.faq(v, exemple),
    { q: un(g + "q2", [`Sous quel délai ${veh.mon} est-${veh.enleve === "enlevée" ? "elle" : "il"} ${veh.enleve} ${aVille(v.nom)} ?`, `Quand le transporteur passe-t-il ${aVille(v.nom)} ?`]), r: `Sous ${L.standardDelai} en Standard, sous ${L.expressDelai} en Express. Vous êtes prévenu dès qu’un transporteur vérifié accepte la mission.` },
    { q: "Comment le véhicule est-il couvert pendant le transport ?", r: "Le transporteur professionnel dispose de sa propre assurance responsabilité civile et marchandises transportées, vérifiée par SECOTO. Un état des lieux photo est fait au départ et à l’arrivée." },
    { q: "Quand est-ce que je paie ?", r: "Vous réglez directement le transporteur que vous avez choisi, selon les modalités de son offre (virement, espèces…). SECOTO n’encaisse rien." },
  ];
  const autresVeh = Object.keys(VEHICULES).filter((k) => k !== cle).map((k) => ({ url: urlVehiculeVille(k, v), nom: `${VEHICULES[k].titre} ${aVille(v.nom)}` }));
  return {
    famille: "vehicules", lot, cle: g, url: urlVehiculeVille(cle, v),
    title: borne(60, `${veh.titre} ${aVille(v.nom)} : prix dès ${lignes[0].standard} | SECOTO`, `${veh.titre} ${aVille(v.nom)} | SECOTO`, `${veh.court} ${aVille(v.nom)} | SECOTO`, `${veh.court} ${v.nom} | SECOTO`),
    description: borne(155, `${veh.titre} au départ ${deVille(v.nom)} : ${exemple}. Transporteurs vérifiés, prix immédiat, paiement à la livraison.`,
      `${veh.titre} au départ ${deVille(v.nom)} : ${exemple}. Paiement à la livraison.`, `${veh.titre} ${aVille(v.nom)} : dès ${lignes[0].standard} vers ${lignes[0].nom}. Prix immédiat, paiement à la livraison.`),
    h1: `${veh.titre} ${aVille(v.nom)}`,
    intro: T0.intro(v),
    chiffres: [
      { v: `dès ${lignes[0].standard}`, l: `vers ${lignes[0].nom}` },
      { v: `${dests.length}`, l: "destinations chiffrées" },
      { v: `sous ${L.standardDelai}`, l: "enlèvement Standard" },
      { v: "0 €", l: "à la réservation" },
    ],
    sections, faq,
    liens: {
      [`Autres véhicules ${aVille(v.nom)}`]: autresVeh,
      "Pour aller plus loin": [{ url: urlVille(v), nom: `Transport de véhicule ${aVille(v.nom)}` }, { url: cle === "nonRoulant" ? SERVICES.accidente.url : SERVICES.plateau.url, nom: cle === "nonRoulant" ? SERVICES.accidente.nom : SERVICES.plateau.nom }, { url: urlRegion(v.regionSlug), nom: `Transport de véhicule ${enRegion(v.region)}` }],
    },
    fil: [{ nom: "Villes", url: "/villes/" }, { nom: v.nom, url: urlVille(v) }, { nom: veh.titre, url: urlVehiculeVille(cle, v) }],
    cta: { texte: `Calculer le prix pour ${veh.mon}`, slug: `${veh.slug}-${v.slug}` },
    renovation: false,
    schema: serviceSchema(`${veh.titre} ${aVille(v.nom)}`, Math.min(...dests.map((d) => tarif(veh.gabarit, d.r.km, veh.roulant, v, d.autre).standard)), [v]),
    source: "Distances : itinéraires OSRM. Prix : barème SECOTO en vigueur.",
  };
}

// ================================================================ PAGES MODE × VILLE
// Convoyage par chauffeur et transport sur plateau, au départ de chaque grande
// ville : trajets réels (routes.json), prix du barème, textes variés par graine.
const urlModeVille = (mode, v) => (mode === "convoyage" ? `/convoyage-voiture/${v.slug}/` : `/transport-voiture-plateau/${v.slug}/`);
function pageModeVille(mode, v, lot = 1) {
  const conv = mode === "convoyage";
  const g = `${mode}-ville-${v.slug}`;
  const dests = destinationsDe(v, 8);
  const L8 = dests.map(({ autre, r }) => {
    const pl = tarif("citadine", r.km, true, v, autre);
    return { autre, r, cv: convoyage("voiture", r.km), std: pl.standard, exp: pl.express, nr: tarif("citadine", r.km, false, v, autre).standard,
      url: TRAJETS_INDEX.has(`${v.slug}|${autre.slug}`) ? urlTrajet(v, autre) : urlVille(autre) };
  });
  const lignes = L8.map((x) => ({ trajet: `${v.nom} → ${x.autre.nom}`, url: x.url, km: `${nf(x.r.km)} km`, c1: duree(x.r.minutes),
    c2: euros(conv ? x.cv : x.std), c3: euros(conv ? x.std : x.exp) }));
  const proche = L8[0], loin = L8[L8.length - 1], mil = L8[Math.floor(L8.length / 2)];
  const autor = [...new Set(L8.map((x) => (x.r.autoroutes || [])[0]).filter(Boolean))].slice(0, 4);
  const via = (x) => ((x.r.autoroutes || []).length ? `, par ${liste(x.r.autoroutes.slice(0, 3).map((a) => `l’${a}`))}` : "");
  const longe = (x) => (x.r.longe || []).map((s) => ville[s] && ville[s].nom).filter(Boolean).slice(0, 3);
  const pKm = (p, km) => `${(p / km).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €/km`;
  const missions = MISSIONS.filter((m) => (m.depDe === v.departement || m.depVers === v.departement) && m.mode === (conv ? "convoyage" : "plateau")).slice(0, 3);
  const Dv = deVille(v.nom), Av = aVille(v.nom);
  let sections, faq, intro, chiffres, title, description, h1;

  if (conv) {
    const moinsCher = L8.filter((x) => x.cv < x.std);
    h1 = `Convoyage de voiture ${Av}`;
    title = borne(60, `Convoyage voiture ${v.nom} : prix dès ${euros(proche.cv)} | SECOTO`, `Convoyage voiture ${Av} | SECOTO`, `Convoyage ${v.nom} | SECOTO`);
    description = borne(155, `Convoyage de voiture au départ ${Dv} par un chauffeur professionnel : ${euros(proche.cv)} vers ${proche.autre.nom}, ${euros(loin.cv)} vers ${loin.autre.nom}. Prix immédiat.`,
      `Convoyage voiture ${Av} : ${euros(proche.cv)} vers ${proche.autre.nom}. Chauffeur professionnel vérifié, prix immédiat.`);
    intro = [
      un(g + "i1", [
        `Le convoyage consiste à faire conduire votre voiture par un chauffeur professionnel, de l’adresse de départ ${Av} jusqu’à l’adresse d’arrivée. SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport.`,
        `Faire convoyer sa voiture au départ ${Dv}, c’est confier le volant à un chauffeur professionnel le temps du trajet. SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport, et calcule le prix tout de suite.`,
        `Pas le temps de conduire vous-même depuis ${v.nom} ? En convoyage, un chauffeur professionnel prend la route avec votre véhicule. SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport.`,
      ]),
      `Sur les ${L8.length} trajets détaillés ci-dessous, le convoyage va de ${euros(proche.cv)} (${proche.autre.nom}, ${nf(proche.r.km)} km) à ${euros(loin.cv)} (${loin.autre.nom}, ${nf(loin.r.km)} km).`,
    ];
    chiffres = [{ v: `dès ${euros(proche.cv)}`, l: `vers ${proche.autre.nom}` }, { v: L.convoyageKm, l: "par km, voiture" }, { v: `${L8.length}`, l: "trajets chiffrés" }, { v: `sous ${L.standardDelai}`, l: "prise en charge Standard" }];
    sections = [
      { h2: `Prix du convoyage au départ ${Dv}`, p: [
        `Le prix d’un convoyage de voiture se compose d’une prise en charge de ${L.convoyagePriseEnCharge} et de ${L.convoyageKm} par kilomètre, avec un minimum de ${L.convoyageMin}. ${un(g + "p1", ["Le tableau compare chaque trajet avec le prix d’une citadine sur plateau, en offre Standard.", "Pour comparer, la dernière colonne donne le prix d’une citadine transportée sur plateau, en Standard.", "En regard, la colonne plateau indique ce que coûterait le même trajet sur camion, pour une citadine."])}`,
        moinsCher.length ? `${un(g + "p2", ["Depuis", "Au départ de", "En partant de"])} ${v.nom}, le convoyage revient moins cher que le plateau vers ${liste(moinsCher.slice(0, 4).map((x) => x.autre.nom))}.` : `Depuis ${v.nom}, le plateau reste compétitif sur ces trajets : comparez les deux colonnes avant de choisir.`,
      ], tableauExemples: lignes, colonnes: ["Durée de route", "Convoyage", "Citadine sur plateau"] },
      { h2: un(g + "h2b", [`Convoyage ou plateau depuis ${v.nom} ?`, "Quand préférer le plateau", "Bien choisir entre convoyage et plateau"]), p: [
        `Vers ${mil.autre.nom} (${nf(mil.r.km)} km), le convoyage coûte ${euros(mil.cv)} et le plateau ${euros(mil.std)} : ${mil.cv < mil.std ? `soit ${euros(mil.std - mil.cv)} d’écart en faveur du convoyage` : `soit ${euros(mil.cv - mil.std)} d’écart en faveur du plateau`}. Le compteur, lui, prend environ ${nf(mil.r.km)} km en convoyage, et aucun sur plateau.`,
        un(g + "pq", [
          "Le plateau s’impose dès que la voiture ne peut pas rouler légalement ou sereinement : panne, accident, contrôle technique expiré, absence d’assurance, ou véhicule de valeur dont vous ne voulez pas augmenter le kilométrage.",
          "Choisissez plutôt le plateau si la voiture est immobilisée, si son contrôle technique ou son assurance ne sont plus valides, ou si vous tenez à garder le kilométrage intact (voiture de collection, véhicule en vente).",
          "Le convoyage suppose une voiture en état de rouler. Pour un véhicule en panne, accidenté, sans assurance ou sans contrôle technique valide, ou pour une voiture dont le kilométrage compte, le plateau est la bonne solution.",
        ]),
        `Si votre voiture ne roule pas, le même trajet ${Dv} vers ${proche.autre.nom} coûte ${euros(proche.nr)} sur plateau en Standard, chargement compris.`,
      ] },
      { h2: "Les conditions pour un convoyage", ul: un(g + "cond", [
        ["Le véhicule démarre et roule normalement.", "Il est immatriculé, avec une plaque et un certificat d’immatriculation valides.", "Il est assuré pendant toute la durée du convoyage.", "Son contrôle technique est à jour.", "Le réservoir permet au moins de rejoindre la première station."],
        ["Une voiture en état de marche, sans voyant bloquant.", "Une assurance en cours de validité.", "Un contrôle technique à jour et une immatriculation valide.", "Les papiers du véhicule remis au chauffeur au départ.", "Assez de carburant ou de charge pour démarrer le trajet."],
      ]) },
      { h2: `${v.nom} et ses routes`, p: [portrait(v, g, "conv"),
        autor.length ? `Au départ ${Dv}, les itinéraires de ce tableau empruntent d’abord ${liste(autor.map((a) => `l’${a}`))}. Vers ${loin.autre.nom}, comptez ${nf(loin.r.km)} km et environ ${duree(loin.r.minutes)} de conduite${via(loin)}.` : `Vers ${loin.autre.nom}, comptez ${nf(loin.r.km)} km et environ ${duree(loin.r.minutes)} de conduite.`,
        longe(loin).length ? `Sur ce trajet, la route passe à proximité de ${liste(longe(loin))}.` : "",
      ].filter(Boolean) },
      { h2: "Comment se passe le convoyage", ol: un(g + "ol", [
        [`Vous indiquez l’adresse de départ ${Av}, l’adresse d’arrivée et le modèle : le prix du convoyage s’affiche immédiatement.`, "Vous réservez : une empreinte bancaire est réalisée, le montant n’est débité qu’après la livraison.", "Le chauffeur vérifié qui accepte la mission vous contacte, fait l’état des lieux photo et prend le volant.", "À l’arrivée, second état des lieux photo et remise des clés."],
        ["Demande de prix dans l’application, sans inscription.", "Réservation avec empreinte bancaire : rien n’est débité avant la livraison.", `Rendez-vous ${Av} avec le chauffeur, état des lieux photo du véhicule, puis départ.`, "Livraison à l’adresse choisie, état des lieux d’arrivée, puis paiement."],
      ]) },
    ];
    faq = [
      { q: `Combien coûte un convoyage de voiture au départ ${Dv} ?`, r: `${euros(proche.cv)} vers ${proche.autre.nom}, ${euros(mil.cv)} vers ${mil.autre.nom} et ${euros(loin.cv)} vers ${loin.autre.nom}, selon le barème en vigueur. Le prix exact s’affiche dans l’application pour votre adresse.` },
      { q: `Combien de temps dure un convoyage ${Dv} ${aVille(loin.autre.nom)} ?`, r: `L’itinéraire compte ${nf(loin.r.km)} km, soit environ ${duree(loin.r.minutes)} de route, hors pauses. La prise en charge a lieu sous ${L.standardDelai} en Standard ou sous ${L.expressDelai} en Express.` },
      { q: "Combien de kilomètres ma voiture va-t-elle faire ?", r: `La distance de l’itinéraire : par exemple ${nf(proche.r.km)} km vers ${proche.autre.nom}. Si vous ne voulez ajouter aucun kilomètre, choisissez le transport sur plateau.` },
      { q: "Dois-je être présent au départ et à l’arrivée ?", r: `Vous ou une personne de confiance : le chauffeur fait l’état des lieux photo avec vous ${Av} au départ, puis avec le destinataire à l’arrivée, avant de remettre les clés. Vous pouvez désigner un contact différent à chaque adresse.` },
      { q: `Ma voiture ne roule pas, que faire ${Av} ?`, r: `Le convoyage n’est pas possible. Sur plateau, une citadine non roulante part ${Dv} vers ${proche.autre.nom} pour ${euros(proche.nr)} en Standard.` },
    ];
  } else {
    const t0 = L8[1] || L8[0];
    h1 = `Transport de voiture sur plateau ${Av}`;
    title = borne(60, `Transport voiture plateau ${v.nom} : dès ${euros(proche.std)} | SECOTO`, `Transport voiture plateau ${v.nom} | SECOTO`, `Plateau voiture ${v.nom} | SECOTO`);
    description = borne(155, `Transport de voiture sur plateau au départ ${Dv} : ${euros(proche.std)} vers ${proche.autre.nom}, ${euros(loin.std)} vers ${loin.autre.nom} en Standard. Transporteurs vérifiés.`,
      `Transport voiture sur plateau ${Av} : dès ${euros(proche.std)} vers ${proche.autre.nom}. Prix immédiat, transporteurs vérifiés.`);
    intro = [
      un(g + "i1", [
        `Sur plateau, votre voiture est chargée sur un camion ${Av} puis sanglée jusqu’à l’arrivée : elle ne roule pas, son compteur n’avance pas. SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport.`,
        `Le transport sur plateau au départ ${Dv} convient aux voitures roulantes comme aux véhicules immobilisés. SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport.`,
        `Faire transporter sa voiture sur camion plateau depuis ${v.nom}, c’est l’assurance qu’elle arrive sans un kilomètre de plus. SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport.`,
      ]),
      `Pour une citadine roulante, les ${L8.length} trajets détaillés ci-dessous vont de ${euros(proche.std)} (${proche.autre.nom}) à ${euros(loin.std)} (${loin.autre.nom}) en Standard.`,
    ];
    chiffres = [{ v: `dès ${euros(proche.std)}`, l: `vers ${proche.autre.nom}` }, { v: `sous ${L.standardDelai}`, l: "enlèvement Standard" }, { v: `sous ${L.expressDelai}`, l: "enlèvement Express" }, { v: `${L8.length}`, l: "trajets chiffrés" }];
    const gab = [["Citadine (Clio, 208, Polo…)", "citadine"], ["Berline ou SUV compact", "berline"], ["4x4 ou grand SUV", "grand"], ["Moto ou scooter", "moto"], ["Utilitaire (jusqu’à 3,5 t)", "utilitaire"]];
    sections = [
      { h2: `Prix du plateau au départ ${Dv}`, p: [
        un(g + "p1", [`Prix pour une citadine roulante, en Standard (enlèvement sous ${L.standardDelai}) et en Express (sous ${L.expressDelai}).`, `Le tableau donne, pour une citadine, le prix Standard (départ sous ${L.standardDelai}) et le prix Express (départ sous ${L.expressDelai}).`, `Chaque ligne indique le prix d’une citadine sur plateau : Standard sous ${L.standardDelai}, Express sous ${L.expressDelai}.`]),
        `Le prix au kilomètre baisse avec la distance : ${pKm(proche.std, proche.r.km)} vers ${proche.autre.nom}, ${pKm(mil.std, mil.r.km)} vers ${mil.autre.nom}, ${pKm(loin.std, loin.r.km)} vers ${loin.autre.nom}.`,
      ], tableauExemples: lignes, colonnes: ["Durée de route", "Standard", "Express"] },
      { h2: un(g + "h2g", ["Le prix selon le gabarit", `Autres véhicules ${Dv} vers ${t0.autre.nom}`, "Citadine, SUV, moto, utilitaire"]), p: [
        `Exemple sur ${v.nom} → ${t0.autre.nom} (${nf(t0.r.km)} km) : le gabarit du véhicule change le prix, de la moto à l’utilitaire.`,
      ], tableau: { titre: `${v.nom} → ${t0.autre.nom}, véhicule roulant`, lignes: gab.map(([lib, gb]) => { const t = tarif(gb, t0.r.km, true, v, t0.autre); return { libelle: lib, standard: euros(t.standard), express: euros(t.express) }; }) } },
      { h2: "Moto, utilitaire ou véhicule non roulant", p: [
        `Une voiture qui ne roule plus part aussi sur plateau, chargée au treuil : ${euros(proche.nr)} ${Dv} vers ${proche.autre.nom} en Standard, contre ${euros(proche.std)} pour la même voiture roulante.`,
        un(g + "mu", [
          `Pour une moto, un utilitaire ou une voiture de collection, des pages dédiées détaillent les prix ${Av} : voir les liens en bas de page.`,
          `Moto, scooter, utilitaire ou ancienne : chaque type de véhicule a sa page de prix ${Av}, accessible en bas de page.`,
        ]),
      ] },
      { h2: un(g + "h2p", ["Pourquoi choisir le plateau", "Les avantages du plateau", "Ce que le plateau apporte"]), p: [
        un(g + "av1", [
          "Le véhicule voyage à l’arrêt : pas d’usure des pneus, de l’embrayage ou des freins, et aucun kilomètre ajouté au compteur.",
          "Aucun kilomètre au compteur, aucune usure mécanique : c’est l’option la plus sûre pour une voiture récente, en vente ou de valeur.",
          "Le plateau ne demande ni assurance valide ni contrôle technique à jour, puisque le véhicule ne circule pas lui-même.",
        ]),
        un(g + "av2", [
          "Il accepte aussi les véhicules en panne, accidentés ou sans contrôle technique, que le convoyage ne peut pas prendre.",
          "C’est aussi la seule solution pour une voiture immobilisée, accidentée ou dont l’assurance a expiré.",
          "Le transporteur sangle le véhicule et réalise un état des lieux photo au chargement et à la livraison.",
        ]),
      ] },
      { h2: `Itinéraires au départ ${Dv}`, p: [
        `Vers ${mil.autre.nom} : ${nf(mil.r.km)} km, environ ${duree(mil.r.minutes)} de route${via(mil)}.`,
        `Vers ${loin.autre.nom} : ${nf(loin.r.km)} km, environ ${duree(loin.r.minutes)}${via(loin)}${longe(loin).length ? `, en passant près de ${liste(longe(loin))}` : ""}.`,
        un(g + "rt", [`${v.nom} compte ${nf(v.population)} habitants (INSEE) ; l’enlèvement se fait à l’adresse exacte que vous indiquez dans la commune.`, `Le transporteur vient à l’adresse que vous choisissez ${Av} (${v.codesPostaux.length > 1 ? `${v.codesPostaux.length} codes postaux` : `code postal ${v.codesPostaux[0]}`}).`]),
      ] },
      { h2: un(g + "h2c", ["Plateau ou convoyage ?", `Et en convoyage depuis ${v.nom} ?`, "Comparer avec le convoyage"]), p: [
        `Si votre voiture roule et qu’elle est assurée, le convoyage par chauffeur est une autre option. Vers ${mil.autre.nom}, il coûte ${euros(mil.cv)}, contre ${euros(mil.std)} sur plateau en Standard. ${mil.cv < mil.std ? "Il est moins cher, mais il ajoute" : "Le plateau reste moins cher, et le convoyage ajouterait"} environ ${nf(mil.r.km)} km au compteur.`,
        un(g + "pc", [
          "Pour une voiture récente, en vente ou de collection, la plupart des propriétaires préfèrent le plateau : aucun kilomètre, aucune usure, aucun risque lié à la conduite.",
          "Le plateau reste la seule solution pour une voiture sans assurance valide, sans contrôle technique à jour ou immobilisée.",
          "Le bon choix dépend de l’état de la voiture et de l’importance que vous accordez à son kilométrage.",
        ]),
      ] },
      { h2: "Préparer la voiture avant l’enlèvement", ul: un(g + "prep", [
        ["Videz l’habitacle et le coffre des objets personnels.", "Prenez vos propres photos, en plus de l’état des lieux du transporteur.", "Signalez toute particularité : garde au sol basse, pneus à plat, frein à main bloqué.", "Préparez les clés et les papiers du véhicule."],
        ["Retirez les objets de valeur et les accessoires amovibles.", "Indiquez si la voiture démarre, et si elle peut avancer pour monter sur le plateau.", "Prévoyez un accès dégagé pour le camion à l’adresse d’enlèvement.", "Gardez les clés et la carte grise à portée de main."],
      ]) },
      { h2: "Déroulement", ol: un(g + "ol", [
        ["Vous indiquez le trajet et le véhicule : le prix Standard et Express s’affiche aussitôt.", "Vous réservez : une empreinte bancaire est réalisée, rien n’est débité avant la livraison.", `Le transporteur vérifié vient ${Av}, fait l’état des lieux photo, charge et sangle la voiture.`, "À la livraison, état des lieux d’arrivée, puis paiement."],
        ["Prix immédiat dans l’application, sans inscription.", "Choix de l’offre Standard ou Express, puis réservation avec empreinte bancaire.", "Chargement sur le plateau après un état des lieux photo complet.", "Livraison, vérification contradictoire et paiement après la livraison."],
      ]) },
    ];
    faq = [
      { q: `Quel est le prix d’un transport de voiture sur plateau au départ ${Dv} ?`, r: `Pour une citadine en Standard : ${euros(proche.std)} vers ${proche.autre.nom}, ${euros(mil.std)} vers ${mil.autre.nom}, ${euros(loin.std)} vers ${loin.autre.nom}. Le prix exact s’affiche dans l’application.` },
      { q: `Standard ou Express ${Av} : quelle différence ?`, r: `Le délai d’enlèvement : sous ${L.standardDelai} en Standard, sous ${L.expressDelai} en Express. Vers ${mil.autre.nom}, une citadine coûte ${euros(mil.std)} en Standard et ${euros(mil.exp)} en Express.` },
      { q: `Une voiture non roulante peut-elle partir ${Dv} ?`, r: `Oui, chargée au treuil : ${euros(proche.nr)} en Standard vers ${proche.autre.nom} pour une citadine non roulante.` },
      { q: `Le plateau est-il plus cher que le convoyage ${Av} ?`, r: `Cela dépend du trajet. Vers ${proche.autre.nom}, comptez ${euros(proche.std)} sur plateau et ${euros(proche.cv)} en convoyage ; vers ${loin.autre.nom}, ${euros(loin.std)} sur plateau et ${euros(loin.cv)} en convoyage.` },
      { q: `Combien de temps dure le trajet ${v.nom} → ${loin.autre.nom} ?`, r: `${nf(loin.r.km)} km, environ ${duree(loin.r.minutes)} de route pour le camion, hors pauses réglementaires.` },
    ];
  }
  if (missions.length) sections.push({ h2: "Missions récentes", p: [`Transports ${conv ? "en convoyage" : "sur plateau"} organisés par SECOTO et livrés, au départ ou à l’arrivée du département ${v.departement} :`], ul: missions.map(texteMission) });
  const autre = conv ? "plateau" : "convoyage";
  return {
    famille: "vehicules", lot, cle: g, url: urlModeVille(mode, v), h1, title, description, intro, chiffres, sections, faq,
    liens: {
      "Pour aller plus loin": [
        { url: urlVille(v), nom: `Transport de véhicule ${Av}` },
        { url: urlModeVille(autre, v), nom: conv ? `Transport sur plateau ${Av}` : `Convoyage de voiture ${Av}` },
        { url: conv ? SERVICES.convoyage.url : SERVICES.plateau.url, nom: conv ? SERVICES.convoyage.nom : SERVICES.plateau.nom },
        { url: urlRegion(v.regionSlug), nom: `Transport de véhicule ${enRegion(v.region)}` },
      ],
      [`Par type de véhicule ${Av}`]: Object.keys(VEHICULES).map((k) => ({ url: urlVehiculeVille(k, v), nom: `${VEHICULES[k].titre} ${Av}` })),
    },
    fil: [{ nom: "Villes", url: "/villes/" }, { nom: v.nom, url: urlVille(v) }, { nom: conv ? "Convoyage" : "Plateau", url: urlModeVille(mode, v) }],
    cta: { texte: "Calculer mon prix", slug: `${mode}-${v.slug}` },
    renovation: false,
    schema: serviceSchema(h1, Math.min(...L8.map((x) => (conv ? x.cv : x.std))), [v]),
    source: "Distances : itinéraires OSRM. Prix : barème SECOTO en vigueur.",
  };
}

// ================================================================ SÉLECTION
// Trajets publiés : Paris ↔ chaque grande ville (deux sens), puis une page par
// paire de grandes villes (le sens retenu est celui de la ville la plus
// demandée vers l'autre).
const TRAJETS = [];
const TRAJETS_INDEX = new Set();
for (const [cle, r] of Object.entries(ROUTES)) {
  const [x, y] = cle.split("|");
  const a = ville[x], b = ville[y];
  if (!a || !b || (a.idf && a.slug !== "paris") || (b.idf && b.slug !== "paris")) continue;
  if (x === "paris") {
    TRAJETS.push({ a, b, r, lot: 1 }); TRAJETS_INDEX.add(`${a.slug}|${b.slug}`);
    TRAJETS.push({ a: b, b: a, r, lot: 1 }); TRAJETS_INDEX.add(`${b.slug}|${a.slug}`);
  } else {
    TRAJETS.push({ a, b, r, lot: 0 }); TRAJETS_INDEX.add(`${a.slug}|${b.slug}`);
  }
}
// Lot 1 : les paires entre grandes villes les plus peuplées ; lot 2 : le reste.
const inter = TRAJETS.filter((t) => t.lot === 0).sort((p, q) => Math.sqrt(q.a.population * q.b.population) - Math.sqrt(p.a.population * p.b.population));
inter.forEach((t, i) => { t.lot = i < inter.length / 2 ? 1 : 2; });

const pagesTrajets = TRAJETS.map((t) => pageTrajet(t.a, t.b, t.r, t.lot));
const pagesVilles = VILLES.map((v) => pageVille(v, 1));
const pagesVehicules = [];
for (const v of GRANDES) for (const k of Object.keys(VEHICULES)) pagesVehicules.push(pageVehiculeVille(k, v, 2));
const pagesModes = [];
for (const v of GRANDES) if (v.slug !== "paris") for (const m of ["convoyage", "plateau"]) pagesModes.push(pageModeVille(m, v, 1));
// Chaque page ville renvoie vers ses pages convoyage et plateau.
for (const p of pagesVilles) { const v = VILLES.find((x) => urlVille(x) === p.url); if (v) p.liens["Convoyage et plateau"] = ["convoyage", "plateau"].map((m) => ({ url: urlModeVille(m, v), nom: m === "convoyage" ? `Convoyage de voiture ${aVille(v.nom)}` : `Transport sur plateau ${aVille(v.nom)}` })); }

// Le lien « Trajet retour » n'existe que si la page existe.
for (const p of pagesTrajets) {
  const retour = `${p.b}|${p.a}`;
  if (!TRAJETS_INDEX.has(retour)) delete p.liens["Le trajet dans l’autre sens"];
  const depart = p.a;
  p.liens[`Autres trajets au départ ${deVille(ville[depart].nom)}`] = pagesTrajets
    .filter((q) => q.a === depart && q.b !== p.b).slice(0, 6).map((q) => ({ url: q.url, nom: `${ville[q.a].nom} → ${ville[q.b].nom}` }));
  if (!p.liens[`Autres trajets au départ ${deVille(ville[depart].nom)}`].length) delete p.liens[`Autres trajets au départ ${deVille(ville[depart].nom)}`];
}

// ================================================================ SERVICES, RÉGIONS, HUBS
import { pagesServices, pageAPropos } from "./seo/services.js";
import { pagesGuides } from "./seo/guides.js";
import { pagesPros } from "./seo/pros.js";

const toutesPages = [...pagesTrajets, ...pagesVilles, ...pagesVehicules, ...pagesModes];
const publiees = (p) => CONFIG.lotsPublies.includes(p.lot) && !CONFIG.rejets.includes(p.url);

const regions = [...new Set(VILLES.map((v) => v.region))].map((nom) => {
  const vs = VILLES.filter((v) => v.region === nom);
  return { nom, slug: vs[0].regionSlug, villes: vs };
});
function pageRegion(reg) {
  const vs = reg.villes.filter((v) => !v.idf || v.slug === "paris");
  const vsIdf = reg.villes.filter((v) => v.idf && v.slug !== "paris");
  const traj = pagesTrajets.filter((p) => publiees(p) && (reg.villes.some((v) => v.slug === p.a))).slice(0, 24);
  const pop = reg.villes.reduce((s, v) => s + v.population, 0);
  return {
    famille: "hubs", lot: 1, cle: `region-${reg.slug}`, url: urlRegion(reg.slug),
    title: borne(60, `Transport de véhicule ${enRegion(reg.nom)} : villes et trajets | SECOTO`, `Transport de véhicule ${enRegion(reg.nom)} | SECOTO`, `Transport véhicule ${enRegion(reg.nom)} | SECOTO`),
    description: borne(155, `Transport de voiture, moto ou utilitaire ${enRegion(reg.nom)} : ${liste(reg.villes.slice(0, 4).map((v) => v.nom))}… Prix immédiat, transporteurs vérifiés, paiement à la livraison.`,
      `Voiture, moto ou utilitaire ${enRegion(reg.nom)} : ${liste(reg.villes.slice(0, 3).map((v) => v.nom))}… Prix immédiat, paiement à la livraison.`),
    h1: `Transport de véhicule ${enRegion(reg.nom)}`,
    intro: [
      `SECOTO organise le transport de véhicules au départ et à l’arrivée de ${reg.villes.length} villes ${enRegion(reg.nom)} présentées sur ce site, qui totalisent ${nf(pop)} habitants (INSEE). Pour toute autre commune de la région, le prix se calcule de la même façon dans l’application.`,
    ],
    chiffres: [{ v: `${reg.villes.length}`, l: "villes présentées" }, { v: `${traj.length}`, l: "trajets détaillés" }, { v: "0 €", l: "à la réservation" }],
    sections: [
      { h2: "Villes", liensListe: vs.map((v) => ({ url: urlVille(v), nom: `Transport de véhicule ${aVille(v.nom)}` })) },
      ...(vsIdf.length ? [{ h2: "Autres villes d’Île-de-France", liensListe: vsIdf.map((v) => ({ url: urlVille(v), nom: v.nom })) }] : []),
      ...(traj.length ? [{ h2: "Trajets au départ de la région", liensListe: traj.map((p) => ({ url: p.url, nom: `${ville[p.a].nom} → ${ville[p.b].nom}` })) }] : []),
    ],
    faq: [],
    liens: { Services: Object.values(SERVICES).map((s) => ({ url: s.url, nom: s.nom })), Navigation: [{ url: "/villes/", nom: "Toutes les villes" }, { url: "/trajets/", nom: "Tous les trajets" }] },
    fil: [{ nom: "Villes", url: "/villes/" }, { nom: nomRegion(reg.nom), url: urlRegion(reg.slug) }],
    cta: { texte: "Calculer mon prix", slug: `region-${reg.slug}` },
    renovation: reg.nom === "Île-de-France",
    hub: true,
  };
}
const pagesRegions = regions.map(pageRegion);

const services = pagesServices({ euros, nf, duree, route, ville, tarif, convoyage, L, V, C, SERVICES, urlTrajet, urlVille, TRAJETS_INDEX });
const aPropos = pageAPropos({ MISSIONS, texteMission, L });

const pubTrajets = pagesTrajets.filter(publiees);
const hubTrajets = {
  famille: "hubs", lot: 1, cle: "hub-trajets", url: "/trajets/", hub: true,
  title: "Trajets : distances et prix du transport | SECOTO",
  description: `${pubTrajets.length} trajets détaillés entre les grandes villes françaises : distance réelle, durée, prix du transport sur plateau et en convoyage.`,
  h1: "Tous les trajets",
  intro: ["Chaque page donne la distance routière réelle, la durée de conduite, l’itinéraire et le prix du barème SECOTO pour une voiture, une moto ou un utilitaire. Votre trajet n’y figure pas ? Le prix se calcule pour n’importe quelle adresse dans l’application."],
  chiffres: [{ v: `${pubTrajets.length}`, l: "trajets détaillés" }],
  sections: GRANDES.map((v) => ({ h2: `Au départ ${deVille(v.nom)}`, liensListe: pubTrajets.filter((p) => p.a === v.slug).map((p) => ({ url: p.url, nom: `${v.nom} → ${ville[p.b].nom}` })) })).filter((s) => s.liensListe.length),
  faq: [], liens: { Navigation: [{ url: "/villes/", nom: "Toutes les villes" }, { url: "/services/", nom: "Services" }, { url: "/", nom: "Accueil" }] },
  fil: [{ nom: "Trajets", url: "/trajets/" }], cta: { texte: "Calculer mon prix", slug: "hub-trajets" }, renovation: false,
};
const hubVilles = {
  famille: "hubs", lot: 1, cle: "hub-villes", url: "/villes/", hub: true,
  title: "Villes desservies : transport de véhicule | SECOTO",
  description: "Transport de voiture, moto, utilitaire et véhicule non roulant dans les grandes villes françaises et en Île-de-France, par région.",
  h1: "Villes et régions",
  intro: ["SECOTO organise des transports dans toute la France métropolitaine. Voici les villes présentées en détail, classées par région."],
  chiffres: [{ v: `${VILLES.length}`, l: "villes" }, { v: `${regions.length}`, l: "régions" }],
  sections: regions.map((reg) => ({ h2: nomRegion(reg.nom), liensListe: [{ url: urlRegion(reg.slug), nom: `Toute la région ${nomRegion(reg.nom)}` }, ...reg.villes.map((v) => ({ url: urlVille(v), nom: v.nom }))] })),
  faq: [], liens: { Navigation: [{ url: "/trajets/", nom: "Tous les trajets" }, { url: "/services/", nom: "Services" }, { url: "/", nom: "Accueil" }] },
  fil: [{ nom: "Villes", url: "/villes/" }], cta: { texte: "Calculer mon prix", slug: "hub-villes" }, renovation: false,
};
const hubServices = {
  famille: "hubs", lot: 1, cle: "hub-services", url: "/services/", hub: true,
  title: "Services : plateau, convoyage, porte-voitures | SECOTO",
  description: "Transport sur plateau, porte-voitures, convoyage par chauffeur et véhicule accidenté : comment ça marche, pour quels véhicules, à quel prix.",
  h1: "Nos services",
  intro: ["Quatre façons de faire transporter un véhicule, selon son état, sa valeur et votre délai. Dans tous les cas, SECOTO organise la mise en relation et un transporteur professionnel indépendant et vérifié exécute le transport."],
  chiffres: [{ v: L.convoyageMin, l: "convoyage, minimum" }, { v: L.plateauMin, l: "plateau, à partir de" }],
  sections: [{ h2: "Services", liensListe: services.map((s) => ({ url: s.url, nom: s.h1 })) }],
  faq: [], liens: { Navigation: [{ url: "/villes/", nom: "Villes" }, { url: "/trajets/", nom: "Trajets" }, { url: "/a-propos/", nom: "À propos" }] },
  fil: [{ nom: "Services", url: "/services/" }], cta: { texte: "Calculer mon prix", slug: "hub-services" }, renovation: false,
};

const guides = pagesGuides({ euros, nf, duree, route, ville, tarif, convoyage, L, V, T, urlTrajet, TRAJETS_INDEX });
const pros = pagesPros({ euros, L, V });
hubServices.liens.Navigation.push({ url: "/guides/", nom: "Guides et prix" }, { url: "/professionnels/", nom: "Professionnels" });
const toutes = [...toutesPages, ...services, ...pagesRegions, hubTrajets, hubVilles, hubServices, aPropos, ...guides, ...pros]
  .map((p) => ({ ...p, lastmod: LASTMOD, liens: p.liens || {} }));

const pagesPubliees = toutes.filter(publiees);
// Liens vers des pages non publiées (lot suivant ou rejet) : retirés.
const URLS = new Set(pagesPubliees.map((p) => p.url).concat(["/", "/professionnels/", "/mentions-legales/", "/black-friday-noel/"]));
for (const p of pagesPubliees) {
  const filtreLien = (x) => URLS.has(x.url) && x.url !== p.url;
  for (const k of Object.keys(p.liens || {})) { p.liens[k] = p.liens[k].filter(filtreLien); if (!p.liens[k].length) delete p.liens[k]; }
  for (const s of p.sections || []) {
    if (s.liensListe) s.liensListe = s.liensListe.filter(filtreLien);
    for (const t of [s.tableauVille, s.tableauVehicule]) if (t) for (const l of t) if (!URLS.has(l.url)) l.url = null;
  }
}

export default {
  toutes: pagesPubliees,
  nonPubliees: toutes.filter((p) => !publiees(p)).map((p) => ({ url: p.url, lot: p.lot, famille: p.famille })),
  familles: ["trajets", "villes", "vehicules", "services", "hubs", "pros", "guides"],
  lastmod: LASTMOD,
};
