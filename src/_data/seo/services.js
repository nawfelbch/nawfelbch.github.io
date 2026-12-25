// Pages « service » et « À propos » (SEO vague 1). Textes écrits à la main ;
// tous les prix d'exemple sont calculés avec le barème réel sur de vraies
// distances (routes.json). Aucun avis, aucune statistique inventée.
import { readFileSync } from "node:fs";
import site from "../site.js";

const AVIS = JSON.parse(readFileSync(new URL("./avis.json", import.meta.url), "utf8")).avis;

const exemples = (ctx, paires, fn) => paires.map(([x, y]) => {
  const r = ctx.route(x, y);
  if (!r) return null;
  const a = ctx.ville[x], b = ctx.ville[y];
  return { a, b, r, ...fn(a, b, r) };
}).filter(Boolean);

const lienTrajet = (ctx, a, b) => (ctx.TRAJETS_INDEX.has(`${a.slug}|${b.slug}`) ? ctx.urlTrajet(a, b) : null);

export function pagesServices(ctx) {
  const { euros, nf, duree, tarif, convoyage, L, SERVICES } = ctx;
  const P = [["paris", "lyon"], ["paris", "bordeaux"], ["lyon", "marseille"], ["paris", "nice"], ["nantes", "rennes"], ["lille", "strasbourg"]];
  const base = (cle, s, contenu) => ({
    famille: "services", lot: 1, cle: `service-${cle}`, url: s.url,
    fil: [{ nom: "Services", url: "/services/" }, { nom: s.nom, url: s.url }],
    cta: { texte: "Calculer mon prix", slug: `service-${cle}` },
    renovation: false,
    ...contenu,
  });
  const autres = (cle) => Object.entries(SERVICES).filter(([k]) => k !== cle).map(([, s]) => ({ url: s.url, nom: s.nom }));
  const villesLiens = [["paris", "Paris"], ["lyon", "Lyon"], ["marseille", "Marseille"], ["bordeaux", "Bordeaux"], ["lille", "Lille"], ["nice", "Nice"]].map(([s, n]) => ({ url: `/transport-vehicule/${s}/`, nom: `Transport de véhicule à ${n}` }));

  // ------------------------------------------------------------- plateau
  const exP = exemples(ctx, P, (a, b, r) => {
    const c = tarif("citadine", r.km, true, a, b), g = tarif("grand", r.km, true, a, b);
    return { cit: euros(c.standard), grand: euros(g.standard), express: euros(c.express) };
  });
  const plateau = base("plateau", SERVICES.plateau, {
    title: "Transport de voiture sur plateau : prix | SECOTO",
    description: `Transport de véhicule sur camion plateau : voiture, moto, utilitaire, non roulant. Citadine dès ${L.citadineMin}, estimation immédiate, devis gratuits.`,
    h1: "Transport de véhicule sur plateau",
    intro: [
      "Le transport sur plateau consiste à charger votre véhicule sur un camion — dépanneuse plateau, porte-engin ou petit porte-voitures — et à le sangler pour toute la durée du trajet. Le véhicule ne roule pas : son compteur n’avance pas, ses pneus, son embrayage et ses freins ne s’usent pas, et il n’est jamais exposé à la circulation.",
      "C’est la solution qui convient au plus grand nombre de situations : voiture roulante ou non, moto, scooter, utilitaire, véhicule de collection, sans contrôle technique ou sans assurance. SECOTO affiche une estimation immédiate et transmet votre demande à des transporteurs professionnels indépendants et vérifiés, qui vous répondent avec leur prix sous 48 h.",
    ],
    chiffres: [{ v: L.citadineMin, l: "citadine, à partir de" }, { v: L.motoMin, l: "moto, à partir de" }, { v: L.utilitaireMin, l: "utilitaire, à partir de" }, { v: "sous 48 h", l: "vos devis gratuits" }],
    sections: [
      { h2: "Pour quels véhicules ?", ul: [
        `Citadine, berline, SUV, 4x4 : trois gabarits, de ${L.citadineMin} (citadine) à ${L.grandMin} (4x4 ou grand SUV) pour les plus courts trajets.`,
        `Moto et scooter : sanglés roue avant calée, à partir de ${L.motoMin} ; estimation plafonnée à ${L.plafondMoto} entre l’Île-de-France et les Bouches-du-Rhône, le Var ou les Alpes-Maritimes.`,
        `Utilitaire, caravane, camping-car : barème des véhicules lourds, à partir de ${L.utilitaireMin} ; au-delà de ${L.caravanePoidsMax}, devis sur demande.`,
        "Véhicule non roulant : chargé poussé ou au treuil, supplément déjà inclus dans l’estimation.",
      ] },
      { h2: "Exemples de prix sur plateau", p: ["Estimations Standard, calculées sur les distances routières réelles, pour des adresses en ville. Chaque transporteur vous propose ensuite son propre prix :"],
        tableauExemples: exP.map((e) => ({ trajet: `${e.a.nom} → ${e.b.nom}`, url: lienTrajet(ctx, e.a, e.b), km: `${nf(e.r.km)} km`, c1: e.cit, c2: e.grand, c3: e.express })),
        colonnes: ["Citadine", "4x4 / grand SUV", "Citadine Express"] },
      { h2: "Départ souple ou départ urgent ?", p: [
        `Avec une date souple, le transporteur peut organiser sa tournée et regrouper plusieurs véhicules : c’est le cas de figure retenu pour l’estimation Standard (départ sous ${L.standardDelai}).`,
        `Pour un départ urgent, sous ${L.expressDelai}, l’estimation Express ajoute ${L.expressPct} pour une voiture ou une moto (${L.expressLourds} pour un utilitaire, une caravane ou un camping-car). Moins de transporteurs sont disponibles dans un délai aussi court : signalez l’urgence dès votre demande.`,
        "Dans les deux cas, la date d’enlèvement se confirme directement avec le transporteur que vous choisissez.",
      ] },
      { h2: "Comment se passe un transport sur plateau", ol: [
        "Vous indiquez le trajet, le gabarit du véhicule et s’il roule : l’estimation s’affiche immédiatement.",
        "Vous envoyez votre demande, sans compte : les transporteurs vérifiés compatibles vous répondent avec leur prix sous 48 h.",
        "Le transporteur que vous choisissez fait l’état des lieux avec vous au chargement, photos à l’appui, sangle le véhicule et prend la route.",
        "À l’arrivée, second état des lieux, remise des clés et règlement direct au transporteur choisi.",
      ] },
      { h2: "Ce qui est vérifié chez le transporteur", p: ["Avant de pouvoir accepter une mission, chaque transporteur fournit son immatriculation (Kbis ou avis de situation), son inscription au registre des transporteurs et son attestation d’assurance responsabilité civile et marchandises transportées. SECOTO contrôle ces documents avant d’ouvrir le compte. SECOTO n’exécute pas lui-même les transports : il organise la mise en relation."] },
    ],
    faq: [
      { q: "Le plateau est-il plus cher que le convoyage ?", r: `Pas toujours. Le convoyage coûte ${L.convoyagePriseEnCharge} + ${L.convoyageKm}/km pour une voiture : sur longue distance, le plateau Standard est souvent moins cher. Le simulateur affiche les deux prix pour votre trajet.` },
      { q: "Mon véhicule doit-il être assuré pour voyager sur plateau ?", r: "Non. Le véhicule ne circule pas : un véhicule sans assurance, sans contrôle technique ou non immatriculé peut être transporté sur plateau." },
      { q: "Combien de temps à l’avance faire ma demande ?", r: "Faites votre demande quelques jours avant la date voulue : les transporteurs ont 48 h pour répondre, puis vous fixez le rendez-vous avec celui que vous retenez. Pour un départ urgent, précisez-le dès le début." },
      { q: "Quand est-ce que je paie ?", r: "Vous réglez directement le transporteur que vous avez choisi, selon les modalités de son offre (virement, espèces…). SECOTO n’encaisse rien." },
    ],
    liens: { "Autres services": autres("plateau"), "Villes": villesLiens },
    schema: serviceSch("Transport de véhicule sur plateau", Number(L.citadineMin.replace(/\D/g, ""))),
  });

  // ------------------------------------------------------------- porte-voitures
  const exE = exemples(ctx, [["paris", "lyon"], ["paris", "marseille"], ["bordeaux", "toulouse"], ["lille", "paris"]], (a, b, r) => ({ cit: euros(tarif("citadine", r.km, true, a, b).standard) }));
  const porte = base("porteVoitures", SERVICES.porteVoitures, {
    title: "Transport de voiture en porte-voitures : groupage | SECOTO",
    description: "Transport de voiture en camion porte-voitures : comment marche le groupage, pour qui, à quel prix. Estimation immédiate, devis gratuits sous 48 h.",
    h1: "Transport en camion porte-voitures",
    intro: [
      "Un camion porte-voitures transporte plusieurs véhicules à la fois, le plus souvent sur deux niveaux. C’est ce qui permet aux transporteurs de partager le coût d’un long trajet entre plusieurs clients : on parle de groupage.",
      "Quand un porte-voitures passe déjà sur votre axe, le transporteur peut vous proposer un prix plus bas que pour un camion qui se déplace uniquement pour vous. Votre demande SECOTO est transmise aux transporteurs vérifiés compatibles, en porte-voitures comme sur plateau.",
    ],
    chiffres: [{ v: "2 niveaux", l: "plusieurs véhicules" }, { v: "groupage", l: "coût partagé" }, { v: "sous 48 h", l: "vos devis gratuits" }, { v: "direct", l: "paiement au transporteur" }],
    sections: [
      { h2: "Comment fonctionne le groupage", p: [
        "Le transporteur compose son chargement avec des véhicules qui partent et arrivent dans les mêmes régions. Il ajuste ensuite ses étapes : enlèvements au départ, longue route en commun, livraisons à l’arrivée.",
        "Le prix baisse parce que le carburant, les péages et le temps de conduite sont répartis. En contrepartie, la date est moins précise : le camion part quand sa tournée est organisée. Plus votre date est souple, plus vous avez de chances d’entrer dans une tournée.",
        "Certains transporteurs proposent aussi un rendez-vous dans une zone d’accès facile plutôt qu’à votre porte : un porte-voitures est long et ne peut pas entrer dans toutes les rues. Ce point se règle directement avec le professionnel que vous choisissez.",
      ] },
      { h2: "Repères de prix", p: ["Pour comparer les offres que vous recevrez, voici notre estimation pour une citadine roulante enlevée et livrée à domicile, sur plateau, avec un départ souple. Une offre en groupage peut être plus basse :"],
        tableauExemples: exE.map((e) => ({ trajet: `${e.a.nom} → ${e.b.nom}`, url: lienTrajet(ctx, e.a, e.b), km: `${nf(e.r.km)} km`, c1: e.cit })), colonnes: ["Citadine, estimation Standard"] },
      { h2: "Pour qui ?", p: [
        "Le porte-voitures convient aux particuliers qui ne sont pas pressés, sur un grand axe, et aux professionnels — garages, marchands, loueurs — qui déplacent plusieurs véhicules à la fois.",
        "Pour un véhicule à enlever dans une rue étroite, à une date précise, ou pour un utilitaire haut, une caravane ou un camping-car, un plateau est plus adapté : il vient chercher le véhicule là où il est.",
      ] },
      { h2: "Plusieurs véhicules à déplacer", p: ["Plusieurs motos, scooters ou voitures peuvent partir ensemble quand le trajet est commun. Indiquez-le dans votre demande : les transporteurs en tiennent compte dans leur prix. Les professionnels qui ont des besoins réguliers peuvent ouvrir un compte entreprise."] },
      { h2: "Porte-voitures ou plateau : comment choisir", ul: [
        "Date souple et grand axe : le groupage en porte-voitures est souvent intéressant.",
        "Date imposée ou départ urgent : le plateau, dédié à votre véhicule, s’organise plus facilement.",
        "Véhicule non roulant : précisez-le, tous les porte-voitures ne sont pas équipés pour le charger.",
        "Garde au sol basse, véhicule large ou surélevé : donnez les dimensions, elles comptent sur les rampes et sous le niveau supérieur.",
      ] },
      { h2: "Avant le chargement", ul: [
        "Videz l’habitacle, le coffre et le coffre de toit : seul le véhicule est transporté.",
        "Laissez peu de carburant et une batterie en état de démarrer le véhicule.",
        "Prenez des photos nettes de chaque côté, du toit, des jantes et du compteur, avec la date.",
        "Remettez une clé qui ouvre et démarre le véhicule, et gardez un double.",
      ] },
      { h2: "Comment recevoir vos offres", ol: [
        "Indiquez le départ, l’arrivée et le type de véhicule : l’estimation s’affiche tout de suite.",
        "Laissez votre mobile et votre e-mail : la demande part aux transporteurs vérifiés.",
        "Recevez leurs offres sous 48 h, avec leur prix et leur disponibilité.",
        "Choisissez librement, puis réglez directement le transporteur selon les modalités de son offre.",
      ] },
    ],
    faq: [
      { q: "Combien de véhicules sur un porte-voitures ?", r: "Cela dépend du camion et de la taille des véhicules. Un 4x4 ou un grand SUV occupe plus de place qu’une citadine : c’est pourquoi son transport coûte plus cher." },
      { q: "Mon véhicule voyage-t-il à l’air libre ?", r: "Le plus souvent, oui : la plupart des porte-voitures sont ouverts. Pour une voiture de collection ou de valeur, demandez un transport fermé dans votre demande, au prix proposé par le transporteur." },
      { q: "Mon véhicule non roulant peut-il partir en porte-voitures ?", r: "C’est possible si le camion est équipé d’un treuil. Indiquez « non roulant » : seuls les transporteurs capables de le charger vous répondront utilement." },
      { q: "Peut-on livrer à domicile ?", r: "Oui si l’accès le permet. Sinon, le transporteur vous propose un point de rendez-vous proche, où le camion peut stationner et décharger sans danger." },
      { q: "Qui transporte le véhicule ?", r: "Un transporteur professionnel indépendant, vérifié par SECOTO (immatriculation, registre des transporteurs, assurance). SECOTO organise la mise en relation et n’encaisse pas le prix du transport." },
    ],
    liens: { "Autres services": autres("porteVoitures"), "Villes": villesLiens },
    schema: serviceSch("Transport de véhicule en porte-voitures", Number(L.citadineMin.replace(/\D/g, ""))),
  });

  // ------------------------------------------------------------- convoyage
  const exC = exemples(ctx, P, (a, b, r) => ({ conv: euros(convoyage("voiture", r.km)), util: euros(convoyage("utilitaire", r.km)), plat: euros(tarif("citadine", r.km, true, a, b).standard) }));
  const conv = base("convoyage", SERVICES.convoyage, {
    title: "Convoyage de voiture par chauffeur : prix | SECOTO",
    description: `Convoyage de véhicule par un chauffeur professionnel : ${L.convoyagePriseEnCharge} + ${L.convoyageKm}/km, dès ${L.convoyageMin}, carburant et péages inclus. Devis gratuits.`,
    h1: "Convoyage de véhicule par chauffeur",
    intro: [
      "En convoyage, un conducteur professionnel prend le volant de votre véhicule et le conduit jusqu’à destination. Pas de camion : c’est souvent la solution la plus économique sur courte et moyenne distance.",
      "Le convoyage est réservé aux véhicules roulants, assurés et en état de circuler (contrôle technique à jour). Pour une moto non roulante, un véhicule en panne, sans assurance ou de valeur, le plateau reste la bonne solution.",
    ],
    chiffres: [{ v: L.convoyagePriseEnCharge, l: "prise en charge" }, { v: `${L.convoyageKm}/km`, l: "voiture" }, { v: L.convoyageMin, l: "minimum" }, { v: "inclus", l: "carburant et péages" }],
    sections: [
      { h2: "Comment est calculé le prix", p: [
        `Notre estimation = ${L.convoyagePriseEnCharge} de prise en charge + kilomètres × tarif de la catégorie, avec un minimum de ${L.convoyageMin}. Le tarif au kilomètre est de ${L.convoyageKm} pour une voiture ; il est plus élevé pour un utilitaire. Le carburant et les péages sont compris dans l’estimation. Chaque convoyeur fixe ensuite son propre prix : vérifiez dans son offre ce qu’il inclut.`,
      ] },
      { h2: "Convoyage ou plateau : exemples chiffrés", p: ["Sur les vraies distances routières, voici notre estimation pour une voiture en convoyage, comparée au plateau Standard pour une citadine :"],
        tableauExemples: exC.map((e) => ({ trajet: `${e.a.nom} → ${e.b.nom}`, url: lienTrajet(ctx, e.a, e.b), km: `${nf(e.r.km)} km`, c1: e.conv, c2: e.util, c3: e.plat })), colonnes: ["Voiture en convoyage", "Utilitaire en convoyage", "Citadine sur plateau"] },
      { h2: "Ce qu’il faut prévoir", ul: ["Véhicule roulant, assuré, contrôle technique à jour et carte grise à bord.", "Pneumatiques, freins et éclairage en bon état : le véhicule doit pouvoir circuler en sécurité.", "Le kilométrage du trajet s’ajoute au compteur : pensez-y pour une voiture de location ou en leasing.", "État des lieux au départ et à l’arrivée, photos à l’appui, comme pour un transport sur plateau.", "Une assurance qui accepte un autre conducteur : vérifiez-le avec votre assureur avant le départ."] },
      { h2: "Quand choisir le convoyage", p: [
        "Le convoyage est le bon choix pour une voiture ou un utilitaire en état de rouler, que vous voulez récupérer rapidement à l’autre bout de la France : retour de vacances, mutation, achat d’occasion chez un particulier ou un garage éloigné, restitution d’un véhicule de société.",
        "Il est moins adapté à un véhicule de valeur, de collection ou à faible kilométrage, pour lequel chaque kilomètre compte, ainsi qu’à tout véhicule dont l’état mécanique, l’assurance ou le contrôle technique ne permettent pas de circuler. Dans ces cas, le plateau évite toute mise en circulation.",
        "Bon à savoir : le simulateur vous donne une estimation pour chaque solution, puis les transporteurs vérifiés vous envoient leur prix. Vous comparez et choisissez, sans engagement.",
      ] },
      { h2: "Kilométrage et entretien", p: ["Un convoyage ajoute au compteur la distance du trajet. Pour un véhicule en location longue durée ou en leasing, vérifiez le kilométrage autorisé avant de choisir cette formule. Avant le départ, contrôlez aussi les niveaux, la pression des pneus et la date de la prochaine révision : le conducteur part avec le véhicule tel que vous le lui confiez, et vos photos en gardent la trace."] },
      { h2: "Le conducteur", p: ["Le convoyeur est un professionnel indépendant, vérifié par SECOTO avant d’accepter des missions : immatriculation de son entreprise et assurance professionnelle. SECOTO organise la mise en relation ; c’est le convoyeur que vous choisissez qui exécute le transport."] },
    ],
    faq: [
      { q: "Le carburant est-il à ma charge ?", r: "Nos estimations comprennent carburant et péages. Le prix final est celui du convoyeur : vérifiez dans son offre qu’ils sont inclus." },
      { q: "Le convoyeur peut-il récupérer le véhicule chez un vendeur ?", r: "Oui : indiquez l’adresse du vendeur comme adresse de départ et le nom de la personne présente sur place. L’état des lieux est fait avec elle au départ, puis avec vous à l’arrivée." },
      { q: "Que se passe-t-il si aucun convoyeur n’est disponible ?", r: "La demande reste ouverte aux convoyeurs vérifiés pendant 48 h. Sans offre, vous ne payez rien et vous pouvez relancer une demande." },
      { q: "Peut-on convoyer un utilitaire ?", r: "Oui, s’il est roulant et assuré, au tarif utilitaire. Au-delà de 3,5 t, le transport se fait sur devis." },
      { q: "Le convoyage est-il possible pour une moto ?", r: "Oui pour une moto roulante et assurée, mais le plateau reste la solution la plus courante pour les deux-roues." },
      { q: "Quand est-ce que je paie ?", r: "Vous réglez directement le transporteur que vous avez choisi, selon les modalités de son offre (virement, espèces…). SECOTO n’encaisse rien." },
    ],
    liens: { "Autres services": autres("convoyage"), "Villes": villesLiens },
    schema: serviceSch("Convoyage de véhicule par chauffeur", ctx.C.minimum),
  });

  // ------------------------------------------------------------- accidenté
  const exA = exemples(ctx, P.slice(0, 4), (a, b, r) => ({ c: euros(tarif("citadine", r.km, false, a, b).standard), g: euros(tarif("grand", r.km, false, a, b).standard), u: euros(tarif("utilitaire", r.km, false, a, b).standard) }));
  const acc = base("accidente", SERVICES.accidente, {
    title: "Transport de voiture en panne ou accidentée | SECOTO",
    description: "Voiture en panne ou accidentée : transport sur plateau, chargement poussé ou au treuil, supplément inclus dans l’estimation. Devis gratuits sous 48 h.",
    h1: "Transport de véhicule en panne ou accidenté",
    intro: [
      "Une voiture qui ne démarre plus, une boîte cassée, un véhicule accidenté, sans contrôle technique ou sans assurance ne peut pas rouler jusqu’à destination. Il voyage sur un plateau, chargé poussé si les roues tournent, ou au treuil.",
      "Ce service n’est pas un dépannage d’urgence sur la route : il s’agit de déplacer un véhicule immobilisé d’une adresse à une autre — garage, domicile, carrossier, acheteur — à une date planifiée.",
    ],
    chiffres: [{ v: "plateau", l: "uniquement" }, { v: "inclus", l: "supplément non roulant" }, { v: "sous 48 h", l: "vos devis gratuits" }, { v: "direct", l: "paiement au transporteur" }],
    sections: [
      { h2: "Exemples de prix pour un véhicule non roulant", p: ["Estimations Standard, supplément non roulant compris :"],
        tableauExemples: exA.map((e) => ({ trajet: `${e.a.nom} → ${e.b.nom}`, url: lienTrajet(ctx, e.a, e.b), km: `${nf(e.r.km)} km`, c1: e.c, c2: e.g, c3: e.u })), colonnes: ["Citadine", "4x4 / grand SUV", "Utilitaire"] },
      { h2: "Les informations à donner", ul: ["Les roues tournent-elles ? La direction répond-elle ? Le frein à main se desserre-t-il ?", "Où se trouve le véhicule : rue, cour, parking souterrain (hauteur), fourrière, garage ?", "Le véhicule est-il complet (roues, portières) et la clé disponible ?", "Donnez ces précisions au transporteur avant le rendez-vous : elles lui permettent de venir avec le bon matériel."] },
      { h2: "Comment le véhicule est chargé", p: [
        "Si les roues tournent et que la direction répond, le véhicule est poussé sur le plateau, ou tiré doucement par le treuil du camion. Si une roue est bloquée ou endommagée, le transporteur peut avoir besoin de chariots porte-roues ou d’un treuil adapté : c’est pour cela qu’il faut bien décrire l’état du véhicule.",
        "Une fois sur le plateau, le véhicule est sanglé par les roues, sans contrainte sur la carrosserie. Il ne roule plus jusqu’au déchargement, fait de la même façon à l’arrivée.",
      ] },
      { h2: "Après un accident", p: ["Si votre assurance prend en charge le remorquage, vérifiez d’abord ce qu’elle couvre. Pour un déplacement que vous organisez vous-même — vers un garage de votre choix, une vente, un retour à domicile — SECOTO vous donne une estimation immédiate, puis les transporteurs vérifiés vous envoient leur prix."] },
      { h2: "Les cas les plus fréquents", ul: [
        "Voiture en panne chez vous, à emmener chez le garagiste de votre choix plutôt qu’au plus proche.",
        "Véhicule accidenté à déplacer du garage où il a été remorqué vers un carrossier ou votre domicile.",
        "Voiture vendue en l’état à un acheteur qui organise lui-même l’enlèvement.",
        "Véhicule immobilisé depuis longtemps (sortie de grange, projet de restauration), sans batterie ni contrôle technique.",
        "Utilitaire en panne à rapatrier vers le dépôt ou l’atelier de l’entreprise.",
      ] },
      { h2: "Déroulement", ol: ["Estimation immédiate en indiquant « non roulant ».", "Envoi gratuit de la demande, puis offres des transporteurs sous 48 h.", "Choix du transporteur et précisions sur l’état du véhicule.", "Chargement, livraison, états des lieux avec photos, puis règlement direct au transporteur."] },
    ],
    faq: [
      { q: "Faut-il être présent au chargement ?", r: "Une personne doit être sur place pour remettre les clés et faire l’état des lieux avec le transporteur : vous, le garagiste ou une personne de confiance." },
      { q: "Mon véhicule n’a plus de batterie ni de clé : est-ce un problème ?", r: "Sans batterie, il peut être chargé poussé ou au treuil. Sans clé, le volant peut être bloqué : signalez-le, car le chargement demande alors un équipement adapté." },
      { q: "Le véhicule peut-il être livré directement chez un garagiste ?", r: "Oui : indiquez l’adresse du garage comme adresse d’arrivée et le contact qui réceptionnera le véhicule." },
      { q: "Le transport d’un véhicule non roulant coûte-t-il plus cher ?", r: "Oui, un supplément s’applique selon le gabarit et la distance ; il est déjà inclus dans l’estimation affichée." },
      { q: "Peut-on enlever un véhicule en fourrière ?", r: "Oui, une fois les formalités de sortie réglées par vous : indiquez l’adresse de la fourrière et ses horaires d’ouverture au transporteur que vous choisissez, et vérifiez qu’il peut se présenter avant la prochaine journée de garde facturée." },
      { q: "Qui réalise le transport ?", r: "Un transporteur professionnel indépendant, vérifié par SECOTO. SECOTO organise la mise en relation." },
    ],
    liens: { "Autres services": autres("accidente"), "Villes": villesLiens },
    schema: serviceSch("Transport de véhicule en panne ou accidenté", Number(L.citadineMin.replace(/\D/g, ""))),
  });

  return [plateau, porte, conv, acc];
}

