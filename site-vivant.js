/* ============================================================
   SITE-VIVANT.JS : animations sur tout le site (va avec site-vivant.css)
   - cartes : ordre d'arrivée en cascade, inclinaison 3D et lumière sous la souris
   - fiche d'une abeille : hexagone à la couleur de sa rareté
   ============================================================ */
(function(){
  const calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ordre d'arrivée des cartes (les 24 premières en cascade) ---------- */
  function numeroter(grille){
    let i = 0;
    for(const c of grille.children){
      if(c.style.display === 'none') continue;
      const v = String(Math.min(i++, 24));
      if(c.style.getPropertyValue('--sv-i') !== v) c.style.setProperty('--sv-i', v);   // sinon l'observateur tournerait en boucle
    }
  }
  const obsGrilles = new MutationObserver(ms => {
    new Set(ms.map(m => m.target)).forEach(numeroter);
  });
  document.querySelectorAll('.card-grid').forEach(g => { numeroter(g); obsGrilles.observe(g, { childList:true }); });
  /* les filtres cachent des cartes (style.display) : on renumérote quand on change d'onglet ou de filtre */
  document.addEventListener('click', e => { if(e.target.closest && e.target.closest('.chip,.tab-btn,.exp,.phare')) setTimeout(() => document.querySelectorAll('.card-grid').forEach(numeroter), 0); });

  /* ---------- cartes : inclinaison 3D + lumière sous la souris ---------- */
  if(!calme){
    let raf = 0, cible = null, ev = null;
    document.addEventListener('pointermove', e => {
      if(e.pointerType !== 'mouse') return;
      const c = e.target.closest && e.target.closest('.card');
      if(cible && cible !== c){ cible.style.removeProperty('--trx'); cible.style.removeProperty('--try'); }
      cible = c; ev = e;
      if(!c || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if(!cible) return;
        const r = cible.getBoundingClientRect();
        const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        cible.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        cible.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        cible.style.setProperty('--try', ((x - .5) * 10).toFixed(2) + 'deg');
        cible.style.setProperty('--trx', ((.5 - y) * 8).toFixed(2) + 'deg');
      });
    }, { passive:true });
  }

  /* ---------- fiche d'une abeille : hexagone coloré ---------- */
  const COUL = { 'Commun':['#D9A066','#9C6634'], 'Rare':['#CBD5DD','#8796A2'], 'Épique':['#F4C542','#B98914'],
                 'Légendaire':['#62DCD2','#23988F'], 'Mythique':['#BD86E8','#7B47A8'], 'Événement':['#86DC5E','#4A9A2A'] };
  function colorerFiche(){
    document.querySelectorAll('.fx-cell').forEach(cell => {
      const img = cell.querySelector('img');
      const estAbeille = !!img && /images\/bees\//.test(img.getAttribute('src') || '');
      cell.classList.toggle('sv-bee', estAbeille);
      if(!estAbeille) return;
      const nom = (img.getAttribute('src').match(/bees\/([^/.]+)\./) || [])[1];
      const ab = (window.ABEILLES || (typeof ABEILLES !== 'undefined' ? ABEILLES : [])).find(b => b.nom === nom);
      const c = ab && COUL[ab.rarete];
      if(c){ cell.style.setProperty('--bee', c[0]); cell.style.setProperty('--bee-d', c[1]); }
    });
  }
  document.querySelectorAll('.fx-side').forEach(s => new MutationObserver(colorerFiche).observe(s, { childList:true }));
})();
