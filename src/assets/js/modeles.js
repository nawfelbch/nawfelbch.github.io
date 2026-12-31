/* Type de véhicule reconnu d'après la marque et le modèle : une case de moins à remplir (31/12/2026).
   window.secotoModele.type(texte)      → citadine | berline | grand | utilitaire | moto | caravane | camping_car, ou '' dans le doute.
   window.secotoModele.incomplet(texte) → vrai pour une marque seule ou un mot vague (« Renault », « voiture »).
   Le type change l'estimation : un modèle ambigu (Kangoo, Berlingo, Classe V…) n'est jamais deviné, le client choisit. */
(() => {
  'use strict';
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const mots = m => new RegExp('\\b(?:' + m.trim().replace(/\s*\n\s*/g, '|') + ')\\b');
  // Un chiffre seul (« 208 ») ne compte qu'en tête de saisie ou après « Peugeot » : « Golf 2008 » reste une Golf.
  const peugeot = n => '(?:^|peugeot )(?:' + n + ')';

  const TYPES = [
    ['moto', mots(`
      motos?|scooters?|motocyclette|cyclomoteur|mobylette|maxi scooter
      yamaha|kawasaki|ducati|harley|davidson|ktm|aprilia|husqvarna|vespa|piaggio|royal enfield|indian|moto guzzi|mv agusta|benelli|kymco|kimco|sym|zontes|cfmoto|cagiva|bmw motorrad|ajs|lml|chappy|mash
      triumph(?! ?(?:spitfire|tr ?\\d|herald|stag|gt ?6|dolomite)).*
      peugeot (?:metropolis|kisbee|django|tweet|speedfight|ludix|satelis|citystar|elystar|vivacity|xp ?400).*
      bmw (?:r|k|s|f|g|c|ce) ?\\d{3,4}.*|bmw m ?1000.*|bmw gs.*|bmw \\d{3,4} ?(?:rt|gs|gsa|rs|xr|rr|r)|bmw 1\\d00
      suzuki (?:gsx?|gsr|gsf|sv|v ?strom|dl|dr|bandit|burgman|hayabusa|intruder|katana).*
      honda (?:cbr?|cbf|crf|nc|sh|nt|vfr|xl|dax|camino|monkey|shadow|hornet|varadero|transalp|deauville) ?\\d*.*
      dax|t ?max|x ?max|mt ?0?\\d{1,3}|tracer|tenere|xsr ?\\d+|yzf.*|africa twin|gold ?wing|forza|pcx|x ?adv ?\\d*|versys|ninja|sportster|mp3|z ?(?:650|750|800|900|1000)|(?:r|k) ?1[1-6]\\d{2} ?(?:rt|gs|gsa|rs|r)
      ^r ?1$`)],
    ['camping_car', mots(`
      camping ?cars?|(?:van|fourgon) amenage|(?:volkswagen|vw|t4|t5|t6) california|marco polo|trigano|chausson|(?:^|ducato |transit )challenger|rapido|benimar|roller team|mc ?louis|autostar|carthago|profile`)],
    ['utilitaire', mots(`
      trafic|master|boxer|jumper|jumpy|expert|ducato|scudo|talento|sprinter|crafter|transporter|vito|vivaro|movano|daily|proace|primastar|interstar|nv ?[2-4]00|transit|maxity|utilitaire|fourgon|fourgonnette
      l ?[1-4] ?h ?[1-4]|(?:kangoo|berlingo|partner|caddy|doblo|combo|express) (?:express|van|cargo|fourgon).*|renault express.*`)],
    ['caravane', mots(`caravanes?|caravelair|sterckeman`)],
    ['berline', mots(`evoque|corvette|dodge challenger|(?:c3|c5) aircross|500 ?[xl]|countryman|ds ?3 crossback`)],
    ['grand', mots(`
      defender|discovery|range rover|freelander|land cruiser|grand cherokee|cherokee|wrangler|hummer|pajero|patrol|navara|navera|hilux|amarok|l200|ford ranger|f ?150|x ?trail|terrano
      bmw x ?[3-7]|x[5-7]|audi (?:q5|q7|q8|e tron \\d+)|q[78]|cayenne|macan|touareg|touarge|kodiaq|koleos|santa fe|sorento|xc ?[69]0|gl[ces]|classe g|ml ?\\d{3}|rx ?\\d{3}h?|cx (?:60|7|80|9)|f pace|model x
      espace|scenic|(?:grand )?c4 (?:grand )?(?:picasso|spacetourer)|xsara picasso|citroen picasso|touran|sharan|alhambra|zafira|c ?max|s ?max|galaxy|(?:grand )?voyager|lodgy|(?:^|citroen )c8|verso
      ${peugeot('5008|80[67]')}`)],
    ['citadine', mots(`
      clio|twingo|zoe|modus|super 5|renault 5|r5|4l|renault 4|4cv|renault rodeo|c[1-3]|saxo|citroen ax|2cv|c zero|ds ?3
      ${peugeot('10[4678]|20[5-8]')}
      polo|lupo|(?:volkswagen|vw) up|new beett?le|ibiza|cordoba|arosa|mii|fabia|citigo|audi a[12]|a1|mini|corsa|adam|karl|agila|tigra|fiesta|ford ka|panda|punto|fiat 500|cinquecento|seicento|abarth 5\\d5
      yaris|aygo|micra|jazz|i10|i20|picanto|kia rio|swift|ignis|celerio|sandero|dacia spring|mazda 2|smart|fortwo|forfour|space star|colt|ypsilon|mito|mg ?3|aixam|ligier|microcar|chatenet`)],
    ['berline', mots(`
      ${peugeot('30[1-9]|40[5-8]|508|60[57]|[234]008|4007')}
      megane|laguna|talisman|fluence|arkana|austral|kadjar|capture?|symbioz|rafale|safrane|renault (?:1[0-9]|2[0159])|c4|c5|c6|c elysee|xsara|xantia|citroen (?:xm|bx|cx)|ds ?[4579]
      golf|passat|jetta|arteon|t roc|t cross|tiguan|taigo|id ?[34]|leon|toledo|ateca|arona|octavia|superb|scala|karoq|kamiq|audi (?:a[3-8]|q[23]|tt)|a[3-8]
      serie [1-8]|bmw [1-8]\\d{2} ?[a-z]*|bmw m ?[1-8]\\d{0,2}i?|bmw (?:x[12]|i3|e\\d{2}|f[123]\\d|g[23]\\d)|classe [abces]|class [abces]|cla|clk|cls|gla|glb|slk|mercedes [abces] ?\\d{3}
      astra|vectra|insignia|mokk?a|crossland|grandland|meriva|focus|mondeo|puma|kuga|ecosport|mustang|corolla|auris|avensis|prius|c ?hr|rav ?4|qashqai|juke|leaf|primera|pulsar|nissan note|civic|accord|hr v|cr v
      i30|ix35|tucson|kona|elantra|ioniq|bayon|ceed|sportage|niro|stonic|logan|duster|cx ?(?:3|30|5)|mazda [36]|giulietta|giulia|stelvio|tonale|fiat (?:tipo|bravo|stilo)|[sv][4-9]0|c30|xc ?40|ex30|model [3sy]
      formentor|cupra born|mg ?(?:zs|hs|ehs|[45])|renegade|compass|avenger|300c|type e|jaguar (?:xe|xf|xj)|porsche (?:911|9\\d{2}|boxster|cayman|panamera|taycan)|panamera`)],
  ];
  const VAGUE = new Set(('renault peugeot citroen dacia volkswagen vw audi bmw mercedes benz opel ford fiat toyota nissan seat skoda hyundai kia honda mazda suzuki mitsubishi volvo land rover jeep porsche jaguar lexus alfa romeo '
    + 'lancia chevrolet tesla mg byd ds cupra yamaha kawasaki ducati harley davidson ktm triumph aprilia piaggio royal enfield kymco sym zontes '
    + 'voiture auto automobile vehicule moto scooter citadine berline suv utilitaire camion inconnu standard electrique une ma mon un').split(' '));

  window.secotoModele = {
    type(texte) { const t = norm(texte); return t ? (TYPES.find(([, r]) => r.test(t)) || [''])[0] : ''; },
    incomplet(texte) { const t = norm(texte); return t.length < 2 || t.split(' ').every(m => VAGUE.has(m)); }
  };
})();
