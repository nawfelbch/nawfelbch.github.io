# Site secoto-transport.fr

Eleventy (pages HTML pré-rendues) publié sur GitHub Pages par `.github/workflows/pages.yml`.

Provenance des visiteurs (`src/assets/js/site.js`, 07/12/2026) : Google sans pub → `utm_content=google-naturel` ; Bing, DuckDuckGo, Yahoo, Ecosia, Qwant (`organic`), ChatGPT, Perplexity, Gemini, Copilot, Claude (`ia`), Facebook, Instagram, LinkedIn, X, TikTok, YouTube (`social`) → `utm_source` = ce nom, `utm_content` = le site exact ; simple `fbclid` → `facebook` ; autre site → `autre-site` ; campagnes inchangées ; visite directe → « site ».

- `src/` : pages (`*.njk`), gabarits (`_includes/`), données (`_data/`), CSS/JS/images (`assets/`).
- `src/_data/bareme.json` : barème client lu dans l'app (`npm run bareme`) : convoyage (`secoto_bareme_public`) et plateau v3 par type de véhicule, Express et Éco (`secoto_bareme_v3_public`). Ne pas le modifier à la main.
- `src/assets/js/tarif.js` : lecture du barème v3 pour un trajet, partagée par le simulateur et `prix.js`.
- `npm run build` : lit le barème puis construit `_site/`. `npm run check` : contrôle SEO et liens.
- Prix affichés : toujours « à partir de », calculés depuis le barème (`src/_data/prix.js`).
- Vocabulaire : SECOTO vous met en relation avec un transporteur professionnel indépendant et vérifié, qui exécute le transport.
- L'ancien `index.html` à la racine reste tant que GitHub Pages n'est pas passé sur « GitHub Actions ».

## Mise à jour du 14/11/2026

