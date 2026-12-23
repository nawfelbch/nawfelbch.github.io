// Pages « service » et « À propos » (SEO vague 1). Textes écrits à la main ;
// tous les prix d'exemple sont calculés avec le barème réel sur de vraies
// distances (routes.json). Aucun avis, aucune statistique inventée.
import site from "../site.js";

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
    description: `Transport de véhicule sur camion plateau : voiture, moto, utilitaire, non roulant. Citadine dès ${L.citadineMin}, prix immédiat, paiement à la livraison.`,
    h1: "Transport de véhicule sur plateau",
    intro: [
      "Le transport sur plateau consiste à charger votre véhicule sur un camion — dépanneuse plateau, porte-engin ou petit porte-voitures — et à le sangler pour toute la durée du trajet. Le véhicule ne roule pas : son compteur n’avance pas, ses pneus, son embrayage et ses freins ne s’usent pas, et il n’est jamais exposé à la circulation.",
      "C’est la solution qui convient au plus grand nombre de situations : voiture roulante ou non, moto, scooter, utilitaire, véhicule de collection, sans contrôle technique ou sans assurance. SECOTO calcule le prix immédiatement et met votre demande à disposition de transporteurs professionnels indépendants et vérifiés.",
    ],
    chiffres: [{ v: L.citadineMin, l: "citadine, à partir de" }, { v: L.motoMin, l: "moto, à partir de" }, { v: L.utilitaireMin, l: "utilitaire, à partir de" }, { v: L.standardDelai, l: "enlèvement Standard" }],
    sections: [
      { h2: "Pour quels véhicules ?", ul: [
        `Citadine, berline, SUV, 4x4 : trois gabarits, de ${L.citadineMin} (citadine) à ${L.grandMin} (4x4 ou grand SUV) pour les plus courts trajets.`,
        `Moto et scooter : sanglés roue avant calée, à partir de ${L.motoMin} ; jamais plus de ${L.plafondMoto} entre l’Île-de-France et les Bouches-du-Rhône, le Var ou les Alpes-Maritimes.`,
        `Utilitaire, caravane, camping-car : barème des véhicules lourds, à partir de ${L.utilitaireMin} ; au-delà de ${L.caravanePoidsMax}, devis sur demande.`,
        "Véhicule non roulant : chargé poussé ou au treuil, supplément déjà inclus dans le prix affiché.",
      ] },
      { h2: "Exemples de prix sur plateau", p: ["Prix Standard du barème actuel, calculés sur les distances routières réelles, pour des adresses en ville :"],
        tableauExemples: exP.map((e) => ({ trajet: `${e.a.nom} → ${e.b.nom}`, url: lienTrajet(ctx, e.a, e.b), km: `${nf(e.r.km)} km`, c1: e.cit, c2: e.grand, c3: e.express })),
        colonnes: ["Citadine", "4x4 / grand SUV", "Citadine Express"] },
      { h2: "Standard, Express ou Éco ?", p: [
        `Standard : enlèvement sous ${L.standardDelai}. Le transporteur a le temps d’organiser sa tournée, c’est la formule la plus demandée.`,
        `Express : enlèvement sous ${L.expressDelai}, + ${L.expressPct} pour une voiture ou une moto (${L.expressLourds} pour un utilitaire, une caravane ou un camping-car). Obligatoire pour un départ dans moins de ${L.expressDelai}.`,
        `Éco : de ville à ville (${L.ecoVilles}), sous ${L.ecoDelai}. ${L.ecoQuand}.`,
      ] },
      { h2: "Comment se passe un transport sur plateau", ol: [
        "Vous indiquez le trajet, le gabarit du véhicule et s’il roule : le prix s’affiche immédiatement.",
        "Vous envoyez votre demande, sans compte : les transporteurs vérifiés compatibles vous répondent avec leur prix sous 48 h.",
        "Le transporteur fait l’état des lieux photo au chargement, sangle le véhicule et prend la route.",
        "À l’arrivée, second état des lieux, remise des clés et règlement direct au transporteur choisi.",
      ] },
      { h2: "Ce qui est vérifié chez le transporteur", p: ["Avant de pouvoir accepter une mission, chaque transporteur fournit son immatriculation (Kbis ou avis de situation), son inscription au registre des transporteurs et son attestation d’assurance responsabilité civile et marchandises transportées. SECOTO contrôle ces documents avant d’ouvrir le compte. SECOTO n’exécute pas lui-même les transports : il organise la mise en relation et le suivi de la commande."] },
    ],
    faq: [
      { q: "Le plateau est-il plus cher que le convoyage ?", r: `Pas toujours. Le convoyage coûte ${L.convoyagePriseEnCharge} + ${L.convoyageKm}/km pour une voiture : sur longue distance, le plateau Standard est souvent moins cher. Le simulateur affiche les deux prix pour votre trajet.` },
      { q: "Mon véhicule doit-il être assuré pour voyager sur plateau ?", r: "Non. Le véhicule ne circule pas : un véhicule sans assurance, sans contrôle technique ou non immatriculé peut être transporté sur plateau." },
      { q: "Combien de temps à l’avance réserver ?", r: `En Standard, l’enlèvement a lieu sous ${L.standardDelai} ; pour une date précise, réservez quelques jours avant. En Express, sous ${L.expressDelai}.` },
      { q: "Quand est-ce que je paie ?", r: "Vous réglez directement le transporteur que vous avez choisi, selon les modalités de son offre (virement, espèces…). SECOTO n’encaisse rien." },
    ],
    liens: { "Autres services": autres("plateau"), "Villes": villesLiens },
    schema: serviceSch("Transport de véhicule sur plateau", Number(L.citadineMin.replace(/\D/g, ""))),
  });

  // ------------------------------------------------------------- porte-voitures
  const exE = exemples(ctx, [["paris", "lyon"], ["paris", "marseille"], ["bordeaux", "toulouse"], ["lille", "paris"]], (a, b, r) => ({ cit: euros(tarif("citadine", r.km, true, a, b).standard) }));
  const porte = base("porteVoitures", SERVICES.porteVoitures, {
    title: "Transport en porte-voitures et offre Éco | SECOTO",
    description: `Transport de voiture en camion porte-voitures : plusieurs véhicules sur le même camion, offre Éco de ville à ville (${L.ecoFrance} en France). Prix immédiat.`,
    h1: "Transport en camion porte-voitures",
    intro: [
      "Un camion porte-voitures transporte plusieurs véhicules à la fois, sur deux niveaux. C’est ce qui permet aux transporteurs de partager le coût d’un long trajet entre plusieurs clients — on parle de groupage.",
      `Chez SECOTO, le porte-voitures sert surtout l’offre Éco, de ville à ville, et les commandes de plusieurs véhicules. Pour un seul véhicule à enlever chez vous, c’est le plateau Standard ou Express qui s’applique.`,
    ],
    chiffres: [{ v: L.ecoFrance, l: "Éco en France" }, { v: L.ecoCourt, l: `Éco jusqu’à ${L.ecoCourtKm}` }, { v: L.ecoInternational, l: "Éco France ↔ étranger" }, { v: L.ecoDelai, l: "délai Éco" }],
    sections: [
      { h2: "Comment fonctionne l’offre Éco", p: [
        `Vous déposez votre véhicule dans la grande ville la plus proche du départ et le récupérez dans celle la plus proche de l’arrivée, parmi ${L.ecoVilles}, sous ${L.ecoDelai}.`,
        `Le prix est fixe : ${L.ecoCourt} jusqu’à ${L.ecoCourtKm}, ${L.ecoFrance} partout en France, ${L.ecoInternational} entre la France et l’étranger, pour une citadine, une berline ou une moto. Un 4x4 occupe plus de place sur le porte-voitures : le prix en tient compte. L’Éco n’est pas proposée pour les utilitaires, caravanes et camping-cars.`,
        `${L.ecoQuand}.`,
      ] },
      { h2: "Éco ou plateau Standard ?", p: ["Pour comparer, voici le prix Standard d’une citadine enlevée et livrée à domicile sur quelques grands axes :"],
        tableauExemples: exE.map((e) => ({ trajet: `${e.a.nom} → ${e.b.nom}`, url: lienTrajet(ctx, e.a, e.b), km: `${nf(e.r.km)} km`, c1: e.cit })), colonnes: ["Citadine, plateau Standard"] },
      { h2: "Plusieurs véhicules", p: ["Plusieurs motos, scooters ou voitures peuvent partir ensemble quand le trajet est commun : chaque véhicule en plus bénéficie d’un tarif réduit, calculé automatiquement dans l’application. Les professionnels qui ont des besoins réguliers disposent d’un compte entreprise."] },
      { h2: "Pour qui ?", p: [
        "Le porte-voitures convient bien aux particuliers qui ne sont pas pressés et peuvent déposer leur véhicule dans une grande ville, et aux professionnels — garages, marchands, loueurs — qui déplacent plusieurs véhicules sur le même axe.",
        "Pour un véhicule à enlever à une adresse précise, à une date précise, ou pour un utilitaire, une caravane ou un camping-car, le plateau Standard ou Express est plus adapté : il vient chercher le véhicule là où il est.",
        "Dans tous les cas, le prix de chaque formule s’affiche dans l’application avant toute réservation, et vous ne payez qu’une fois le véhicule livré.",
      ] },
      { h2: "Éco, Standard, Express : résumé", ul: [
        `Éco : de ville à ville, sous ${L.ecoDelai}, prix fixe (${L.ecoCourt} jusqu’à ${L.ecoCourtKm}, ${L.ecoFrance} en France).`,
        `Standard : enlèvement à votre adresse sous ${L.standardDelai}, prix selon la distance et le gabarit.`,
        `Express : enlèvement à votre adresse sous ${L.expressDelai}, + ${L.expressPct} pour une voiture ou une moto.`,
      ] },
      { h2: "Ce qu’il faut savoir", ul: [`Le délai est plus long qu’en plateau : jusqu’à ${L.ecoDelai}.`, "Le véhicule doit être déposé et récupéré dans les villes de l’offre, aux horaires convenus.", "État des lieux photo au dépôt et à la récupération, comme pour tout transport.", "Paiement à la livraison, 0 € à la réservation."] },
    ],
    faq: [
      { q: "Combien de véhicules sur un porte-voitures ?", r: "Selon le camion, plusieurs voitures sur deux niveaux. Un 4x4 ou un grand SUV occupe plus de place qu’une citadine : c’est pourquoi son prix en Éco est plus élevé." },
      { q: "Puis-je suivre le transport en Éco ?", r: "Oui, comme pour toute commande : l’application indique l’avancement, les coordonnées du transporteur une fois la mission acceptée, et vous prévient aux étapes clés." },
      { q: "Mon véhicule non roulant peut-il partir en Éco ?", r: `Oui : même prix au-delà de ${L.ecoCourtKm}, + ${L.ecoNonRoulantCourt} jusqu’à ${L.ecoCourtKm}.` },
      { q: "Peut-on livrer à domicile en Éco ?", r: "Non, l’Éco fonctionne de ville à ville. Pour un enlèvement et une livraison à vos adresses, choisissez le plateau Standard ou Express." },
      { q: "Qui transporte le véhicule ?", r: "Un transporteur professionnel indépendant, vérifié par SECOTO (immatriculation, registre des transporteurs, assurance). SECOTO organise la mise en relation." },
    ],
    liens: { "Autres services": autres("porteVoitures"), "Villes": villesLiens },
    schema: serviceSch("Transport de véhicule en porte-voitures", Number(L.ecoCourt.replace(/\D/g, ""))),
  });

  // ------------------------------------------------------------- convoyage
  const exC = exemples(ctx, P, (a, b, r) => ({ conv: euros(convoyage("voiture", r.km)), util: euros(convoyage("utilitaire", r.km)), plat: euros(tarif("citadine", r.km, true, a, b).standard) }));
  const conv = base("convoyage", SERVICES.convoyage, {
    title: "Convoyage de voiture par chauffeur : prix | SECOTO",
    description: `Convoyage de véhicule par un chauffeur professionnel : ${L.convoyagePriseEnCharge} + ${L.convoyageKm}/km, dès ${L.convoyageMin}, carburant et péages inclus. Paiement à la livraison.`,
    h1: "Convoyage de véhicule par chauffeur",
    intro: [
      "En convoyage, un conducteur professionnel prend le volant de votre véhicule et le conduit jusqu’à destination. Pas de camion : c’est souvent la solution la plus économique sur courte et moyenne distance.",
      "Le convoyage est réservé aux véhicules roulants, assurés et en état de circuler (contrôle technique à jour). Pour une moto non roulante, un véhicule en panne, sans assurance ou de valeur, le plateau reste la bonne solution.",
    ],
    chiffres: [{ v: L.convoyagePriseEnCharge, l: "prise en charge" }, { v: `${L.convoyageKm}/km`, l: "voiture" }, { v: L.convoyageMin, l: "minimum" }, { v: "inclus", l: "carburant et péages" }],
    sections: [
      { h2: "Comment est calculé le prix", p: [
        `Prix = ${L.convoyagePriseEnCharge} de prise en charge + kilomètres × tarif de la catégorie, avec un minimum de ${L.convoyageMin}. Le tarif au kilomètre est de ${L.convoyageKm} pour une voiture ; il est plus élevé pour un utilitaire. Le carburant et les péages sont compris : vous n’avez rien à avancer au conducteur.`,
      ] },
      { h2: "Convoyage ou plateau : exemples chiffrés", p: ["Sur les vraies distances routières, voici ce que coûte une voiture en convoyage, comparé au plateau Standard pour une citadine :"],
        tableauExemples: exC.map((e) => ({ trajet: `${e.a.nom} → ${e.b.nom}`, url: lienTrajet(ctx, e.a, e.b), km: `${nf(e.r.km)} km`, c1: e.conv, c2: e.util, c3: e.plat })), colonnes: ["Voiture en convoyage", "Utilitaire en convoyage", "Citadine sur plateau"] },
      { h2: "Ce qu’il faut prévoir", ul: ["Véhicule roulant, assuré, contrôle technique à jour et carte grise à bord.", "Pneumatiques, freins et éclairage en bon état : le véhicule doit pouvoir circuler en sécurité.", "Le kilométrage du trajet s’ajoute au compteur : pensez-y pour une voiture de location ou en leasing.", "État des lieux photo au départ et à l’arrivée, comme pour un transport sur plateau."] },
      { h2: "Quand choisir le convoyage", p: [
        "Le convoyage est le bon choix pour une voiture ou un utilitaire en état de rouler, que vous voulez récupérer rapidement à l’autre bout de la France : retour de vacances, mutation, achat d’occasion chez un particulier ou un garage éloigné, restitution d’un véhicule de société.",
        "Il est moins adapté à un véhicule de valeur, de collection ou à faible kilométrage, pour lequel chaque kilomètre compte, ainsi qu’à tout véhicule dont l’état mécanique, l’assurance ou le contrôle technique ne permettent pas de circuler. Dans ces cas, le plateau évite toute mise en circulation.",
        "Bon à savoir : l’application vous donne une estimation pour chacune, puis les transporteurs vérifiés vous envoient leur prix. Vous comparez et choisissez, sans engagement.",
      ] },
      { h2: "Kilométrage et entretien", p: ["Un convoyage ajoute au compteur la distance du trajet. Pour un véhicule en location longue durée ou en leasing, vérifiez le kilométrage autorisé avant de choisir cette formule. Avant le départ, contrôlez aussi les niveaux, la pression des pneus et la date de la prochaine révision : le conducteur part avec le véhicule tel que vous le lui confiez, et l’état des lieux photo le documente."] },
      { h2: "Le conducteur", p: ["Le convoyeur est un professionnel indépendant, vérifié par SECOTO avant d’accepter des missions : immatriculation de son entreprise et assurance professionnelle. SECOTO organise la mise en relation et le suivi ; c’est le convoyeur qui exécute le transport."] },
    ],
    faq: [
      { q: "Le carburant est-il à ma charge ?", r: "Non : carburant et péages sont compris dans le prix du convoyage." },
      { q: "Le convoyeur peut-il récupérer le véhicule chez un vendeur ?", r: "Oui : indiquez l’adresse du vendeur comme adresse de départ et le nom de la personne présente sur place. L’état des lieux photo est fait avec elle au départ, puis avec vous à l’arrivée." },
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
    description: "Voiture en panne ou accidentée : transport sur plateau, chargement poussé ou au treuil, supplément inclus dans le prix affiché. Paiement à la livraison.",
    h1: "Transport de véhicule en panne ou accidenté",
    intro: [
      "Une voiture qui ne démarre plus, une boîte cassée, un véhicule accidenté, sans contrôle technique ou sans assurance ne peut pas rouler jusqu’à destination. Il voyage sur un plateau, chargé poussé si les roues tournent, ou au treuil.",
      "Ce service n’est pas un dépannage d’urgence sur la route : il s’agit de déplacer un véhicule immobilisé d’une adresse à une autre — garage, domicile, carrossier, acheteur — à une date planifiée.",
    ],
    chiffres: [{ v: "plateau", l: "uniquement" }, { v: "inclus", l: "supplément non roulant" }, { v: L.standardDelai, l: "enlèvement Standard" }, { v: "0 €", l: "à la réservation" }],
    sections: [
      { h2: "Exemples de prix pour un véhicule non roulant", p: ["Prix Standard du barème actuel, supplément non roulant compris :"],
        tableauExemples: exA.map((e) => ({ trajet: `${e.a.nom} → ${e.b.nom}`, url: lienTrajet(ctx, e.a, e.b), km: `${nf(e.r.km)} km`, c1: e.c, c2: e.g, c3: e.u })), colonnes: ["Citadine", "4x4 / grand SUV", "Utilitaire"] },
      { h2: "Les informations à donner", ul: ["Les roues tournent-elles ? La direction répond-elle ? Le frein à main se desserre-t-il ?", "Où se trouve le véhicule : rue, cour, parking souterrain (hauteur), fourrière, garage ?", "Le véhicule est-il complet (roues, portières) et la clé disponible ?", "Ces précisions se donnent dans l’application après la réservation : elles permettent au transporteur de venir avec le bon matériel."] },
      { h2: "Comment le véhicule est chargé", p: [
        "Si les roues tournent et que la direction répond, le véhicule est poussé sur le plateau, ou tiré doucement par le treuil du camion. Si une roue est bloquée ou endommagée, le transporteur peut avoir besoin de chariots porte-roues ou d’un treuil adapté : c’est pour cela qu’il faut décrire l’état du véhicule dans la commande.",
        "Une fois sur le plateau, le véhicule est sanglé par les roues, sans contrainte sur la carrosserie. Il ne roule plus jusqu’au déchargement, fait de la même façon à l’arrivée.",
      ] },
      { h2: "Après un accident", p: ["Si votre assurance prend en charge le remorquage, vérifiez d’abord ce qu’elle couvre. Pour un déplacement que vous organisez vous-même — vers un garage de votre choix, une vente, un retour à domicile — SECOTO calcule le prix immédiatement et vous ne payez qu’à la livraison."] },
      { h2: "Les cas les plus fréquents", ul: [
        "Voiture en panne chez vous, à emmener chez le garagiste de votre choix plutôt qu’au plus proche.",
        "Véhicule accidenté à déplacer du garage où il a été remorqué vers un carrossier ou votre domicile.",
        "Voiture vendue en l’état à un acheteur qui organise lui-même l’enlèvement.",
        "Véhicule immobilisé depuis longtemps (sortie de grange, projet de restauration), sans batterie ni contrôle technique.",
        "Utilitaire en panne à rapatrier vers le dépôt ou l’atelier de l’entreprise.",
      ] },
      { h2: "Déroulement", ol: ["Prix immédiat en indiquant « non roulant ».", "Réservation sans paiement, précisions sur l’état du véhicule.", "Chargement par un transporteur vérifié, état des lieux photo.", "Livraison, second état des lieux, paiement."] },
    ],
    faq: [
      { q: "Faut-il être présent au chargement ?", r: "Une personne doit être sur place pour remettre les clés et faire l’état des lieux photo avec le transporteur : vous, le garagiste ou toute personne que vous désignez dans la commande." },
      { q: "Mon véhicule n’a plus de batterie ni de clé : est-ce un problème ?", r: "Sans batterie, il peut être chargé poussé ou au treuil. Sans clé, le volant peut être bloqué : signalez-le, car le chargement demande alors un équipement adapté." },
      { q: "Le véhicule peut-il être livré directement chez un garagiste ?", r: "Oui : indiquez l’adresse du garage comme adresse d’arrivée et le contact qui réceptionnera le véhicule." },
      { q: "Le transport d’un véhicule non roulant coûte-t-il plus cher ?", r: "Oui, un supplément s’applique selon le gabarit et la distance ; il est déjà inclus dans le prix affiché par l’application." },
      { q: "Peut-on enlever un véhicule en fourrière ?", r: "Oui, une fois les formalités de sortie réglées par vous : indiquez l’adresse de la fourrière et les horaires d’ouverture dans la commande." },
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
      "SECOTO est né d’une idée simple : faire transporter un véhicule devrait être aussi clair que de commander un taxi. Un prix immédiat, sans devis à attendre ; rien à payer avant la livraison ; et des professionnels vérifiés de l’autre côté.",
      "SECOTO ne possède pas de camions et ne conduit pas les véhicules de ses clients : il organise la mise en relation avec des transporteurs professionnels indépendants, contrôle leurs documents avant de leur ouvrir l’accès aux missions, et suit chaque commande jusqu’à la livraison.",
    ],
    chiffres: [{ v: "0 €", l: "à la réservation" }, { v: "vérifiés", l: "transporteurs" }],
    sections: [
      { h2: "Notre façon de travailler", ul: [
        "Des prix calculés par un barème, affichés avant toute inscription.",
        "Des transporteurs vérifiés : immatriculation, inscription au registre des transporteurs, assurance responsabilité civile et marchandises transportées.",
        "Un état des lieux photo au départ et à l’arrivée de chaque transport.",
        "Un paiement direct au transporteur choisi, sans frais SECOTO pour vous.",
      ] },
      { h2: "Des missions réelles", p: ["Quelques transports organisés par SECOTO et livrés ces dernières semaines (ville de départ, ville d’arrivée, type de véhicule) :"], ul: MISSIONS.slice(0, 8).map(texteMission) },
      { h2: "Le groupe SECOTO", p: [
        "Après le transport de véhicules, SECOTO s’est diversifié dans la rénovation avec la même exigence : de la simplicité pour le client et des professionnels vérifiés. SECOTO Rénovation est une application de mise en relation avec des artisans vérifiés en Île-de-France.",
      ] },
      { h2: "Nous contacter", p: [`E-mail : ${site.email}. Adresse : ${site.adresse.rue}, ${site.adresse.codePostal} ${site.adresse.ville}.`], liensListe: [{ url: "/#contact", nom: "Contacter le SAV" }] },
    ],
    faq: [],
    liens: { Navigation: [{ url: "/services/", nom: "Nos services" }, { url: "/villes/", nom: "Villes" }, { url: "/trajets/", nom: "Trajets" }, { url: "/mentions-legales/", nom: "Mentions légales" }] },
    fil: [{ nom: "À propos", url: "/a-propos/" }],
    cta: { texte: "Calculer mon prix", slug: "a-propos" },
    renovation: true,
  };
}
