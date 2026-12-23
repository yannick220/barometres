/* Les baromètres. Le geste d'abord : on tire une carte, on la lance dans une zone, la zone s'ouvre et la goutte va se poser.
   Le mouvement ne juge pas : ni confettis ni fanfare, le même son que le classement soit bon ou non. */
(()=>{
const {$,$$,esc,clamp,Spring,calm,snd,buzz,icon,from,gulp,shake,app,stage,rect}=K,B=window.BARO;
const root=document.documentElement,droit=matchMedia('(max-aspect-ratio:11/10)');
const ZN0={vert:'Respect',jaune:'Vigilance',rouge:'Danger'};let ZN=ZN0;const ZS=['vert','jaune','rouge'],rang={vert:0,jaune:1,rouge:2};
const coul=k=>B[k].couleur||`var(--${k})`,teinte=(el,k)=>{if(B[k].couleur){el.dataset.b='perso';el.style.setProperty('--accent',B[k].couleur)}else{el.dataset.b=k;el.style.removeProperty('--accent')}};
const trait=p=>`<svg class="ic fl" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC={vert:trait('<path d="M20.8 5.6a5.1 5.1 0 0 0-7.2 0L12 7.2l-1.6-1.6a5.1 5.1 0 0 0-7.2 7.2L12 21l8.8-8.2a5.1 5.1 0 0 0 0-7.2Z"/>'),
  jaune:trait('<path d="M10.3 3.5a2 2 0 0 1 3.4 0l8.1 14a2 2 0 0 1-1.7 3H3.9a2 2 0 0 1-1.7-3z"/><path d="M12 9v4.5M12 17.2v.1"/>'),
  rouge:trait('<path d="M8.4 2.5h7.2l5.9 5.9v7.2l-5.9 5.9H8.4l-5.9-5.9V8.4z"/><path d="M12 7v6M12 16.8v.1"/>'),
  oeil:trait('<path d="M2.3 12s3.5-6.5 9.7-6.5 9.7 6.5 9.7 6.5-3.5 6.5-9.7 6.5S2.3 12 2.3 12Z"/><circle cx="12" cy="12" r="3"/>'),
  refaire:trait('<path d="M3.5 11a8.7 8.7 0 1 1 2.6 6.3"/><path d="M3.5 4.5V11H10"/>'),ok:trait('<path d="m4.5 12.5 5 5 10-11"/>')};
/* le cadran : trois arcs et une aiguille */
const arc=(a,b)=>{const p=t=>{const r=(t-180)*Math.PI/180;return`${(120+94*Math.cos(r)).toFixed(1)} ${(118+94*Math.sin(r)).toFixed(1)}`};return`M${p(a)}A94 94 0 0 1 ${p(b)}`};
const CAD=`<svg class="cad" viewBox="0 0 240 136" aria-hidden="true"><path class="a1" d="${arc(0,42)}"/><path class="a2" d="${arc(69,111)}"/><path class="a3" d="${arc(138,180)}"/><g class="ai" transform="rotate(0 120 118)"><path stroke="none" style="stroke:none;fill:#fff" d="M112 118 L117 44 a3 3 0 0 1 6 0 L128 118z"/><circle cx="120" cy="118" r="16"/></g></svg>`;
const aiguille=(svg,a=0,o={})=>{const g=$('.ai',svg);return new Spring(a,x=>g.setAttribute('transform',`rotate(${x.toFixed(2)} 120 118)`),{k:120,z:.32,eps:.05,...o})};

let S=null; /* partie en cours */
const plein=()=>document.fullscreenElement||document.webkitFullscreenElement;
const bascule=()=>{snd.pop();if(plein())return(document.exitFullscreen||document.webkitExitFullscreen).call(document);const f=root.requestFullscreen||root.webkitRequestFullscreen;if(f)Promise.resolve(f.call(root)).catch(()=>K.toast('Plein écran indisponible ici','x'));else K.toast('Plein écran indisponible ici','x')};
document.addEventListener('fullscreenchange',()=>$$('[data-plein]').forEach(b=>{b.classList.toggle('on',!!plein());b.setAttribute('aria-pressed',!!plein());b.setAttribute('aria-label',plein()?'Quitter le plein écran':'Plein écran')}));
const outils=()=>`<button class="rnd press" data-plein aria-pressed="${!!plein()}" aria-label="Plein écran">${icon('grand')}</button><button class="rnd press" data-reg aria-label="Réglages">${icon('gear')}</button>`;
const brancher=r=>{$('[data-plein]',r).onclick=bascule;$('[data-reg]',r).onclick=()=>{snd.pop();K.sheet('<h2 data-in>Réglages</h2>',{init:el=>{K.settings($('.sheet-in',el));const b=document.createElement('div');b.className='duo';b.style.marginTop='18px';b.innerHTML=`<button class="btn press" id="rp">${plein()?'Quitter':'Plein écran'}</button>${S?'<button class="btn press" id="rr">Recommencer</button>':''}`;$('.sheet-in',el).append(b);$('#rp',el).onclick=()=>{bascule();K.closeAll()};const x=$('#rr',el);if(x)x.onclick=()=>{K.closeAll();setTimeout(recommencer,300)}}})}};

/* ---------- Accueil ---------- */
let vie=0,pouls=0,regard=null;
function accueil(entree=true){
  S=null;delete stage().dataset.b;stage().style.removeProperty('--accent');clearInterval(vie);
  const mots=['Les','baromètres'];
  stage().innerHTML=`<main class="home"><header class="hh"><h1 aria-label="Les baromètres">${mots.map(m=>`<span aria-hidden="true">${[...m].map(c=>`<i>${c}</i>`).join('')}</span>`).join('')}</h1>
  <p data-in>Trois regards sur le respect, l’égalité et les relations, à partir de baromètres de référence conçus par des institutions, des associations et des spécialistes engagés dans la prévention. Choisis un outil pour explorer ces situations et en débattre.</p><div class="tls">${outils()}</div></header>
  <div class="tuiles">${Object.entries(B).map(([k,b])=>`<div class="tuile" data-k="${k}" style="--c:${coul(k)}">${CAD}<div class="bas"><b>${esc(b.nom)}</b><small>${esc(b.note)}</small>${b.source?b.lien?`<a href="${esc(b.lien)}" target="_blank" rel="noopener noreferrer">Source : ${esc(b.source)}</a>`:`<span>Source : ${esc(b.source)}</span>`:''}</div><button class="go" aria-label="${esc(b.nom)}. ${esc(b.note)}"></button>${b.perso?`<div class="coin"><em>${b.recu?'Reçu':b.partage?'Partagé':'Privé'}</em><button class="rnd press" data-mod="${k}" aria-label="Modifier ${esc(b.nom)}">${icon('pen')}</button></div>`:''}</div>`).join('')}<button class="plus press big" data-plus><i>${icon('plus')}</i><b>Crée le tien</b></button></div>
  <footer class="hf"><span>Un support collectif de réflexion</span><span>Conçu pour échanger, pas pour juger</span></footer></main>`;
  brancher(stage());
  $('[data-plus]').onclick=e=>window.ATELIER.nouveau();$$('[data-mod]').forEach(b=>b.onclick=()=>window.ATELIER.editer(b.dataset.mod));if(Object.keys(B).length>3)$('.tuiles').classList.add('defile');
  const T=$$('.tuile'),A=T.map((t,i)=>aiguille($('.cad',t),-88));
  /* les trois aiguilles suivent la souris ; sans souris, elles cherchent leur équilibre */
  let vu=0;const cap=i=>{const g=$('.cad',T[i]).getBoundingClientRect();return[g.left+g.width/2,g.top+g.height*.87]};
  regard=e=>{if(e.pointerType==='touch'||!T[0].isConnected)return;vu=performance.now();T.forEach((t,i)=>{const[x,y]=cap(i);A[i].to(clamp(Math.atan2(e.clientX-x,Math.max(12,y-e.clientY))*180/Math.PI,-84,84),{k:90,z:.38})})};
  const erre=()=>{if(document.hidden||K.sheets.length||performance.now()-vu<2600)return;const i=Math.random()*T.length|0;A[i].to(Math.random()*130-65,{k:38,z:.3})};
  setTimeout(()=>A.forEach((a,i)=>setTimeout(()=>a.to([-34,8,42][i%3],{k:70,z:.26}),i*110)),entree?260:60);
  if(!calm())vie=setInterval(erre,1300);
  T.forEach((t,i)=>$('.go',t).onclick=()=>lancer(t.dataset.k,t,A[i]));
  if(entree){$$('h1 i').forEach((e,i)=>from(e,{transform:`translateY(90px) rotate(${i%2?26:-26}deg) scale(.6)`},{delay:60+i*38,ease:K.POP}));K.enter(stage(),160);
    T.forEach((t,i)=>from(t,{transform:`translateY(${innerHeight*.6}px) rotate(${[-5,0,5][i%3]}deg)`},{delay:120+i*90}));from($('.plus'),{transform:'scale(0) rotate(-60deg)'},{delay:480,ease:K.POP})}
  /* touche le titre : les lettres sautent */
  $('h1').onclick=()=>$$('h1 i').forEach((e,i)=>setTimeout(()=>gulp(e,.3),i*32));
}
addEventListener('pointermove',e=>regard&&regard(e),{passive:true});

/* une nappe de couleur : la tuile emplit l'écran, puis devient la pioche */
const pos=r=>({left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'}),tout=()=>({x:0,y:0,w:app().offsetWidth,h:app().offsetHeight});
const rayon=()=>getComputedStyle($('.home,.jeu')).getPropertyValue('--ra').trim();
const arr=()=>{const d=document.createElement('i');d.style.cssText='position:absolute;border-radius:var(--ra)';stage().append(d);const r=getComputedStyle(d).borderTopLeftRadius;d.remove();return r};
function nappe(k,r){const f=document.createElement('div');f.className='flot';f.style.setProperty('--c',coul(k));Object.assign(f.style,pos(r),{borderRadius:arr()});f.innerHTML=CAD;app().append(f);
  f.va=(r2,rad,d,e)=>new Promise(ok=>{const g=getComputedStyle(f),a={left:g.left,top:g.top,width:g.width,height:g.height,borderRadius:g.borderRadius},b={...pos(r2),borderRadius:rad};Object.assign(f.style,b);if(calm())return ok();f.animate([a,b],{duration:d,easing:e}).onfinish=ok});return f}
let pris=false;
async function lancer(k,t,a){if(pris)return;pris=true;clearInterval(vie);regard=null;snd.pop();buzz(8);
  const f=nappe(k,rect(t)),n=aiguille($('.cad',f),a.x);n.to(84,{k:90,z:.45});t.style.visibility='hidden';
  await f.va(tout(),'0px',460,'cubic-bezier(.6,0,.1,1)');
  jeu(k);const c=$('.carte');c.style.visibility='hidden';n.to(0,{k:150,z:.28});snd.drop();
  entreeJeu();await f.va(rect($('.tas')),arr(),520,'cubic-bezier(.3,1.25,.4,1)');
  c.style.visibility='';f.remove();pris=false;c.focus({preventScroll:true})}
async function rentrer(){if(pris||!S)return;pris=true;const k=S.k,d=S.revue?$('[data-maison]'):$('.tas');snd.pop();S.mort=true;
  const f=nappe(k,rect(d)),n=aiguille($('.cad',f),0);n.to(-84,{k:90,z:.5});
  await f.va(tout(),'0px',400,'cubic-bezier(.6,0,.1,1)');accueil(false);const t=$(`.tuile[data-k=${k}]`);t.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  $$('.tuile').forEach(x=>x!==t&&from(x,{transform:'scale(.7)'},{delay:80}));
  await f.va(rect(t),arr(),480,'cubic-bezier(.3,1.2,.4,1)');f.remove();pris=false;$('.go',t).focus({preventScroll:true})}
K.onBack=()=>{if(!S)return false;S.revue?revue(false):rentrer();return true};

/* ---------- Partie ---------- */
const zoneDe=n=>n<=S.b.vert?'vert':n<=S.b.jaune?'jaune':'rouge';
const melange=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function jeu(k){const b=B[k],N=b.cartes.length;clearInterval(vie);ZN=b.zones||ZN0;
  S={k,b,N,ordre:melange(N),i:0,faits:[],etat:'dos',revue:false,filtre:'tous'};teinte(stage(),k);
  stage().innerHTML=`<main class="jeu"><header class="jh"><button class="rnd press" data-maison aria-label="Retour à l’accueil">${icon('home')}</button><h1>${esc(b.nom)}</h1>
    <button class="rnd press" data-oeil aria-label="Revoir les cartes jouées" aria-pressed="false">${IC.oeil}</button><button class="rnd press" data-refaire aria-label="Recommencer">${IC.refaire}</button>${outils()}</header>
   <section class="plateau"><div class="pioche"><div class="tas"><i class="t2"></i><i class="t1"></i></div></div>
    <div class="zones">${ZS.map((z,i)=>`<button class="zone" data-z="${z}" aria-label="Classer dans ${ZN[z]}"><span class="zt">${IC[z]}<b>${esc(ZN[z])}</b></span></button>`).join('')}</div></section>
   <div class="filtres" role="group" aria-label="Filtrer les cartes jouées"></div>
   <section class="baro" aria-label="Baromètre"><div class="bl"><span></span><span></span></div><div class="ech">${b.cartes.map((_,i)=>`<i style="--i:${i}" data-n="${i+1}">${i+1}</i>`).join('')}<div class="gou" aria-hidden="true"></div></div>
    <div class="leg" style="grid-template-columns:${b.vert}fr ${b.jaune-b.vert}fr ${N-b.jaune}fr">${ZS.map((z,i)=>`<span><b>${esc(ZN[z])}</b>${b.zones?'':['Profite','Dis stop !','Demande de l’aide'][i]}</span>`).join('')}</div></section>
   <section class="pan" aria-label="Explication"></section>
   <footer class="pied"><span>${b.perso?esc(b.aide):b.aide}</span>${b.lien?`<a href="${esc(b.lien)}" target="_blank" rel="noopener noreferrer">Source : ${esc(b.source)}</a>`:b.source?`<span>Source : ${esc(b.source)}</span>`:''}</footer><div class="vh" aria-live="polite"></div></main>`;
  brancher(stage());$('[data-maison]').onclick=rentrer;$('[data-oeil]').onclick=()=>{snd.pop();if(!S.faits.length){shake($('[data-oeil]'));K.toast('Classe d’abord une carte',"card");return}revue(!S.revue)};
  $('[data-refaire]').onclick=recommencer;
  /* zones : largeur et échelle à ressort */
  S.Z=$$('.zone').map((el,i)=>{const z={el,z:ZS[i],f:new Spring(1,x=>el.style.flexGrow=Math.max(.02,x),{k:150,z:.66,eps:.002}),s:new Spring(1,x=>el.style.transform=x===1?'':`scale(${x.toFixed(4)})`,{k:300,z:.42,eps:.001})};el.onclick=()=>S.etat==='face'&&classer(z);return z});
  jauge();nouvelle();tas();etiquette();ajuste()}
function recommencer(){const k=S.k;snd.pop();K.sheet(`<h2 data-in style="font-size:25px;margin-bottom:10px">Veux-tu recommencer ?</h2><p data-in style="color:var(--mute);line-height:1.45;margin-bottom:22px">Les cartes déjà explorées ne seront plus conservées.</p><div class="duo" data-in><button class="btn press" id="no">Annuler</button><button class="btn pri press" id="ok">Recommencer</button></div>`,{init(el,s){$('#no',el).onclick=()=>s.close();$('#ok',el).onclick=()=>{s.close();setTimeout(()=>{jeu(k);entreeJeu();tombe()},calm()?0:240)}}})}
/* le titre rétrécit plutôt que d'être coupé */
function ajuste(){const h=$('.jh h1');if(!h)return;h.style.fontSize='';let f=parseFloat(getComputedStyle(h).fontSize);while(h.scrollWidth>h.clientWidth+1&&f>13)h.style.fontSize=(f-=1)+'px'}
function entreeJeu(){from($('.jh'),{transform:'translateY(-120%)'},{delay:120});S.Z.forEach((z,i)=>from(z.el,{transform:`translate${droit.matches?'Y':'X'}(70vw) rotate(6deg)`},{delay:110+i*70}));
  $$('.ech i').forEach((e,i)=>from(e,{transform:'translateY(260%)'},{delay:200+i*16,ease:K.POP}));from($('.pied'),{transform:'translateY(60px)'},{delay:380})}
const tombe=()=>from($('.tas'),{transform:'translateY(-90vh) rotate(-12deg)'},{delay:60});
const tas=()=>{const r=S.N-S.i-(S.etat==='rep'?1:0);$('.tas').dataset.n=Math.max(0,Math.min(3,r)-(r<3?1:0))};
const etiquette=()=>{const[a,b]=$$('.bl span'),n=S.faits.length;if(S.revue){const v=S.faits.filter(visible).length;a.textContent=v?'Glisse le long du baromètre pour revoir une carte':'Aucune carte avec ce filtre';b.textContent=`${v} sur ${n}`}
  else{a.textContent=`${S.N} repères`;b.textContent=n?`${n} carte${n>1?'s':''} classée${n>1?'s':''} sur ${S.N}`:'Tire la première carte'}
  const o=$('[data-oeil]');let p=$('.pip',o);if(n&&!S.revue){if(!p){p=document.createElement('em');p.className='pip';p.style.fontStyle='normal';o.append(p)}if(p.textContent!=n){p.textContent=n;gulp(p,.5)}}else if(p)p.remove()};

/* la carte : position, rotation, échelle et retournement ont chacun leur ressort */
function nouvelle(){const old=$('.carte');old&&old.remove();const fin=S.i>=S.N,el=document.createElement('div');el.className='carte';el.tabIndex=0;el.setAttribute('role','button');
  const L=fin?'':S.b.cartes[S.ordre[S.i]][0];
  el.innerHTML=`<div class="face recto">${fin?'':`<small>${esc(S.b.tag)}<em>${S.i+1} / ${S.N}</em></small><strong>${esc(L)}</strong><span>Glisse la carte dans une zone</span>`}</div><div class="face dos">${fin?`<div class="oeil">${IC.oeil}</div><b>Dernière carte classée</b><p>Découvre le ${S.b.plain} complet</p>`:`${CAD}<b>Tire une carte</b>`}</div>`;
  $('.tas').append(el);el.setAttribute('aria-label',fin?`Voir le ${S.b.plain} complet`:'Tirer une carte');
  const p={x:0,y:0,r:0,s:1,f:180,tx:0,ty:0},C={el,fin,sp:{}};
  const draw=()=>{const h=Math.sin(clamp(1-p.f/180,0,1)*Math.PI);el.style.transform=`translate3d(${p.x.toFixed(1)}px,${(p.y-h*el.offsetHeight*.16).toFixed(1)}px,${(h*60).toFixed(1)}px) rotate(${(p.r+h*4).toFixed(2)}deg) rotateX(${p.tx.toFixed(2)}deg) rotateY(${(p.f+p.ty).toFixed(2)}deg) scale(${Math.max(0,p.s).toFixed(4)})`};
  for(const n in p)C.sp[n]=new Spring(p[n],v=>{p[n]=v;draw()},{k:260,z:n==='r'?.4:.62,eps:n==='s'?.002:.1});
  C.to=(t,o)=>{for(const n in t)C.sp[n].to(t[n],o)};C.set=t=>{for(const n in t)C.sp[n].set(t[n])};draw();S.C=C;gestes(C);
  if(!fin){const a=aiguille($('.cad',el),0);if(!calm())pouls=(clearInterval(pouls),setInterval(()=>{if(!el.isConnected)return clearInterval(pouls);if(S&&S.etat!=='face'&&!document.hidden&&!S.revue)a.to(Math.random()*70-35,{k:60,z:.25})},1900))}}
function tirer(){const C=S.C;if(S.etat==='face')return;if(C.fin)return revue(true);
  if(S.etat==='rep')ranger();S.etat='face';snd.pop();buzz(8);C.to({f:0,x:0,y:0,r:0,s:1},{k:105,z:.6});C.el.setAttribute('aria-label',`${S.b.tag} ${S.b.cartes[S.ordre[S.i]][0]}. Touches 1, 2 et 3 pour classer.`);tas();
  S.Z.forEach((z,i)=>setTimeout(()=>{if(S&&S.etat==='face')gulp($('.zt .ic',z.el),.22)},320+i*70))}
const dans=(x,y)=>S.Z.find(z=>{const r=z.el.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom});
function gestes(C){let d=null;const el=C.el;
  el.addEventListener('pointerdown',e=>{if(e.button||pris)return;d={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,vx:0,vy:0,t:performance.now(),m:0};try{el.setPointerCapture(e.pointerId)}catch(_){}});
  el.addEventListener('pointermove',e=>{
    if(!d){if(e.pointerType!=='touch'&&!pris){const r=$('.tas').getBoundingClientRect();C.to({tx:-(e.clientY-r.top-r.height/2)/r.height*14,ty:(e.clientX-r.left-r.width/2)/r.width*18},{k:120,z:.5})}return}
    const n=performance.now(),dt=Math.max(1,n-d.t),dx=e.clientX-d.x,dy=e.clientY-d.y;d.vx=d.vx*.6+.4*(e.clientX-d.lx)/dt;d.vy=d.vy*.6+.4*(e.clientY-d.ly)/dt;d.lx=e.clientX;d.ly=e.clientY;d.t=n;d.m=Math.max(d.m,Math.hypot(dx,dy));if(d.m<7)return;
    if(S.etat==='face'){C.to({x:dx,y:dy},{k:900,z:.8});C.to({r:clamp(d.vx*13,-20,20),tx:0,ty:clamp(d.vx*12,-24,24)},{k:200,z:.5});
      let near=0,h=null;for(const z of S.Z){const r=z.el.getBoundingClientRect(),q=Math.hypot(Math.max(r.left-e.clientX,0,e.clientX-r.right),Math.max(r.top-e.clientY,0,e.clientY-r.bottom)),c=clamp(1-q/Math.max(120,innerWidth*.16),0,1);near=Math.max(near,c);if(!q)h=z;z.s.to(1+c*.025+(q?0:.035));z.f.to(1+c*.16+(q?0:.12))}
      C.sp.s.to(1-near*.46,{k:240,z:.6});if(h!==S.vise){S.vise=h;if(h){buzz(6);K.note(420,0,.07,'sine',.05);gulp($('.zt .ic',h.el),.3)}}}
    else if(!C.fin){const p=clamp(Math.hypot(dx,dy)/190,0,.62);d.p=p;C.to({f:180-180*p,x:dx*.25,y:dy*.25},{k:600,z:.8})}});
  const fin=ok=>e=>{if(!d)return;const a=d;d=null;C.to({tx:0,ty:0});if(performance.now()-a.t>80)a.vx=a.vy=0;const tap=a.m<7;
    if(S.etat==='face'){S.vise=null;const z=ok&&!tap?dans(a.lx,a.ly)||dans(a.lx+a.vx*170,a.ly+a.vy*170):null;if(z)return classer(z);S.Z.forEach(z=>{z.s.to(1);z.f.to(1)});C.to({x:0,y:0,r:0,s:1},{k:230,z:.5});if(tap&&ok)S.Z.forEach((z,i)=>setTimeout(()=>gulp($('.zt',z.el),.12),i*70));return}
    if(ok&&(tap||a.p>.3||C.fin))tirer();else C.to({f:180,x:0,y:0})};
  el.addEventListener('pointerup',fin(true));el.addEventListener('pointercancel',fin(false));el.addEventListener('pointerleave',()=>d||C.to({tx:0,ty:0}));
  el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&S.etat!=='face'){e.preventDefault();e.stopPropagation();tirer()}})}

function classer(z){if(S.etat!=='face')return;S.etat='vol';const P=S,C=S.C,t=$('.tas').getBoundingClientRect(),r=z.el.getBoundingClientRect();
  C.to({x:r.left+r.width/2-t.left-t.width/2,y:r.top+r.height/2-t.top-t.height/2},{k:190,z:.86});C.to({s:.12,r:z.z==='vert'?-14:16},{k:120,z:1});
  C.el.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:calm()?1:330,fill:'forwards'});
  setTimeout(()=>{if(P!==S||P.mort)return;z.s.kick(2.4);z.s.to(1,{k:260,z:.3});snd.drop();buzz(14);gulp($('.zt .ic',z.el),.4);setTimeout(()=>P===S&&!P.mort&&reponse(z.z),calm()?0:190)},calm()?0:290)}

const texte=(r)=>{const[t,e]=S.b.cartes[r.n-1];return`<div class="txt"><div class="ver">${r.ok?`<span>${IC.ok}Bon classement : ${esc(ZN[r.ref])}</span>`:`<span class="c">Ton choix : ${esc(ZN[r.choix])}</span><span>Référence : ${esc(ZN[r.ref])}</span>`}</div><h2>${esc(t)}</h2>${e?`<p>${esc(e)}</p>`:''}</div>`};
/* réduit le texte jusqu'à ce qu'il tienne dans la place finale */
function tient(el,h){let k=1;const x=$('.txt',el);if(!x)return;x.style.setProperty('--k',1);const c=getComputedStyle(x),av=h-parseFloat(c.paddingTop)*2,H=()=>[...x.children].reduce((s,e)=>s+e.offsetHeight,0)+parseFloat(getComputedStyle(x).rowGap)*2;while(H()>av&&k>.3){k-=.05;x.style.setProperty('--k',k.toFixed(2))}}
function mesure(){const z=$('.zones'),g=parseFloat(getComputedStyle(z).gap),u=droit.matches,W=z.offsetWidth,F=u?48:Math.max(76,W*.135);if(!u)return{F,ow:W-2*F-2*g,oh:z.offsetHeight};
  const p=$('.plateau').offsetHeight,zh=p-108-12;return{F,ow:W,oh:zh-2*F-2*g}}
function reponse(choix){const n=S.ordre[S.i]+1,ref=zoneDe(n),r={n,choix,ref,ok:choix===ref};S.faits.push(r);S.etat='rep';S.dernier=r;$('.jeu').classList.add('rep');
  S.i++;nouvelle();S.i--;tas();const C=S.C;C.set({y:$('.tas').offsetHeight*.5,s:.8});C.to({y:0,s:1},{k:170,z:.55});
  ouvrir(r);poser(r);etiquette();$('.vh').textContent=`${r.ok?'Bon classement':'Ton choix : '+ZN[choix]+'. Référence'} : ${ZN[ref]}. Repère ${n} sur ${S.N}. ${S.b.cartes[n-1][1]}`}
function ouvrir(r){const m=mesure();S.Z.forEach(z=>{const o=z.z===r.ref;z.el.disabled=true;z.el.classList.toggle('ouv',o);z.el.classList.toggle('fer',!o);z.f.to(o?m.ow/m.F:1,{k:95,z:.68});z.s.to(1);
    if(!o&&z.z===r.choix){const e=document.createElement('em');e.textContent='Ton choix';$('.zt',z.el).append(e);from(e,{transform:'scale(0) rotate(-20deg)'},{delay:200,ease:K.POP})}
    if(o){z.el.style.setProperty('--ow',m.ow+'px');z.el.style.setProperty('--oh',m.oh+'px');z.el.insertAdjacentHTML('beforeend',texte(r));tient(z.el,m.oh);$$('.txt>*',z.el).forEach((e,i)=>from(e,{transform:`translate${droit.matches?'Y':'X'}(60px)`},{delay:230+i*85}))}})}
function ranger(){$('.jeu').classList.remove('rep');S.i++;S.Z.forEach(z=>{const t=$('.txt',z.el);if(t){if(calm())t.remove();else t.animate([{opacity:1},{opacity:0}],{duration:130,fill:'forwards'}).onfinish=()=>t.remove()}const e=$('.zt em',z.el);e&&e.remove();z.el.disabled=false;z.el.classList.remove('ouv','fer');z.f.to(1,{k:120,z:.6})});
  const J=S.J;J.g.to(0,{k:200,z:.8});J.a.to(0,{k:140,z:.7});J.cible=0;$('.baro').classList.remove('vif');$$('.ech i').forEach(e=>delete e.dataset.c);etiquette()}

/* ---------- Le baromètre ---------- */
/* les repères se soulèvent au passage de la goutte, qui penche avec la vitesse */
function jauge(){const c=$$('.ech i'),g=$('.gou'),J=S.J={c,g:null,cible:0,x:.5,b:c.map(()=>.64)};let der=0;
  const h=()=>{for(let i=0;i<c.length;i++){const d=i+.5-J.x,a=J.a?J.a.x:0;c[i].style.height=clamp((J.b[i]+(1-J.b[i])*a*Math.exp(-d*d/2.2))*100,8,125).toFixed(1)+'%'}};
  const p=()=>{const w=$('.ech').offsetWidth/c.length,s=J.g?J.g.x:0;g.style.transform=`translateX(${(J.x*w).toFixed(1)}px) rotate(${clamp(-J.p.v*2.1,-38,38).toFixed(1)}deg) scale(${Math.max(0,s).toFixed(3)})`;g.style.opacity=clamp(s*2,0,1)};
  J.a=new Spring(0,h,{eps:.002});J.g=new Spring(0,()=>J.p&&p(),{eps:.002});
  J.p=new Spring(.5,x=>{J.x=x;h();p();const i=clamp(Math.floor(x)+1,1,c.length);if(i!==der){der=i;if(J.cible){g.textContent=i;if(!S.revue)K.note(260+i*16,0,.05,'sine',.03)}}},{k:44,z:.7,eps:.004});J.h=h;J.p.cb(.5)}
function poser(r){const J=S.J,P=S;J.cible=r.n;$('.baro').classList.add('vif');$('.gou').textContent=clamp(Math.floor(J.x)+1,1,S.N);J.g.to(1,{k:300,z:.45});J.a.to(1,{k:150,z:.5});
  J.p.to(r.n-.5,{k:44,z:.66});const n=r.n;setTimeout(()=>{if(P!==S||J.cible!==n||S.revue)return;J.c[n-1].dataset.c=r.ref;buzz(10)},calm()?0:520)}

/* ---------- Consultation ---------- */
const sorte=r=>r.ok?'just':rang[r.choix]<rang[r.ref]?'min':'max',visible=r=>S.filtre==='tous'||S.filtre===sorte(r);
const FL={tous:'Toutes',just:'Justes',min:'Minimisées',max:'Dramatisées'};
function revue(on){if(S.etat==='vol'||S.revue===on)return;const b=$('.baro'),av=rect(b).y;S.revue=on;$('.jeu').classList.toggle('revue',on);const o=$('[data-oeil]');o.classList.toggle('on',on);o.setAttribute('aria-pressed',on);o.setAttribute('aria-label',on?'Revenir à la partie':'Revoir les cartes jouées');
  const J=S.J;from(b,{transform:`translateY(${av-rect(b).y}px)`,opacity:1});
  if(on){S.filtre='tous';filtres();$$('.fil').forEach((f,i)=>{from(f,{transform:'translateY(-60px) scale(.7)'},{delay:i*55,ease:K.POP});K.roll($('b',f),S.faits.filter(r=>i===0||sorte(r)===Object.keys(FL)[i]).length,{delay:120+i*55})});from($('.pan'),{transform:'translateY(120px)'},{delay:140});peindre(true);
    const vu=S.dernier&&S.i<S.N-1&&S.etat==='rep'?S.dernier:null;vu?montrer(vu):repos()}
  else{S.focus=null;J.b.fill(.64);$$('.ech i').forEach(e=>{delete e.dataset.c;e.classList.remove('vu');e.style.transitionDelay=''});J.h();
    if(S.etat==='rep'){poser(S.dernier);remesure()}else{J.cible=0;J.g.to(0);J.a.to(0);b.classList.remove('vif')}from($('.pioche'),{transform:'translateX(-40vw) rotate(-8deg)'});S.Z.forEach((z,i)=>from(z.el,{transform:'translateY(80px)'},{delay:i*60}));etiquette()}}
function filtres(){$('.filtres').innerHTML=Object.keys(FL).map(k=>`<button class="fil press big ${S.filtre===k?'on':''}" data-f="${k}" aria-pressed="${S.filtre===k}"><b>${S.faits.filter(r=>k==='tous'||sorte(r)===k).length}</b>${FL[k]}</button>`).join('');
  $$('.fil').forEach(f=>f.onclick=()=>{S.filtre=f.dataset.f;snd.pop();buzz(5);$$('.fil').forEach(x=>{x.classList.toggle('on',x===f);x.setAttribute('aria-pressed',x===f)});gulp($('b',f),.25);peindre();repos()})}
function peindre(vague){const J=S.J,v=new Map(S.faits.filter(visible).map(r=>[r.n,r]));J.c.forEach((e,i)=>{const n=i+1;e.style.transitionDelay=vague&&!calm()?i*22+'ms':'';e.dataset.c=zoneDe(n);e.classList.toggle('vu',v.has(n));
    const but=v.has(n)?.74:.36,d=J.b[i];if(calm())J.b[i]=but;else setTimeout(()=>{if(S&&S.revue)new Spring(d,x=>{J.b[i]=x;J.h()},{k:240,z:.38,eps:.004}).to(but)},vague?i*22:Math.abs(i-11)*10)});J.h();etiquette()}
function repos(){const J=S.J;S.focus=null;J.cible=0;J.g.to(0);J.a.to(0);$('.baro').classList.remove('vif');const p=$('.pan'),v=S.faits.filter(visible).length;delete p.dataset.z;p.innerHTML=`<div class="txt"><h2>${v?(S.faits.length===S.N?`Les ${S.N} situations sont explorées`:'Cartes explorées'):'Aucune carte ici'}</h2><p>${v?'Choisis un repère en couleur vive pour retrouver ton choix, la référence et l’explication.':'Essaie un autre filtre.'}</p></div>`;tient(p,p.offsetHeight);$$('.txt>*',p).forEach((e,i)=>from(e,{transform:'translateY(40px)'},{delay:i*60}))}
function montrer(r,dir=1){if(S.focus===r)return;S.focus=r;const J=S.J,p=$('.pan');J.cible=r.n;$('.baro').classList.add('vif');$('.gou').textContent=r.n;J.g.to(1,{k:300,z:.45});J.a.to(1,{k:200,z:.5});J.p.to(r.n-.5,{k:210,z:.6});K.note(260+r.n*16,0,.06,'sine',.05);buzz(5);
  p.dataset.z=r.ref;p.innerHTML=texte(r);tient(p,p.offsetHeight);$$('.txt>*',p).forEach((e,i)=>from(e,{transform:`translateX(${dir*60}px)`},{delay:i*45}));$('.vh').textContent=`Repère ${r.n}. ${$('.txt',p).textContent}`}
function viser(x){const e=$('.ech').getBoundingClientRect(),n=(x-e.left)/e.width*S.N+.5,v=S.faits.filter(visible);if(!v.length)return;const r=v.reduce((a,b)=>Math.abs(b.n-n)<Math.abs(a.n-n)?b:a);montrer(r,S.focus&&r.n<S.focus.n?-1:1)}
let frotte=false;
stage().addEventListener('pointerdown',e=>{if(S&&S.revue&&e.target.closest('.ech')){frotte=true;viser(e.clientX)}});
addEventListener('pointermove',e=>frotte&&S&&S.revue&&viser(e.clientX));['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>frotte=false));

/* clavier : 1, 2, 3 pour classer, espace pour tirer, flèches pour parcourir */
addEventListener('keydown',e=>{if(!S||pris||K.sheets.length||e.ctrlKey||e.metaKey||e.altKey)return;
  if(S.revue){const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();const v=S.faits.filter(visible).sort((a,b)=>a.n-b.n);if(!v.length)return;const i=S.focus?v.indexOf(S.focus)+d:d>0?0:v.length-1;v[i]&&montrer(v[i],d);return}
  const i='123'.indexOf(e.key);if(i>=0&&e.key&&S.etat==='face'){e.preventDefault();classer(S.Z[i])}
  else if(e.key===' '&&(S.etat==='dos'||S.etat==='rep')&&!e.target.closest('button,a')){e.preventDefault();tirer()}});
function remesure(){if(!S||S.etat!=='rep'||S.revue)return;const m=mesure(),z=S.Z.find(z=>z.el.classList.contains('ouv'));if(!z)return;z.f.set(m.ow/m.F);z.el.style.setProperty('--ow',m.ow+'px');z.el.style.setProperty('--oh',m.oh+'px');tient(z.el,m.oh)}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{ajuste();if(!S)return;S.J.p.cb(S.J.p.x);remesure();if(S.revue){const p=$('.pan');tient(p,p.offsetHeight)}},120)});

/* ---------- Ouverture ---------- */
addEventListener('load',async()=>{await Promise.race([document.fonts.load('900 76px MA'),K.wait(700)]).catch(()=>{});
  await K.splash('baromètres',{pre:CAD,delay:260,time:1500,init(s){const a=aiguille($('.cad',s),-88);from($('.cad',s),{transform:'scale(.3)'},{ease:K.POP});setTimeout(()=>a.to(80,{k:60,z:.5}),120);setTimeout(()=>a.to(0,{k:110,z:.24}),620)}});accueil();window.ATELIER.recevoir()});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
window.BAROJEU={accueil,ajuste,lancer:k=>{accueil(false);setTimeout(()=>{const t=$(`.tuile[data-k=${k}]`);t.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});$('.go',t).click()},30)},quitter(){clearInterval(vie);regard=null;S=null},outils,brancher,ZS,ZN0,get S(){return S},tirer,classer:i=>classer(S.Z[i]),revue,montrer};
})();
