// Guides de prix (SEO). Tous les prix sont calculés avec le barème réel
// (bareme.json) sur de vraies distances (routes.json) : rien n'est écrit à la main.
export function pagesGuides(ctx) {
  const { euros, nf, duree, route, ville, tarif, convoyage, L, V, T, urlTrajet, TRAJETS_INDEX } = ctx;
  const lieu = (v) => ({ d: v.departement, la: v.lat, lo: v.lng });
  const paires = [["paris", "marseille"], ["paris", "nice"], ["paris", "toulon"], ["paris", "cannes"], ["paris", "lyon"], ["paris", "bordeaux"], ["paris", "toulouse"],
    ["paris", "nantes"], ["paris", "lille"], ["paris", "rennes"], ["paris", "strasbourg"], ["paris", "montpellier"], ["lyon", "marseille"], ["lyon", "nice"],
    ["lyon", "bordeaux"], ["marseille", "toulouse"], ["lille", "lyon"]];
  const lignes = [];
  for (const [x, y] of paires) {
    const a = ville[x], b = ville[y], r = route(x, y);
    if (!a || !b || !r || lignes.length >= 15) continue;
    const t = tarif("moto", r.km, true, a, b);
    if (!t) continue;
    const eco = T.offreEco(V, "moto", r.km, true, lieu(a), lieu(b), t.standard);
    lignes.push({ a, b, r, t, eco, cv: convoyage("moto", r.km), plafond: t.standard === V.moto_couloir.plafond_eur });
  }
  const tab = lignes.map((l) => ({ trajet: `${l.a.nom} → ${l.b.nom}`, url: TRAJETS_INDEX.has(`${l.a.slug}|${l.b.slug}`) ? urlTrajet(l.a, l.b) : null,
    km: `${nf(l.r.km)} km`, c1: euros(l.t.standard), c2: euros(l.t.express), c3: euros(l.cv) }));
  const min = lignes.reduce((m, l) => (l.t.standard < m.t.standard ? l : m), lignes[0]);
  const max = lignes.reduce((m, l) => (l.t.standard > m.t.standard ? l : m), lignes[0]);
  const plaf = lignes.filter((l) => l.plafond);
  const avecEco = lignes.filter((l) => l.eco);
  const pl = lignes.find((l) => l.b.slug === "lyon") || lignes[0];
  const pn = lignes.find((l) => l.b.slug === "nice") || lignes[1];
  const guide = {
    famille: "guides", lot: 1, cle: "guide-prix-moto", url: "/guides/prix-transport-moto/",
    title: "Prix du transport de moto en 2027 : exemples | SECOTO",
    description: `Combien coûte le transport d’une moto sur plateau ? ${lignes.length} trajets chiffrés sur les distances réelles, conseils pour payer moins cher et devis gratuits.`,
    h1: "Prix du transport de moto en 2027",
    intro: [
      `Combien coûte le transport d’une moto ? Ce guide répond avec des chiffres réels : ${lignes.length} trajets parmi les plus demandés, estimés avec le barème SECOTO, de ${euros(min.t.standard)} (${min.a.nom} → ${min.b.nom}) à ${euros(max.t.standard)} (${max.a.nom} → ${max.b.nom}) avec un départ souple.`,
      "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport. Les montants ci-dessous sont des estimations pour une moto roulante ; chaque transporteur vous propose ensuite son propre prix.",
    ],
    chiffres: [{ v: `dès ${L.motoMin}`, l: "moto sur plateau" }, { v: L.plafondMoto, l: "plafond estimé IDF ↔ Côte d’Azur" }, { v: "sous 48 h", l: "vos devis gratuits" }],
    sections: [
      { h2: "Tarifs du transport de moto sur les trajets les plus courants", p: [
        `Estimations pour une moto ou un scooter roulant, transporté sur plateau. Standard : départ sous ${L.standardDelai}. Express : départ sous ${L.expressDelai}. La dernière colonne donne le convoyage par un motard professionnel, pour comparer.`,
      ], tableauExemples: tab, colonnes: ["Standard", "Express", "Convoyage"] },
      { h2: "Le plafond moto entre l’Île-de-France et la Côte d’Azur", p: [
        `Entre l’Île-de-France et les Bouches-du-Rhône, le Var ou les Alpes-Maritimes, notre estimation Standard d’une moto est plafonnée à ${L.plafondMoto}, quelle que soit la distance. ${plaf.length ? `Dans le tableau, c’est le cas de ${plaf.map((l) => `${l.a.nom} → ${l.b.nom} (${nf(l.r.km)} km)`).join(", ")}.` : ""}`,
        `Ce couloir est l’un des plus empruntés par les motards : départ en vacances, retour d’hivernage, achat d’occasion dans le Sud. Beaucoup de transporteurs y circulent, ce qui tire les prix vers le bas : ${euros(pn.t.standard)} pour ${pn.a.nom} → ${pn.b.nom} (${nf(pn.r.km)} km), contre ${euros(pl.t.standard)} pour ${pl.a.nom} → ${pl.b.nom} (${nf(pl.r.km)} km).`,
      ] },
      { h2: "Ce qui fait varier le prix", ul: [
        `La distance réelle de l’itinéraire : le prix au kilomètre baisse quand le trajet s’allonge, car le chargement et l’état des lieux pèsent moins.`,
        `Le délai : l’Express (départ sous ${L.expressDelai}) coûte plus cher que le Standard (sous ${L.standardDelai}). Sur ${pl.a.nom} → ${pl.b.nom}, ${euros(pl.t.standard)} en Standard contre ${euros(pl.t.express)} en Express.`,
        "Le groupage : un transporteur qui a déjà une moto à charger sur le même axe peut vous proposer un prix plus bas.",
        "La zone : le couloir Île-de-France ↔ Côte d’Azur est très fréquenté ; ailleurs, l’estimation suit surtout les kilomètres.",
        "L’état de la moto : une moto qui ne roule plus se transporte aussi, précisez-le dès le départ.",
      ] },
      { h2: "Plateau ou convoyage pour une moto ?", p: [
        `En convoyage, un motard professionnel conduit votre moto jusqu’à destination. Elle doit être roulante, immatriculée, assurée et à jour de son contrôle technique s’il est obligatoire pour elle. Sur ${pl.a.nom} → ${pl.b.nom}, le convoyage revient à ${euros(pl.cv)}, contre ${euros(pl.t.standard)} sur plateau.`,
        `Sur un long trajet, le plateau est souvent plus avantageux : ${pn.a.nom} → ${pn.b.nom} coûte ${euros(pn.cv)} en convoyage et ${euros(pn.t.standard)} sur plateau. Le plateau n’ajoute aucun kilomètre et convient aux motos de collection, de compétition ou immobilisées.`,
      ] },
      { h2: "Préparer sa moto avant l’enlèvement", ul: [
        "Photographiez la moto sous tous les angles, compteur compris, avant de la confier au transporteur.",
        "Retirez les sacoches, top-case et objets non fixés.",
        "Laissez peu de carburant et signalez toute fuite ou fragilité (carénage, rétroviseurs).",
        "Préparez la clé, l’antivol éventuel et les papiers du véhicule.",
      ] },
      { h2: "Comment recevoir vos devis", ol: [
        "Indiquez le départ et l’arrivée, puis choisissez « moto » : l’estimation s’affiche aussitôt.",
        "Laissez votre mobile et votre e-mail : les transporteurs vérifiés vous envoient leur prix sous 48 h.",
        "Choisissez votre transporteur. Il fait l’état des lieux avec vous, charge et sangle la moto sur son plateau.",
        "À l’arrivée, second état des lieux, puis règlement direct au transporteur choisi, selon son offre.",
      ] },
    ],
    faq: [
      { q: "Quel est le prix minimum pour transporter une moto ?", r: `Notre estimation démarre à ${L.motoMin} sur plateau, sur un trajet court. Elle dépend ensuite de la distance entre vos deux adresses.` },
      { q: "Combien coûte le transport d’une moto de Paris à Nice ?", r: `${euros(pn.t.standard)} en Standard et ${euros(pn.t.express)} en Express, selon nos estimations. Les transporteurs vous envoient ensuite leur propre prix.` },
      { q: "Comment payer moins cher le transport de ma moto ?", r: "Laissez de la souplesse sur la date et faites votre demande plusieurs jours à l’avance : un transporteur qui passe déjà sur votre axe peut regrouper les véhicules. Comparez ensuite plusieurs offres." },
      { q: "Ma moto ne roule pas, peut-elle être transportée ?", r: "Oui, sur plateau. Le convoyage, lui, n’est possible que pour une moto roulante, assurée et immatriculée." },
      { q: "Le transport de moto est-il assuré ?", r: "Le transporteur est responsable de la moto pendant le transport. Demandez-lui son attestation d’assurance avant le départ. Faites l’état des lieux avec lui au départ et à l’arrivée, photos à l’appui." },
    ],
    liens: { "Pour aller plus loin": [{ url: "/services/transport-plateau/", nom: "Transport sur plateau" }, { url: "/services/convoyage/", nom: "Convoyage par chauffeur" }, { url: "/transport-moto/paris/", nom: "Transport de moto à Paris" }, { url: "/transport-moto/marseille/", nom: "Transport de moto à Marseille" }, { url: "/guides/", nom: "Tous les guides" }] },
    fil: [{ nom: "Guides", url: "/guides/" }, { nom: "Prix du transport de moto", url: "/guides/prix-transport-moto/" }],
    cta: { texte: "Calculer le prix pour ma moto", slug: "guide-prix-moto" },
    renovation: false,
    source: "Distances : itinéraires OSRM. Prix : estimations du barème SECOTO.",
  };
  const hub = {
    famille: "guides", lot: 1, cle: "hub-guides", url: "/guides/", hub: true,
    title: "Guides : prix et conseils de transport | SECOTO",
    description: "Guides SECOTO : prix du transport de voiture et de moto sur de vrais trajets, convoyage ou plateau, achat à distance, état des lieux.",
    h1: "Guides et prix",
    intro: ["Des guides pratiques pour estimer un transport, choisir la bonne formule et éviter les mauvaises surprises, avec des estimations calculées sur de vrais trajets."],
    chiffres: [],
    sections: [{ h2: "Guides", liensListe: [{ url: guide.url, nom: guide.h1 }] }],
    faq: [], liens: { Navigation: [{ url: "/services/", nom: "Services" }, { url: "/trajets/", nom: "Trajets" }, { url: "/professionnels/", nom: "Professionnels" }] },
    fil: [{ nom: "Guides", url: "/guides/" }], cta: { texte: "Calculer mon prix", slug: "hub-guides" }, renovation: false,
  };
  return [guide, hub];
}