function serviceSch(nom, min) {
  return { "@context": "https://schema.org", "@type": "Service", name: nom, serviceType: "Transport de véhicules", provider: { "@id": `${site.url}/#organisation` }, areaServed: { "@type": "Country", name: "France" }, offers: { "@type": "Offer", priceCurrency: "EUR", priceSpecification: { "@type": "PriceSpecification", minPrice: min, priceCurrency: "EUR" } } };
}

export function pageAPropos({ MISSIONS, texteMission }) {
  // L : non utilisé ici.
  return {
    famille: "services", lot: 1, cle: "a-propos", url: "/a-propos/",
    title: "À propos : le groupe, transport et rénovation | SECOTO",
    description: "SECOTO, né dans le transport de véhicules, met en relation ses clients avec des professionnels vérifiés. Le groupe s’est diversifié avec SECOTO Rénovation.",
    h1: "À propos de SECOTO",
    intro: [
      "SECOTO est né d’une idée simple : faire transporter un véhicule devrait être aussi clair que de commander un taxi. Une estimation immédiate, des offres de professionnels vérifiés sous 48 h, et un paiement direct à celui que vous choisissez.",
      "SECOTO ne possède pas de camions et ne conduit pas les véhicules de ses clients : il organise la mise en relation avec des transporteurs professionnels indépendants, contrôle leurs documents et vous laisse choisir librement. Le prix du transport ne passe pas par SECOTO : sa commission est facturée au transporteur.",
    ],
    chiffres: [{ v: "gratuit", l: "pour le client" }, { v: "vérifiés", l: "transporteurs" }, { v: "sous 48 h", l: "vos devis" }, { v: "direct", l: "paiement au transporteur" }],
    sections: [
      { h2: "Notre façon de travailler", ul: [
        "Une estimation calculée sur les distances réelles, affichée avant toute inscription.",
        "Des transporteurs vérifiés : immatriculation, inscription au registre des transporteurs, assurance responsabilité civile et marchandises transportées.",
        "Un état des lieux conseillé au départ et à l’arrivée, photos à l’appui.",
        "Un paiement direct au transporteur choisi, sans frais SECOTO pour vous.",
      ] },
      { h2: "Des missions réelles", p: ["Quelques transports trouvés via SECOTO et réellement livrés (ville de départ, ville d’arrivée, type de véhicule) :"], ul: MISSIONS.slice(0, 8).map(texteMission) },
      { h2: "Le groupe SECOTO", p: [
        "Après le transport de véhicules, SECOTO s’est diversifié dans la rénovation avec la même exigence : de la simplicité pour le client et des professionnels vérifiés. SECOTO Rénovation est une application de mise en relation avec des artisans vérifiés en Île-de-France.",
      ] },
      { h2: "Nous contacter", p: [`E-mail : ${site.email}. Adresse : ${site.adresse.rue}, ${site.adresse.codePostal} ${site.adresse.ville}.`], liensListe: [{ url: "/#contact", nom: "Contacter le SAV" }] },
    ],
    faq: [],
    liens: { Navigation: [{ url: "/services/", nom: "Nos services" }, { url: "/villes/", nom: "Villes" }, { url: "/trajets/", nom: "Trajets" }, { url: "/avis/", nom: "Avis SECOTO" }, { url: "/mentions-legales/", nom: "Mentions légales" }] },
    fil: [{ nom: "À propos", url: "/a-propos/" }],
    cta: { texte: "Calculer mon prix", slug: "a-propos" },
    renovation: true,
  };
}

