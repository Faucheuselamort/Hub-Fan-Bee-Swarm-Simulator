/* ============================================================
   ACCUEIL-VIVANT.JS : animations de l'accueil (va avec accueil-vivant.css)
   - entrée de l'accueil rejouée à chaque retour sur l'onglet
   - compteurs qui défilent
   - mascotte qui s'incline vers la souris, rebondit et lâche des abeilles au clic
   - nid d'abeille du fond éclairé autour de la souris
   - cartes éclairées sous la souris, apparition au défilement
   ============================================================ */
(function(){
  const calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const accueil = document.getElementById('accueil');
  if(!accueil) return;
  const ABEILLES_ICONES = [
    ['Basic','#C9772E'], ['Riley','#F0C43C'], ['Vector','#B77FE0'], ['Tabby','#7FD85A'], ['Shy','#5FD9CF'],
    ['Precise','#B77FE0'], ['Rad','#EEF0F2'], ['Bumble','#F0C43C'], ['Puppy','#7FD85A'], ['Spicy','#B77FE0'],
  ];
  const ico = n => 'images/bees/' + n + '.png';

  /* ---------- mascotte : orbite + inclinaison + clic ---------- */
  const mascotte = accueil.querySelector('.hero2 .mascot');
  const img = mascotte && mascotte.querySelector('img');
  if(mascotte && img){
    img.classList.add('mascot-img');
    mascotte.setAttribute('role', 'button');
    mascotte.setAttribute('tabindex', '0');
    mascotte.setAttribute('title', LGv('Clique-moi !', 'Click me!'));
    if(!calme){
      const orb = document.createElement('div');
      orb.className = 'orbite';
      orb.setAttribute('aria-hidden', 'true');
      orb.innerHTML = [['Riley','#F0C43C'], ['Vector','#B77FE0'], ['Tabby','#7FD85A']]
        .map(([n, c]) => `<div class="ob"><span style="--c:${c}"><img src="${ico(n)}" alt=""></span></div>`).join('');
      mascotte.appendChild(orb);

      const hero = accueil.querySelector('.hero2');
      let raf = 0;
      hero.addEventListener('pointermove', e => {
        if(e.pointerType !== 'mouse') return;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = img.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
          const dy = (e.clientY - (r.top + r.height / 2)) / innerHeight;
          img.style.setProperty('--ry', (dx * 28).toFixed(2) + 'deg');
          img.style.setProperty('--rx', (-dy * 22).toFixed(2) + 'deg');
        });
      });
      hero.addEventListener('pointerleave', () => { img.style.setProperty('--ry', '0deg'); img.style.setProperty('--rx', '0deg'); });
    }
    const boing = () => {
      mascotte.classList.remove('boing'); void mascotte.offsetWidth; mascotte.classList.add('boing');
      if(!calme) eclat(img.getBoundingClientRect());
    };
    mascotte.addEventListener('click', boing);
    mascotte.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); boing(); } });
    mascotte.addEventListener('animationend', e => { if(e.animationName === 'av-boing') mascotte.classList.remove('boing'); });
  }
  function LGv(fr, en){ return (typeof LG === 'function') ? LG(fr, en) : fr; }

  function eclat(r){
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, n = 9;
    for(let i = 0; i < n; i++){
      const [nom, c] = ABEILLES_ICONES[Math.floor(Math.random() * ABEILLES_ICONES.length)];
      const el = document.createElement('div');
      el.className = 'av-eclat';
      el.style.setProperty('--c', c);
      el.innerHTML = `<img src="${ico(nom)}" alt="">`;
      el.style.left = (cx - 17) + 'px'; el.style.top = (cy - 17) + 'px';
      document.body.appendChild(el);
      const ang = (i / n) * Math.PI * 2 + Math.random() * .5;
      const d = 120 + Math.random() * 110;
      const x = Math.cos(ang) * d, y = Math.sin(ang) * d;
      el.animate([
        { transform:'translate(0,0) scale(.3) rotate(0deg)', opacity:0 },
        { transform:`translate(${x * .55}px,${y * .55}px) scale(1.15) rotate(${(Math.random() - .5) * 90}deg)`, opacity:1, offset:.35 },
        { transform:`translate(${x}px,${y + 60}px) scale(.7) rotate(${(Math.random() - .5) * 220}deg)`, opacity:0 }
      ], { duration:1000 + Math.random() * 350, easing:'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => el.remove();
    }
  }

  /* ---------- compteurs ---------- */
  function compter(el, duree){
    const cible = parseInt(el.dataset.cible || el.textContent, 10);
    if(!cible || calme){ return; }
    el.dataset.cible = cible;
    const t0 = performance.now();
    const pas = t => {
      const p = Math.min(1, (t - t0) / duree), v = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(cible * v);
      if(p < 1) requestAnimationFrame(pas);
    };
    el.textContent = '0';
    requestAnimationFrame(pas);
  }

  /* ---------- entrée de l'accueil ---------- */
  accueil.querySelectorAll('.hero2-txt > *').forEach((el, i) => el.style.setProperty('--i', i));
  function entree(){
    if(calme) return;
    accueil.classList.remove('av'); void accueil.offsetWidth; accueil.classList.add('av');
    accueil.querySelectorAll('#hero-stats b').forEach(b => compter(b, 1100));
  }

  /* ---------- apparition au défilement ---------- */
  let obs = null;
  if(!calme && 'IntersectionObserver' in window){
    obs = new IntersectionObserver(es => es.forEach(e => {
      if(!e.isIntersecting) return;
      const el = e.target;
      el.classList.add('vu');
      obs.unobserve(el);
      el.querySelectorAll && el.querySelectorAll('.exp-n').forEach(n => compter(n, 900));
      if(el.classList.contains('exp')) el.querySelectorAll('.exp-n').forEach(n => compter(n, 900));
      setTimeout(() => el.classList.add('fini'), 900);
    }), { rootMargin:'0px 0px -8% 0px', threshold:.12 });
    const groupes = [accueil.querySelectorAll('.phare'), [accueil.querySelector('.codes-bloc')],
                     [accueil.querySelector('.explore .section-title')], accueil.querySelectorAll('.exp')];
    groupes.forEach(g => [...g].filter(Boolean).forEach((el, i) => {
      el.classList.add('av-rv'); el.style.setProperty('--i', i); obs.observe(el);
    }));
  }

  /* rejouer l'entrée quand on revient sur l'accueil */
  new MutationObserver(() => {
    const actif = accueil.classList.contains('active');
    if(actif && !accueil._avActif) entree();
    accueil._avActif = actif;
  }).observe(accueil, { attributes:true, attributeFilter:['class'] });
  accueil._avActif = accueil.classList.contains('active');
  const demarrer = () => { if(accueil.classList.contains('active')) entree(); };
  /* la porte d'accès cache le site au début : on attend qu'elle s'ouvre */
  if(document.body.classList.contains('verrouille')){
    new MutationObserver((m, o) => { if(!document.body.classList.contains('verrouille')){ o.disconnect(); demarrer(); } })
      .observe(document.body, { attributes:true, attributeFilter:['class'] });
  } else demarrer();

  /* ---------- cartes éclairées sous la souris ---------- */
  document.addEventListener('pointermove', e => {
    const c = e.target.closest && e.target.closest('.phare,.exp,.code-c');
    if(!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive:true });
  /* petit éclat quand on copie un code */
  document.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('.code-c');
    if(!c) return;
    c.classList.remove('copie'); void c.offsetWidth; c.classList.add('copie');
  });

  /* ---------- nid d'abeille du fond éclairé autour de la souris ---------- */
  if(!calme && matchMedia('(pointer: fine)').matches){
    const lum = document.createElement('div');
    lum.id = 'av-lumiere';
    lum.setAttribute('aria-hidden', 'true');
    document.body.prepend(lum);
    let raf = 0, x = 0, y = 0;
    document.addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      if(raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        lum.style.setProperty('--lx', x + 'px'); lum.style.setProperty('--ly', y + 'px');
        lum.classList.add('on');
      });
    }, { passive:true });
    document.documentElement.addEventListener('pointerleave', () => lum.classList.remove('on'));
  }
})();
