/* ============================================================
   PROGRESSION.JS — outil « Ma progression » (Outils ▸ progression)
   ------------------------------------------------------------
   Trois onglets :
     • Progression : zones, quêtes, équipement, abeilles découvertes
     • Quêtes      : fiche de chaque ours à quêtes
     • Routine     : ce qui revient chaque jour, à cocher (remis à zéro
                     chaque jour) — pas de minuteur, juste un pense-bête
   Sauvegarde : ce navigateur + le compte du site (emplacement « progression »).
   Sources : wiki Bee Swarm Simulator (Fandom) et Ruche & Outils.
   ============================================================ */
(function(){
  const L = (fr, en) => window.LANG === 'en' ? en : fr;
  const E = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

  /* ---------- quêtes des ours ---------- */
  /* chaines : [id, nom, nombre de quêtes] ; total null = quêtes sans fin */
  const OURS = [
    { nom:"Black Bear", abeilles:0, src:"wiki Bee Swarm Simulator (Fandom)",
      ou:["Entre le Red Cannon et le Special Sprout Summoner, près de la Ticket Tent et du Sunflower Field.","Between the Red Cannon and the Special Sprout Summoner, near the Ticket Tent and Sunflower Field."],
      quoi:["Surtout du pollen (par couleur, par champ ou au total), puis des friandises, des Stingers ou des Bubbles.","Mostly pollen (by colour, by field or in total), later treats, Stingers or Bubbles."],
      gains:["Silver, Gold, Diamond et Mythic Eggs, Royal Jelly, Tickets, Star Jelly. Après la dernière chaîne : une quête répétable par heure.","Silver, Gold, Diamond and Mythic Eggs, Royal Jelly, Tickets, Star Jelly. After the last chain: one repeatable quest per hour."],
      chaines:[["bb-silver","Silver Egg",6],["bb-gold","Gold Egg",9],["bb-diamond","Diamond Egg",20],["bb-star","Star Jelly",20],["bb-mythic","Mythic Egg",20]] },
    { nom:"Mother Bear", abeilles:0, src:"wiki Bee Swarm Simulator (Fandom)",
      ou:["Au bout du Sunflower Field, sous l'auvent rayé à côté du Treat Shop.","Far end of the Sunflower Field, under the striped awning next to the Treat Shop."],
      quoi:["Monter des abeilles à un niveau, donner des friandises (Sunflower Seeds, Strawberries, Blueberries, Pineapples), utiliser une Royal Jelly.","Level bees up, feed treats (Sunflower Seeds, Strawberries, Blueberries, Pineapples), use a Royal Jelly."],
      gains:["Royal Jelly à la plupart des quêtes, Star Egg (« Seven To Seven »), Star Treat (« The Family Final »).","Royal Jelly on most quests, Star Egg (“Seven To Seven”), Star Treat (“The Family Final”)."],
      chaines:[["mother","Questline",14]] },
    { nom:"Brown Bear", abeilles:0, src:"wiki Bee Swarm Simulator (Fandom)",
      ou:["Derrière le Clover Field, à côté du Wealth Clock.","Behind the Clover Field, next to the Wealth Clock."],
      quoi:["Récolter du pollen dans 1 à 4 champs au hasard, parfois d'une couleur précise. Une nouvelle quête chaque heure.","Collect pollen in 1 to 4 random fields, sometimes of a set colour. A new quest every hour."],
      gains:["Un ticket, une Royal Jelly et du miel à chaque quête. Mythic Egg à la 100ᵉ, Brown Cub à la 300ᵉ.","A ticket, a Royal Jelly and honey every quest. Mythic Egg at the 100th, Brown Cub at the 300th."],
      chaines:[["brown","Quêtes faites",null]] },
    { nom:"Panda Bear", abeilles:5, src:"Ruche & Outils",
      ou:["Près du Bamboo Field.","Near the Bamboo Field."],
      quoi:["Quêtes des fourmis (Ant Challenge) et quête de la Red Drive.","Ant (Ant Challenge) quests and the Red Drive quest."],
      gains:["Œufs, Star Treat, et la Red Drive pour réparer Robo Bear.","Eggs, Star Treat, and the Red Drive to repair Robo Bear."],
      chaines:[["panda","Quêtes",null]] },
    { nom:"Science Bear", abeilles:10, src:"wiki Bee Swarm Simulator (Fandom)",
      ou:["À côté du Yellow Cannon, sous l'arrivée du Red Teleporter (entre l'Instant Converter et le Magic Bean Shop).","Next to the Yellow Cannon, under the Red Teleporter exit (between the Instant Converter and the Magic Bean Shop)."],
      quoi:["Battre des monstres, découvrir des types d'abeilles, pollen, Goo, tokens, badges ; plus tard crafts, Blender et Fireflies.","Defeat mobs, discover bee types, pollen, Goo, tokens, badges; later crafting, the Blender and Fireflies."],
      gains:["Science Enhancement (bonus de miel), Tickets, Translators (quêtes 21, 26 et 31). Quêtes des Drives à part.","Science Enhancement (honey bonus), Tickets, Translators (quests 21, 26 and 31). Drive quests are separate."],
      chaines:[["science","Quêtes principales",31]] },
    { nom:"Dapper Bear", abeilles:10, src:"wiki Bee Swarm Simulator (Fandom)",
      ou:["Dans sa boutique près du Stump Field : il faut les Hiking Boots et le Propeller Hat (ou mieux) pour entrer.","In his shop by the Stump Field: you need the Hiking Boots and Propeller Hat (or better) to get in."],
      quoi:["Nectar, tokens de planters, miel, pollen, objets fabriqués, Puffshrooms.","Nectar, planter tokens, honey, pollen, crafted items, Puffshrooms."],
      gains:["Places de Beequip Case, Ticket Planters, Diamond et Mythic Eggs, Blue Drive (après la Red Drive de Panda Bear).","Beequip Case slots, Ticket Planters, Diamond and Mythic Eggs, the Blue Drive (after Panda Bear's Red Drive)."],
      chaines:[["dapper","Quêtes",16]] },
    { nom:"Honey Bee", abeilles:15, src:"wiki Bee Swarm Simulator (Fandom)",
      ou:["Sur le rocher près du Pine Tree Forest, à droite du Sticker Stack.","On the rock near the Pine Tree Forest, right of the Sticker Stack."],
      quoi:["Une quête répétable : ramasser des Honey Tokens.","One repeatable quest: collect Honey Tokens."],
      gains:["Conversion Boost ×2 pendant 30 min, un objet en plus, et une Star Jelly toutes les 10 quêtes.","x2 Conversion Boost for 30 min, a bonus item, and a Star Jelly every 10th quest."],
      chaines:[["honeybee","Quêtes faites",null]] },
    { nom:"Polar Bear", abeilles:15, src:"Ruche & Outils",
      ou:["Au-dessus du Cactus Field.","Above the Cactus Field."],
      quoi:["Des demandes répétables.","Repeatable requests."],
      gains:["Polar Power (plus d'énergie pour les abeilles).","Polar Power (more bee energy)."],
      chaines:[["polar","Quêtes faites",null]] },
    { nom:"Robo Bear", abeilles:15, src:"wiki Bee Swarm Simulator (Fandom)",
      ou:["Entre le Red HQ et la Badge Bearer's Guild, derrière le Rose Field.","Between the Red HQ and the Badge Bearer's Guild, behind the Rose Field."],
      quoi:["Le réparer avec les 4 Drives (rouge, blanc, bleu, glitched), puis le Robo Bear Challenge (1 Robo Pass par partie).","Repair him with the 4 Drives (red, white, blue, glitched), then the Robo Bear Challenge (1 Robo Pass per run)."],
      gains:["Ouvre le Robo Bear Challenge.","Opens the Robo Bear Challenge."],
      chaines:[["robo","Réparé (4 Drives)",1]] },
    { nom:"Spirit Bear", abeilles:35, src:"Ruche & Outils",
      ou:["Près du Coconut Field et du Pepper Patch.","Near the Coconut Field and Pepper Patch."],
      quoi:["Quêtes des Spirit Petals et du Wind Shrine.","Spirit Petal and Wind Shrine quests."],
      gains:["Spirit Petals (pour le Wind Shrine et la Windy Bee).","Spirit Petals (for the Wind Shrine and the Windy Bee)."],
      chaines:[["spirit","Quêtes",null]] },
    { nom:"Gifted Bucko Bee", abeilles:15, src:"Ruche & Outils",
      ou:["Blue HQ.","Blue HQ."],
      quoi:["Quêtes bleues répétables (il faut un Translator et des abeilles bleues).","Repeatable blue quests (needs a Translator and blue bees)."],
      gains:["Débloque des crafts bleus : Hydroponic Planter à 150 quêtes, Tide Popper à 250.","Unlocks blue crafts: Hydroponic Planter at 150 quests, Tide Popper at 250."],
      chaines:[["bucko","Quêtes faites",null]] },
    { nom:"Gifted Riley Bee", abeilles:15, src:"Ruche & Outils",
      ou:["Red HQ.","Red HQ."],
      quoi:["Quêtes rouges répétables (il faut un Translator et des abeilles rouges).","Repeatable red quests (needs a Translator and red bees)."],
      gains:["Débloque des crafts rouges : Heat-Treated Planter à 150 quêtes, Dark Scythe à 250.","Unlocks red crafts: Heat-Treated Planter at 150 quests, Dark Scythe at 250."],
      chaines:[["riley","Quêtes faites",null]] },
    { nom:"Onett", abeilles:30, src:"Ruche & Outils",
      ou:["Derrière la Bear Gate.","Past the Bear Gate."],
      quoi:["Star Journey (quêtes de fin de jeu).","Star Journey (end-game quests)."],
      gains:["Star Treat.","Star Treat."],
      chaines:[["onett","Star Journey",5]] },
  ];

  /* ---------- routine : ce qui revient (pense-bête, pas de minuteur) ---------- */
  const ROUTINE = [
    ["Distributeurs", "Dispensers", [
      ["honey-disp","Honey Dispenser","1 h","Objets gratuits.","Free items."],
      ["treat-disp","Treat Dispenser","1 h","Friandises.","Treats."],
      ["blueberry-disp","Blueberry Dispenser","4 h","Blueberries.","Blueberries."],
      ["strawberry-disp","Strawberry Dispenser","4 h","Strawberries.","Strawberries."],
      ["coconut-disp","Coconut Dispenser","4 h","Coconuts (selon le badge) et un boost du Coconut Field. Il faut avoir battu le Coconut Crab.","Coconuts (by badge) and a Coconut Field boost. Requires beating the Coconut Crab."],
      ["rj-disp","Free Royal Jelly Dispenser","22 h","Royal Jelly gratuite.","Free Royal Jelly."],
      ["glue-disp","Glue Dispenser","22 h","Glue (dans le repaire de Gummy Bear).","Glue (in Gummy Bear's Lair)."],
      ["robo-disp","Free Robo Pass Dispenser","22 h","Robo Pass gratuit.","Free Robo Pass."],
    ]],
    ["Boosts et quêtes", "Boosts and quests", [
      ["field-booster","Field Booster","45 min","Boost d'un champ incolore ou mixte pendant 15 min (20 types d'abeilles découverts).","Boosts a white or mixed field for 15 min (20 bee types discovered)."],
      ["brown-quest","Brown Bear","1 h","Nouvelle quête de champs.","New field quest."],
      ["black-quest",["Black Bear (après ses chaînes)","Black Bear (after his chains)"],"1 h","Quête répétable.","Repeatable quest."],
    ]],
    ["Boss et mini-boss", "Bosses and mini-bosses", [
      ["commando","Commando Chick","30 min","Dans sa cachette.","In its hideout."],
      ["mondo","Mondo Chick","1 h","Mountain Top Field, toutes les heures.","Mountain Top Field, every hour."],
      ["werewolf","Werewolf","1 h","Cactus Field, Pumpkin Patch, Pine Tree Forest.","Cactus Field, Pumpkin Patch, Pine Tree Forest."],
      ["king-beetle","King Beetle","24 h","King Beetle's Lair.","King Beetle's Lair."],
      ["coco-crab","Coconut Crab","36 h","Coconut Field.","Coconut Field."],
      ["tunnel-bear","Tunnel Bear","48 h","White Tunnel.","White Tunnel."],
      ["stump-snail","Stump Snail","4 jours","Stump Field.","Stump Field."],
    ]],
  ];

  const EQUIPEMENT = [["Outils","Tools"],["Backpack","Backpacks"],["Masque","Masks"],["Left Guard","Left guards"],["Right Guard","Right guards"],["Belt","Belts"],["Bottes","Boots"]];
  const ZONES = [["z0","Zone de départ","Starter zone",0],["z5","Zone des 5 abeilles","5 Bee Zone",5],["z10","Zone des 10 abeilles","10 Bee Zone",10],["z15","Zone des 15 abeilles","15 Bee Zone",15],
    ["z20","Zone des 20 abeilles","20 Bee Zone",20],["z25","Zone des 25 abeilles","25 Bee Zone",25],["z30","Bear Gate (30 abeilles)","Bear Gate (30 bees)",30],["z35","Zone des 35 abeilles","35 Bee Zone",35]];

  /* ---------- état sauvegardé ---------- */
  const CLE = 'hubbss-progression';
  let P = lire();
  function lire(){ try{ const v = JSON.parse(localStorage.getItem(CLE) || 'null'); return v && typeof v === 'object' ? normal(v) : normal({}); }catch(e){ return normal({}); } }
  function normal(v){ return { zones:v.zones||{}, quetes:v.quetes||{}, equip:v.equip||{}, abeilles:v.abeilles||{}, routine:v.routine||{}, jour:v.jour||'' }; }
  function garder(){ try{ localStorage.setItem(CLE, JSON.stringify(P)); }catch(e){} }
  const aujourdhui = () => new Date().toLocaleDateString('fr-CA');           // AAAA-MM-JJ, heure locale
  function routineDuJour(){ if(P.jour !== aujourdhui()){ P.routine = {}; P.jour = aujourdhui(); garder(); } return P.routine; }

  let onglet = 'progression';

  /* ---------- rendu ---------- */
  function rendre(){
    const zone = document.getElementById('pg-corps'); if(!zone) return;
    document.querySelectorAll('#pg-onglets [data-o]').forEach(b => b.classList.toggle('active', b.dataset.o === onglet));
    zone.innerHTML = onglet === 'quetes' ? rendreQuetes() : onglet === 'routine' ? rendreRoutine() : rendreProgression();
  }

  function items(cat){ return (typeof ITEMS !== 'undefined' ? ITEMS : []).filter(o => o.categorie === cat); }

  function rendreProgression(){
    const nbZ = ZONES.filter(z => P.zones[z[0]]).length;
    const nbA = (typeof ABEILLES !== 'undefined' ? ABEILLES : []).filter(b => P.abeilles[b.nom]).length, totA = (typeof ABEILLES !== 'undefined' ? ABEILLES.length : 46);
    const eq = EQUIPEMENT.flatMap(([c]) => items(c)); const nbE = eq.filter(o => P.equip[o.nom]).length;
    const ch = OURS.flatMap(o => o.chaines.filter(c => c[2])); const qFaites = ch.reduce((s, c) => s + Math.min(c[2], +P.quetes[c[0]] || 0), 0), qTot = ch.reduce((s, c) => s + c[2], 0);
    const total = (nbZ / ZONES.length + nbA / totA + (eq.length ? nbE / eq.length : 0) + (qTot ? qFaites / qTot : 0)) / 4;
    const barre = (n, t) => `<div class="pg-jauge"><i style="width:${t ? Math.round(n / t * 100) : 0}%"></i></div>`;
    let h = `<div class="pg-resume">
      <div class="pg-global"><span>${L('Progression globale','Overall progress')}</span><b>${Math.round(total * 100)} %</b>${barre(total, 1)}</div>
      <div><span>${L('Zones','Zones')}</span><b>${nbZ}/${ZONES.length}</b>${barre(nbZ, ZONES.length)}</div>
      <div><span>${L('Quêtes (chaînes finies)','Quests (fixed chains)')}</span><b>${qFaites}/${qTot}</b>${barre(qFaites, qTot)}</div>
      <div><span>${L('Équipement','Gear')}</span><b>${nbE}/${eq.length}</b>${barre(nbE, eq.length)}</div>
      <div><span>${L('Types d\'abeilles','Bee types')}</span><b>${nbA}/${totA}</b>${barre(nbA, totA)}</div></div>`;

    h += `<h4 class="pg-h">🗺️ ${L('Zones débloquées','Unlocked zones')}</h4><div class="pg-cases">${ZONES.map(([id, fr, en]) =>
      `<label class="pg-case"><input type="checkbox" data-pg="zones" data-id="${id}" ${P.zones[id] ? 'checked' : ''}>${E(L(fr, en))}</label>`).join('')}</div>`;

    /* équipement : coché = possédé ; « prochain achat » = le moins cher pas encore coché */
    h += `<h4 class="pg-h">🎒 ${L('Équipement possédé','Gear owned')}</h4><p class="hint" style="margin:.2rem 0 .6rem">${L('Coche ce que tu as. Le prochain objectif de chaque catégorie s\'affiche à droite, avec un bouton pour calculer ses ingrédients.','Tick what you own. The next goal of each category shows on the right, with a button to work out its ingredients.')}</p>`;
    h += EQUIPEMENT.map(([c, en]) => {
      const l = items(c); if(!l.length) return '';
      const prochain = l.filter(o => !P.equip[o.nom] && o.miel != null && !/retir|removed/i.test(o.lieu || '')).sort((a, b) => a.miel - b.miel)[0];   // pas les objets retirés de la boutique
      return `<div class="pg-equip"><div class="pg-equip-tete"><b>${E(L(c, en))}</b>
          ${prochain ? `<span class="pg-next">${L('Prochain','Next')} : <b>${E(prochain.nom)}</b> · ${prochain.miel === 0 ? L('gratuit','free') : (typeof fmtMiel === 'function' ? E(fmtMiel(prochain.miel)) : prochain.miel) + ' ' + L('miel','honey')}
            <button class="btn btn-ghost btn-mini" data-calcul="${E(prochain.nom)}">${L('Ingrédients','Ingredients')}</button></span>` : `<span class="pg-next">${L('Tout est coché 🎉','All ticked 🎉')}</span>`}</div>
        <div class="pg-cases">${l.map(o => `<label class="pg-case"><input type="checkbox" data-pg="equip" data-id="${E(o.nom)}" ${P.equip[o.nom] ? 'checked' : ''}>${E(o.nom)}</label>`).join('')}</div></div>`;
    }).join('');

    h += `<h4 class="pg-h">🐝 ${L('Types d\'abeilles découverts','Bee types discovered')} <small>${nbA}/${totA}</small></h4>
      <p class="hint" style="margin:.2rem 0 .6rem">${L('Certains déblocages en dépendent (le Field Booster demande 20 types).','Some unlocks depend on it (the Field Booster needs 20 types).')}</p>
      <div class="pg-abeilles">${(typeof ABEILLES !== 'undefined' ? ABEILLES : []).map(b => `<label class="pg-ab ${P.abeilles[b.nom] ? 'ok' : ''}" title="${E(b.nom)}">
        <input type="checkbox" data-pg="abeilles" data-id="${E(b.nom)}" ${P.abeilles[b.nom] ? 'checked' : ''}>
        <img src="${typeof imgSrc === 'function' ? imgSrc('bees', b) : ''}" alt="" loading="lazy" onerror="this.remove()"><span>${E(b.nom)}</span></label>`).join('')}</div>`;
    return h;
  }

  function rendreQuetes(){
    return `<p class="hint" style="margin-top:0">${L('Où trouver chaque ours, ce qu\'il demande et ce qu\'il donne. Note ton avancement : il compte dans ta progression.','Where to find each bear, what they ask and what they give. Track your progress: it counts towards your overall progress.')}</p>
    <div class="pg-ours">${OURS.map(o => `<article class="pg-o">
      <div class="pg-o-tete"><h4>${E(o.nom)}</h4><span class="pg-badge">${o.abeilles ? o.abeilles + ' ' + L('abeilles','bees') : L('Dès le début','From the start')}</span></div>
      <dl><dt>${L('Où','Where')}</dt><dd>${E(L(...o.ou))}</dd><dt>${L('Demande','Asks for')}</dt><dd>${E(L(...o.quoi))}</dd><dt>${L('Donne','Gives')}</dt><dd>${E(L(...o.gains))}</dd></dl>
      <div class="pg-chaines">${o.chaines.map(([id, nom, tot]) => {
        const v = +P.quetes[id] || 0;
        return `<label class="pg-ch"><span>${E(nom === 'Quêtes faites' ? L('Quêtes faites','Quests done') : nom === 'Quêtes' ? L('Quêtes','Quests') : nom === 'Quêtes principales' ? L('Quêtes principales','Main quests') : nom === 'Réparé (4 Drives)' ? L('Réparé (4 Drives)','Repaired (4 Drives)') : nom)}</span>
          <input type="number" min="0" ${tot ? `max="${tot}"` : ''} value="${v}" data-pg="quetes" data-id="${id}" aria-label="${E(o.nom + ' ' + nom)}">${tot ? `<small>/ ${tot}</small>` : ''}</label>`; }).join('')}</div>
      <p class="pg-src">${L('Source : ','Source: ')}${E(/^wiki/.test(o.src) ? L(o.src, 'Bee Swarm Simulator wiki (Fandom)') : o.src)}</p></article>`).join('')}</div>`;
  }

  function rendreRoutine(){
    const r = routineDuJour();
    const tout = ROUTINE.flatMap(g => g[2]); const nb = tout.filter(x => r[x[0]]).length;
    return `<p class="hint" style="margin-top:0">${L('Ce qui revient régulièrement en jeu. Coche au fur et à mesure : la liste se remet à zéro chaque jour. Les durées indiquent tous les combien c\'est disponible.','What comes back regularly in game. Tick as you go: the list resets every day. Durations show how often it is available.')}</p>
      <div class="pg-resume" style="grid-template-columns:1fr"><div><span>${L('Fait aujourd\'hui','Done today')}</span><b>${nb}/${tout.length}</b><div class="pg-jauge"><i style="width:${Math.round(nb / tout.length * 100)}%"></i></div></div></div>
      ${ROUTINE.map(([fr, en, l]) => `<h4 class="pg-h">${E(L(fr, en))}</h4><div class="pg-routine">${l.map(([id, nom, cd, dfr, den]) =>
        `<label class="pg-r ${r[id] ? 'ok' : ''}"><input type="checkbox" data-pg="routine" data-id="${id}" ${r[id] ? 'checked' : ''}>
          <span class="pg-r-nom">${E(Array.isArray(nom) ? L(...nom) : nom)}</span><span class="pg-r-cd">${L('toutes les','every')} ${E(window.LANG === 'en' ? cd.replace('jours','days') : cd)}</span><span class="pg-r-d">${E(L(dfr, den))}</span></label>`).join('')}</div>`).join('')}
      <p class="pg-src">${L('Sources : wiki Bee Swarm Simulator (Fandom) et Ruche & Outils.','Sources: Bee Swarm Simulator wiki (Fandom) and Ruche & Outils.')}</p>`;
  }

  /* ---------- interactions ---------- */
  document.addEventListener('change', e => {
    const el = e.target; if(!el.dataset || !el.dataset.pg) return;
    const k = el.dataset.pg, id = el.dataset.id;
    if(k === 'quetes'){ const max = el.max ? +el.max : Infinity; P.quetes[id] = Math.max(0, Math.min(max, Math.round(+el.value || 0))); }
    else if(k === 'routine'){ routineDuJour()[id] = el.checked; }
    else { P[k][id] = el.checked; if(!el.checked) delete P[k][id]; }
    garder(); rendre();
    if(typeof Nuage !== 'undefined' && Nuage.sauverMaintenant) Nuage.sauverMaintenant();
  });
  document.addEventListener('click', e => {
    const o = e.target.closest('#pg-onglets [data-o]');
    if(o){ onglet = o.dataset.o; rendre(); return; }
    const c = e.target.closest('[data-calcul]');
    if(c && typeof PANIER !== 'undefined'){
      const nom = c.dataset.calcul; const l = PANIER.find(x => x.nom === nom);
      if(l) l.qte += 1; else PANIER.push({ nom, qte:1 });
      ouvrirRubrique('outils', 'ingredients');
      if(typeof renderPanier === 'function') renderPanier();
      if(typeof renderCourses === 'function') renderCourses();
    }
  });

  /* sauvegarde avec le compte du site */
  if(typeof Nuage !== 'undefined' && Nuage.emplacement){
    Nuage.emplacement({ cle:'progression', lire: () => P, ecrire: v => { if(v && typeof v === 'object'){ P = normal(v); garder(); rendre(); } } });
    /* les Hive Combos cochés « découverts » suivent aussi le compte */
    Nuage.emplacement({ cle:'combos-decouverts',
      lire: () => { try{ return JSON.parse(localStorage.getItem('hubbss-combos-decouverts') || '[]'); }catch(e){ return []; } },
      ecrire: v => { if(Array.isArray(v)){ try{ localStorage.setItem('hubbss-combos-decouverts', JSON.stringify(v)); }catch(e){} if(typeof renderCombosPage === 'function') renderCombosPage(); } } });
  }

  window.initProgression = rendre;
})();