// Répond à la recherche « secoto avis ». Aucune note ni aucun avis inventé, et
// aucune donnée structurée d'avis : Google l'interdit à une entreprise sur elle-même.
export function pageAvis({ MISSIONS, texteMission }) {
  return {
    famille: "services", lot: 1, cle: "avis", url: "/avis/",
    title: "Avis SECOTO : où les lire, comment vérifier | SECOTO",
    description: "Un avis sur SECOTO avant de confier votre véhicule ? Avis Google, numéro SIRET, contrôle des transporteurs et paiement : tout ce que vous pouvez vérifier.",
    h1: "Avis sur SECOTO",
    intro: [
      "Vous cherchez un avis sur SECOTO avant de confier votre véhicule ? C’est un bon réflexe. Les avis de nos clients se lisent sur Google, et cette page vous donne de quoi vérifier le reste par vous-même.",
    ],
    sections: [
      { h2: "Lire les avis sur Google", p: ["Les avis sont déposés sur Google par les clients eux-mêmes. SECOTO ne peut ni les modifier, ni les supprimer."], liensListe: [
        { url: site.avisGoogle, nom: "Voir la fiche Google de SECOTO" },
        { url: `${site.avisGoogle}/review`, nom: "Laisser un avis" },
      ] },
      ...(AVIS.length ? [{ h2: "Quelques avis reçus", p: [...AVIS.map((a) => `« ${a.texte} » — ${a.auteur}, ${a.note}/5, ${a.date}`), "Avis recopiés depuis Google, sans modification."] }] : []),
      { h2: "Vérifier l’entreprise", p: [`SECOTO est une entreprise française installée à ${site.adresse.ville} (92), sous le numéro SIRET ${site.siret}. Ce numéro se contrôle gratuitement sur l’annuaire officiel des entreprises.`], liensListe: [
        { url: `https://annuaire-entreprises.data.gouv.fr/entreprise/${site.siret.replace(/\s/g, "").slice(0, 9)}`, nom: "Annuaire officiel des entreprises" },
        { url: "/mentions-legales/", nom: "Mentions légales" },
        { url: "/a-propos/", nom: "À propos de SECOTO" },
      ] },
      { h2: "Ce que SECOTO contrôle chez les transporteurs", p: ["SECOTO met en relation : le transport est exécuté par un professionnel indépendant, que vous choisissez. Avant de pouvoir accepter une mission, il fournit :"], ul: [
        "son immatriculation (Kbis ou avis de situation) ;",
        "son inscription au registre des transporteurs ;",
        "son attestation d’assurance responsabilité civile et marchandises transportées.",
      ] },
      { h2: "Regarder aussi les avis du transporteur", p: ["Quand la fiche Google du transporteur est connue, sa note et son nombre d’avis s’affichent dans son offre, avec un lien pour les lire. Vous comparez ainsi les prix et les avis avant de choisir."] },
      { h2: "Des transports réellement livrés", p: ["Quelques trajets trouvés via SECOTO (ville de départ, ville d’arrivée, type de véhicule) :"], ul: MISSIONS.slice(8).map(texteMission) },
    ],
    faq: [
      { q: "SECOTO est-il un transporteur ?", r: "Non. SECOTO est un intermédiaire de mise en relation : il envoie votre demande à des transporteurs professionnels indépendants et vérifiés, qui vous proposent leur prix. Vous choisissez librement celui qui exécute le transport." },
      { q: "Est-ce que je paie SECOTO ?", r: "Non. Vous réglez directement le transporteur que vous avez choisi, selon les modalités de son offre. La commission de SECOTO est facturée au transporteur." },
      { q: "Que faire en cas de dommage ?", r: "Faites l’état des lieux avec le transporteur au départ et à l’arrivée, photos à l’appui : il sert de référence. Le transporteur dispose de sa propre assurance professionnelle. Signalez aussi le problème au SAV de SECOTO." },
      { q: "Comment laisser un avis sur SECOTO ?", r: "Ouvrez la fiche Google de SECOTO après votre transport et donnez votre avis, bon ou mauvais. Pour un problème en cours, écrivez aussi au SAV : nous pourrons vous répondre directement." },
    ],
    liens: { Navigation: [{ url: "/services/", nom: "Nos services" }, { url: "/trajets/", nom: "Trajets et prix" }, { url: "/guides/", nom: "Guides et prix" }] },
    fil: [{ nom: "Avis SECOTO", url: "/avis/" }],
    cta: { texte: "Calculer mon prix", slug: "avis" },
    renovation: false,
  };
}
