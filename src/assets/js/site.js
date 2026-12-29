// Site vitrine SECOTO — interactions communes à toutes les pages.
// Tout le contenu est déjà dans le HTML : ce script n'ajoute que du confort.
(() => {
  'use strict';

  const APP = 'https://app.secoto-transport.fr/';

  /* ── 153 : Noël, du 1er au 31 décembre (heure de Paris) : bandeau + bonnet ── */
  (() => {
    let jour = '';
    try { jour = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { return; }
    if (jour >= '2027-01-01') return;
    // Bonnet sur le dernier O : dès maintenant et jusqu'au 31/12.
    document.querySelectorAll('.logo-noel').forEach(el => { el.hidden = false; });
    // Bandeau de remise : seulement pendant la remise (Black Friday du 19 au 30/11, Noël ensuite).
    if (jour < '2026-11-19') return;   // 156 : Black Friday dès le 19/11
    const b = document.getElementById('bandeau-noel');
    if (b) { b.hidden = false; b.classList.toggle('is-noel', jour >= '2026-12-01'); }
  })();

  /* ── Bandeau « application iPhone » (30/11/2026) ──
     iPhone / iPad uniquement (l'app n'est que sur l'App Store). Dans Safari, Apple
     affiche déjà sa propre bannière (balise apple-itunes-app) : on ne double pas.
     Fermé = plus affiché pendant 30 jours. Apparaît en douceur après 3 s. */
  (() => {
    const b = document.getElementById('bandeau-app');
    if (!b) return;
    const ua = navigator.userAgent || '';
    const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const safari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA|FBAN|FBAV|Instagram|Line|Snapchat|LinkedInApp/.test(ua);
    if (!ios || safari) return;
    const CLE = 'secoto_bandeau_app_ferme';
    try { if (Date.now() - Number(localStorage.getItem(CLE) || 0) < 30 * 864e5) return; } catch (e) { /* stockage bloqué : on affiche */ }
    setTimeout(() => { b.hidden = false; requestAnimationFrame(() => b.classList.add('is-visible')); }, 3000);
    // Jamais par-dessus un champ en cours de saisie (simulateur, contact).
    const champ = t => t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
    document.addEventListener('focusin', e => { if (champ(e.target)) b.classList.add('is-masque'); });
    document.addEventListener('focusout', e => { if (champ(e.target)) b.classList.remove('is-masque'); });
    b.querySelector('.ba-fermer').addEventListener('click', () => {
      b.classList.remove('is-visible');
      setTimeout(() => { b.hidden = true; }, 300);
      try { localStorage.setItem(CLE, String(Date.now())); } catch (e) { /* navigation privée */ }
    });
  })();

  /* ── Provenance de la visite, transmise à l'app (tableau Acquisition) ──
     - campagne payante (gclid, utm_* reçus) : transmise telle quelle ;
     - arrivée depuis Google sans gclid : « Google naturel » ;
     - arrivée depuis un autre site connu (Bing, ChatGPT, Facebook…) : son nom
       devient la source (utm_source), le site précis va dans utm_content ;
     - sinon : « Site » (utm déjà présents sur chaque lien).
     Conservée dans l'onglet le temps de la visite (aucun cookie). */
  const CLES_PAYANT = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid'];
  const CLES_UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const GOOGLE = /^https?:\/\/(www\.)?google\.[a-z.]{2,8}(\/|$)/i;
  // [motif de l'hôte, source, medium] — le premier qui correspond l'emporte.
  const REFERENTS = [
    [/(^|\.)bing\.com$/, 'bing', 'organic'],
    [/(^|\.)duckduckgo\.com$/, 'duckduckgo', 'organic'],
    [/(^|\.)yahoo\.[a-z.]+$/, 'yahoo', 'organic'],
    [/(^|\.)ecosia\.org$/, 'ecosia', 'organic'],
    [/(^|\.)qwant\.com$/, 'qwant', 'organic'],
    [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, 'chatgpt.com', 'ia'],
    [/(^|\.)perplexity\.ai$/, 'perplexity', 'ia'],
    [/^gemini\.google\.com$/, 'gemini', 'ia'],
    [/^copilot\.microsoft\.com$/, 'copilot', 'ia'],
    [/(^|\.)claude\.ai$/, 'claude', 'ia'],
    [/(^|\.)(facebook\.com|fb\.com|messenger\.com)$/, 'facebook', 'social'],
    [/(^|\.)instagram\.com$/, 'instagram', 'social'],
    [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'linkedin', 'social'],
    [/(^|\.)(t\.co|x\.com|twitter\.com)$/, 'x', 'social'],
    [/(^|\.)tiktok\.com$/, 'tiktok', 'social'],
    [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube', 'social'],
    [/(^|\.)leboncoin\.fr$/, 'leboncoin', 'referral'],
  ];
  // Site d'où vient le visiteur : null pour Google (traité à part), pour une
  // page SECOTO ou sans référent ; sinon { source, medium, hote }.
  const classerReferent = (ref) => {
    let hote = '';
    try { hote = new URL(ref).hostname.toLowerCase(); } catch (e) { return null; }
    if (!hote || /(^|\.)secoto-transport\.fr$/.test(hote) || GOOGLE.test(ref)) return null;
    const r = REFERENTS.find(([motif]) => motif.test(hote));
    return r ? { source: r[1], medium: r[2], hote } : { source: 'autre-site', medium: 'referral', hote };
  };
  const lireProv = () => { try { return JSON.parse(sessionStorage.getItem('secoto_prov') || 'null'); } catch (e) { return null; } };
  const ecrireProv = v => { try { sessionStorage.setItem('secoto_prov', JSON.stringify(v)); } catch (e) { /* navigation privée : sans effet */ } };
  let prov = lireProv();
  (() => {
    const q = new URLSearchParams(location.search);
    const recus = {};
    [...CLES_PAYANT, ...CLES_UTM].forEach(k => { const v = q.get(k); if (v) recus[k] = v.slice(0, 200); });
    const ref = document.referrer || '';
    if (Object.keys(recus).length) {
      // Un simple fbclid (lien partagé sur Facebook ou Instagram, sans pub
      // ni utm) : la source est le réseau, pas « Site ».
      if (!recus.utm_source && !recus.gclid && !recus.gbraid && !recus.wbraid && !recus.msclkid) {
        const r = classerReferent(ref) || (recus.fbclid ? { source: 'facebook', medium: 'social', hote: '' } : null);
        if (r) { prov = { type: 'referent', ...r, params: recus }; ecrireProv(prov); return; }
      }
      prov = { type: 'campagne', params: recus }; ecrireProv(prov); return;
    }
    if (prov) return;
    if (GOOGLE.test(ref)) { prov = { type: 'google-naturel' }; ecrireProv(prov); return; }
    const r = classerReferent(ref);
    if (r) { prov = { type: 'referent', ...r }; ecrireProv(prov); }
  })();

  /* ── Prix idéal du client (facultatif) : « 1 200,50 € » → centimes. null : champ vide. undefined : à corriger. ── */
  window.secotoPrixIdeal = function (saisie) {
    const t = String(saisie || '').replace(/\s|€/g, '').replace(',', '.');
    if (!t) return null;
    const cents = /^\d{1,6}(\.\d{1,2})?$/.test(t) ? Math.round(Number(t) * 100) : 0;
    return cents >= 1000 && cents <= 10000000 ? cents : undefined;
  };

  /* ── Nombre de visites, anonyme (247) ──
     Un numéro tiré au hasard vit dans l'onglet et s'efface à sa fermeture. Sont envoyés :
     l'étape (visite, simulateur, estimation, demande…), la provenance, la page d'arrivée et
     téléphone ou ordinateur. Jamais le contenu saisi, aucun cookie. Chaque étape compte une
     fois par visite. Refus possible dans les mentions légales. Un échec est ignoré. */
  const SUPA_URL = 'https://znnigxmzacukpfueqfrh.supabase.co';
  const SUPA_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpubmlneG16YWN1a3BmdWVxZnJoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYyODQ2NzgsImV4cCI6MjA5MTg2MDY3OH0.YNnKgsxm5AoorOsk-FVRWBgP2AVFI6rZKSmlbUSsfXo';
  const SANS_MESURE = 'secoto_sans_mesure';
  const refuse = () => { try { return localStorage.getItem(SANS_MESURE) === '1'; } catch (e) { return false; } };
  const robot = navigator.webdriver === true || /bot|crawl|spider|slurp|headless|lighthouse|facebookexternalhit/i.test(navigator.userAgent || '');
  window.secotoMesure = function (etape) {
    if (robot || refuse() || navigator.globalPrivacyControl === true || !(window.crypto && crypto.randomUUID)) return;
    try {
      const v = JSON.parse(sessionStorage.getItem('secoto_visite') || 'null') || { id: crypto.randomUUID(), page: location.pathname, faites: [] };
      if (v.faites.includes(etape)) return;
      v.faites.push(etape);
      sessionStorage.setItem('secoto_visite', JSON.stringify(v));
      const p = (prov && prov.type === 'campagne' && prov.params) || {};
      fetch(SUPA_URL + '/rest/v1/rpc/secoto_etape_site', {
        method: 'POST', keepalive: true, headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          p_visite: v.id, p_etape: etape, p_page: v.page, p_mobile: matchMedia('(max-width: 720px)').matches,
          p_source: !prov ? null : prov.type === 'campagne' ? p.utm_source || null : prov.source || prov.type, p_medium: !prov ? null : p.utm_medium || prov.medium || null,
          p_paye: Boolean(p.gclid || p.gbraid || p.wbraid), p_campagne: p.utm_campaign || null, p_contenu: p.utm_content || null
        })
      }).catch(() => { /* jamais bloquant */ });
    } catch (e) { /* stockage bloqué : visite non comptée */ }
  };
  const mesurer = window.secotoMesure;
  // Page ouverte en arrière-plan : comptée seulement quand le visiteur la regarde.
  const voir = () => { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', voir); mesurer('visite'); } };
  document.addEventListener('visibilitychange', voir); voir();
  ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, () => mesurer('interaction'), { once: true, passive: true }));
  window.addEventListener('scroll', function suivre() { if (window.scrollY > 200) { window.removeEventListener('scroll', suivre); mesurer('interaction'); } }, { passive: true });
  window.addEventListener('secoto:price', () => mesurer('prix'));
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a[href^="' + APP + '"]')) mesurer('application'); }, true);
  const boutonMesure = document.getElementById('refus-mesure');
  if (boutonMesure) {
    const dire = () => {
      boutonMesure.textContent = refuse() ? 'Compter à nouveau mes visites' : 'Ne plus compter mes visites';
      document.getElementById('refus-mesure-etat').textContent = refuse() ? 'Vos visites ne sont plus comptées sur cet appareil.' : '';
    };
    boutonMesure.hidden = false; dire();
    boutonMesure.addEventListener('click', () => {
      try { if (refuse()) localStorage.removeItem(SANS_MESURE); else localStorage.setItem(SANS_MESURE, '1'); } catch (e) { /* stockage bloqué : rien n'est compté */ }
      dire();
    });
  }

  // Complète un lien vers l'app avec la provenance de la visite.
  window.secotoProvenance = function (href) {
    if (!prov || typeof href !== 'string' || href.indexOf(APP) !== 0) return href;
    try {
      const u = new URL(href);
      if (prov.type === 'google-naturel') u.searchParams.set('utm_content', 'google-naturel');
      else if (prov.type === 'referent') {
        u.searchParams.set('utm_source', prov.source);
        u.searchParams.set('utm_medium', prov.medium);
        if (prov.hote) u.searchParams.set('utm_content', prov.hote.slice(0, 100));
        const p = prov.params || {};
        CLES_PAYANT.forEach(k => { if (p[k]) u.searchParams.set(k, p[k]); });
      } else if (prov.type === 'campagne') {
        const p = prov.params || {};
        if (p.utm_source) CLES_UTM.forEach(k => { if (p[k]) u.searchParams.set(k, p[k]); else u.searchParams.delete(k); });
        CLES_PAYANT.forEach(k => { if (p[k]) u.searchParams.set(k, p[k]); });
      }
      return u.toString();
    } catch (e) { return href; }
  };
  const marquerLiens = () => document.querySelectorAll('a[href^="' + APP + '"]').forEach(a => {
    a.href = window.secotoProvenance(a.getAttribute('href'));
  });
  marquerLiens();

  /* ── CTA principal unique : « Voir mon prix en 30 secondes » ──
     Avant le prix : ramène au simulateur et place le curseur dans le premier champ vide.
     Après le prix : devient « Réserver à X € » partout. */
  const LIBELLE = 'Voir mon prix en 30 secondes';
  let reservation = null;
  const ctas = () => document.querySelectorAll('.js-main-cta');
  window.addEventListener('secoto:price', e => {
    reservation = e.detail || null;
    ctas().forEach(a => {
      a.textContent = reservation ? reservation.label : LIBELLE;
      a.setAttribute('href', reservation ? reservation.url : (document.getElementById('simulateur') ? '#simulateur' : '/#simulateur'));
    });
  });
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('.js-main-cta');
    const sim = document.getElementById('simulateur');
    if (!a || reservation || !sim) return;
    e.preventDefault();
    const de = document.getElementById('sim-from'), vers = document.getElementById('sim-to');
    const cible = !de.value.trim() ? de : (!vers.value.trim() ? vers : document.getElementById('sim-go'));
    sim.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => cible.focus({ preventScroll: true }), 450);
  });

  /* ── Barre mobile : masquée pendant la saisie (clavier ouvert) ── */
  const champ = el => el && el.matches && el.matches('input:not([type=radio]):not([type=hidden]),select,textarea');
  document.addEventListener('focusin', e => { if (champ(e.target)) document.body.classList.add('typing'); });
  document.addEventListener('focusout', () => setTimeout(() => {
    if (!champ(document.activeElement)) document.body.classList.remove('typing');
  }, 50));

  /* ── Bouton de l'en-tête : visible quand le simulateur est hors de l'écran ── */
  const simEl = document.getElementById('simulateur');
  if (simEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => document.body.classList.toggle('sim-visible', en.isIntersecting), { threshold: 0.15 }).observe(simEl);
  }

  const pointeurFin = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mouvementReduit = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Curseur personnalisé : ordinateur uniquement ── */
  const dot = document.getElementById('cursor-dot'), ring = document.getElementById('cursor-ring');
  if (dot && ring && pointeurFin && !mouvementReduit) {
    document.body.classList.add('curseur-perso');
    let mx = 0, my = 0, rx = 0, ry = 0;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    (function anim() {
      dot.style.left = mx + 'px'; dot.style.top = my + 'px';
      rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      requestAnimationFrame(anim);
    })();
    document.addEventListener('mouseover', e => {
      document.body.classList.toggle('cursor-hover', !!(e.target.closest && e.target.closest('a, button, label, .tilt-card, .step-card, .why-card')));
    }, { passive: true });
  }

  /* ── En-tête au défilement + retour en haut ── */
  const hdr = document.getElementById('hdr'), btt = document.getElementById('btt');
  let attente = false;
  window.addEventListener('scroll', () => {
    if (attente) return;
    attente = true;
    requestAnimationFrame(() => {
      const s = window.scrollY;
      if (hdr) hdr.classList.toggle('scrolled', s > 40);
      if (btt) btt.classList.toggle('on', s > 500);
      attente = false;
    });
  }, { passive: true });

  /* ── Menu mobile ── */
  const hbg = document.getElementById('hbg'), nav = document.getElementById('nav');
  if (hbg && nav) {
    const fermer = () => { hbg.setAttribute('aria-expanded', 'false'); hbg.classList.remove('open'); nav.removeAttribute('data-open'); hbg.setAttribute('aria-label', 'Ouvrir le menu'); };
    hbg.addEventListener('click', () => {
      const ouvert = hbg.getAttribute('aria-expanded') === 'true';
      if (ouvert) return fermer();
      hbg.setAttribute('aria-expanded', 'true'); hbg.classList.add('open'); nav.setAttribute('data-open', '1');
      hbg.setAttribute('aria-label', 'Fermer le menu');
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', fermer));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.hasAttribute('data-open')) { fermer(); hbg.focus(); } });
  }

  /* ── Thème clair / sombre ── */
  const themeBtn = document.getElementById('themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', () => {
    const html = document.documentElement;
    html.setAttribute('data-theme', html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ── Apparition au défilement (contenu déjà présent dans le HTML) ── */
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || mouvementReduit) reveals.forEach(r => r.classList.add('in'));
  else {
    const ro = new IntersectionObserver(entrees => entrees.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
    }), { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    reveals.forEach(r => ro.observe(r));
  }

  /* ── Cartes inclinées : ordinateur uniquement ── */
  if (pointeurFin && !mouvementReduit) document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, cx = r.width / 2, cy = r.height / 2;
      card.style.transform = `perspective(800px) rotateX(${-((y - cy) / cy) * 6}deg) rotateY(${((x - cx) / cx) * 9}deg) translateZ(6px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  /* ── FAQ : boutons natifs (clavier et lecteurs d'écran) ── */
  document.querySelectorAll('.faq-q').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const ouvert = item.classList.contains('open');
    item.parentElement.querySelectorAll('.faq-item.open').forEach(i => {
      i.classList.remove('open'); i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
    });
    if (!ouvert) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
  }));

  /* ── Demande sur mesure → Supabase (table mission_requests, clé publique) ── */
  let service = 'auto';
  document.querySelectorAll('[data-service]').forEach(btn => btn.addEventListener('click', () => {
    service = btn.dataset.service;
    document.querySelectorAll('[data-service]').forEach(b => {
      const actif = b.dataset.service === service;
      b.classList.toggle('active', actif); b.setAttribute('aria-selected', String(actif));
    });
    const auto = document.getElementById('block-auto'), moto = document.getElementById('block-moto');
    if (auto) auto.hidden = service !== 'auto';
    if (moto) moto.hidden = service !== 'moto';
  }));

  const devis = document.getElementById('devis-form');
  if (devis) devis.addEventListener('submit', e => {
    e.preventDefault();
    const g = id => (document.getElementById(id)?.value || '').trim();
    const msg = document.getElementById('fs');
    const dire = (texte, erreur) => { msg.textContent = texte; msg.classList.toggle('form-erreur', !!erreur); msg.style.display = 'block'; };
    const tel = g('f-tel');
    if (tel.replace(/\D/g, '').length < 6) {
      dire('Indiquez un numéro de téléphone valide pour que nous puissions vous répondre.', true);
      document.getElementById('f-tel').focus();
      return;
    }
    const email = g('f-email');
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email)) {
      dire('Indiquez une adresse e-mail valide : vous y recevrez vos devis.', true);
      document.getElementById('f-email').focus();
      return;
    }
    const ideal = window.secotoPrixIdeal(g('f-ideal'));
    if (ideal === undefined) {
      dire('Écrivez votre prix idéal en chiffres, 10 € au minimum, ou laissez la case vide.', true);
      document.getElementById('f-ideal').focus();
      return;
    }
    const nom = [g('f-prenom'), g('f-nom')].filter(Boolean).join(' ') || 'Client web';
    let vehicule = '', notes = '';
    if (service === 'auto') {
      vehicule = [g('f-marque-auto'), g('f-modele-auto')].filter(Boolean).join(' ');
      notes = g('f-info-auto');
    } else {
      const nb = g('f-nb-motos');
      const types = { moto: 'Moto', scooter: 'Scooter / 50cc', quad: 'Quad', 'auto-non-roulante': 'Voiture non roulante', 'auto-prestige': 'Voiture prestige / collection', autre: 'Autre' };
      vehicule = [(nb && nb !== '1' ? nb + ' véhicules' : ''), types[g('f-type-plateau')] || '', g('f-marque-moto'), g('f-modele-moto')].filter(Boolean).join(' ');
      notes = g('f-info-moto');
    }
    const societe = g('f-societe');
    const ligne = {
      public_ref: 'REQ-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000),
      type: service === 'moto' ? 'plateau' : 'convoyage',
      status: 'pending',
      from_city: g('f-depart') || null,
      to_city: g('f-arrivee') || null,
      mission_date: g('f-date') || null,
      vehicle: vehicule || null,
      distance_km: g('f-km') ? Number(g('f-km')) : null,
      client_name: societe ? nom + ' (' + societe + ')' : nom,
      client_contact: g('f-email') || null,
      client_phone: tel,
      price_mode: 'fixed',
      notes: [notes, ideal && 'Prix idéal du client : ' + ideal / 100 + ' €'].filter(Boolean).join(' · ') || null,
      created_by_role: 'guest',
      requester_id: null,
      requester_name: nom
    };
    const btn = devis.querySelector('button[type="submit"]');
    const libelle = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Envoi en cours…'; }
    const reussi = texte => {
      dire(texte);
      devis.querySelectorAll('input,select,textarea,button').forEach(f => { f.disabled = true; });
      msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    const ancien = () => fetch(SUPA_URL + '/rest/v1/mission_requests', {
      method: 'POST',
      headers: { apikey: SUPA_KEY, Authorization: 'Bearer ' + SUPA_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(ligne)
    }).then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      reussi('✓ Demande envoyée ! Nous vous recontactons rapidement au ' + tel + '.');
    });
    // Pont vers l'app : la demande part directement aux transporteurs vérifiés.
    const tp = g('f-type-plateau');
    const texte = (vehicule + ' ' + notes).toLowerCase();
    const plateau = service === 'moto';
    const cat = plateau
      ? (['moto', 'scooter', 'quad'].includes(tp) ? 'moto' : (/utilitaire|camion|fourgon/.test(texte) ? 'utilitaire' : 'berline'))
      : (g('f-type-auto') === 'utilitaire' || /utilitaire|camion|fourgon|jumper|master|trafic|boxer|ducato|sprinter/.test(texte) ? 'utilitaire'
        : ({ citadine: 'citadine', suv: 'grand' }[g('f-type-auto')] || 'berline'));
    const aujourdhui = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const jour = g('f-date') && g('f-date') >= aujourdhui ? g('f-date') : aujourdhui;
    const propre = v => v.replace(/[<>\r\n]/g, ' ').trim().slice(0, 100);
    const cle = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : null;
    const demande = {
      cle,
      depart: propre(g('f-depart')),
      arrivee: propre(g('f-arrivee')),
      modele: (propre(vehicule) || 'Véhicule').slice(0, 95),
      cat,
      roulant: tp !== 'auto-non-roulante',
      jour,
      mode: plateau ? 'plateau' : 'convoyage',
      tel, email, contact: email, ...(ideal ? { prix_espere: ideal } : {}),
      // Plusieurs véhicules : pas d'estimation automatique, les transporteurs chiffrent.
      estimer: !(plateau && g('f-nb-motos') && g('f-nb-motos') !== '1')
    };
    const complet = cle && demande.depart.length >= 2 && demande.arrivee.length >= 2;
    if (complet) mesurer('contact');
    // Mobile confirmé par un code SMS, dans la page. Refus : le visiteur corrige son numéro, rien n'est envoyé.
    const verif = complet && window.secotoVerifTel
      ? window.secotoVerifTel({ tel, email, trajet: demande.depart + ' → ' + demande.arrivee, zone: msg.parentNode, bouton: btn }) : Promise.resolve({ ok: true });
    const pont = verif.then(v => {
      if (!v.ok) throw Object.assign(new Error('mobile'), { refus: v });
      if (!complet) throw new Error('incomplet');
      return fetch('https://app.secoto-transport.fr/.netlify/functions/devis-vitrine', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(demande)
        });
    });
    pont.then(async r => {
      if (r.status === 429) {
        dire('Vous avez déjà envoyé plusieurs demandes : patientez un peu avant de réessayer.', true);
        if (btn) { btn.disabled = false; btn.textContent = libelle; }
        return;
      }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const { estimation } = await r.json().catch(() => ({}));
      mesurer('demande');
      reussi('✓ Demande envoyée aux transporteurs vérifiés : vous recevez leurs devis par SMS et par e-mail sous 48 h.'
        + (estimation > 0 ? ' Estimation indicative : ' + Math.round(estimation / 100).toLocaleString('fr-FR') + ' €. Le prix final est celui du transporteur que vous choisissez.' : ''));
    }).catch(e => {
      const rendre = () => { if (btn) { btn.disabled = false; btn.textContent = libelle; } };
      if (e.refus) { dire(e.refus.message, true); rendre(); return; }
      return ancien().catch(() => { dire('L’envoi n’a pas abouti. Réessayez ou écrivez au SAV via la rubrique SAV.', true); rendre(); });
    });
  });

  /* ── Contact : ouvre la messagerie avec le message prêt ── */
  const contact = document.getElementById('contact-form');
  if (contact) contact.addEventListener('submit', e => {
    e.preventDefault();
    const g = id => (document.getElementById(id)?.value || '').trim();
    const sujet = encodeURIComponent('Contact site — ' + [g('c-prenom'), g('c-nom')].filter(Boolean).join(' '));
    const corps = encodeURIComponent(g('c-message') + '\n\nE-mail : ' + g('c-email'));
    window.location.href = 'mailto:' + contact.dataset.contactEmail + '?subject=' + sujet + '&body=' + corps;
  });
})();
