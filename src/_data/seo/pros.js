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
      `La Navette Pro est réservée aux comptes pros. Elle transporte des voitures roulantes en porte à porte, avec une fenêtre de ${jours} jours pour l’enlèvement. Le prix est fixe par véhicule sur l’axe, et baisse dès le 2e véhicule de la même commande.`,
      `Sur l’axe ${axeFr.nom} : ${euros(axeFr.voiture_1)} pour une voiture, ${euros(axeFr.voiture_par_vehicule_2_plus)} par voiture dès la 2e ; grand gabarit ${euros(axeFr.grand_1)}, puis ${euros(axeFr.grand_par_vehicule_2_plus)} dès le 2e. Sur l’axe ${axeInt.nom} : ${euros(axeInt.voiture_1)}, puis ${euros(axeInt.voiture_par_vehicule_2_plus)} ; grand gabarit ${euros(axeInt.grand_1)}, puis ${euros(axeInt.grand_par_vehicule_2_plus)}.`,
    ],
    tableauExemples: [navLigne(axeFr), navLigne(axeInt)], colonnes: ["Voiture, 1 véhicule", "Voiture, par véhicule dès le 2e", "Grand gabarit, 1 véhicule"],
  });
  const commun = [
    { h2: "Express, état des lieux et paiement", p: [
      `Hors navette, chaque trajet a son prix immédiat dans l’application, sur plateau ou en convoyage. Besoin d’aller vite : l’offre Express prévoit un enlèvement sous ${L.expressDelai}, contre ${L.standardDelai} en Standard.`,
      "À chaque prise en charge, le transporteur réalise un état des lieux photo, puis un second à la livraison. Vous suivez chaque étape dans l’application. Le règlement se fait par carte ou par virement.",
    ] },
    { h2: "Ce que change le compte pro", p: [
      "Le compte pro se crée dans l’application en indiquant que vous êtes un professionnel. Il donne accès à la Navette Pro, permet de regrouper plusieurs véhicules dans une même commande et de retrouver l’historique de vos transports, avec les factures disponibles dans l’application.",
      "Vous gardez la main sur chaque commande : adresses, dates souhaitées, contacts sur place. Le transporteur qui accepte la mission vous contacte pour organiser l’enlèvement, et vous êtes prévenu à chaque étape, jusqu’à la livraison.",
    ] },
    { h2: "Commander en quatre étapes", ol: [
      "Créez votre compte pro dans l’application.",
      "Indiquez les adresses d’enlèvement et de livraison, puis ajoutez vos véhicules.",
      "Choisissez l’offre : Navette Pro sur les axes couverts, Standard ou Express ailleurs.",
      "Suivez la prise en charge et la livraison, avec l’état des lieux photo à chaque étape.",
    ] },
  ];
  const metiers = [
    {
      slug: "garages-carrossiers", nom: "Garages et carrossiers", h1: "Transport de véhicules pour garages et carrossiers",
      title: "Transport de véhicules pour garages et carrossiers | SECOTO",
      description: "Garages et carrossiers : faites déplacer les véhicules de vos clients sur plateau ou en convoyage, avec état des lieux photo. Prix immédiat, compte pro.",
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
          "Un prix immédiat pour chaque trajet, roulant ou non roulant, sans devis à demander.",
          "Le transport sur plateau pour les véhicules immobilisés ou accidentés, chargés au treuil.",
          "Le convoyage pour les véhicules roulants réparés à rendre à leur propriétaire.",
          "Un état des lieux photo au chargement et à la livraison, utile en cas de litige avec votre client.",
          "Plusieurs véhicules dans une même commande, depuis un compte pro.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Pouvez-vous transporter un véhicule non roulant jusqu’à mon atelier ?", r: "Oui, sur plateau, avec chargement au treuil. Le prix s’affiche dans l’application dès que vous indiquez que le véhicule ne roule pas." },
        { q: "Puis-je faire livrer la voiture réparée directement chez mon client ?", r: "Oui : l’adresse de livraison est celle que vous choisissez. L’état des lieux photo est fait à la remise du véhicule." },
        { q: "Combien de véhicules par commande ?", r: "Plusieurs véhicules peuvent être ajoutés à la même commande depuis un compte pro. Sur les axes de la Navette Pro, le prix par véhicule baisse dès le 2e." },
        { q: "Comment je paie ?", r: "Par carte ou par virement, depuis votre compte pro." },
      ],
    },
    {
      slug: "marchands-vo-concessions", nom: "Marchands VO et concessions", h1: "Transport de véhicules d’occasion pour marchands VO et concessions",
      title: "Transport VO pour marchands et concessions | SECOTO",
      description: "Marchands VO et concessions : faites transporter vos véhicules d’occasion entre sites, achats et clients. Navette Pro, état des lieux photo, compte pro.",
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
          "La Navette Pro sur les grands axes, avec un prix fixe par voiture et dégressif dès la 2e.",
          "Le convoyage pour les transferts courts entre vos sites, quand le kilométrage compte peu.",
          "Des photos à l’enlèvement et à la livraison, que vous pouvez partager avec l’acheteur.",
          "Toutes vos commandes regroupées dans un même compte pro.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Pouvez-vous livrer un véhicule vendu directement chez l’acheteur ?", r: "Oui, à l’adresse de votre choix, avec état des lieux photo à la remise." },
        { q: "La Navette Pro accepte-t-elle les SUV ?", r: `Oui, au tarif grand gabarit : ${euros(axeFr.grand_1)} sur l’axe ${axeFr.nom} pour un véhicule.` },
        { q: "Les véhicules non roulants sont-ils acceptés en Navette Pro ?", r: "Non, la Navette Pro concerne les voitures roulantes. Un véhicule non roulant part sur plateau, au prix affiché dans l’application." },
        { q: "Faut-il un compte pro ?", r: "Oui pour la Navette Pro, qui est réservée aux comptes pros. L’inscription se fait dans l’application." },
      ],
    },
    {
      slug: "loueurs", nom: "Loueurs", h1: "Transport de véhicules pour les loueurs",
      title: "Transport de véhicules pour loueurs | SECOTO",
      description: "Loueurs : rééquilibrez votre flotte entre agences et livrez vos clients. Navette Pro sur les grands axes, convoyage, plateau, état des lieux photo.",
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
          "Un état des lieux photo à chaque prise en charge et à chaque livraison.",
          "Le suivi de chaque véhicule dans l’application.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Pouvez-vous déplacer plusieurs véhicules en même temps ?", r: "Oui, plusieurs véhicules peuvent figurer dans la même commande. En Navette Pro, le prix par véhicule baisse dès le 2e." },
        { q: "Un véhicule de location peut-il être convoyé ?", r: "Oui, s’il est roulant, immatriculé, assuré et à jour de son contrôle technique." },
        { q: "Combien de temps pour un enlèvement urgent ?", r: `L’offre Express prévoit un enlèvement sous ${L.expressDelai}.` },
        { q: "La Navette Pro va-t-elle à l’étranger ?", r: `Oui, sur l’axe ${axeInt.nom}, à ${euros(axeInt.voiture_1)} pour une voiture.` },
      ],
    },
    {
      slug: "restitution-fin-de-leasing", nom: "Restitution de fin de leasing", h1: "Transport pour la restitution de fin de leasing",
      title: "Restitution de fin de leasing : transport | SECOTO",
      description: "Fin de LOA ou de LLD : faites rapporter le véhicule au point de restitution, avec état des lieux photo au départ et à l’arrivée. Prix immédiat.",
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
          "Un état des lieux photo au départ, que vous conservez avant l’expertise du loueur.",
          "Le plateau pour ne pas ajouter de kilomètres, quand le contrat en limite le nombre.",
          "Le convoyage, plus économique sur les trajets courts, pour un véhicule roulant.",
          "Plusieurs restitutions regroupées dans une commande depuis un compte pro.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Le transport ajoute-t-il des kilomètres au compteur ?", r: "Sur plateau, aucun. En convoyage, le compteur prend la distance du trajet." },
        { q: "Que se passe-t-il si le véhicule est rayé à l’arrivée ?", r: "L’état des lieux photo de départ et d’arrivée permet de comparer. Le transporteur professionnel dispose de sa propre assurance, vérifiée par SECOTO." },
        { q: "Pouvez-vous respecter un rendez-vous de restitution ?", r: `Indiquez la date souhaitée à la demande de devis. Pour un délai court, l’offre Express prévoit un enlèvement sous ${L.expressDelai}.` },
        { q: "Un particulier peut-il utiliser ce service ?", r: "Oui : le service est ouvert à tous. Le compte pro donne en plus accès à la Navette Pro." },
      ],
    },
    {
      slug: "flottes-entreprise", nom: "Flottes d’entreprise", h1: "Transport de véhicules pour les flottes d’entreprise",
      title: "Transport de véhicules de flotte d’entreprise | SECOTO",
      description: "Gestionnaires de flotte : transferts entre sites, livraison aux collaborateurs, retours d’entretien. Plateau, convoyage, Navette Pro, compte pro.",
      intro: [
        "Un gestionnaire de flotte organise chaque mois des mouvements de véhicules : arrivée d’un collaborateur, départ d’un autre, passage en entretien, transfert entre deux sites, retour en fin de contrat.",
        "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport. Vous commandez, vous suivez, vos collaborateurs restent à leur poste.",
      ],
      sections: (n) => [
        { h2: "Le problème : des mouvements nombreux et dispersés", p: [
          "Les véhicules de service sont répartis sur plusieurs sites, parfois dans plusieurs régions. Chaque mouvement demande de trouver un conducteur disponible, de lui payer le retour et de vérifier l’état du véhicule.",
          "Sans trace écrite de l’état du véhicule à chaque étape, il est difficile de savoir quand un dommage est apparu.",
        ] },
        { h2: "Comment SECOTO s’y prend pour vous", ul: [
          "Un compte pro pour passer toutes les commandes de la flotte au même endroit.",
          "Le convoyage pour les transferts de véhicules roulants entre vos sites.",
          "Le plateau pour les véhicules en panne ou à envoyer en atelier.",
          "Un état des lieux photo à chaque mouvement, pour un historique clair.",
          "La Navette Pro pour les transferts groupés sur les grands axes.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Pouvez-vous livrer un véhicule au domicile d’un collaborateur ?", r: "Oui, à l’adresse que vous indiquez, avec état des lieux photo à la remise." },
        { q: "Comment suivre les mouvements de la flotte ?", r: "Chaque commande se suit dans l’application, étape par étape, depuis le compte pro." },
        { q: "Les utilitaires sont-ils acceptés ?", r: `Oui, sur plateau, à partir de ${L.utilitaireMin}. La Navette Pro concerne, elle, les voitures.` },
        { q: "Comment régler ?", r: "Par carte ou par virement." },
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
          "Un prix immédiat dans l’application, sans attendre de devis.",
          "Des photos à l’enlèvement et à la livraison, jointes au dossier.",
          "Un enlèvement sous " + L.expressDelai + " en Express quand le gardiennage coûte cher.",
          "Des commandes multiples depuis un compte pro.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Pouvez-vous enlever un véhicule en fourrière ou en gardiennage ?", r: "Oui, à condition que les documents nécessaires à la sortie soient prêts. Indiquez l’adresse exacte et les contraintes d’accès à la demande de devis." },
        { q: "Les véhicules non roulants sont-ils acceptés ?", r: "Oui, sur plateau. Le prix tient compte du chargement au treuil." },
        { q: "Les photos sont-elles transmises ?", r: "Oui, l’état des lieux photo du départ et de l’arrivée est consultable dans l’application." },
        { q: "La Navette Pro convient-elle aux véhicules sinistrés ?", r: "Non, elle est réservée aux voitures roulantes. Les véhicules sinistrés partent sur plateau." },
      ],
    },
    {
      slug: "achats-aux-encheres", nom: "Achats aux enchères", h1: "Transport de véhicules achetés aux enchères",
      title: "Transport après enchères VPauto, BCA, Alcopa | SECOTO",
      description: "Véhicule acheté aux enchères (VPauto, BCA, Alcopa) : enlèvement sur le site de vente après adjudication et livraison chez vous. Prix immédiat.",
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
          "Un état des lieux photo à l’enlèvement, à comparer avec le descriptif de la vente.",
          "Plusieurs lots dans une même commande depuis un compte pro.",
          "La Navette Pro quand le site de vente et votre parc sont sur le même axe.",
        ] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Que faut-il pour l’enlèvement sur le site de vente ?", r: "Le lot doit être réglé et libéré par la maison d’enchères. Transmettez le bon d’enlèvement et les informations du lot à la demande de devis." },
        { q: "Le lot ne démarre pas, est-ce un problème ?", r: "Non : il part sur plateau, au prix d’un véhicule non roulant." },
        { q: "Puis-je faire enlever plusieurs lots ?", r: "Oui, dans une même commande depuis un compte pro." },
        { q: "Combien de temps pour l’enlèvement ?", r: `Sous ${L.standardDelai} en Standard, sous ${L.expressDelai} en Express, à compter de la confirmation.` },
      ],
    },
    {
      slug: "navette-paris-lyon-cote-azur", nom: "Navette Paris – Lyon – Côte d’Azur", h1: "Navette Pro Paris – Lyon – Côte d’Azur",
      title: `Navette Pro Paris – Lyon – Côte d’Azur : ${euros(axeFr.voiture_1)} | SECOTO`,
      description: `Navette Pro sur l’axe Paris – Lyon – Côte d’Azur : ${euros(axeFr.voiture_1)} par voiture, ${euros(axeFr.voiture_par_vehicule_2_plus)} dès la 2e. Porte à porte, voitures roulantes, comptes pros.`,
      intro: [
        `La Navette Pro relie l’Île-de-France, la Bourgogne, Lyon, la vallée du Rhône, la Provence et la Côte d’Azur, jusqu’à Monaco. Un prix fixe par voiture sur tout l’axe : ${euros(axeFr.voiture_1)}, puis ${euros(axeFr.voiture_par_vehicule_2_plus)} par voiture dès la 2e.`,
        "SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport.",
      ],
      sections: (n) => [
        { h2: "Le principe", p: [
          `Vous déposez une commande d’une ou plusieurs voitures roulantes entre deux adresses de l’axe. Le transporteur dispose d’une fenêtre de ${jours} jours pour l’enlèvement, ce qui permet de regrouper les véhicules et de proposer un prix fixe.`,
          `L’axe couvre les départements ${axeFr.departements.filter((d) => d !== "98").join(", ")}, et Monaco. La distance du trajet doit être comprise entre ${axeFr.km_min} et ${axeFr.km_max} km.`,
        ] },
        { h2: "Pour qui", ul: [
          "Les marchands VO qui achètent en région parisienne et revendent dans le Sud, ou l’inverse.",
          "Les loueurs qui rééquilibrent leur flotte avant et après la saison.",
          "Les concessions qui transfèrent des véhicules entre leurs sites.",
          "Les entreprises qui déménagent des véhicules de service.",
        ] },
        { h2: "Ce qui est compris", ul: ["Enlèvement et livraison en porte à porte.", "État des lieux photo au départ et à l’arrivée.", "Suivi dans l’application.", `Grand gabarit (SUV, 4x4) à ${euros(axeFr.grand_1)}, puis ${euros(axeFr.grand_par_vehicule_2_plus)} dès le 2e.`] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Quel est le prix de la Navette Pro Paris – Nice ?", r: `${euros(axeFr.voiture_1)} pour une voiture, ${euros(axeFr.voiture_par_vehicule_2_plus)} par voiture dès la 2e, le même prix sur tout l’axe.` },
        { q: "Les véhicules non roulants sont-ils acceptés ?", r: "Non, la Navette Pro concerne les voitures roulantes. Un véhicule non roulant part sur plateau." },
        { q: "Quel délai pour l’enlèvement ?", r: `La fenêtre d’enlèvement est de ${jours} jours. Pour un départ plus rapide, choisissez l’offre Express, au prix affiché dans l’application.` },
        { q: "Qui peut réserver la Navette Pro ?", r: "Les comptes pros uniquement. L’inscription se fait dans l’application." },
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
          `Une commande d’une ou plusieurs voitures roulantes, entre une adresse française de l’axe et une adresse en Belgique ou en Allemagne, ou l’inverse. La fenêtre d’enlèvement est de ${jours} jours, et le prix est fixe par véhicule.`,
          `Côté français, l’axe couvre les départements ${axeInt.departements.join(", ")}. La distance du trajet doit être comprise entre ${axeInt.km_min} et ${axeInt.km_max} km.`,
        ] },
        { h2: "Pour qui", ul: [
          "Les marchands qui achètent des véhicules d’occasion en Belgique ou en Allemagne.",
          "Les entreprises qui transfèrent des véhicules entre leurs filiales.",
          "Les loueurs qui rapatrient des véhicules restés à l’étranger.",
          "Les concessions qui reçoivent des véhicules d’importation.",
        ] },
        { h2: "Ce qui est compris", ul: ["Enlèvement et livraison en porte à porte, des deux côtés de la frontière.", "État des lieux photo au départ et à l’arrivée.", "Suivi dans l’application.", `Grand gabarit à ${euros(axeInt.grand_1)}, puis ${euros(axeInt.grand_par_vehicule_2_plus)} dès le 2e.`] },
        navette(n), ...commun,
      ],
      faq: [
        { q: "Quel est le prix d’un transport Paris – Bruxelles en Navette Pro ?", r: `${euros(axeInt.voiture_1)} pour une voiture, ${euros(axeInt.voiture_par_vehicule_2_plus)} par voiture dès la 2e.` },
        { q: "Les formalités d’import sont-elles comprises ?", r: "Non : le service couvre le transport du véhicule. Les démarches d’immatriculation et d’import restent à votre charge." },
        { q: "Les véhicules non roulants sont-ils acceptés ?", r: "Non, la Navette Pro concerne les voitures roulantes." },
        { q: "Qui peut réserver ?", r: "Les comptes pros uniquement." },
      ],
    },
    {
      slug: "depanneurs-partenaires", nom: "Dépanneurs et transporteurs partenaires", h1: "Dépanneurs et transporteurs : devenez partenaire SECOTO",
      title: "Dépanneurs, transporteurs : devenez partenaire | SECOTO",
      description: "Dépanneurs, plateaux, porte-voitures, convoyeurs : recevez des missions de transport de véhicules près de chez vous. Inscription dans l’application.",
      intro: [
        "Vous avez un plateau, un porte-voitures ou vous êtes convoyeur, et vos journées ont des trous, ou vos camions rentrent à vide ? SECOTO diffuse des missions de transport de véhicules à des transporteurs professionnels indépendants et vérifiés.",
        "SECOTO met en relation : c’est vous qui exécutez le transport, à votre compte, pour la rémunération indiquée sur la mission.",
      ],
      noNavette: true,
      sections: () => [
        { h2: "Les missions proposées", p: [
          "Les missions viennent de particuliers et de professionnels : voitures, motos, scooters, utilitaires, véhicules de collection et véhicules non roulants. Certaines sont des trajets courts dans une même agglomération, d’autres traversent la France ou vont vers la Belgique et l’Allemagne.",
          "Chaque mission n’est diffusée qu’aux transporteurs dont le véhicule convient : un convoyeur ne reçoit pas de mission sur plateau, un plateau ne reçoit pas de convoyage. Vous recevez une notification dès qu’une mission compatible est publiée.",
        ] },
        { h2: "Une mission, étape par étape", ol: [
          "Vous consultez la mission : trajet, date, véhicule, rémunération.",
          "Vous l’acceptez dans l’application ; le client est prévenu.",
          "Vous organisez le rendez-vous avec le client par le chat intégré.",
          "Au chargement, vous réalisez l’état des lieux photo guidé.",
          "À la livraison, second état des lieux, puis la mission est clôturée.",
        ] },
        { h2: "Les bonnes pratiques", ul: [
          "Arriver à l’heure convenue, ou prévenir le client en cas de retard.",
          "Photographier le véhicule sous tous les angles, compteur compris.",
          "Utiliser des sangles et des cales adaptées au véhicule transporté.",
          "Garder vos documents à jour dans l’application.",
        ] },
        { h2: "Ce que vous recevez", ul: [
          "Des missions adaptées à votre véhicule : plateau, porte-voitures, convoyage.",
          "Le trajet, la date, le véhicule et la rémunération affichés avant d’accepter.",
          "La liberté d’accepter ou non chaque mission.",
          "Un état des lieux photo guidé dans l’application, au chargement et à la livraison.",
          "Un chat avec le client pour organiser le rendez-vous.",
        ] },
        { h2: "Les conditions pour devenir partenaire", p: [
          "SECOTO vérifie chaque transporteur avant de lui confier des missions : immatriculation de l’entreprise, inscription au registre des transporteurs quand elle est requise, et assurance professionnelle.",
          "Vous transmettez ces documents dans l’application au moment de l’inscription. Ils doivent rester à jour pour continuer à recevoir des missions.",
        ] },
        { h2: "Comment ça marche", ol: [
          "Vous créez votre compte dans l’application et choisissez le profil transporteur.",
          "Vous indiquez votre type de véhicule et déposez vos documents.",
          "Une fois vérifié, vous recevez les missions compatibles avec votre activité.",
          "Après la livraison, votre rémunération vous est versée.",
        ] },
        { h2: "Pourquoi travailler avec SECOTO", p: [
          "Des clients particuliers et professionnels réservent chaque jour des transports de voitures, de motos et d’utilitaires partout en France. Les missions sont diffusées aux transporteurs compatibles, qui choisissent celles qui les arrangent.",
          "Pas d’abonnement à payer pour recevoir des missions : vous voyez la rémunération de chaque course avant de vous engager.",
        ] },
      ],
      faq: [
        { q: "Faut-il être une entreprise ?", r: "Oui, il faut exercer comme professionnel, avec une immatriculation et une assurance adaptées au transport de véhicules." },
        { q: "Suis-je obligé d’accepter les missions ?", r: "Non, vous choisissez les missions que vous acceptez." },
        { q: "Quand suis-je payé ?", r: "Après la livraison du véhicule, selon les modalités indiquées dans l’application." },
        { q: "Les convoyeurs sont-ils acceptés ?", r: "Oui, les missions de convoyage sont diffusées aux convoyeurs vérifiés." },
      ],
    },
  ];
  const tous = metiers.map((m) => ({ url: `/professionnels/${m.slug}/`, nom: m.nom }));
  return metiers.map((m, i) => ({
    famille: "pros", lot: 1, cle: `pro-${m.slug}`, url: `/professionnels/${m.slug}/`,
    title: m.title, description: m.description, h1: m.h1, intro: m.intro,
    chiffres: m.noNavette ? [] : [{ v: euros(axeFr.voiture_1), l: "Navette Pro, 1 voiture" }, { v: euros(axeFr.voiture_par_vehicule_2_plus), l: "par voiture dès la 2e" }, { v: `sous ${L.expressDelai}`, l: "enlèvement Express" }],
    sections: m.sections((i % 3) + 1), faq: m.faq,
    liens: { "Autres métiers": [{ url: "/professionnels/", nom: "Professionnels et flottes" }, ...tous.filter((x) => x.url !== `/professionnels/${m.slug}/`)] },
    fil: [{ nom: "Professionnels", url: "/professionnels/" }, { nom: m.nom, url: `/professionnels/${m.slug}/` }],
    cta: m.noNavette ? { texte: "Devenir partenaire", slug: `pro-${m.slug}` } : { texte: "Créer mon compte pro", slug: `pro-${m.slug}`, params: { compte: "pro" } },
    renovation: false,
  }));
}
