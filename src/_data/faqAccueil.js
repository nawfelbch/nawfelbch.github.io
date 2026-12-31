// FAQ de la page d'accueil : la même source alimente le texte visible et les
// données structurées FAQPage. Les prix viennent du barème réel de l'app.
import prix from "./prix.js";

const L = prix.libelles;

export default [
  {
    q: "Quand est-ce que je paie ?",
    r: "Vous réglez directement le transporteur que vous avez choisi, selon les modalités de son offre (virement, espèces…). SECOTO n’encaisse rien et ne vous facture rien.",
  },
  {
    q: "Quelle différence entre convoyage et transport sur plateau ?",
    r: "En convoyage, un conducteur professionnel prend le volant : c’est la solution la plus économique, réservée aux véhicules roulants, assurés et en état de circuler. Sur plateau, le véhicule est chargé et sanglé sur un camion : il ne parcourt aucun kilomètre par lui-même. Le plateau s’impose pour une moto, un scooter, un véhicule non roulant, sans contrôle technique ou de valeur.",
  },
  {
    q: "Mon véhicule ne roule pas : peut-il être transporté ?",
    r: `Oui. Véhicule en panne, accidenté, sans batterie, sans contrôle technique ou non assuré : le transport se fait sur plateau, avec un supplément selon le type de véhicule, déjà inclus dans l’estimation. Indiquez « non roulant » dans le simulateur, puis précisez au transporteur si le véhicule peut être poussé ou s’il faut un treuil.`,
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
