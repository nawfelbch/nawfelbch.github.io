// Pages « métier » pour les professionnels (SEO). Prix Navette Pro lus dans le
// barème (bareme.json → v3.navette_pro) : prix client uniquement, jamais la
// rémunération du transporteur. Rien n'est promis au-delà de ce que fait l'app.
export function pagesPros(ctx) {
  const { euros, L, V } = ctx;
  const N = V.navette_pro;
  const [axeFr, axeInt] = N.axes;
  const jours = Math.round(N.fenetre_h / 24);
  const navLigne = (a) => ({ trajet: a.nom, km: `${a.km_min} à ${a.km_max} km`, c1: euros(a.voiture_1), c2: euros(a.voiture_par_vehicule_2_plus), c3: euros(a.grand_1) });
  const navette = (graine) => ({
    h2: graine === 1 ? "Navette Pro : prix par véhicule" : graine === 2 ? "Les prix de la Navette Pro" : "Navette Pro sur les grands axes",
    p: [
      `La Navette Pro est réservée aux comptes pros. Elle transporte des voitures roulantes en porte à porte, avec une fenêtre de ${jours} jours pour l’enlèvement. Le prix repère est le même sur tout l’axe, et baisse dès le 2e véhicule de la même demande.`,
      `Sur l’axe ${axeFr.nom} : ${euros(axeFr.voiture_1)} pour une voiture, ${euros(axeFr.voiture_par_vehicule_2_plus)} par voiture dès la 2e ; grand gabarit ${euros(axeFr.grand_1)}, puis ${euros(axeFr.grand_par_vehicule_2_plus)} dès le 2e. Sur l’axe ${axeInt.nom} : ${euros(axeInt.voiture_1)}, puis ${euros(axeInt.voiture_par_vehicule_2_plus)} ; grand gabarit ${euros(axeInt.grand_1)}, puis ${euros(axeInt.grand_par_vehicule_2_plus)}.`,
    ],
    tableauExemples: [navLigne(axeFr), navLigne(axeInt)], colonnes: ["Voiture, 1 véhicule", "Voiture, par véhicule dès le 2e", "Grand gabarit, 1 véhicule"],
  });
  const commun = [
    { h2: "Vos devis et votre paiement", p: [
      "Vous déposez votre demande gratuitement. Les transporteurs vérifiés compatibles ont 48 h pour vous répondre, chacun avec son prix et sa disponibilité. Vous comparez, vous choisissez, sans engagement.",
      "Vous réglez ensuite directement le transporteur retenu, sur sa facture et selon les modalités de son offre. SECOTO n’encaisse pas le prix du transport et ne vous facture rien : sa commission est à la charge du transporteur.",
    ] },
    { h2: "Ce que change le compte pro", p: [
      "Le compte pro se crée dans l’application en indiquant que vous êtes un professionnel. Il regroupe vos demandes, les offres reçues et l’historique de vos transports au même endroit.",
      "Vous gardez la main : adresses, dates souhaitées, contacts sur place, choix du transporteur. Une fois votre choix fait, vous échangez directement avec lui pour organiser l’enlèvement.",
    ] },
    { h2: "Votre demande en quatre étapes", ol: [
      "Créez votre compte pro dans l’application.",
      "Indiquez le trajet, le véhicule et la date souhaitée.",
      "Recevez les offres des transporteurs vérifiés sous 48 h et comparez-les.",
      "Choisissez, faites l’état des lieux au départ et à l’arrivée, puis réglez directement le transporteur.",
    ] },
  ];
  const metiers = [
    {
      slug: "garages-carrossiers", nom: "Garages et carrossiers", h1: "Transport de véhicules pour garages et carrossiers",
      title: "Transport de véhicules pour garages et carrossiers | SECOTO",
      description: "Garages et carrossiers : faites déplacer les véhicules de vos clients sur plateau ou en convoyage, état des lieux compris. Devis gratuits sous 48 h.",
      intro: [
        "Un garage ou une carrosserie passe une partie de son temps à déplacer des véhicules : récupérer une voiture en panne chez un client, livrer un véhicule réparé, envoyer une boîte de vitesses chez un spécialiste… avec la voiture autour. Chaque trajet mobilise un mécanicien qui ne travaille pas à l’atelier.",
        "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport. Vous gardez vos équipes sur les ponts.",
      ],
      sections: (n) => [
        { h2: "Le problème : des trajets qui vident l’atelier", p: [
          "Aller chercher une voiture immobilisée à 40 km, c’est souvent deux personnes et une demi-journée. Pour un véhicule non roulant, il faut en plus une dépanneuse, que tous les ateliers n’ont pas.",
          "Côté carrosserie, les véhicules sinistrés arrivent souvent de loin, après un accident en vacances ou un rapatriement. Le client attend un délai clair et un véhicule sans nouvelle rayure à la livraison.",
        ] },
        { h2: "Comment SECOTO s’y prend pour vous", ul: [
          "Une estimation immédiate pour chaque trajet, roulant ou non roulant, puis des offres sous 48 h.",
          "Le transport sur plateau pour les véhicules immobilisés ou accidentés, chargés au treuil.",
          "Le convoyage pour les véhicules roulants réparés à rendre à leur propriétaire.",
          "Un état des lieux avec photos au chargement et à la livraison, utile en cas de litige avec votre client.",
          "Toutes vos demandes au même endroit, depuis un compte pro.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Pouvez-vous transporter un véhicule non roulant jusqu’à mon atelier ?", r: "Oui, sur plateau, avec chargement au treuil. Indiquez que le véhicule ne roule pas : les transporteurs équipés vous répondent avec leur prix." },
        { q: "Puis-je faire livrer la voiture réparée directement chez mon client ?", r: "Oui : l’adresse de livraison est celle que vous choisissez. L’état des lieux est fait à la remise du véhicule." },
        { q: "Puis-je faire transporter plusieurs véhicules ?", r: "Oui : signalez-le dans votre demande, les transporteurs en tiennent compte. Sur les axes de la Navette Pro, le prix repère par véhicule baisse dès le 2e." },
        { q: "Comment je paie ?", r: "Directement au transporteur que vous avez choisi, selon les modalités de son offre (virement le plus souvent). SECOTO n’encaisse rien." },
      ],
    },
    {
      slug: "marchands-vo-concessions", nom: "Marchands VO et concessions", h1: "Transport de véhicules d’occasion pour marchands VO et concessions",
      title: "Transport VO pour marchands et concessions | SECOTO",
      description: "Marchands VO et concessions : faites transporter vos véhicules d’occasion entre sites, achats et clients. Navette Pro, devis gratuits sous 48 h.",
      intro: [
        "Un véhicule d’occasion qui attend son transport est un véhicule qui ne se vend pas. Entre la reprise chez un particulier, le passage en préparation et l’arrivée sur le parc, chaque jour de stock coûte.",
        "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport, du lieu d’achat jusqu’à votre parc ou jusqu’à l’acheteur final.",
      ],
      sections: (n) => [
        { h2: "Le problème : la rotation du stock", p: [
          "Les reprises et les achats se font partout en France, rarement à côté du parc. Envoyer un vendeur chercher chaque voiture, c’est un billet de train, une journée perdue et des kilomètres en plus au compteur d’un véhicule à vendre.",
          "À la vente, l’acheteur à distance attend une livraison rapide et un véhicule dans l’état des photos de l’annonce.",
        ] },
        { h2: "Comment SECOTO s’y prend pour vous", ul: [
          "Le plateau pour ne pas ajouter de kilomètres aux véhicules destinés à la vente.",
          "La Navette Pro sur les grands axes, avec un prix repère par voiture, dégressif dès la 2e.",
          "Le convoyage pour les transferts courts entre vos sites, quand le kilométrage compte peu.",
          "Un état des lieux avec photos à l’enlèvement et à la livraison, à partager avec l’acheteur.",
          "Toutes vos demandes regroupées dans un même compte pro.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Pouvez-vous livrer un véhicule vendu directement chez l’acheteur ?", r: "Oui, à l’adresse de votre choix, avec état des lieux à la remise." },
        { q: "La Navette Pro accepte-t-elle les SUV ?", r: `Oui, au prix repère grand gabarit : ${euros(axeFr.grand_1)} sur l’axe ${axeFr.nom} pour un véhicule.` },
        { q: "Les véhicules non roulants sont-ils acceptés en Navette Pro ?", r: "Non, la Navette Pro concerne les voitures roulantes. Un véhicule non roulant part sur plateau, au prix proposé par le transporteur." },
        { q: "Faut-il un compte pro ?", r: "Oui pour la Navette Pro, qui est réservée aux comptes pros. L’inscription se fait dans l’application." },
      ],
    },
    {
      slug: "loueurs", nom: "Loueurs", h1: "Transport de véhicules pour les loueurs",
      title: "Transport de véhicules pour loueurs | SECOTO",
      description: "Loueurs : rééquilibrez votre flotte entre agences et livrez vos clients. Navette Pro sur les grands axes, convoyage, plateau, devis gratuits.",
      intro: [
        "Pour un loueur, une voiture dans la mauvaise agence est une voiture qui ne rapporte rien. Fins de saison, allers simples, retours de location longue durée : la flotte se déséquilibre en permanence.",
        "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport, pour remettre vos véhicules là où vous en avez besoin.",
      ],
      sections: (n) => [
        { h2: "Le problème : une flotte au mauvais endroit", p: [
          "L’été, les véhicules s’accumulent sur le littoral et manquent en ville ; à la rentrée, c’est l’inverse. Les locations en aller simple laissent des voitures loin de leur agence d’origine.",
          "Mobiliser vos agents pour ces trajets les retire du comptoir au moment où l’activité est la plus forte.",
        ] },
        { h2: "Comment SECOTO s’y prend pour vous", ul: [
          "Le convoyage pour les véhicules récents et roulants, sur les trajets courts et moyens.",
          "La Navette Pro pour déplacer plusieurs voitures sur l’axe Paris – Lyon – Côte d’Azur ou vers la Belgique et l’Allemagne.",
          "Le plateau pour les véhicules endommagés ou à rapatrier après un sinistre.",
          "Un état des lieux avec photos à chaque prise en charge et à chaque livraison.",
          "Toutes vos demandes et les offres reçues dans un seul compte.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Pouvez-vous déplacer plusieurs véhicules en même temps ?", r: "Oui, signalez-le dans votre demande. En Navette Pro, le prix repère par véhicule baisse dès le 2e." },
        { q: "Un véhicule de location peut-il être convoyé ?", r: "Oui, s’il est roulant, immatriculé, assuré et à jour de son contrôle technique." },
        { q: "Combien de temps pour un enlèvement urgent ?", r: "Précisez l’urgence dans votre demande : les transporteurs ont jusqu’à 48 h pour répondre, mais une offre peut arriver plus tôt. La date se confirme avec celui que vous choisissez." },
        { q: "La Navette Pro va-t-elle à l’étranger ?", r: `Oui, sur l’axe ${axeInt.nom}, à ${euros(axeInt.voiture_1)} pour une voiture.` },
      ],
    },
    {
      slug: "restitution-fin-de-leasing", nom: "Restitution de fin de leasing", h1: "Transport pour la restitution de fin de leasing",
      title: "Restitution de fin de leasing : transport | SECOTO",
      description: "Fin de LOA ou de LLD : faites rapporter le véhicule au point de restitution, avec état des lieux au départ et à l’arrivée. Devis gratuits.",
      intro: [
        "En fin de LOA ou de LLD, le véhicule doit être rendu à une adresse précise, souvent loin du domicile ou du siège : centre de restitution, concession, parc du loueur. Et l’état du véhicule à la restitution compte, car les frais de remise en état en dépendent.",
        "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport jusqu’au point de restitution.",
      ],
      sections: (n) => [
        { h2: "Le problème : rendre le véhicule sans perdre une journée", p: [
          "Rapporter soi-même une voiture de fonction en fin de contrat, c’est un aller en voiture, un retour en train et souvent un créneau imposé. Pour une entreprise qui rend plusieurs véhicules, la logistique devient vite lourde.",
          "Au moment de l’expertise de restitution, il est utile de pouvoir montrer l’état du véhicule au départ.",
        ] },
        { h2: "Comment SECOTO s’y prend pour vous", ul: [
          "Un enlèvement à l’adresse du conducteur ou de l’entreprise, une livraison au point de restitution.",
          "Un état des lieux avec photos au départ, que vous conservez avant l’expertise du loueur.",
          "Le plateau pour ne pas ajouter de kilomètres, quand le contrat en limite le nombre.",
          "Le convoyage, plus économique sur les trajets courts, pour un véhicule roulant.",
          "Plusieurs restitutions suivies depuis un même compte pro.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Le transport ajoute-t-il des kilomètres au compteur ?", r: "Sur plateau, aucun. En convoyage, le compteur prend la distance du trajet." },
        { q: "Que se passe-t-il si le véhicule est rayé à l’arrivée ?", r: "L’état des lieux de départ et d’arrivée, avec photos, permet de comparer. Notez toute réserve par écrit avant de signer. Le transporteur répond des dommages : demandez-lui son attestation d’assurance avant le départ." },
        { q: "Pouvez-vous respecter un rendez-vous de restitution ?", r: "Indiquez la date et l’heure souhaitées dans votre demande, et confirmez-les avec le transporteur avant de le choisir." },
        { q: "Un particulier peut-il utiliser ce service ?", r: "Oui : le service est ouvert à tous. Le compte pro donne en plus accès à la Navette Pro." },
      ],
    },
    {
      slug: "flottes-entreprise", nom: "Flottes d’entreprise", h1: "Transport de véhicules pour les flottes d’entreprise",
      title: "Transport de véhicules de flotte d’entreprise | SECOTO",
      description: "Gestionnaires de flotte : transferts entre sites, livraison aux collaborateurs, retours d’entretien. Plateau, convoyage, Navette Pro, compte pro.",
      intro: [
        "Un gestionnaire de flotte organise chaque mois des mouvements de véhicules : arrivée d’un collaborateur, départ d’un autre, passage en entretien, transfert entre deux sites, retour en fin de contrat.",
        "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport. Vous choisissez l’offre, vos collaborateurs restent à leur poste.",
      ],
      sections: (n) => [
        { h2: "Le problème : des mouvements nombreux et dispersés", p: [
          "Les véhicules de service sont répartis sur plusieurs sites, parfois dans plusieurs régions. Chaque mouvement demande de trouver un conducteur disponible, de lui payer le retour et de vérifier l’état du véhicule.",
          "Sans trace écrite de l’état du véhicule à chaque étape, il est difficile de savoir quand un dommage est apparu.",
        ] },
        { h2: "Comment SECOTO s’y prend pour vous", ul: [
          "Un compte pro pour regrouper toutes les demandes de la flotte au même endroit.",
          "Le convoyage pour les transferts de véhicules roulants entre vos sites.",
          "Le plateau pour les véhicules en panne ou à envoyer en atelier.",
          "Un état des lieux avec photos à chaque mouvement, pour un historique clair.",
          "La Navette Pro pour les transferts groupés sur les grands axes.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Pouvez-vous livrer un véhicule au domicile d’un collaborateur ?", r: "Oui, à l’adresse que vous indiquez, avec état des lieux à la remise." },
        { q: "Comment suivre les mouvements de la flotte ?", r: "Vos demandes, les offres reçues et vos transports se retrouvent dans l’application, depuis le compte pro." },
        { q: "Les utilitaires sont-ils acceptés ?", r: `Oui, sur plateau, à partir de ${L.utilitaireMin}. La Navette Pro concerne, elle, les voitures.` },
        { q: "Comment régler ?", r: "Directement au transporteur choisi, sur sa facture, selon les modalités de son offre." },
      ],
    },
    {
      slug: "assureurs-experts", nom: "Assureurs et experts", h1: "Transport de véhicules pour assureurs et experts automobiles",
      title: "Transport de véhicules sinistrés : experts | SECOTO",
      description: "Assureurs, experts, gestionnaires de sinistres : faites transporter les véhicules accidentés vers l’expertise ou l’atelier, sur plateau, avec photos.",
      intro: [
        "Après un sinistre, le véhicule doit souvent être déplacé : du lieu de l’accident ou de la fourrière vers un expert, un atelier agréé ou un centre de stockage. Ces véhicules sont en général non roulants.",
        "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport sur plateau, avec des photos à chaque étape.",
      ],
      sections: (n) => [
        { h2: "Le problème : des véhicules immobilisés à déplacer vite", p: [
          "Un véhicule sinistré qui reste en gardiennage génère des frais chaque jour. Trouver rapidement un plateau disponible, au bon prix et dans la bonne région, prend du temps aux gestionnaires.",
          "Pour l’expertise, l’état du véhicule au moment de l’enlèvement doit être documenté.",
        ] },
        { h2: "Comment SECOTO s’y prend pour vous", ul: [
          "Le transport sur plateau des véhicules non roulants, chargés au treuil.",
          "Une estimation immédiate, puis les offres des transporteurs équipés sous 48 h.",
          "Des photos à l’enlèvement et à la livraison, jointes au dossier.",
          "Une demande signalée comme urgente quand le gardiennage coûte cher.",
          "Des demandes multiples depuis un compte pro.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Pouvez-vous enlever un véhicule en fourrière ou en gardiennage ?", r: "Oui, à condition que les documents nécessaires à la sortie soient prêts. Indiquez l’adresse exacte et les contraintes d’accès au transporteur retenu." },
        { q: "Les véhicules non roulants sont-ils acceptés ?", r: "Oui, sur plateau. Le prix tient compte du chargement au treuil." },
        { q: "Les photos sont-elles transmises ?", r: "Demandez au transporteur de vous les envoyer au chargement et à la livraison, et conservez-les avec le dossier." },
        { q: "La Navette Pro convient-elle aux véhicules sinistrés ?", r: "Non, elle est réservée aux voitures roulantes. Les véhicules sinistrés partent sur plateau." },
      ],
    },
    {
      slug: "achats-aux-encheres", nom: "Achats aux enchères", h1: "Transport de véhicules achetés aux enchères",
      title: "Transport après enchères VPauto, BCA, Alcopa | SECOTO",
      description: "Véhicule acheté aux enchères (VPauto, BCA, Alcopa) : enlèvement sur le site de vente après adjudication et livraison chez vous. Devis gratuits.",
      intro: [
        "Acheter aux enchères chez VPauto, BCA ou Alcopa, c’est souvent acheter loin de chez soi. Une fois l’adjudication prononcée et le véhicule réglé, il faut l’enlever du site de vente dans le délai fixé par la maison d’enchères.",
        "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute l’enlèvement et la livraison jusqu’à votre adresse.",
      ],
      sections: (n) => [
        { h2: "Le problème : enlever vite, loin de chez soi", p: [
          "Les sites de vente appliquent des frais de stationnement après un certain délai. Aller chercher soi-même chaque lot demande un déplacement, parfois pour un véhicule qui ne démarre pas.",
          "Pour un marchand qui achète plusieurs lots par semaine, l’organisation des enlèvements devient un travail à part entière.",
        ] },
        { h2: "Comment SECOTO s’y prend pour vous", ul: [
          "Un enlèvement sur le site de vente après adjudication et règlement du lot.",
          "Le plateau pour les lots non roulants ou dont l’état mécanique est inconnu.",
          "Un état des lieux avec photos à l’enlèvement, à comparer avec le descriptif de la vente.",
          "Plusieurs lots gérés depuis un même compte pro.",
          "La Navette Pro quand le site de vente et votre parc sont sur le même axe.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Que faut-il pour l’enlèvement sur le site de vente ?", r: "Le lot doit être réglé et libéré par la maison d’enchères. Transmettez le bon d’enlèvement et les informations du lot au transporteur que vous choisissez." },
        { q: "Le lot ne démarre pas, est-ce un problème ?", r: "Non : il part sur plateau, au prix d’un véhicule non roulant." },
        { q: "Puis-je faire enlever plusieurs lots ?", r: "Oui : signalez-le dans votre demande, les transporteurs adaptent leur prix au nombre de véhicules." },
        { q: "Combien de temps pour l’enlèvement ?", r: "Les offres arrivent sous 48 h. Donnez la date limite fixée par la maison d’enchères dès votre demande : le transporteur confirme s’il peut la tenir." },
      ],
    },
    {
      slug: "navette-paris-lyon-cote-azur", nom: "Navette Paris – Lyon – Côte d’Azur", h1: "Navette Pro Paris – Lyon – Côte d’Azur",
      title: `Navette Pro Paris – Lyon – Côte d’Azur : ${euros(axeFr.voiture_1)} | SECOTO`,
      description: `Navette Pro sur l’axe Paris – Lyon – Côte d’Azur : ${euros(axeFr.voiture_1)} par voiture, ${euros(axeFr.voiture_par_vehicule_2_plus)} dès la 2e. Porte à porte, voitures roulantes, comptes pros.`,
      intro: [
        `La Navette Pro relie l’Île-de-France, la Bourgogne, Lyon, la vallée du Rhône, la Provence et la Côte d’Azur, jusqu’à Monaco. Un prix repère par voiture sur tout l’axe : ${euros(axeFr.voiture_1)}, puis ${euros(axeFr.voiture_par_vehicule_2_plus)} par voiture dès la 2e.`,
        "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport.",
      ],
      sections: (n) => [
        { h2: "Le principe", p: [
          `Vous déposez une demande pour une ou plusieurs voitures roulantes entre deux adresses de l’axe. Le transporteur dispose d’une fenêtre de ${jours} jours pour l’enlèvement, ce qui lui permet de regrouper les véhicules. Le prix final est celui de l’offre que vous acceptez.`,
          `L’axe couvre les départements ${axeFr.departements.filter((d) => d !== "98").join(", ")}, et Monaco. La distance du trajet doit être comprise entre ${axeFr.km_min} et ${axeFr.km_max} km.`,
        ] },
        { h2: "Pour qui", ul: [
          "Les marchands VO qui achètent en région parisienne et revendent dans le Sud, ou l’inverse.",
          "Les loueurs qui rééquilibrent leur flotte avant et après la saison.",
          "Les concessions qui transfèrent des véhicules entre leurs sites.",
          "Les entreprises qui déménagent des véhicules de service.",
        ] },
        { h2: "Ce qui est compris", ul: ["Enlèvement et livraison en porte à porte.", "État des lieux au départ et à l’arrivée, photos à l’appui.", "Offres reçues et comparées dans l’application.", `Grand gabarit (SUV, 4x4) à ${euros(axeFr.grand_1)}, puis ${euros(axeFr.grand_par_vehicule_2_plus)} dès le 2e.`] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Quel est le prix de la Navette Pro Paris – Nice ?", r: `${euros(axeFr.voiture_1)} pour une voiture, ${euros(axeFr.voiture_par_vehicule_2_plus)} par voiture dès la 2e, le même prix repère sur tout l’axe.` },
        { q: "Les véhicules non roulants sont-ils acceptés ?", r: "Non, la Navette Pro concerne les voitures roulantes. Un véhicule non roulant part sur plateau." },
        { q: "Quel délai pour l’enlèvement ?", r: `La fenêtre d’enlèvement est de ${jours} jours. Pour un départ plus rapide, précisez-le dans votre demande.` },
        { q: "Qui a accès à la Navette Pro ?", r: "Les comptes pros uniquement. L’inscription se fait dans l’application." },
      ],
    },
    {
      slug: "navette-paris-belgique-allemagne", nom: "Navette Paris – Belgique – Allemagne", h1: "Navette Pro Paris – Belgique – Allemagne",
      title: `Navette Pro Paris – Belgique – Allemagne : ${euros(axeInt.voiture_1)} | SECOTO`,
      description: `Navette Pro entre l’Île-de-France, les Hauts-de-France, la Belgique et l’Allemagne : ${euros(axeInt.voiture_1)} par voiture, ${euros(axeInt.voiture_par_vehicule_2_plus)} dès la 2e. Comptes pros.`,
      intro: [
        `La Navette Pro internationale relie l’Île-de-France et les Hauts-de-France à la Belgique et à l’Allemagne : ${euros(axeInt.voiture_1)} pour une voiture, puis ${euros(axeInt.voiture_par_vehicule_2_plus)} par voiture dès la 2e.`,
        "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport.",
      ],
      sections: (n) => [
        { h2: "Le principe", p: [
          `Une demande pour une ou plusieurs voitures roulantes, entre une adresse française de l’axe et une adresse en Belgique ou en Allemagne, ou l’inverse. La fenêtre d’enlèvement est de ${jours} jours, et le prix repère est le même sur tout l’axe.`,
          `Côté français, l’axe couvre les départements ${axeInt.departements.join(", ")}. La distance du trajet doit être comprise entre ${axeInt.km_min} et ${axeInt.km_max} km.`,
        ] },
        { h2: "Pour qui", ul: [
          "Les marchands qui achètent des véhicules d’occasion en Belgique ou en Allemagne.",
          "Les entreprises qui transfèrent des véhicules entre leurs filiales.",
          "Les loueurs qui rapatrient des véhicules restés à l’étranger.",
          "Les concessions qui reçoivent des véhicules d’importation.",
        ] },
        { h2: "Ce qui est compris", ul: ["Enlèvement et livraison en porte à porte, des deux côtés de la frontière.", "État des lieux au départ et à l’arrivée, photos à l’appui.", "Offres reçues et comparées dans l’application.", `Grand gabarit à ${euros(axeInt.grand_1)}, puis ${euros(axeInt.grand_par_vehicule_2_plus)} dès le 2e.`] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Quel est le prix d’un transport Paris – Bruxelles en Navette Pro ?", r: `${euros(axeInt.voiture_1)} pour une voiture, ${euros(axeInt.voiture_par_vehicule_2_plus)} par voiture dès la 2e.` },
        { q: "Les formalités d’import sont-elles comprises ?", r: "Non : le service couvre le transport du véhicule. Les démarches d’immatriculation et d’import restent à votre charge." },
        { q: "Les véhicules non roulants sont-ils acceptés ?", r: "Non, la Navette Pro concerne les voitures roulantes." },
        { q: "Qui y a accès ?", r: "Les comptes pros uniquement." },
      ],
    },
    {
      slug: "depanneurs-partenaires", nom: "Dépanneurs et transporteurs partenaires", h1: "Dépanneurs et transporteurs : devenez partenaire SECOTO",
      title: "Dépanneurs, transporteurs : devenez partenaire | SECOTO",
      description: "Dépanneurs, plateaux, porte-voitures, convoyeurs : recevez des demandes de transport de véhicules et fixez votre prix. Inscription gratuite, sans abonnement.",
      intro: [
        "Vous avez un plateau, un porte-voitures ou vous êtes convoyeur, et vos journées ont des trous, ou vos camions rentrent à vide ? SECOTO vous transmet des demandes de transport de véhicules, et c’est vous qui fixez votre prix.",
        "SECOTO met en relation : vous exécutez le transport à votre compte, et le client vous règle directement.",
      ],
      noNavette: true,
      chiffres: [{ v: "libre", l: "votre prix" }, { v: "0 €", l: "d’abonnement" }, { v: "20 %", l: "de commission, à la livraison" }, { v: "direct", l: "paiement par le client" }],
      sections: () => [
        { h2: "Les demandes que vous recevez", p: [
          "Elles viennent de particuliers et de professionnels : voitures, motos, scooters, utilitaires, véhicules de collection et véhicules non roulants. Certaines sont des trajets courts dans une même agglomération, d’autres traversent la France ou vont vers la Belgique et l’Allemagne.",
          "Chaque demande n’est transmise qu’aux transporteurs dont l’activité convient : un convoyeur ne reçoit pas de demande sur plateau, un plateau ne reçoit pas de convoyage. Vous êtes prévenu dès qu’une demande compatible est publiée.",
        ] },
        { h2: "Une demande, étape par étape", ol: [
          "Vous consultez la demande : trajet, date souhaitée, véhicule, roulant ou non.",
          "Vous envoyez votre prix et vos conditions depuis l’application, dans les 48 h.",
          "Le client compare les offres. S’il vous choisit, vous échangez vos coordonnées.",
          "Vous organisez le rendez-vous avec lui et vous faites l’état des lieux au chargement, photos à l’appui.",
          "Vous livrez, le client vous règle directement, puis vous marquez le véhicule comme livré.",
        ] },
        { h2: "Votre prix, votre commission", p: [
          "Vous fixez librement votre tarif. L’application affiche avant l’envoi ce que vous devrez à SECOTO et ce qu’il vous reste : pas de surprise.",
          "La commission est de 20 % du prix de votre offre, due seulement quand le véhicule est livré. Exemple : pour un transport à 500 €, le client vous règle 500 €, vous reversez 100 € à SECOTO et vous gardez 400 €. Une facture est émise pour votre comptabilité.",
          "Pas d’abonnement, pas de frais d’inscription, et rien à payer pour envoyer une offre qui n’est pas retenue.",
        ] },
        { h2: "Remplir vos retours à vide", p: [
          "Un camion qui rentre à vide coûte autant de carburant et de péages qu’un camion chargé, ou presque. En regardant les demandes sur votre trajet de retour, vous pouvez proposer un prix attractif pour le client tout en couvrant vos frais.",
          "Le même raisonnement vaut pour une place libre sur un porte-voitures, ou pour un convoyeur qui cherche à éviter un retour en train.",
        ] },
        { h2: "Être choisi plus souvent", ul: [
          "Répondre vite : les premières offres sont les premières comparées.",
          "Indiquer clairement ce que votre prix comprend et le délai de livraison.",
          "Proposer une date précise, et prévenir le client au moindre changement.",
          "Compléter votre fiche et garder vos documents à jour.",
        ] },
        { h2: "Les conditions pour devenir partenaire", p: [
          "Vous exercez comme professionnel : entreprise immatriculée, inscription au registre des transporteurs quand elle est requise, et assurance professionnelle adaptée au transport de véhicules.",
          "Ces documents se déposent dans l’application, depuis votre espace, et doivent rester valides.",
        ] },
        { h2: "Comment s’inscrire", ol: [
          "Créez votre compte dans l’application et choisissez le profil transporteur.",
          "Indiquez votre activité : plateau, porte-voitures ou convoyage.",
          "Déposez vos documents dans votre espace.",
          "Consultez les demandes compatibles et envoyez votre première offre.",
        ] },
      ],
      faq: [
        { q: "Faut-il être une entreprise ?", r: "Oui, il faut exercer comme professionnel, avec une immatriculation et une assurance adaptées au transport de véhicules." },
        { q: "Suis-je obligé de répondre aux demandes ?", r: "Non, vous répondez seulement à celles qui vous intéressent, au prix que vous décidez." },
        { q: "Quand suis-je payé ?", r: "Directement par le client, selon les modalités de votre offre : virement ou espèces, dans la limite légale. SECOTO ne détient pas l’argent du transport." },
        { q: "Quand la commission est-elle due ?", r: "À la livraison du véhicule, par virement. Si votre offre n’est pas retenue, vous ne devez rien." },
        { q: "Les convoyeurs sont-ils acceptés ?", r: "Oui, les demandes de convoyage sont transmises aux convoyeurs vérifiés." },
      ],
    },
  ];
  const tous = metiers.map((m) => ({ url: `/professionnels/${m.slug}/`, nom: m.nom }));
  return metiers.map((m, i) => ({
    famille: "pros", lot: 1, cle: `pro-${m.slug}`, url: `/professionnels/${m.slug}/`,
    title: m.title, description: m.description, h1: m.h1, intro: m.intro,
    chiffres: m.chiffres || [{ v: euros(axeFr.voiture_1), l: "Navette Pro, 1 voiture" }, { v: euros(axeFr.voiture_par_vehicule_2_plus), l: "par voiture dès la 2e" }, { v: "sous 48 h", l: "vos devis gratuits" }],
    sections: m.sections((i % 3) + 1), faq: m.faq,
    liens: { "Autres métiers": [{ url: "/professionnels/", nom: "Professionnels et flottes" }, ...tous.filter((x) => x.url !== `/professionnels/${m.slug}/`)] },
    fil: [{ nom: "Professionnels", url: "/professionnels/" }, { nom: m.nom, url: `/professionnels/${m.slug}/` }],
    cta: m.noNavette ? { texte: "Devenir partenaire", slug: `pro-${m.slug}` } : { texte: "Créer mon compte pro", slug: `pro-${m.slug}`, params: { compte: "pro" } },
    renovation: false,
  }));
}