- **Barème « lourds » (migration 144 de l'app)** : utilitaire, caravane, camping-car dès 505 €, Express + 20 % (`v3.lourds.express_coef`), pas d'Éco (`tarif.js` : `estLourd`, `prixExpress(v3, standard, gabarit)`).
- **Klarna (CCD2)** : simple mention « Klarna » parmi les moyens de paiement, jamais « en plusieurs fois » ni « 3 × … ».
- **Page `/professionnels/` (Navette Pro)** : prix client pro lus dans `bareme.json` → `v3.navette_pro` (migration 146 de l'app), exemples calculés au build par `src/_data/navette.js` (affichés seulement si la Navette est moins chère que le Standard). Sans ce bloc, la page reste valide, sans prix.
- **Simulateur pro** `src/assets/js/pro.js` : SIREN = 9 chiffres (espaces, points, tirets acceptés), aucun autre contrôle, ni envoyé ni enregistré ; France + grandes villes de Belgique et d'Allemagne ; même règle d'axe que l'app (`tarif.js` : `axeNavette`, `prixNavette`). Bouton → app `?compte=pro` (inscription pro directe).
- **Accueil** : sélecteur « Particulier | Professionnel · Tarif dédié » en tête du hero, lien « Professionnels » dans le menu, carte tarifs « Navette Pro ». **Aucun prix pro sur l'accueil** (anti-friction : les particuliers gardent le parcours classique).

## Mise à jour du 24/12/2026

- **Accueil sur téléphone** (≤ 640 px) : 8 418 px au lieu de 16 461 en 390 × 844. Les détails des services et des tarifs sont dans des `<details class="plie">`, repliés sur téléphone, ouverts au-delà (petit script en fin de `src/index.njk`). Le bouton « Voir mon prix » n'y est plus répété : la barre fixe du bas suffit. Règles limitées à `[data-page="accueil"]`, sauf le pied de page.
- **Images des véhicules** `assets/img/vehicule-*.webp` : images fixes des modèles 3D de l'app (`Secoto-app/src/3d/vehicules.js`), même angle, même lumière, fond transparent. Pas de 3D animée sur le site.
- **Lieux étrangers** (`simulateur.js`) : grandes villes de Belgique et d'Allemagne au même barème plateau et convoyage que l'app, liste partagée avec `pro.js`. Une commune française qui porte le nom d'une grande ville étrangère (Cologne, Bruges, Mons, Fribourg…) n'affiche jamais de prix sans choix du client (`HOMONYMES`). Autres pays : aucun prix, suite dans l'app. Une demande hors de France part sans estimation jointe (`estimer: false`).
- **Thème clair** : fonds des sections, de la FAQ et du pied de page corrigés (textes illisibles auparavant).
- **Image du véhicule dans le simulateur** (`simulateur.njk`, `simulateur.js`) : à droite du titre, l'image suit le type choisi, seule en convoyage, chargée sur le camion en plateau (`vehicule-plateau-voiture|moto|utilitaire.webp`, mêmes modèles et même cadrage que les autres). Caravane et camping-car : le camion plateau seul. Elle dépasse au-dessus du bloc (marge négative) : le simulateur et la page gardent exactement leur hauteur (8 418 px en 390 × 844). Masquée sous 340 px de large.
- **Départ à l'envoi** : quand la demande est partie, le véhicule (ou le camion chargé) traverse le message de confirmation et le découvre derrière lui, en 1,6 s. CSS seulement, aucune 3D ; rien ne bouge avec « mouvement réduit », et le message s'affiche tout de suite si l'image n'est pas chargée. La demande envoyée et les prix ne changent pas.
- **Défi chargement** (`simulateur.njk`, `simulateur.js`) : une fois la demande envoyée, le visiteur peut jouer en attendant sa première offre (5 % de remise, 50 € maximum, payés par SECOTO). La carte n'apparaît que si l'app confirme le défi. « Jouer maintenant » ouvre sa demande dans l'app web et y lance le jeu (`?suivi=jouer#devis=…`) : gagné ou perdu, il est déjà là où ses offres arrivent. « Suivre ma demande » (`?suivi=voir#devis=…`) s'affiche toujours. Le lien est personnel, sans mot de passe. Aucun code de jeu sur le site. Règles, parties et remise : dépôt de l'app, `src/defi/README.md`.
- **Origine des demandes** : une demande envoyée du simulateur transmet la provenance de la visite (`origine` : `utm_*` seulement, jamais d'identifiant de clic). L'app la range avec le devis, donc dans son tableau Acquisition.
- **Tests** : `npm test` (lancé aussi par `npm run check`, donc avant chaque mise en ligne).

## Mise à jour du 30/12/2026

- **Demande sur mesure** (`accueil-devis.njk`, `assets/js/demande-pro.js`) : le long formulaire de trajet est remplacé par SIRET, entreprise, nom, prénom, e-mail, téléphone et un texte libre (décision du dirigeant). Case « Je n'ai pas de SIRET » pour un particulier ou une société étrangère.
  La demande part vers l'app (`netlify/functions/demande-pro.js`, migration 255) : SECOTO est prévenu, **aucun transporteur ne la reçoit**. Le prix idéal et le menu des villes restent dans le simulateur.
- `mission_requests` n'est plus utilisée par le site : la base refuse les écritures publiques.

## Mise à jour du 31/12/2026

- **Formulaire court** (`simulateur.njk`, `simulateur.js`, décision du dirigeant) : le premier menu demande trajet, marque et modèle, date et « roule-t-il ». Après le clic, le prix arrive **en haut de l'écran** (`block: 'start'`, avant il passait au-dessus), puis téléphone et e-mail seulement. Prix idéal replié derrière « J'ai un budget en tête ».
- **Plus de code SMS** : `verif-tel.js` est supprimé, la demande part dès « Recevoir mes devis ». Envoyée, le menu se replie pour éviter une seconde demande ; « Faire une autre demande » le rouvre.
- **Deux prix côte à côte**, camion ou chauffeur, quand les deux sont possibles. Le moins cher est présélectionné (ou la formule de la page), puis la sélection ne change que sur un geste du client.
- **La date décide de l'Express** : aujourd'hui ou demain, tarif Express sur camion, avec le prix d'un départ dès le surlendemain en un geste. Plus de choix Standard / Express.
- **Type de véhicule** (`assets/js/modeles.js`) : reconnu d'après le modèle. Il change l'estimation : un modèle ambigu (Kangoo, Berlingo, Classe V…) n'est jamais deviné, la liste s'ouvre. Pas de `(?<=…)` dans ces expressions : les anciens iPhone s'arrêteraient.
- **Mesure** : l'étape « contact » compte désormais un numéro valide saisi, même si la demande n'est pas envoyée ; « code » n'existe plus.
- **Formulaire en premier** (`seo-page.njk`, `site.css`, décision du dirigeant) : sur toutes les pages qui ont le formulaire, l'ordre est titre, formulaire, puis texte et chiffres. Sur téléphone (iPhone 13), « Voir mon prix » est visible sans défiler. Rien ne doit revenir entre le titre et le formulaire. Accueil et page Professionnels : même ordre sur téléphone, par `order` en CSS. Test : `tests/formulaire-en-premier.test.mjs`.
- **Décor du formulaire** (`site.css`, dernière section, choix du dirigeant) : le véhicule est posé sur une carte blanche en relief (matière glossy légère), identique dans les deux thèmes, devant un paysage calme dessiné en CSS (`--paysage` téléphone, `--paysage-bande` grand écran à une colonne, `--paysage-large` accueil et Professionnels sur ordinateur ; une version de nuit, une de jour). Aucune image de plus à charger. Le bouton doit rester l'élément le plus vif de l'écran : pas de soleil ni de ciel orange vif.
  Le paysage est accroché au formulaire : l'horizon suit, quelle que soit la hauteur du titre. Le camion chargé est l'image par défaut ; le véhicule seul n'apparaît que si la page ou le client choisit le chauffeur. Écran court (iPhone SE) : le véhicule disparaît pour garder le bouton visible. Test : `tests/decor-formulaire.test.mjs`.
