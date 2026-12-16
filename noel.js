/* ============================================================
   NOEL.JS : édition de Noël (va avec noel.css)
   Active du 1er décembre au 6 janvier. Le bouton ❄️ de l'en-tête la coupe
   ou la remet ; le choix est gardé dans ce navigateur.
   ============================================================ */
(function(){
  const CLE = 'hubbss-noel';
  const lg = (fr, en) => (typeof LG === 'function') ? LG(fr, en) : fr;
  const maintenant = new Date(), mois = maintenant.getMonth(), jour = maintenant.getDate();
  const saison = mois === 11 || (mois === 0 && jour <= 6);
  if(!saison) return;
  const calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let choix = null;
  try{ choix = localStorage.getItem(CLE); }catch(e){}
  let actif = choix !== 'off';

  /* ---------- bonnet (dessin maison) ---------- */
  const BONNET = `<svg class="bonnet" viewBox="0 0 64 56" aria-hidden="true">
    <path d="M8 44C10 26 22 8 40 6c8-1 14 4 15 12 1 6-2 11-7 12 3-6 0-12-6-12-10 1-14 14-14 26z" fill="#D8343F"/>
    <path d="M20 40c2-12 8-22 18-26" stroke="#A3212B" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/>
    <circle cx="50" cy="31" r="7" fill="#F7FBFF"/><circle cx="48" cy="29" r="2.5" fill="#fff"/>
    <rect x="3" y="40" width="46" height="13" rx="6.5" fill="#F7FBFF"/>
    <path d="M7 46h38" stroke="#DCE6EE" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 5"/></svg>`;
  const brand = document.querySelector('header.site .brand');
  if(brand && !brand.querySelector('.bonnet')) brand.insertAdjacentHTML('beforeend', BONNET);
  const mascotte = document.querySelector('#accueil .hero2 .mascot');
  if(mascotte && !mascotte.querySelector('.bonnet')) mascotte.insertAdjacentHTML('beforeend', BONNET);

  /* ---------- bandeau « Noël dans N jours » ---------- */
  const eyebrow = document.querySelector('#accueil .hero2 .eyebrow');
  if(eyebrow){
    const noel = new Date(maintenant.getFullYear() + (mois === 0 ? -1 : 0), 11, 25);
    const j = Math.ceil((noel - new Date(maintenant.getFullYear(), mois, jour)) / 864e5);
    const chip = document.createElement('span');
    chip.className = 'noel-chip';
    chip.innerHTML = j > 1 ? `🎄 ${lg('Noël dans', 'Christmas in')} <b>${j}</b> ${lg('jours', 'days')}`
                  : j === 1 ? `🎄 ${lg('Noël, c\'est demain !', 'Christmas is tomorrow!')}`
                  : `🎅 ${lg('Joyeux Noël et bon Beesmas !', 'Merry Christmas and happy Beesmas!')}`;
    eyebrow.insertAdjacentElement('afterend', chip);
    eyebrow.style.display = 'inline-flex';
  }

  /* ---------- guirlande sous l'en-tête ---------- */
  const header = document.querySelector('header.site');
  const COULEURS = ['#FF4D5A', '#FFD23F', '#5BE37D', '#4FB8F0', '#FF8BD0'];
  let guirlande = null;
  function poserGuirlande(){
    if(!header) return;
    if(!guirlande){ guirlande = document.createElement('div'); guirlande.className = 'guirlande'; guirlande.setAttribute('aria-hidden', 'true'); header.appendChild(guirlande); }
    const w = Math.max(header.clientWidth, innerWidth), pas = 46, n = Math.ceil(w / pas) + 1;
    let fil = 'M0 2', ampoules = '';
    for(let i = 0; i < n; i++){
      const x0 = i * pas, x1 = x0 + pas;
      fil += ` Q${x0 + pas / 2} 12 ${x1} 2`;
      const c = COULEURS[i % COULEURS.length];
      ampoules += `<i style="left:${x0 + pas / 2}px;--y:6px;--c:${c};--t:${(-(i * 0.37) % 2.4).toFixed(2)}s;--d:${(2 + (i % 3) * .45).toFixed(2)}s"></i>`;
    }
    guirlande.innerHTML = `<svg viewBox="0 0 ${n * pas} 14" preserveAspectRatio="none" width="${n * pas}" style="width:${n * pas}px"><path d="${fil}" stroke="#2E434C" stroke-width="1.6" fill="none"/></svg>${ampoules}`;
  }
  if(header && getComputedStyle(header).position === 'static') header.style.position = 'relative';

  /* ---------- neige ---------- */
  let canvas = null, ctx = null, flocons = [], anim = 0;
  function creerFlocon(haut){
    const W = canvas.width, H = canvas.height, dpr = window.devicePixelRatio || 1;
    const prof = Math.random();                                   // 0 = loin, 1 = près
    return { x:Math.random() * W, y:haut ? -10 * dpr : Math.random() * H, r:(0.7 + prof * 2.1) * dpr,
             v:(0.35 + prof * 1.1) * dpr, a:0.18 + prof * 0.5, ph:Math.random() * 6.28, amp:(0.3 + Math.random() * 0.9) * dpr };
  }
  function taille(){
    if(!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    const n = Math.round(Math.min(70, innerWidth / 22));
    flocons = Array.from({ length:n }, () => creerFlocon(false));
  }
  function dessiner(t){
    anim = requestAnimationFrame(dessiner);
    if(document.hidden) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for(const f of flocons){
      f.y += f.v; f.x += Math.sin(t / 1400 + f.ph) * f.amp * .35;
      if(f.y > canvas.height + 10){ Object.assign(f, creerFlocon(true)); }
      ctx.globalAlpha = f.a;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fillStyle = '#F4FAFF'; ctx.fill();
    }
  }
  function lancerNeige(){
    if(calme || canvas) return;
    canvas = document.createElement('canvas'); canvas.id = 'noel-neige'; canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas); ctx = canvas.getContext('2d');
    taille(); anim = requestAnimationFrame(dessiner);
  }
  function arreterNeige(){ cancelAnimationFrame(anim); if(canvas) canvas.remove(); canvas = null; }

  /* ---------- bouton ❄️ ---------- */
  const actions = document.querySelector('header.site .nav-actions');
  const btn = document.createElement('button');
  btn.className = 'tab-btn'; btn.id = 'noel-btn'; btn.type = 'button'; btn.textContent = '❄️';
  if(actions) actions.insertBefore(btn, actions.firstChild);

  function appliquer(){
    document.documentElement.classList.toggle('noel', actif);
    btn.setAttribute('aria-pressed', String(actif));
    btn.title = actif ? lg('Couper la neige et la déco de Noël', 'Turn off the snow and Christmas decorations')
                      : lg('Remettre la neige et la déco de Noël', 'Turn the snow and Christmas decorations back on');
    btn.setAttribute('aria-label', btn.title);
    if(actif){ poserGuirlande(); lancerNeige(); } else arreterNeige();
  }
  btn.addEventListener('click', () => {
    actif = !actif;
    try{ localStorage.setItem(CLE, actif ? 'on' : 'off'); }catch(e){}
    appliquer();
  });
  let attente = 0;
  addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(() => { if(actif){ poserGuirlande(); taille(); } }, 200); });
  appliquer();
})();
