// Guides pratiques (SEO). Les montants viennent du barème (bareme.json) et des
// distances réelles (routes.json) : rien n'est écrit à la main.
export function pagesGuidesPlus(ctx) {
  const { euros, nf, duree, route, ville, tarif, convoyage, L, V, urlTrajet, TRAJETS_INDEX } = ctx;
  const PAIRES = [["paris", "lille"], ["paris", "lyon"], ["paris", "nantes"], ["paris", "bordeaux"], ["paris", "marseille"], ["paris", "nice"], ["paris", "strasbourg"],
    ["paris", "toulouse"], ["lyon", "marseille"], ["lyon", "bordeaux"], ["lille", "lyon"], ["nantes", "rennes"], ["marseille", "toulouse"], ["lyon", "grenoble"], ["bordeaux", "toulouse"]];
  const T = PAIRES.map(([x, y]) => {
    const a = ville[x], b = ville[y], r = route(x, y);
    if (!a || !b || !r) return null;
    const p = (g, roulant = true) => tarif(g, r.km, roulant, a, b).standard;
    return { a, b, r, cit: p("citadine"), ber: p("berline"), gd: p("grand"), hs: p("citadine", false), exp: tarif("citadine", r.km, true, a, b).express, cv: convoyage("voiture", r.km),
      nom: `${a.nom} → ${b.nom}`, url: TRAJETS_INDEX.has(`${x}|${y}`) ? urlTrajet(a, b) : null, km: `${nf(r.km)} km` };
  }).filter(Boolean).sort((p, q) => p.r.km - q.r.km);
  const par = (nom) => T.find((t) => t.nom === nom) || T[0];
  const pl = par("Paris → Lyon"), pm = par("Paris → Marseille"), pli = par("Paris → Lille");
  const court = T[0], long = T[T.length - 1];
  const parKm = (t) => `${(t.cit / t.r.km).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const page = (cle, h1, contenu) => ({
    famille: "guides", lot: 1, cle: `guide-${cle}`, url: `/guides/${cle}/`, h1,
    fil: [{ nom: "Guides", url: "/guides/" }, { nom: h1, url: `/guides/${cle}/` }],
    renovation: false, source: "Distances : itinéraires OSRM. Prix : estimations du barème SECOTO.",
    ...contenu, cta: { texte: "Calculer mon prix", slug: `guide-${cle}` },
  });
  const S = { plateau: { url: "/services/transport-plateau/", nom: "Transport sur plateau" }, conv: { url: "/services/convoyage/", nom: "Convoyage par chauffeur" }, pv: { url: "/services/porte-voitures/", nom: "Transport en porte-voitures" }, acc: { url: "/services/vehicule-accidente/", nom: "Véhicule accidenté ou en panne" } };
  const G = {
    voiture: { url: "/guides/prix-transport-voiture/", nom: "Prix du transport d’une voiture" },
    choix: { url: "/guides/convoyage-ou-plateau/", nom: "Convoyage ou plateau : bien choisir" },
    achat: { url: "/guides/acheter-voiture-a-distance/", nom: "Acheter une voiture à distance" },
    prep: { url: "/guides/preparer-vehicule-transport/", nom: "Préparer son véhicule au transport" },
    moto: { url: "/guides/prix-transport-moto/", nom: "Prix du transport de moto" },
  };
  const autres = (k) => Object.entries(G).filter(([x]) => x !== k).map(([, g]) => g);

  const voiture = page("prix-transport-voiture", "Prix du transport d’une voiture", {
    title: "Prix du transport d’une voiture : 15 trajets | SECOTO",
    description: `Combien coûte le transport d’une voiture ? ${T.length} trajets chiffrés sur plateau et en convoyage, ce qui fait monter le prix, comment payer moins cher.`,
    intro: [
      `Faire transporter une voiture coûte, selon nos estimations, de ${euros(Math.min(...T.map((t) => t.cit)))} à ${euros(Math.max(...T.map((t) => t.cit)))} pour une citadine sur les ${T.length} trajets de cette page. L’écart vient surtout de la distance, puis de la taille du véhicule, de son état et de votre délai.`,
      "Voici des chiffres trajet par trajet, puis les points à vérifier avant de comparer deux devis.",
    ],
    chiffres: [{ v: euros(pli.cit), l: "citadine Paris → Lille" }, { v: euros(pl.cit), l: "citadine Paris → Lyon" }, { v: euros(pm.cit), l: "citadine Paris → Marseille" }, { v: "sous 48 h", l: "vos devis gratuits" }],
    sections: [
      { h2: `${T.length} trajets chiffrés`, p: ["Estimations pour une voiture roulante, sur plateau, avec un départ souple, d’adresse à adresse en ville. Péages et carburant du camion compris :"],
        tableauExemples: T.map((t) => ({ trajet: t.nom, url: t.url, km: t.km, c1: euros(t.cit), c2: euros(t.ber), c3: euros(t.gd) })), colonnes: ["Citadine", "Berline, SUV compact", "4x4, grand SUV"] },
      { h2: "Pourquoi le prix au kilomètre baisse avec la distance", p: [
        `Sur ${court.nom}, l’estimation revient à ${parKm(court)} du kilomètre ; sur ${long.nom}, à ${parKm(long)}. Charger, sangler, faire l’état des lieux et décharger prend le même temps pour ${nf(court.r.km)} km que pour ${nf(long.r.km)} km : sur un trajet court, ce travail pèse lourd dans la facture.`,
        `C’est aussi pour cela qu’il existe un montant minimum : dans notre barème, ${L.citadineMin} pour une citadine et ${L.grandMin} pour un grand véhicule, même si les deux adresses sont proches.`,
      ] },
      { h2: "Ce qui fait monter le prix", ul: [
        `La taille : sur ${pl.nom}, comptez ${euros(pl.gd - pl.cit)} de plus pour un grand SUV que pour une citadine.`,
        `L’état : la même citadine non roulante est estimée à ${euros(pl.hs)} au lieu de ${euros(pl.cit)}, car il faut un treuil et plus de temps.`,
        `L’urgence : pour un départ sous ${L.expressDelai}, l’estimation passe à ${euros(pl.exp)}.`,
        "La région : loin des grands axes, le camion repart souvent à vide et ce retour se retrouve dans le tarif.",
        "L’accès : une rue étroite, un sous-sol ou une fourrière aux horaires limités demandent plus de temps ou un autre matériel.",
      ] },
      { h2: "Et avec un chauffeur ?", p: [
        `En convoyage, un professionnel conduit votre voiture : ${L.convoyagePriseEnCharge} de prise en charge puis ${L.convoyageKm} par kilomètre dans notre barème, avec un minimum de ${L.convoyageMin}. Sur ${pli.nom}, cela donne ${euros(pli.cv)}, contre ${euros(pli.cit)} sur plateau pour une citadine ; sur ${pm.nom}, ${euros(pm.cv)} contre ${euros(pm.cit)}.`,
        "Le véhicule doit être roulant, immatriculé, assuré et en règle, et les kilomètres s’ajoutent au compteur.",
      ] },
      { h2: "Comment payer moins cher", ul: [
        "Donnez une période plutôt qu’un jour précis : le transporteur peut compléter une tournée déjà prévue.",
        "Faites votre demande plusieurs jours à l’avance, surtout avant l’été et les vacances scolaires.",
        "Proposez un point de rendez-vous facile d’accès : grand parking, zone commerciale, bord de rocade.",
        "Regroupez plusieurs véhicules dans la même demande quand le trajet est commun.",
        "Décrivez le véhicule honnêtement : un devis fait sur de bonnes informations évite un supplément à l’enlèvement.",
      ] },
      { h2: "Comparer deux devis", p: [
        "Un prix bas n’est intéressant que si tout y est. Vérifiez que le devis indique le prix total, la TVA si elle s’applique, la date d’enlèvement, le délai de livraison et le mode de règlement. Regardez aussi si la livraison se fait à votre adresse ou à un point de rendez-vous.",
        "Méfiez-vous d’un tarif très inférieur aux autres, ou d’un paiement complet réclamé avant l’enlèvement par quelqu’un dont vous ne connaissez ni l’entreprise ni l’assurance. Avec SECOTO, les offres viennent de transporteurs professionnels dont les documents sont contrôlés, et vous réglez directement celui que vous choisissez.",
      ] },
    ],
    faq: [
      { q: "Combien coûte le transport d’une voiture de Paris à Marseille ?", r: `Pour une citadine roulante, notre estimation est de ${euros(pm.cit)} sur plateau (${pm.km}) et de ${euros(pm.cv)} en convoyage. Le prix final est celui du transporteur que vous retenez.` },
      { q: "Le prix comprend-il les péages ?", r: "Nos estimations comprennent les péages et le carburant. Dans un devis de transporteur, vérifiez que le prix indiqué est bien le prix total." },
      { q: "Faut-il payer à l’avance ?", r: "Le règlement se fait directement au transporteur choisi, selon les modalités de son offre. SECOTO n’encaisse pas le prix du transport." },
      { q: "Une voiture en panne coûte-t-elle plus cher ?", r: `Oui : elle se charge au treuil. Sur Paris → Lyon, l’estimation passe de ${euros(pl.cit)} à ${euros(pl.hs)} pour une citadine.` },
    ],
    liens: { "Autres guides": autres("voiture"), Services: [S.plateau, S.conv, S.pv, S.acc] },
  });

  const moinsCher = T.filter((t) => t.cv < t.cit), plusCher = T.filter((t) => t.cv >= t.cit);
  const bilan = !moinsCher.length ? "Pour une citadine, le plateau est le moins cher sur tous les trajets du tableau."
    : !plusCher.length ? "Pour une citadine, le convoyage est le moins cher sur tous les trajets du tableau."
    : `Pour une citadine, le convoyage est moins cher sur ${moinsCher.length} trajet${moinsCher.length > 1 ? "s" : ""} du tableau (${moinsCher.slice(0, 3).map((t) => t.nom).join(", ")}), le plateau sur ${plusCher.length}.`;
  const choix = page("convoyage-ou-plateau", "Convoyage ou plateau : bien choisir", {
    title: "Convoyage ou plateau : lequel choisir ? | SECOTO",
    description: "Chauffeur ou camion plateau ? Prix comparés sur de vrais trajets, assurance, kilométrage, véhicule en panne : la réponse selon votre situation.",
    intro: [
      "Il y a deux façons de déplacer un véhicule sans le conduire vous-même : un chauffeur prend le volant, c’est le convoyage ; ou un camion le transporte, c’est le plateau. Le bon choix dépend d’abord de l’état du véhicule, ensuite du prix.",
      "Commencez par la règle simple : si le véhicule ne peut pas circuler légalement, le plateau s’impose.",
    ],
    chiffres: [{ v: L.convoyageMin, l: "convoyage, minimum estimé" }, { v: L.citadineMin, l: "plateau, citadine, minimum estimé" }, { v: "0 km", l: "ajouté au compteur sur plateau" }],
    sections: [
      { h2: "La réponse en cinq questions", ol: [
        "Le véhicule roule-t-il sans risque ? Non : plateau.",
        "Est-il immatriculé, assuré et à jour de contrôle technique ? Non : plateau.",
        "Votre assurance accepte-t-elle qu’un autre conducteur le prenne ? Non ou pas sûr : plateau, ou appelez votre assureur.",
        "Le kilométrage compte-t-il, par exemple pour une voiture de collection ou une restitution de location ? Oui : plateau.",
        "Tout est en ordre et vous cherchez la souplesse ? Comparez les deux prix sur votre trajet.",
      ] },
      { h2: "Les deux prix, trajet par trajet", p: [`Estimations pour une voiture roulante. ${bilan} Pour un grand SUV, dont le transport sur plateau coûte plus cher, le convoyage devient plus souvent intéressant.`],
        tableauExemples: T.map((t) => ({ trajet: t.nom, url: t.url, km: t.km, c1: euros(t.cv), c2: euros(t.cit), c3: euros(t.gd) })), colonnes: ["Convoyage", "Plateau citadine", "Plateau grand SUV"] },
      { h2: "Ce que le convoyage fait bien", p: [
        "Le chauffeur se rend à l’adresse, même au fond d’une ruelle où aucun camion n’entre. Il part à l’heure convenue et remet les clés en main propre. Pour une voiture récente à livrer à un client ou à un proche, c’est souvent la formule la plus simple à organiser.",
        `En contrepartie, le véhicule parcourt toute la distance : ${pm.km} de plus au compteur pour ${pm.nom}, avec l’usure des pneus et le risque habituel de la route.`,
      ] },
      { h2: "Ce que le plateau fait bien", p: [
        "Le véhicule est chargé, calé et sanglé par les roues ou les points prévus. Il n’use ni pneus ni moteur, et il n’a pas besoin d’être assuré pour circuler. C’est la seule solution pour une voiture accidentée, une épave, une moto sans contrôle technique ou une ancienne qui ne doit pas prendre la pluie sur 500 km.",
        "Le point de vigilance, c’est la place : un camion a besoin de stationner et de baisser ses rampes. En centre-ville, prévoyez une rue large à proximité.",
      ] },
      { h2: "L’assurance, point par point", ul: [
        "En convoyage, le véhicule circule : son assurance doit être valable, et le contrat doit autoriser un autre conducteur. Demandez une confirmation écrite à votre assureur.",
        "Sur plateau, le véhicule est une marchandise transportée : demandez au transporteur son attestation d’assurance avant le départ.",
        "Dans les deux cas, demandez au professionnel son attestation et prenez des photos datées avant le départ.",
        "Notez toute réserve par écrit à la livraison, avant de signer.",
      ] },
      { h2: "Trois situations courantes", ul: [
        "Vous déménagez avec deux voitures : conduisez l’une, confiez l’autre à un chauffeur si elle est en règle, ou au plateau si vous voulez éviter les kilomètres.",
        "Vous achetez une voiture sans contrôle technique valable : plateau, sans hésiter.",
        "Vous rendez un véhicule de location longue durée : le plateau évite de dépasser le kilométrage prévu au contrat.",
      ] },
    ],
    faq: [
      { q: "Qu’est-ce qu’un convoyeur ?", r: "Un conducteur professionnel qui déplace votre véhicule en le conduisant, d’une adresse à une autre, puis rentre par ses propres moyens. Son retour est compté dans son prix." },
      { q: "Peut-on convoyer une voiture sans contrôle technique ?", r: "Un véhicule dont le contrôle technique est dépassé n’est pas en règle pour circuler. Choisissez le plateau." },
      { q: "Le plateau est-il plus long que le convoyage ?", r: "Souvent un peu, parce que le transporteur organise sa tournée. La date et le délai figurent dans l’offre de chaque professionnel." },
      { q: "Puis-je demander les deux ?", r: "Le simulateur affiche l’estimation des deux solutions quand le véhicule est roulant. Choisissez ensuite celle pour laquelle vous voulez recevoir des devis." },
    ],
    liens: { "Autres guides": autres("choix"), Services: [S.conv, S.plateau, S.acc], Villes: [{ url: "/convoyage-voiture/paris/", nom: "Convoyage de voiture à Paris" }, { url: "/convoyage-voiture/lyon/", nom: "Convoyage de voiture à Lyon" }, { url: "/transport-voiture-plateau/paris/", nom: "Transport sur plateau à Paris" }, { url: "/transport-voiture-plateau/marseille/", nom: "Transport sur plateau à Marseille" }] },
  });

  const achat = page("acheter-voiture-a-distance", "Acheter une voiture à distance et la faire livrer", {
    title: "Acheter une voiture à distance et la faire livrer | SECOTO",
    description: "Voiture trouvée loin de chez vous : vérifications, papiers, paiement sûr et livraison à domicile. Les étapes dans l’ordre, avec le coût du transport.",
    intro: [
      "La bonne voiture n’est pas toujours à côté de chez vous. L’acheter à 600 km est possible sans prendre un train et deux jours de congé, à condition de faire les choses dans l’ordre : vérifier, sécuriser les papiers, payer sans risque, puis organiser la livraison.",
      `Comptez le transport dans votre budget dès le départ : une citadine livrée de Lyon à Paris est estimée à ${euros(pl.cit)}, de Marseille à Paris à ${euros(pm.cit)}.`,
    ],
    chiffres: [{ v: euros(pl.cit), l: "citadine, Lyon → Paris" }, { v: euros(pm.cit), l: "citadine, Marseille → Paris" }, { v: "sous 48 h", l: "vos devis de transport" }],
    sections: [
      { h2: "1. Vérifier avant de s’engager", ul: [
        "Demandez une vidéo faite le jour même : démarrage à froid, tableau de bord allumé, tour complet de la carrosserie, dessous des portes.",
        "Comparez le numéro de série gravé sur le véhicule avec celui de la carte grise.",
        "Consultez l’historique officiel sur le site public Histovec : le vendeur peut vous partager le rapport gratuitement.",
        "Demandez les factures d’entretien et le procès-verbal du contrôle technique.",
        "En cas de doute, payez un professionnel sur place pour examiner la voiture : c’est peu de chose par rapport au prix d’une mauvaise surprise.",
      ] },
      { h2: "2. Les papiers à réunir", p: [
        "Pour une voiture d’occasion immatriculée en France, le vendeur vous remet le certificat d’immatriculation barré, daté et signé, le certificat de cession, le code de cession et un certificat de situation administrative récent. Pour une voiture de plus de quatre ans vendue entre particuliers, le contrôle technique doit dater de moins de six mois.",
        "Les règles évoluent : vérifiez la liste à jour sur le site service-public avant de payer. Les originaux peuvent voyager dans le véhicule, dans une enveloppe fermée signalée au transporteur, ou vous être envoyés en recommandé.",
      ] },
      { h2: "3. Payer sans se faire piéger", ul: [
        "Ne versez jamais la totalité avant d’avoir vérifié l’identité du vendeur et la concordance des papiers.",
        "Méfiez-vous d’un vendeur qui impose « son » transporteur, un lien de paiement inconnu ou une carte prépayée.",
        "Faites rédiger un accord écrit simple : véhicule, kilométrage, prix, acompte éventuel, date d’enlèvement.",
        "Pour un achat à un garage, demandez le bon de commande et les conditions de garantie.",
      ] },
      { h2: "4. Choisir le mode de livraison", p: [
        `Une voiture assurée à votre nom, immatriculée et en bon état peut être conduite par un convoyeur : ${euros(pl.cv)} estimés entre Lyon et Paris. Si elle n’est pas encore assurée, si son contrôle technique pose question ou si vous ne l’avez jamais vue rouler, le plateau est plus prudent.`,
        "Le transporteur que vous choisissez est indépendant du vendeur : il charge la voiture qu’on lui remet et constate son état. Il ne réalise pas d’expertise mécanique.",
      ] },
      { h2: "5. Organiser l’enlèvement chez le vendeur", ul: [
        "Donnez au transporteur l’adresse exacte, le nom et le téléphone de la personne qui remettra les clés.",
        "Prévenez le vendeur : il doit être présent, papiers prêts, véhicule accessible.",
        "Demandez des photos au chargement et comparez-les avec l’annonce.",
        "Prévoyez l’assurance du véhicule pour le jour de la livraison, surtout s’il dort dans la rue.",
      ] },
      { h2: "6. À la livraison", p: [
        "Prenez dix minutes, de jour si possible. Faites le tour du véhicule avec les photos du départ, vérifiez le compteur, les clés et les documents. Inscrivez toute différence sur le bon de livraison avant de le signer, puis réglez le transporteur selon son offre.",
        "Il vous reste à demander la carte grise à votre nom dans le délai légal.",
      ] },
    ],
    faq: [
      { q: "Qui paie le transport, l’acheteur ou le vendeur ?", r: "C’est à négocier. Entre particuliers, c’est le plus souvent l’acheteur ; un garage peut l’inclure dans son offre." },
      { q: "Le transporteur peut-il vérifier la voiture pour moi ?", r: "Il constate l’état visible au chargement, avec photos à l’appui. Pour un avis mécanique, faites passer un professionnel avant l’achat." },
      { q: "Puis-je faire livrer une voiture achetée aux enchères ?", r: "Oui. Donnez au transporteur le bon d’enlèvement, les horaires du site et la date limite de retrait." },
      { q: "La voiture doit-elle être assurée pendant le transport ?", r: "Sur plateau, elle ne circule pas et le transporteur en est responsable : demandez-lui son attestation d’assurance avant le départ. Elle doit être assurée à votre nom dès qu’elle est chez vous." },
    ],
    liens: { "Autres guides": autres("achat"), Services: [S.plateau, S.conv, S.acc], "Par véhicule": [{ url: "/transport-vehicule-de-collection/paris/", nom: "Voiture de collection à Paris" }, { url: "/transport-moto/lyon/", nom: "Transport de moto à Lyon" }] },
  });

  const prep = page("preparer-vehicule-transport", "Préparer son véhicule au transport", {
    title: "Préparer sa voiture au transport : la liste | SECOTO",
    description: "Avant l’enlèvement, au chargement, à la livraison : la liste pour préparer votre voiture ou votre moto et réussir l’état des lieux, photos à l’appui.",
    intro: [
      "Un transport se passe bien quand il est préparé. Une demi-heure suffit pour vider le véhicule, le photographier et réunir ce que le transporteur vous demandera.",
      "Cette liste vaut pour un transport sur plateau, en porte-voitures ou par chauffeur. Les différences sont indiquées.",
    ],
    chiffres: [{ v: "30 min", l: "de préparation suffisent" }, { v: "12 photos", l: "conseillées au départ" }, { v: "2", l: "états des lieux" }],
    sections: [
      { h2: "La veille : vider et nettoyer", ul: [
        "Retirez les objets personnels de l’habitacle, du coffre et de la boîte à gants. Seul le véhicule est transporté.",
        "Enlevez le coffre de toit, le porte-vélos et tout ce qui dépasse, ou signalez-le : la hauteur compte.",
        "Décollez le badge de télépéage, sinon il peut être débité sur l’autoroute.",
        "Lavez la carrosserie : sur une voiture sale, personne ne voit les rayures existantes.",
        "Coupez l’alarme, ou expliquez comment la désactiver.",
      ] },
      { h2: "La mécanique, en cinq points", ul: [
        "Pneus gonflés : un pneu à plat complique le chargement, même au treuil.",
        "Batterie chargée, pour débloquer la direction et le frein de parking électrique.",
        "Un quart de réservoir sur plateau : le véhicule est plus léger. En convoyage, voyez avec le chauffeur qui fait le plein.",
        "Aucune fuite d’huile ou de liquide : elle salirait les véhicules placés dessous.",
        "Pour une électrique ou une hybride, annoncez-le et laissez une charge partielle.",
      ] },
      { h2: "Les photos à prendre", ol: [
        "Les quatre côtés du véhicule, à deux ou trois mètres.",
        "Les quatre angles, qui montrent les pare-chocs.",
        "Le toit et le pare-brise.",
        "Les jantes, une par une.",
        "Chaque défaut existant, de près puis de loin.",
        "Le compteur et les voyants, contact mis.",
      ] },
      { h2: "Ce qu’il faut avoir sous la main", p: [
        "Une clé qui ouvre et qui démarre, une copie de la carte grise, une pièce d’identité, et le téléphone de la personne qui réceptionne le véhicule. En convoyage, ajoutez l’attestation d’assurance et la carte grise originale : le chauffeur en a besoin en cas de contrôle.",
        "Si vous n’êtes pas présent, désignez quelqu’un par écrit et prévenez le transporteur.",
      ] },
      { h2: "L’état des lieux au départ", p: [
        "Faites-le ensemble, dehors et avec assez de lumière. Le professionnel note l’état de la carrosserie, des vitres, des jantes, de l’intérieur, le kilométrage et le niveau de carburant. Relisez, complétez si besoin, signez, gardez un exemplaire ou une photo du document.",
        "Indiquez aussi ce qui ne se voit pas : garde au sol basse, point mort difficile à trouver, coupe-circuit, frein de parking capricieux.",
      ] },
      { h2: "L’état des lieux à l’arrivée", p: [
        "Refaites le même tour, avec les photos du départ sur votre téléphone. Ne vous laissez pas presser. Une rayure, un choc ou un objet manquant se note tout de suite, avec des mots précis : « rayure de 10 cm, aile avant droite ». Une formule vague comme « sous réserve de contrôle » ne vous protège pas.",
        "S’il y a un dommage, photographiez-le devant le transporteur, inscrivez-le sur le bon avant de signer, puis confirmez par écrit rapidement. C’est ce dossier qui permet de faire jouer son assurance.",
      ] },
      { h2: "Cas particuliers", ul: [
        "Moto : retirez l’antivol et les sacoches, repliez les rétroviseurs, montrez les points de sanglage.",
        "Véhicule accidenté : listez ce qui bloque, par exemple une roue ou la direction, et envoyez deux photos au transporteur.",
        "Voiture de collection : précisez la largeur, la garde au sol et la façon de démarrer.",
        "Utilitaire : videz le chargement, donnez la hauteur exacte et la longueur.",
      ] },
    ],
    faq: [
      { q: "Puis-je laisser des affaires dans la voiture ?", r: "Non, sauf accord du transporteur. Elles ne sont généralement pas couvertes et alourdissent le véhicule." },
      { q: "Faut-il être présent à l’enlèvement ?", r: "Vous ou une personne de confiance, pour remettre les clés et signer l’état des lieux." },
      { q: "Que faire si le véhicule est abîmé ?", r: "Notez le dommage sur le bon de livraison avant de signer, prenez des photos, puis écrivez au transporteur sans attendre : c’est lui qui répond des dommages." },
      { q: "Combien de temps dure un enlèvement ?", r: "Comptez une trentaine de minutes avec l’état des lieux, un peu plus si le véhicule ne roule pas." },
    ],
    liens: { "Autres guides": autres("prep"), Services: [S.plateau, S.conv, S.acc], "Par véhicule": [{ url: "/transport-vehicule-non-roulant/paris/", nom: "Véhicule non roulant à Paris" }, { url: "/transport-utilitaire/lyon/", nom: "Transport d’utilitaire à Lyon" }] },
  });
  return [voiture, choix, achat, prep];
}
