// « Plusieurs véhicules, Europe, entreprise » : formulaire court. La demande arrive à SECOTO, pas aux transporteurs.
// Mêmes règles que l'app (src/lib/demandePro.js), pour dire l'erreur avant l'envoi.
(() => {
  'use strict';
  const URL_DEMANDE = 'https://app.secoto-transport.fr/.netlify/functions/demande-pro';

  const siretJuste = saisie => {
    const v = String(saisie || '').replace(/[\s.-]/g, '');
    if (!/^\d{14}$/.test(v) || /^0+$/.test(v)) return false;
    const c = [...v].map(Number);
    if (v.startsWith('356000000') && c.reduce((s, n) => s + n, 0) % 5 === 0) return true; // La Poste
    return c.reduce((s, n, i) => { const d = i % 2 === 0 ? n * 2 : n; return s + (d > 9 ? d - 9 : d); }, 0) % 10 === 0;
  };
  const telJuste = saisie => {
    const v = String(saisie || '').replace(/[\s.\-()/]/g, '');
    return /^0[1-9]\d{8}$/.test(v) || /^0033[1-9]\d{8}$/.test(v) || (v.startsWith('+33') ? /^\+33[1-9]\d{8}$/.test(v) : /^\+[1-9]\d{7,14}$/.test(v));
  };
  // Premier champ à corriger : [identifiant, message]. null : tout est bon.
  const aCorriger = d => {
    if (!d.sans_siret && !siretJuste(d.siret)) return ['f-siret', d.siret ? 'Vérifiez le SIRET : 14 chiffres, sans erreur de frappe.' : 'Indiquez votre SIRET, ou cochez « Je n’ai pas de SIRET ».'];
    if (!d.sans_siret && !d.entreprise) return ['f-societe', 'Indiquez le nom de votre entreprise.'];
    if (!d.nom) return ['f-nom', 'Indiquez votre nom.'];
    if (!d.prenom) return ['f-prenom', 'Indiquez votre prénom.'];
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(d.email)) return ['f-email', 'Vérifiez votre adresse e-mail.'];
    if (!telJuste(d.tel)) return ['f-tel', 'Vérifiez votre téléphone. Hors de France, commencez par l’indicatif, par exemple +32.'];
    return null;
  };
  window.secotoDemandePro = { siretJuste, telJuste, aCorriger };

  const form = document.getElementById('devis-form');
  if (!form) return;
  const el = id => document.getElementById(id);
  const g = id => (el(id).value || '').trim();
  const msg = el('fs'), sans = el('f-sans-siret'), bouton = form.querySelector('button[type="submit"]'), libelle = bouton.textContent;
  const mesurer = etape => { if (window.secotoMesure) window.secotoMesure(etape); };
  const dire = (texte, erreur) => { msg.textContent = texte; msg.classList.toggle('form-erreur', !!erreur); msg.style.display = 'block'; };
  const suivreCase = () => {
    el('bloc-siret').hidden = sans.checked;
    el('f-societe-facultatif').hidden = !sans.checked;
    el('f-siret').required = el('f-societe').required = !sans.checked;
  };
  sans.addEventListener('change', suivreCase);
  suivreCase(); // case restée cochée après un retour en arrière

  // Une clé par demande : un deuxième appui après une coupure ne crée pas de doublon.
  const cle = window.crypto && crypto.randomUUID ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));

  let enCours = false;
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (enCours) return;
    const d = { cle, sans_siret: sans.checked, siret: sans.checked ? '' : g('f-siret'), entreprise: g('f-societe'), nom: g('f-nom'), prenom: g('f-prenom'),
      email: g('f-email'), tel: g('f-tel'), message: g('f-message'), piege: g('f-piege') };
    form.querySelectorAll('[aria-invalid]').forEach(c => c.removeAttribute('aria-invalid'));
    const faute = aCorriger(d);
    if (faute) { dire(faute[1], true); el(faute[0]).setAttribute('aria-invalid', 'true'); el(faute[0]).focus(); return; }
    enCours = true;
    msg.style.display = 'none';
    bouton.disabled = true; bouton.textContent = 'Envoi en cours…';
    mesurer('contact');
    try {
      const r = await fetch(URL_DEMANDE, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      if (r.ok) {
        mesurer('demande');
        form.querySelectorAll('input,textarea,button').forEach(c => { c.disabled = true; });
        bouton.textContent = 'Demande envoyée';
        dire('Demande envoyée. L’équipe SECOTO vous répond par téléphone ou par e-mail.');
        return;
      }
      dire(r.status === 429 ? 'Vous avez déjà envoyé plusieurs demandes aujourd’hui. Appelez-nous au 07 83 27 82 31.'
        : r.status === 422 ? 'Une information n’a pas été acceptée. Vérifiez le SIRET, l’e-mail et le téléphone.'
        : 'L’envoi n’a pas abouti. Réessayez, ou appelez-nous au 07 83 27 82 31.', true);
    } catch {
      dire('L’envoi n’a pas abouti. Vérifiez votre connexion, ou appelez-nous au 07 83 27 82 31.', true);
    }
    enCours = false; bouton.disabled = false; bouton.textContent = libelle;
  });
})();
