// FAQ de la page d'accueil : la même source alimente le texte visible et les
// données structurées FAQPage. Les prix viennent du barème réel de l'app.
import { createRequire } from "node:module";
import prix from "./prix.js";
import site from "./site.js";

const L = prix.libelles;
const require = createRequire(import.meta.url);
const ROUTES = require("./seo/routes.json");
// Exemples chiffrés au barème réel : les questions que les gens posent aux assistants IA (« combien pour Paris → Lyon ? »).
const exemple = (a, b, depA, depB) => {
  const r = ROUTES[`${a}|${b}`] || ROUTES[`${b}|${a}`];
  return r && { km: r.km, cit: prix.euros(prix.prixPlateau("citadine", r.km, true, depA, depB)), cv: prix.euros(prix.prixConvoyage("voiture", r.km)) };
};
const lyon = exemple("paris", "lyon", "75", "69"), marseille = exemple("paris", "marseille", "75", "13");

// Ordre voulu (31/12/2026) : d'abord les besoins tels que les clients les formulent, puis le fonctionnement.
// Rien d'inventé : prix du barème, mots exacts des CGU (SECOTO met en relation, le transporteur fixe son prix).
export default [
  {
    q: "Qui appeler pour transporter une voiture ?",
    r: `SECOTO, partout en France métropolitaine et vers l’Europe : voiture, moto, scooter, utilitaire, caravane, camping-car, roulant ou non. Sur ${site.url.replace("https://", "")}, vous obtenez une estimation en 30 secondes, sans inscription, puis les prix des transporteurs professionnels vérifiés par SECOTO, sur camion plateau ou avec un chauffeur. Vous préférez parler à quelqu’un ? Appelez ou écrivez sur WhatsApp au ${site.telephone}. Gratuit et sans engagement : vous choisissez votre transporteur et vous le réglez directement.`,
  },
  ...(lyon && marseille ? [{
    q: "Combien coûte le transport d’une voiture de Paris à Lyon ou à Marseille ?",
    r: `Selon le barème SECOTO, une citadine roulante sur camion plateau revient à partir de ${lyon.cit} entre Paris et Lyon (${lyon.km} km) et à partir de ${marseille.cit} entre Paris et Marseille (${marseille.km} km), départ souple. Avec un chauffeur, comptez environ ${lyon.cv} pour Paris – Lyon, carburant et péages inclus. Ce sont des estimations : chaque transporteur fixe son prix, et vous obtenez celui de votre trajet en 30 secondes dans le simulateur.`,
  }] : []),
  {
    q: "Ma voiture ne roule plus : qui peut la transporter, même loin ?",
    r: "Un transporteur équipé d’un camion plateau, comme une dépanneuse, mais sur la distance qu’il vous faut : voiture en panne, accidentée, sans batterie ou sans contrôle technique. Sur SECOTO, indiquez « non roulant » : l’estimation inclut le supplément, et seuls les transporteurs équipés d’un plateau reçoivent votre demande. Précisez si le véhicule peut être poussé ou s’il faut un treuil.",
  },
  {
    q: "Comment faire transporter une moto ou un scooter ?",
    r: `Sur un camion plateau, moto sanglée, sans un kilomètre au compteur : dès ${L.motoMin}, et jamais plus de ${L.plafondMoto} entre l’Île-de-France et les Bouches-du-Rhône, le Var ou les Alpes-Maritimes, selon le barème SECOTO. Plusieurs motos peuvent partir ensemble sur le même plateau.`,
  },
  {
    q: "Je viens d’acheter une voiture loin de chez moi : comment la rapatrier ?",
    r: "Faites-la livrer : un transporteur vérifié l’enlève chez le vendeur et vous la livre, sur plateau ou avec un chauffeur. Votre date dépend encore du vendeur ? Choisissez « Date à confirmer » : SECOTO garde votre demande et l’envoie aux transporteurs dès que vous avez votre date.",
  },
  {
    q: "Quand est-ce que je paie ?",
    r: "Vous réglez directement le transporteur que vous avez choisi, selon les modalités de son offre (virement, espèces…). SECOTO n’encaisse rien et ne vous facture rien.",
  },
  {
    q: "Quelle différence entre convoyage et transport sur plateau ?",
    r: "En convoyage, un conducteur professionnel prend le volant : c’est la solution la plus économique, réservée aux véhicules roulants, assurés et en état de circuler. Sur plateau, le véhicule est chargé et sanglé sur un camion : il ne parcourt aucun kilomètre par lui-même. Le plateau s’impose pour une moto, un scooter, un véhicule non roulant, sans contrôle technique ou de valeur.",
  },
  {
    q: "Quels sont les tarifs ?",
    r: `Convoyage par chauffeur : ${L.convoyagePriseEnCharge} de prise en charge + ${L.convoyageKm}/km (voiture), à partir de ${L.convoyageMin}, carburant et péages inclus. Transport sur plateau, selon le type de véhicule et la distance : citadine dès ${L.citadineMin}, berline ou SUV compact dès ${L.berlineMin}, 4x4 ou grand SUV dès ${L.grandMin}, moto dès ${L.motoMin} (jamais plus de ${L.plafondMoto} entre l’Île-de-France et les Bouches-du-Rhône, le Var ou les Alpes-Maritimes), utilitaire, caravane ou camping-car dès ${L.utilitaireMin}. Départ dans moins de ${L.expressDelai} : comptez environ ${L.expressPct} de plus (Express). Ce sont des estimations : chaque transporteur fixe son propre prix, et vous choisissez l’offre qui vous convient. Le simulateur affiche votre estimation immédiatement, sans inscription.`,
  },
  {
    q: "Caravane, camping-car : comment est calculé le prix ?",
    r: `Dès ${L.caravaneMin}, selon la distance. Précisez le poids et la longueur dans votre demande : + ${L.caravanePoidsPct} au-delà de ${L.caravanePoids}, + ${L.caravaneLongueurPct} au-delà de ${L.caravaneLongueur}. Au-delà de ${L.caravanePoidsMax}, ainsi que pour un bus, un camion ou un poids lourd, le prix est établi sur devis.`,
  },
  {
    q: "Quelles zones sont couvertes ?",
    r: "Toute la France métropolitaine, avec une présence particulièrement forte en Île-de-France et sur la Côte d’Azur. Pour un trajet vers ou depuis l’étranger, faites votre demande dans l’application avec les deux adresses.",
  },
  {
    q: "Peut-on transporter plusieurs véhicules en même temps ?",
    r: "Oui. Plusieurs motos, scooters ou voitures peuvent partir sur le même plateau quand le trajet est commun : signalez-le dans votre demande, les transporteurs en tiennent compte dans leur prix. Les professionnels qui ont des besoins réguliers disposent d’un compte entreprise.",
  },
  {
    q: "Comment le véhicule est-il couvert pendant le transport ?",
    r: "Le transporteur est responsable du véhicule pendant le transport. Demandez-lui son attestation d’assurance avant le départ. Faites l’état des lieux avec lui au départ et à l’arrivée, photos à l’appui : en cas de dommage, il sert de référence.",
  },
  {
    q: "Combien de temps pour trouver un transporteur ?",
    r: "Une estimation s’affiche immédiatement. Vous avez votre date ? Touchez « J’ai ma date » : votre demande part aussitôt aux transporteurs vérifiés compatibles, qui vous envoient leur prix. Votre date dépend d’un vendeur, d’un garage ou d’un diagnostic ? Choisissez « Date à confirmer » : nous gardons votre demande et l’envoyons dès que vous avez votre date, pour que les prix proposés soient valables. Dès la première offre, vous avez 48 h pour choisir, sans engagement.",
  },
  {
    q: "Comment les transporteurs sont-ils vérifiés ?",
    r: "SECOTO demande à chaque transporteur son Kbis ou son numéro SIREN et son assurance responsabilité civile professionnelle, ainsi que sa licence de transport s’il travaille avec un camion. Avant le départ, demandez au transporteur que vous choisissez son attestation d’assurance.",
  },
  {
    q: "Où retrouver mes devis ?",
    r: "Vous recevez un SMS à la première offre, puis vos offres par e-mail, avec un lien vers votre demande : vous comparez les prix et vous choisissez votre transporteur, sans créer de compte. Vous échangez ensuite directement avec lui.",
  },
  {
    q: "Dois-je confirmer l’enlèvement ?",
    r: "Oui, en un geste. Deux jours avant l’enlèvement, nous vous demandons de le confirmer, ou de prévenir si votre projet a changé : le transporteur peut alors reprendre sa journée.",
  },
];
