// Menu des villes, sous chaque champ « data-ville » (simulateur, page Professionnels, grand formulaire).
// Remplace la liste native du navigateur (datalist) : souvent invisible sur iPhone et dans les
// navigateurs de Facebook, Instagram ou Google, et jamais remise à jour pendant la frappe.
// Villes connues du site d'abord, tout de suite ; puis toutes les communes (Base Adresse Nationale).
(() => {
  'use strict';
  const GEO = ['https://data.geopf.fr/geocodage/search', 'https://api-adresse.data.gouv.fr/search/'];
  const norm = s => String(s || '').toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const cache = new Map();

  async function communes(q) {
    const cle = norm(q);
    if (cache.has(cle)) return cache.get(cle);
    for (const base of GEO) {
      const stop = new AbortController(), t = setTimeout(() => stop.abort(), 3500);
      try {
        const r = await fetch(base + '?' + new URLSearchParams({ q, limit: '8', autocomplete: '1', type: 'municipality' }), { signal: stop.signal });
        if (!r.ok) continue;
        const trouvees = ((await r.json()).features || []).filter(f => !/^9[78]/.test(f.properties.postcode || '')).map(f => ({
          nom: f.properties.city || f.properties.name, cp: f.properties.postcode || '',
          la: f.geometry.coordinates[1], lo: f.geometry.coordinates[0],
          detail: String(f.properties.context || '').split(',')[1]?.trim() || ''
        }));
        cache.set(cle, trouvees);
        return trouvees;
      } catch (e) { /* second service, puis villes du site seulement */ } finally { clearTimeout(t); }
    }
    return [];
  }

  // Les villes du site gardent leur place (rien ne bouge sous le doigt) ; les autres communes s'ajoutent dessous.
  function fusion(locales, ban) {
    const vues = new Set(), liste = locales.map(l => {
      const i = l.pays ? -1 : ban.findIndex(b => norm(b.nom) === norm(l.v) && Math.hypot(b.la - l.la, b.lo - l.lo) < 0.3);
      if (i >= 0) vues.add(i);
      return { v: l.v, detail: i >= 0 && ban[i].detail || l.detail || '' };
    });
    ban.forEach((b, i) => { if (!vues.has(i)) liste.push({ v: b.nom + (b.cp ? ' (' + b.cp + ')' : ''), detail: b.detail }); });
    return liste.filter((x, i) => liste.findIndex(y => y.v === x.v) === i).slice(0, 8);
  }

  function brancher(champ) {
    const liste = document.createElement('ul'), boite = champ.closest('.sim-row, .dform-grid') || champ.parentNode;
    liste.className = 'villes'; liste.id = champ.id + '-villes'; liste.hidden = true;
    liste.setAttribute('role', 'listbox'); liste.setAttribute('aria-label', 'Villes proposées');
    champ.parentNode.classList.add('avec-villes');
    champ.after(liste);
    Object.entries({ role: 'combobox', autocomplete: 'off', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': liste.id })
      .forEach(([k, v]) => champ.setAttribute(k, v));
    let choix = [], actif = -1, tour = 0, attente = null, dit = '';

    const fermer = () => { tour++; clearTimeout(attente); liste.hidden = true; actif = -1; champ.setAttribute('aria-expanded', 'false'); champ.removeAttribute('aria-activedescendant'); };
    function choisir(i) {
      champ.value = choix[i].v; dit = champ.value;
      fermer();
      champ.dispatchEvent(new CustomEvent('secoto:ville', { bubbles: true }));
      champ.dispatchEvent(new Event('change', { bubbles: true }));
      const suivant = document.getElementById(champ.dataset.ville);
      if (suivant && !suivant.value.trim()) suivant.focus(); else champ.blur();
    }
    function marquer(i) {
      actif = i;
      [...liste.children].forEach((li, n) => li.setAttribute('aria-selected', String(n === i)));
      const li = liste.children[i];
      if (li) { champ.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } else champ.removeAttribute('aria-activedescendant');
    }
    // Clavier du téléphone ouvert : la page monte juste assez pour montrer le menu.
    function montrer() {
      const vue = window.visualViewport, bas = vue ? vue.offsetTop + vue.height : innerHeight;
      const depasse = liste.getBoundingClientRect().bottom + 12 - bas, place = champ.getBoundingClientRect().top - 110;
      if (depasse > 0 && place > 0) scrollBy({ top: Math.min(depasse, place), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    function afficher(nouveaux) {
      choix = nouveaux; actif = -1;
      if (!choix.length || document.activeElement !== champ) { liste.hidden = true; champ.setAttribute('aria-expanded', 'false'); return; }
      liste.replaceChildren(...choix.map((x, i) => {
        const li = document.createElement('li'), nom = document.createElement('span');
        li.id = liste.id + '-' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false');
        nom.textContent = x.v; li.append(nom);
        if (x.detail) { const d = document.createElement('small'); d.textContent = x.detail; li.append(d); }
        li.addEventListener('click', () => choisir(i));
        return li;
      }));
      // Deux champs côte à côte sur téléphone : le menu prend toute la largeur des deux.
      const c = champ.getBoundingClientRect(), p = champ.parentNode.getBoundingClientRect(), b = boite.getBoundingClientRect(), large = c.width < 300;
      liste.style.top = (c.bottom - p.top + 4) + 'px';
      const gauche = large ? b.left : c.left;
      liste.style.left = (gauche - p.left) + 'px';
      liste.style.width = Math.min(large ? b.width : c.width, document.documentElement.clientWidth - gauche - 12) + 'px';
      liste.hidden = false; champ.setAttribute('aria-expanded', 'true');
      montrer();
    }
    function chercher() {
      clearTimeout(attente);
      const q = champ.value.trim(), n = ++tour;
      if (norm(q).length < 2 || q === dit) { afficher([]); return; }
      const locales = window.__secotoSim && window.__secotoSim.locales ? window.__secotoSim.locales(q) : [];
      afficher(fusion(locales, []));
      if (norm(q).length < 3) return;
      attente = setTimeout(async () => {
        const ban = await communes(q);
        if (n === tour) afficher(fusion(locales, ban));
      }, 180);
    }
    // À la frappe seulement : au retour dans le champ, le menu cacherait les boutons « Plusieurs lieux portent ce nom ».
    champ.addEventListener('input', () => { dit = ''; chercher(); });
    champ.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== champ) fermer(); }, 120));
    champ.addEventListener('keydown', e => {
      if (liste.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const t = choix.length; marquer(e.key === 'ArrowDown' ? (actif + 1) % t : (actif <= 0 ? t : actif) - 1); }
      else if (e.key === 'Enter' && actif >= 0) { e.preventDefault(); e.stopImmediatePropagation(); choisir(actif); }
      else if (e.key === 'Enter') fermer();
      else if (e.key === 'Escape') { e.preventDefault(); fermer(); }
    });
    // Le champ garde le curseur pendant qu'on touche le menu.
    liste.addEventListener('mousedown', e => e.preventDefault());
  }

  window.secotoVilles = { fusion, communes };
  document.querySelectorAll('input[data-ville]').forEach(brancher);
})();
