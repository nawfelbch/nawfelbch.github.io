/* Code SMS avant l'envoi d'une demande : le client confirme son mobile sans quitter la page.
   window.secotoVerifTel({ tel, email, trajet, zone, bouton }) → { ok, message? }
   Numéro fixe : le code part par e-mail (réponse canal « email »).
   Service absent, envoi en panne ou réseau coupé : ok, la demande part quand même. */
(() => {
  'use strict';
  const URL_VERIF = 'https://app.secoto-transport.fr/.netlify/functions/verif-telephone';
  async function appeler(corps) {
    const arret = new AbortController(), t = setTimeout(() => arret.abort(), 12000);
    try {
      const r = await fetch(URL_VERIF, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps), signal: arret.signal });
      return r.ok ? await r.json() : { etat: 'passe' };
    } catch (e) { return { etat: 'passe' }; } finally { clearTimeout(t); }
  }
  const TROP = 'Trop de codes demandés pour ce numéro. Vérifiez-le, ou réessayez demain.';
  const creer = (nom, props, ...enfants) => { const e = Object.assign(document.createElement(nom), props); e.append(...enfants); return e; };

  window.secotoVerifTel = async ({ tel, email, trajet, zone, bouton }) => {
    const demande = { action: 'envoyer', tel, email, trajet, fixe: true };
    const r = await appeler(demande);
    if (r.etat === 'fixe') return { ok: false, message: 'Vérifiez votre e-mail : le code y est envoyé pour un numéro fixe.' };
    if (r.etat === 'trop') return { ok: false, message: TROP };
    if (r.etat !== 'code') return { ok: true };
    if (window.secotoMesure) window.secotoMesure('code');
    const mail = r.canal === 'email';
    let id = r.id, occupe = false, minuteur;
    return new Promise(finir => {
      const champ = creer('input', { type: 'text', id: 'verif-code', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 4, placeholder: '0000' });
      const msg = creer('p', { className: 'sim-err' }); msg.setAttribute('role', 'alert');
      const renvoi = creer('button', { type: 'button', className: 'verif-lien' });
      const corriger = creer('button', { type: 'button', className: 'verif-lien', textContent: mail ? 'Corriger mes coordonnées' : 'Corriger mon numéro' });
      const boite = creer('div', { className: 'verif-tel sim-field' },
        creer('strong', { textContent: mail ? 'Confirmez votre e-mail' : 'Confirmez votre mobile' }),
        creer('p', { textContent: mail
          ? 'Code à 4 chiffres envoyé à ' + email + '. Votre demande part juste après. Regardez aussi vos indésirables.'
          : 'Code à 4 chiffres envoyé par SMS au ' + tel + '. Votre demande part juste après.' }),
        creer('label', { htmlFor: 'verif-code', textContent: 'Votre code' }), champ, msg, renvoi, corriger);
      const fermer = resultat => { clearInterval(minuteur); boite.remove(); if (bouton) bouton.hidden = false; finir(resultat); };
      const compter = () => {
        let s = 30; clearInterval(minuteur);
        const dire = () => { renvoi.disabled = s > 0; renvoi.textContent = s > 0 ? 'Renvoyer le code dans ' + s + ' s' : 'Renvoyer le code'; if (s-- <= 0) clearInterval(minuteur); };
        dire(); minuteur = setInterval(dire, 1000);
      };
      champ.addEventListener('input', async () => {
        const code = champ.value = champ.value.replace(/\D/g, '').slice(0, 4);
        if (code.length < 4 || occupe) return;
        occupe = champ.disabled = true; msg.textContent = '';
        const { etat } = await appeler({ action: 'confirmer', id, code });
        if (etat === 'ok' || etat === 'passe') return fermer({ ok: true });
        occupe = champ.disabled = false; champ.value = '';
        msg.textContent = etat === 'faux' ? 'Code incorrect. Vérifiez ' + (mail ? 'l’e-mail.' : 'le SMS.') : 'Ce code n’est plus valable. Demandez-en un nouveau.';
        champ.focus();
      });
      // Entrée ne doit pas envoyer une deuxième fois le formulaire autour.
      champ.addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
      renvoi.addEventListener('click', async () => {
        if (occupe) return;
        occupe = renvoi.disabled = true; msg.textContent = '';
        const n = await appeler(demande);
        occupe = false;
        if (n.etat === 'code') { id = n.id; champ.value = ''; msg.textContent = 'Nouveau code envoyé.'; compter(); champ.focus(); }
        else if (n.etat === 'trop') msg.textContent = TROP;
        else fermer({ ok: true });
      });
      corriger.addEventListener('click', () => { if (!occupe) fermer({ ok: false, message: '' }); });
      if (bouton) bouton.hidden = true;
      zone.append(boite); compter(); champ.focus({ preventScroll: true });
      boite.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };
})();
