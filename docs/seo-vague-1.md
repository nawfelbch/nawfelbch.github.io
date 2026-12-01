# SEO programmatique — vague 1 (01/12/2026)

## Ce qui est livré

| Famille | Pages | Lot | Exemple |
|---|---|---|---|
| Trajets Paris ↔ grandes villes (2 sens) | 90 | 1 | `/transport-voiture/paris-lyon/` |
| Trajets entre grandes villes | 299 | moitié lot 1, moitié lot 2 | `/transport-voiture/lyon-marseille/` |
| Villes (45 grandes villes + Paris + 25 d’Île-de-France) | 71 | 1 | `/transport-vehicule/montreuil/` |
| Véhicule × ville (moto, utilitaire, non roulant, collection) | 184 | 2 | `/transport-moto/marseille/` |
| Services | 4 | 1 | `/services/convoyage/` |
| Régions (12) + hubs Trajets, Villes, Services + À propos | 16 | 1 | `/regions/occitanie/` |
| **Total** | **664** | lot 1 : 331 · lot 2 : 333 | |

Publication par lots : `src/_data/seo/config.json` → `"lotsPublies": [1]`.
Une semaine après la mise en ligne du lot 1 (et un premier passage dans la Search Console), passer à `[1, 2]`.

## D’où viennent les chiffres

- **Villes** : référentiel officiel INSEE / Etalab (`@etalab/decoupage-administratif`) — département, région, préfecture, population, codes postaux. Seules les coordonnées du centre-ville sont saisies à la main (`scripts/seo/villes.mjs`).
- **Distances, durées, autoroutes** : itinéraires OSRM (OpenStreetMap), calculés une fois et enregistrés dans `src/_data/seo/routes.json` (594 itinéraires, `scripts/seo/routes.mjs`). Les péages ne sont pas chiffrés : la donnée OSRM n’est pas fiable sur ce point.
- **Prix** : barème réel de l’app, relu à chaque construction (`bareme.json`), avec le même calcul que le simulateur (`assets/js/tarif.js`). Aucun prix n’est écrit à la main : quand le barème change, toutes les pages suivent au build suivant (chaque nuit).
- **Missions réelles** : commandes livrées (ville → ville, type de véhicule, mois), sans nom ni plaque (`src/_data/seo/missions.json`).
- **Demande** : départements des devis SECOTO des 12 derniers mois, utilisés seulement pour choisir les trajets.

## Contrôle qualité (bloquant en CI)

`npm run seo:qualite`, après `npm run check`. Une page n’est publiée que si elle a :
≥ 600 mots utiles · similarité < 60 % avec toute autre page · aucun champ vide · title et description uniques · ≥ 3 liens internes · au moins un lien entrant.
Les pages de navigation (hubs, régions, à propos) ne sont pas soumises au minimum de mots.
Résultat sur les 664 pages : **0 rejet** (détail : `docs/seo-controle-qualite-vague-1.md`).

## Sitemaps

`/sitemap.xml` est désormais un index : `/sitemaps/pages.xml`, `trajets.xml`, `villes.xml`, `vehicules.xml`, `services.xml`, `hubs.xml`. URL finales HTTPS avec barre finale, canonical auto-référente, lastmod = date du dernier commit qui a changé le contenu généré. `npm run check` vérifie que chaque page est dans un sitemap et que chaque URL de sitemap existe.

## Audit de l’existant

- 5 pages, aucune erreur technique (title, description, canonical, liens, JSON-LD : OK).
- Corrigé : le fil d’Ariane était invisible sur mobile (masqué par le style du menu) ; le pied de page pointe maintenant vers les vraies pages services, trajets, villes et à propos.
- SIRET 951 857 531 00028 affiché (mentions légales, pied de page, données structurées Organization).
- À faire : page Black Friday / Noël à retirer après le 31/12 ; export Search Console pour enrichir les pages classées 5–20 (au 01/12, Ubersuggest ne voit aucun mot-clé du site entre la 5e et la 20e place : le site est trop récent).

## Points à confirmer avant la mise en ligne

- Lien vers SECOTO Rénovation : `https://app.secoto-renovation.fr/` (confirmé en ligne par Nawfal), sur les pages d’Île-de-France et la page À propos.
- Aucun avis Google n’est affiché : il faut une source (connecteur Google Business ou liste fournie).
