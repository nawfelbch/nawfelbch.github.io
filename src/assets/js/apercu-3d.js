// Véhicule en 3D du simulateur : aperçu qui suit le « Type de véhicule », puis
// départ animé avec « Demande envoyée » quand la demande est partie.
// Décoratif : sans WebGL 2, en mode économie de données ou si le chargement
// échoue, le bloc disparaît et le simulateur fonctionne comme avant.
// Le dessin 3D (vehicules-3d.js) est construit dans le dépôt de l'app.
const boite = document.getElementById("sim-3d"), form = document.getElementById("sim");
const MODELES = { citadine: "citadine", berline: "citadine", grand: "citadine", utilitaire: "utilitaire", camping_car: "utilitaire", moto: "moto" };

function lancer() {
  const cat = document.getElementById("sim-cat"), merci = document.getElementById("sim-merci");
  const toile = boite.querySelector("canvas"), message = boite.querySelector(".v3-message");
  const place = document.createComment("sim-3d"); boite.before(place);
  let scene = null, chargement = null, envoi = false;
  const modele = () => MODELES[cat.value] || null;
  const arreter = () => { boite.hidden = true; scene = null; chargement = Promise.resolve(null); };

  function charger() {
    if (chargement) return chargement;
    chargement = import(boite.dataset.src).then((m) => {
      scene = m.creerScene(boite, toile, { surAnnonce: m.creerAnnonce(message) });
      if (!scene) { arreter(); return null; }
      boite.classList.add("pret");
      return scene;
    }).catch(() => { arreter(); return null; });
    return chargement;
  }
  function suivre() {
    if (envoi) return;
    const nom = modele();
    if (chargement && !scene) return;
    boite.hidden = !nom;
    if (nom) charger().then((s) => { if (s && !envoi && modele()) s.choisir(modele()); });
  }
  function partir() {
    const nom = modele();
    if (!nom || (chargement && !scene)) return;
    envoi = true;
    merci.before(boite); boite.hidden = false; boite.classList.add("is-envoi");
    const convoyage = (form.querySelector('input[name="sim-mode"]:checked') || {}).value === "convoyage";
    charger().then((s) => {
      if (!s || !envoi) return;
      s.choisir(nom); s.envoyer({ convoyage, rapide: 2.2 });
      boite.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }
  function revenir() {
    envoi = false; boite.classList.remove("is-envoi"); place.after(boite);
    if (scene) scene.rejouer();
    suivre();
  }

  cat.addEventListener("change", suivre);
  new MutationObserver(() => { if (!merci.hidden && !envoi) partir(); else if (merci.hidden && envoi) revenir(); }).observe(merci, { attributes: true, attributeFilter: ["hidden"] });

  // Chargé après la page, quand le simulateur approche de l'écran.
  const pret = () => (window.requestIdleCallback || ((f) => setTimeout(f, 600)))(suivre, { timeout: 2500 });
  const vue = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { vue.disconnect(); pret(); } }, { rootMargin: "300px" });
  if (document.readyState === "complete") vue.observe(form); else addEventListener("load", () => vue.observe(form), { once: true });
}

if (boite && form) {
  const eco = navigator.connection && navigator.connection.saveData;
  if (!window.WebGL2RenderingContext || eco) boite.hidden = true; else lancer();
}
