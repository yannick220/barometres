/* Les baromètres. Le geste d'abord : on tire une carte, on la lance dans une zone, la zone s'ouvre et la goutte va se poser.
   Le mouvement ne juge pas : ni confettis ni fanfare, le même son que le classement soit bon ou non. */
(()=>{
/* le réglage « animations calmes » n'existe plus */
if(K.prefs.calm){K.prefs.calm=false;K.store.set('prefs',K.prefs);document.body.classList.remove('calm')}K.calm();
const {$,$$,esc,clamp,Spring,calm,snd,buzz,icon,from,gulp,shake,app,stage,rect}=K,B=window.BARO;
const root=document.documentElement,droit=matchMedia('(max-aspect-ratio:11/10)');
const ZN0={vert:'Respect',jaune:'Vigilance',rouge:'Danger'};let ZN=ZN0;const ZS=['vert','jaune','rouge'],rang={vert:0,jaune:1,rouge:2};
/* neutre par défaut ; la couleur choisie est gardée sur l'appareil */
const HEX=/^#[0-9a-f]{6}$/i,teintes=(o=>{for(const k in o)if(!HEX.test(o[k]))delete o[k];return o})(K.store.get('couleurs',{})||{});
const rvb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lum=h=>{const[a,b,c]=rvb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*a+.7152*b+.0722*c};
/* le texte reste blanc : une couleur trop claire, choisie avec l'ancien nuancier, est foncée jusqu'à ce qu'il se lise */
const sur=()=>'#fff',lisible=c=>{if(!c)return c;let v=rvb(c),h=c;while(1.05/(lum(h)+.05)<3.2){v=v.map(x=>x*.97);h='#'+v.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('')}return h};
const NUA=[['Rouge','#FE4C45','#E8031A','#B10412','#7E0109'],['Orange','#E36B02','#BA5702','#8E4103','#642B00'],['Jaune','#AF8800','#906F00','#6D5404','#4C3901'],['Vert','#05A441','#018634','#016625','#004718'],['Cyan','#0C9CAE','#047F8F','#07606C','#01434C'],['Bleu','#458BFE','#036AFA','#0050C1','#003689'],['Violet','#9F73FF','#8D46FE','#7603E5','#5201A4'],['Rose','#FE36AD','#DC0091','#A9006E','#77014D'],['Framboise','#FF4671','#E40156','#AF0140','#7D002B']],TON=['vif','soutenu','foncé','profond'];
/* le nuancier : une colonne par teinte, du clair au profond */
function nuancier(val,cb){const el=document.createElement('div');el.className='nua';el.innerHTML=`<div class="rds" role="group" aria-label="Couleurs">${TON.map((t,l)=>NUA.map(n=>`<button type="button" class="press" data-c="${n[l+1]}" style="background:${n[l+1]}" aria-label="${n[0]} ${t}"></button>`).join('')).join('')}</div><button type="button" class="btn sm press" data-c=""><i></i>Neutre</button>`;
  const L=$$('[data-c]',el),vue=c=>L.forEach(b=>{const o=b.dataset.c.toLowerCase()===(c||'').toLowerCase();b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});vue(val);
  L.forEach((b,i)=>b.onclick=()=>{vue(b.dataset.c);snd.pop();buzz(5);const x=i%9,y=i/9|0;if(b.dataset.c&&!calm())L.forEach((o,k)=>{const d=Math.hypot(k%9-x,(k/9|0)-y);if(k<36&&d<3.2)o.animate([{scale:1},{scale:1+.3/(d+1),offset:.4},{scale:1}],{duration:420,delay:d*45,easing:'ease-out'})});cb(b.dataset.c)});
  el.ouvre=()=>L.forEach((b,i)=>from(b,{transform:'scale(0)'},{delay:60+(i%9)*22+(i/9|0)*34,ease:K.POP}));return el}
const choisie=k=>B[k]?lisible((B[k].perso?B[k].couleur:teintes[k])||''):'',coul=k=>choisie(k)||'var(--neutre)';
const teinte=(el,k)=>{const c=choisie(k);if(c){el.dataset.b='perso';el.style.setProperty('--accent',c);el.style.setProperty('--sur',sur(c))}else{delete el.dataset.b;el.style.removeProperty('--accent');el.style.removeProperty('--sur')}};

const trait=p=>`<svg class="ic fl" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC={vert:trait('<path d="M20.8 5.6a5.1 5.1 0 0 0-7.2 0L12 7.2l-1.6-1.6a5.1 5.1 0 0 0-7.2 7.2L12 21l8.8-8.2a5.1 5.1 0 0 0 0-7.2Z"/>'),
  jaune:trait('<path d="M10.3 3.5a2 2 0 0 1 3.4 0l8.1 14a2 2 0 0 1-1.7 3H3.9a2 2 0 0 1-1.7-3z"/><path d="M12 9v4.5M12 17.2v.1"/>'),
  rouge:trait('<path d="M8.4 2.5h7.2l5.9 5.9v7.2l-5.9 5.9H8.4l-5.9-5.9V8.4z"/><path d="M12 7v6M12 16.8v.1"/>'),
  oeil:trait('<path d="M2.3 12s3.5-6.5 9.7-6.5 9.7 6.5 9.7 6.5-3.5 6.5-9.7 6.5S2.3 12 2.3 12Z"/><circle cx="12" cy="12" r="3"/>'),
  plein:trait('<g transform="translate(0 -3)"><path d="M3.500 17.500a8.500 8.500 0 0 1 17 0"/><path d="M12 17.500 15.500 11"/><path d="M3.500 21h17"/></g>'),refaire:trait('<path d="M3.5 11a8.7 8.7 0 1 1 2.6 6.3"/><path d="M3.5 4.5V11H10"/>'),ok:trait('<path d="m4.500 12.500 5 5 10-11"/>'),min:trait('<path d="M12 4.500v15M5.500 13l6.500 6.500 6.500-6.500"/>'),max:trait('<path d="M12 19.500v-15M5.500 11 12 4.500 18.500 11"/>'),x0:trait('<path d="m4.5 12.5 5 5 10-11"/>')};
const FLE=trait('<path d="M4 12h16M13 5l7 7-7 7"/>');
/* le cadran : trois arcs et une aiguille */
const arc=(a,b)=>{const p=t=>{const r=(t-180)*Math.PI/180;return`${(120+94*Math.cos(r)).toFixed(1)} ${(118+94*Math.sin(r)).toFixed(1)}`};return`M${p(a)}A94 94 0 0 1 ${p(b)}`};
const CAD=`<svg class="cad" viewBox="0 0 240 136" aria-hidden="true"><path class="a1" d="${arc(0,42)}"/><path class="a2" d="${arc(69,111)}"/><path class="a3" d="${arc(138,180)}"/><g class="ai" transform="rotate(0 120 118)"><path stroke="none" style="stroke:none;fill:currentColor" d="M112 118 L117 44 a3 3 0 0 1 6 0 L128 118z"/><circle cx="120" cy="118" r="16"/></g></svg>`;
const aiguille=(svg,a=0,o={})=>{const g=$('.ai',svg);return new Spring(a,x=>g.setAttribute('transform',`rotate(${x.toFixed(2)} 120 118)`),{k:120,z:.32,eps:.05,...o})};

let S=null; /* partie en cours */
const plein=()=>document.fullscreenElement||document.webkitFullscreenElement;
const bascule=()=>{snd.pop();if(plein())return(document.exitFullscreen||document.webkitExitFullscreen).call(document);const f=root.requestFullscreen||root.webkitRequestFullscreen;if(f)Promise.resolve(f.call(root)).catch(()=>K.toast('Plein écran indisponible ici','x'));else K.toast('Plein écran indisponible ici','x')};
document.addEventListener('fullscreenchange',()=>$$('[data-plein]').forEach(b=>{b.classList.toggle('on',!!plein());b.setAttribute('aria-pressed',!!plein());b.setAttribute('aria-label',plein()?'Quitter le plein écran':'Plein écran')}));
const outils=()=>`<button class="rnd press" data-plein aria-pressed="${!!plein()}" aria-label="Plein écran">${icon('grand')}</button><button class="rnd press" data-reg aria-label="Réglages">${icon('gear')}</button>`;
const brancher=r=>{$('[data-plein]',r).onclick=bascule;$('[data-reg]',r).onclick=()=>{snd.pop();K.sheet('<h2 data-in>Réglages</h2><div data-in id="th"></div><div data-in style="margin-top:12px"><div class="set">Sons<span id="so"></span></div><div class="set">Vibrations<span id="vi"></span></div></div><h3 class="h3" data-in>Couleur des baromètres</h3><div class="stack" id="tcs"></div>',{init:el=>{const pr=K.prefs,g=k=>v=>{pr[k]=v;K.store.set('prefs',pr)};
  $('#th',el).append(K.seg([['light','Clair'],['dark','Sombre']],root.dataset.theme,(v,at)=>K.setTheme(v,at),'Thème'));$('#so',el).append(K.toggle(pr.sound,g('sound'),'Sons'));$('#vi',el).append(K.toggle(pr.buzz,g('buzz'),'Vibrations'));
  const L=$('#tcs',el);for(const k in B){const t=document.createElement('div');t.className='tc';t.dataset.in='';t.innerHTML=`<button class="row press big" aria-expanded="false"><i class="pas">${CAD}</i><span class="tx"><b>${esc(B[k].nom||'Sans nom')}</b></span>${icon('down')}</button><div class="pli"><div></div></div>`;L.append(t);const p=$('.pas',t),b=$('.row',t);b.style.background=coul(k);
    $('.pli>div',t).append(nuancier(choisie(k),c=>{if(B[k].perso){B[k].couleur=c;window.ATELIER.sauver()}else{if(c)teintes[k]=c;else delete teintes[k];K.store.set('couleurs',teintes)}b.style.background=coul(k);gulp(p,.2);const u=$(`.tuile[data-k="${k}"]`);if(u){u.style.setProperty('--c',coul(k));u.style.setProperty('--sur',sur(c))}}));
    b.onclick=()=>{const o=!t.classList.contains('on');$$('.tc',L).forEach(x=>{const y=x===t&&o;x.classList.toggle('on',y);$('.row',x).setAttribute('aria-expanded',y);$('.pli',x).inert=!y});snd.pop();if(o){gulp(p,.3);$('.nua',t).ouvre();setTimeout(()=>t.scrollIntoView({block:'nearest',behavior:'smooth'}),380)}};$('.pli',t).inert=true}}})}};

/* ---------- Accueil ---------- */
let cil=0,vie=0,pouls=0,regard=null;
function accueil(entree=true){
  S=null;delete stage().dataset.b;['--accent','--sur'].forEach(v=>stage().style.removeProperty(v));clearInterval(vie);clearInterval(cil);
  const mots=['Les','baromètres'];
  stage().innerHTML=`<main class="home"><header class="hh"><h1 aria-label="Les baromètres">${mots.map(m=>`<span aria-hidden="true">${[...m].map(c=>`<i>${c}</i>`).join('')}</span>`).join('')}</h1>
  <div class="tls">${outils()}</div></header>
  <div class="tuiles">${Object.entries(B).map(([k,b])=>`<div class="tuile" data-k="${k}" style="--c:${coul(k)};--sur:${sur(choisie(k))}">${CAD}<div class="bas"><b>${esc(b.nom)}</b><small>${esc(b.note)}</small>${b.source?b.lien?`<a href="${esc(b.lien)}" target="_blank" rel="noopener noreferrer">Source : ${esc(b.source)}</a>`:`<span>Source : ${esc(b.source)}</span>`:''}</div><button class="go" aria-label="${esc(b.nom)}. ${esc(b.note)}"></button>${b.perso?`<div class="coin"><em>${b.recu?'Reçu':'Privé'}</em><button class="rnd press" data-mod="${k}" aria-label="Modifier ${esc(b.nom)}">${icon('pen')}</button></div>`:''}</div>`).join('')}<button class="plus press big" data-plus><i>${icon('plus')}</i><b>Propose le tien</b></button></div>
  <footer class="hf"><span>Un support collectif de réflexion</span>${window.ATELIER.contact()?`<button class="ecr press" data-mot>${window.ATELIER.BUL}Écris-nous</button>`:''}<span>Conçu pour échanger, pas pour juger</span></footer></main>`;
  brancher(stage());const mo=$('[data-mot]');if(mo)mo.onclick=()=>window.ATELIER.contacter();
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
    T.forEach((t,i)=>{const q=t.getBoundingClientRect();from(t,{transform:`translate(${(innerWidth/2-q.left-q.width/2).toFixed()}px,${(innerHeight/2-q.top-q.height/2).toFixed()}px) rotate(${(i-1)*13}deg) scale(.42)`,opacity:1},{delay:60+i*110,slow:1.15})});from($('.plus'),{transform:'scale(0) rotate(-60deg)'},{delay:480,ease:K.POP})}
  T.forEach(t=>{let a=0,b=0;const d=()=>t.style.transform=Math.abs(a)+Math.abs(b)<.02?'':`perspective(1100px) rotateX(${a.toFixed(2)}deg) rotateY(${b.toFixed(2)}deg)`,X=new Spring(0,v=>{a=v;d()},{k:140,z:.4,eps:.02}),Y=new Spring(0,v=>{b=v;d()},{k:140,z:.4,eps:.02});
    t.onpointermove=e=>{if(e.pointerType==='touch'||calm())return;const q=t.getBoundingClientRect();X.to(-(e.clientY-q.top-q.height/2)/q.height*9);Y.to((e.clientX-q.left-q.width/2)/q.width*11)};t.onpointerleave=()=>{X.to(0);Y.to(0)}});
  /* touche le titre : les lettres sautent */
  const houle=()=>$$('h1 i').forEach((e,i)=>setTimeout(()=>gulp(e,.3),i*32));$('h1').onclick=houle;
}
addEventListener('pointermove',e=>regard&&regard(e),{passive:true});

/* une nappe de couleur : la tuile emplit l'écran, puis devient la pioche */
const pos=r=>({left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'}),tout=()=>({x:0,y:0,w:app().offsetWidth,h:app().offsetHeight});
const rayon=()=>getComputedStyle($('.home,.jeu')).getPropertyValue('--ra').trim();
const arr=()=>{const d=document.createElement('i');d.style.cssText='position:absolute;border-radius:var(--ra)';stage().append(d);const r=getComputedStyle(d).borderTopLeftRadius;d.remove();return r};
function nappe(k,r){const f=document.createElement('div');f.className='flot';f.style.setProperty('--c',coul(k));f.style.setProperty('--sur',sur(choisie(k)));Object.assign(f.style,pos(r),{borderRadius:arr()});f.innerHTML=CAD;app().append(f);
  f.va=(r2,rad,d,e)=>new Promise(ok=>{const g=getComputedStyle(f),a={left:g.left,top:g.top,width:g.width,height:g.height,borderRadius:g.borderRadius},b={...pos(r2),borderRadius:rad};Object.assign(f.style,b);if(calm())return ok();f.animate([a,b],{duration:d,easing:e}).onfinish=ok});return f}
let pris=false;
async function lancer(k,t,a){if(pris)return;pris=true;clearInterval(vie);regard=null;snd.pop();buzz(8);
  const f=nappe(k,rect(t)),n=aiguille($('.cad',f),a.x);n.to(84,{k:90,z:.45});t.style.visibility='hidden';
  await f.va(tout(),'0px',460,'cubic-bezier(.6,0,.1,1)');
  jeu(k);const c=$('.carte');c.style.visibility='hidden';n.to(0,{k:150,z:.28});snd.drop();
  entreeJeu();await f.va(rect($('.tas')),arr(),520,'cubic-bezier(.3,1.25,.4,1)');
  c.style.visibility='';f.remove();pris=false;battre();c.focus({preventScroll:true})}
async function rentrer(){if(pris||!S)return;pris=true;const k=S.k,d=S.revue?$('[data-maison]'):$('.tas');snd.pop();S.mort=true;
  const f=nappe(k,rect(d)),n=aiguille($('.cad',f),0);n.to(-84,{k:90,z:.5});
  await f.va(tout(),'0px',400,'cubic-bezier(.6,0,.1,1)');accueil(false);const t=$(`.tuile[data-k=${k}]`);t.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  $$('.tuile').forEach(x=>x!==t&&from(x,{transform:'scale(.7)'},{delay:80}));
  await f.va(rect(t),arr(),480,'cubic-bezier(.3,1.2,.4,1)');f.remove();pris=false;$('.go',t).focus({preventScroll:true})}
K.onBack=()=>{if(!S)return false;S.revue==='complet'?revue('oeil'):S.revue?revue(false):rentrer();return true};

/* ---------- Partie ---------- */
const zoneDe=n=>n<=S.b.vert?'vert':n<=S.b.jaune?'jaune':'rouge';
const melange=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function jeu(k){const b=B[k],N=b.cartes.length;clearInterval(vie);ZN=b.zones||ZN0;
  S={k,b,N,ordre:melange(N),i:0,faits:[],etat:'dos',revue:false,filtre:'tous'};teinte(stage(),k);
  stage().innerHTML=`<main class="jeu"><header class="jh"><button class="rnd press" data-maison aria-label="Retour à l’accueil">${icon('home')}</button><h1>${esc(b.nom)}</h1>
    <button class="rnd press" data-oeil aria-label="Revoir les cartes jouées" aria-pressed="false">${IC.oeil}</button><button class="rnd press" data-complet aria-label="Voir le baromètre complet" aria-pressed="false">${IC.plein}</button><button class="rnd press" data-refaire aria-label="Recommencer">${IC.refaire}</button></header>
   <section class="plateau"><div class="pioche"><div class="tas"><i class="t2"></i><i class="t1"></i></div></div>
    <div class="zones">${ZS.map((z,i)=>`<button class="zone" data-z="${z}" aria-label="Classer dans ${ZN[z]}"><span class="zt">${IC[z]}<b>${esc(ZN[z])}</b></span></button>`).join('')}</div></section>
   <div class="filtres" role="group" aria-label="Filtrer les cartes jouées"></div>
   <section class="baro" aria-label="Baromètre"><div class="bl"><span></span><span></span></div><div class="ech">${b.cartes.map((_,i)=>`<i style="--i:${i}" data-n="${i+1}">${i+1}</i>`).join('')}<div class="gou" aria-hidden="true"></div></div>
    <div class="moi" aria-hidden="true">${b.cartes.map(()=>'<i></i>').join('')}</div>
    <div class="leg" style="grid-template-columns:${b.vert}fr ${b.jaune-b.vert}fr ${N-b.jaune}fr">${ZS.map((z,i)=>`<span><b>${esc(ZN[z])}</b>${b.zones?'':['Profite','Dis stop','Demande de l’aide'][i]}</span>`).join('')}</div></section>
   <section class="pan" aria-label="Explication"></section>
   <footer class="pied"><span>${b.perso?esc(b.aide):b.aide}</span>${b.lien?`<a href="${esc(b.lien)}" target="_blank" rel="noopener noreferrer">Source : ${esc(b.source)}</a>`:b.source?`<span>Source : ${esc(b.source)}</span>`:''}</footer><div class="vh" aria-live="polite"></div></main>`;
  $('[data-maison]').onclick=rentrer;$('[data-oeil]').onclick=()=>{snd.pop();revue(S.revue==='oeil'?false:'oeil')};$('[data-complet]').onclick=()=>{snd.pop();revue(S.revue==='complet'?'oeil':'complet')};
  $('[data-refaire]').onclick=recommencer;
  /* zones : largeur et échelle à ressort */
  S.Z=$$('.zone').map((el,i)=>{const z={el,z:ZS[i],f:new Spring(1,x=>el.style.flexGrow=Math.max(.02,x),{k:150,z:.66,eps:.002}),s:new Spring(1,x=>el.style.transform=x===1?'':`scale(${x.toFixed(4)})`,{k:300,z:.42,eps:.001})};el.onclick=()=>S.etat==='face'&&classer(z);return z});
  jauge();nouvelle();tas();etiquette();ajuste();clearInterval(cil);cil=setInterval(()=>{if(!S)return clearInterval(cil);if(!document.hidden&&Math.random()<.6)cligne()},3400)}
function recommencer(){const k=S.k;snd.pop();K.sheet(`<h2 data-in style="font-size:25px;margin-bottom:10px">Veux-tu recommencer ?</h2><p data-in style="color:var(--mute);line-height:1.45;margin-bottom:22px">Les cartes déjà explorées ne seront plus conservées.</p><div class="duo" data-in><button class="btn press" id="no">Annuler</button><button class="btn pri press" id="ok">Recommencer</button></div>`,{init(el,s){$('#no',el).onclick=()=>s.close();$('#ok',el).onclick=()=>{s.close();setTimeout(()=>{jeu(k);entreeJeu();tombe();setTimeout(battre,520)},calm()?0:240)}}})}
/* le titre rétrécit plutôt que d'être coupé */
function ajuste(){const h=$('.jh h1');if(!h)return;h.style.fontSize='';let f=parseFloat(getComputedStyle(h).fontSize);while(h.scrollWidth>h.clientWidth+1&&f>13)h.style.fontSize=(f-=1)+'px'}
function entreeJeu(){from($('.jh'),{transform:'translateY(-120%)'},{delay:120});S.Z.forEach((z,i)=>from(z.el,{transform:`translate${droit.matches?'Y':'X'}(70vw) rotate(6deg)`},{delay:110+i*70}));
  $$('.ech>i').forEach((e,i)=>from(e,{transform:'translateY(260%)'},{delay:200+i*16,ease:K.POP}));from($('.pied'),{transform:'translateY(60px)'},{delay:380})}
/* on bat les cartes : elles s'écartent en éventail et se rangent */
function battre(){if(calm())return;const t=$('.tas'),c=$('.carte');if(!t)return;[-1,1,-1,1].forEach((d,i)=>{const e=document.createElement('i');e.style.opacity=.9;t.insertBefore(e,c);const l=26+i*7;e.animate([{transform:'none'},{transform:`translate(${d*l}%,${-6-i*2}%) rotate(${d*(9+i*3)}deg)`,offset:.42,easing:'cubic-bezier(.5,0,.3,1)'},{transform:'none'}],{duration:620,delay:i*85,easing:'cubic-bezier(.2,.9,.3,1)',fill:'both'}).onfinish=()=>e.remove();setTimeout(()=>K.note(300+i*60,0,.05,'triangle',.05),i*85+380)})}
/* l'œil regarde la souris et cligne */
const cligne=()=>{const e=$('[data-oeil] .ic');e&&!calm()&&e.animate([{transform:'none'},{transform:'scaleY(.08)',offset:.45},{transform:'none'}],{duration:210,easing:'ease-in-out'})};
addEventListener('pointermove',e=>{if(!S||e.pointerType==='touch'||calm())return;for(const c of $$('[data-oeil] circle,.oeil circle')){const q=c.ownerSVGElement.getBoundingClientRect(),x=e.clientX-q.left-q.width/2,y=e.clientY-q.top-q.height/2,l=Math.hypot(x,y)||1,m=Math.min(1,l/220);c.style.transform=`translate(${(x/l*m*3.4).toFixed(2)}px,${(y/l*m*2).toFixed(2)}px)`}},{passive:true});
/* les mots arrivent un par un */
const enMots=e=>{if(!e||calm())return[];const w=e.textContent.replace(/« /g,'«\u00a0').replace(/ ([»!?:;])/g,'\u00a0$1').split(/([ \n\t]+)/);e.textContent='';return w.map(t=>{if(!t.trim()){e.append(t);return}const s=document.createElement('span');s.className='mo';s.textContent=t;e.append(s);return s}).filter(Boolean)};
const defile=(L,o={})=>L.forEach((m,i)=>from(m,{transform:`translate(${o.x||0}px,${o.y??26}px) rotate(${o.r??7}deg)`},{delay:(o.d||0)+i*(o.p||34),ease:o.ease||K.POP}));
const tombe=()=>from($('.tas'),{transform:'translateY(-90vh) rotate(-12deg)'},{delay:60});
const tas=()=>{const r=S.N-S.i-(S.etat==='rep'?1:0);$('.tas').dataset.n=Math.max(0,Math.min(3,r)-(r<3?1:0))};
const etiquette=()=>{const[a,b]=$$('.bl span'),n=S.faits.length;if(S.revue){const v=vus().length;a.textContent=S.revue==='complet'?'Touche un repère ou une phrase':v?'Glisse pour revoir une carte':n?'Aucune carte avec ce filtre':'Aucune carte jouée';b.textContent=S.revue==='complet'?`${v} repères`:`${v} sur ${n}`}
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
function tirer(){const C=S.C;if(S.etat==='face')return;if(C.fin)return revue('oeil');
  if(S.etat==='rep')ranger();S.etat='face';snd.pop();buzz(8);C.to({f:0,x:0,y:0,r:0,s:1},{k:105,z:.6});C.el.setAttribute('aria-label',`${S.b.tag} ${S.b.cartes[S.ordre[S.i]][0]}. Touches 1, 2 et 3 pour classer.`);tas();defile(enMots($('.recto strong',C.el)),{d:210,p:42,y:34});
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

function trainee(C,a,b){if(calm())return;const t=$('.tas'),f=$('.recto',C.el);for(let i=1;i<4;i++){const e=document.createElement('div');e.className='ombre';t.insertBefore(e,C.el);e.animate([{transform:a,opacity:.42-.1*i},{transform:b,opacity:0}],{duration:400,delay:i*42,easing:'cubic-bezier(.3,.7,.4,1)',fill:'both'}).onfinish=()=>e.remove()}}
function choc(z,x,y){if(calm())return;const q=z.el.getBoundingClientRect();for(let i=0;i<2;i++){const e=document.createElement('i');e.className='choc';e.style.left=(x??q.width/2)+'px';e.style.top=(y??q.height/2)+'px';z.el.prepend(e);const R=Math.hypot(q.width,q.height)/50;e.animate([{transform:'scale(0)',opacity:.34},{transform:`scale(${R})`,opacity:0}],{duration:760,delay:i*130,easing:'cubic-bezier(.15,.6,.3,1)',fill:'both'}).onfinish=()=>e.remove()}}
function saut(z,ref){return new Promise(ok=>{if(calm())return ok();const p=document.createElement('div');p.className='pion';p.innerHTML=IC[ref.z];p.dataset.z=ref.z;app().append(p);const a=rect(z.el),b=rect(ref.el),h=Math.max(70,Math.hypot(b.cx-a.cx,b.cy-a.cy)*.42),K2=[];
  for(let i=0;i<=16;i++){const t=i/16,x=a.cx+(b.cx-a.cx)*t,y=a.cy+(b.cy-a.cy)*t-Math.sin(Math.PI*t)*h,q=i===0||i===16?.72:1.08;K2.push({transform:`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${(b.cx>=a.cx?1:-1)*360*t}deg) scale(${2-q>1.2?1.2:1},${q})`})}
  z.s.kick(-1.6);z.s.to(1,{k:260,z:.3});K.note(330,0,.16,'sine',.07,620);p.animate([{scale:0},{scale:1}],{duration:160,easing:'ease-out'});p.animate(K2,{duration:600,delay:90,easing:'cubic-bezier(.45,.1,.55,.95)',fill:'both'}).onfinish=()=>{p.remove();ref.s.kick(2.2);ref.s.to(1,{k:260,z:.3});choc(ref);snd.drop();buzz(12);ok()}})}
function classer(z){if(S.etat!=='face')return;S.etat='vol';const P=S,C=S.C,t=$('.tas').getBoundingClientRect(),r=z.el.getBoundingClientRect();
  C.to({x:r.left+r.width/2-t.left-t.width/2,y:r.top+r.height/2-t.top-t.height/2},{k:190,z:.86});C.to({s:.12,r:z.z==='vert'?-14:16},{k:120,z:1});
  trainee(C,C.el.style.transform,`translate(${r.left+r.width/2-t.left-t.width/2}px,${r.top+r.height/2-t.top-t.height/2}px) scale(.12)`);
  C.el.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:calm()?1:330,fill:'forwards'});
  setTimeout(()=>{if(P!==S||P.mort)return;z.s.kick(2.4);z.s.to(1,{k:260,z:.3});snd.drop();buzz(14);gulp($('.zt .ic',z.el),.4);choc(z);setTimeout(async()=>{if(P!==S||P.mort)return;const ref=S.Z.find(q=>q.z===zoneDe(S.ordre[S.i]+1));if(ref!==z)await saut(z,ref);if(P===S&&!P.mort)reponse(z.z)},calm()?0:190)},calm()?0:290)}

const texte=(r)=>{const[t,e]=S.b.cartes[r.n-1];return`<div class="txt"><div class="ver">${r.seul?`<span>Repère ${r.n} : ${esc(ZN[r.ref])}</span>`:r.ok?`<span>${IC.ok}Bon classement : ${esc(ZN[r.ref])}</span>`:`<span class="c">Ton choix : ${esc(ZN[r.choix])}</span><i class="vers">${FLE}</i><span>Référence : ${esc(ZN[r.ref])}</span>`}</div><h2>${esc(t)}</h2>${e?`<p>${esc(e)}</p>`:''}</div>`};
/* réduit le texte jusqu'à ce qu'il tienne dans la place finale */
function tient(el,h){let k=1;const x=$('.txt',el);if(!x)return;x.style.setProperty('--k',1);const c=getComputedStyle(x),av=h-parseFloat(c.paddingTop)*2,H=()=>[...x.children].reduce((s,e)=>s+e.offsetHeight,0)+parseFloat(getComputedStyle(x).rowGap)*2;while(H()>av&&k>.3){k-=.05;x.style.setProperty('--k',k.toFixed(2))}}
function mesure(){const z=$('.zones'),g=parseFloat(getComputedStyle(z).gap),u=droit.matches,W=z.offsetWidth,F=u?48:Math.max(76,W*.135);if(!u)return{F,ow:W-2*F-2*g,oh:z.offsetHeight};
  const p=$('.plateau').offsetHeight,zh=p-108-12;return{F,ow:W,oh:zh-2*F-2*g}}
function reponse(choix){const n=S.ordre[S.i]+1,ref=zoneDe(n),r={n,choix,ref,ok:choix===ref};S.faits.push(r);S.etat='rep';S.dernier=r;$('.jeu').classList.add('rep');
  S.i++;nouvelle();S.i--;tas();const C=S.C;C.set({y:$('.tas').offsetHeight*.5,s:.8});C.to({y:0,s:1},{k:170,z:.55});
  ouvrir(r);poser(r);etiquette();$('.vh').textContent=`${r.ok?'Bon classement':'Ton choix : '+ZN[choix]+'. Référence'} : ${ZN[ref]}. Repère ${n} sur ${S.N}. ${S.b.cartes[n-1][1]}`}
function ouvrir(r){const m=mesure();S.Z.forEach(z=>{const o=z.z===r.ref;z.el.disabled=true;z.el.classList.toggle('ouv',o);z.el.classList.toggle('fer',!o);z.f.to(o?m.ow/m.F:1,{k:95,z:.68});z.s.to(1);
    if(!o&&z.z===r.choix){const e=document.createElement('em');e.textContent='Ton choix';$('.zt',z.el).append(e);from(e,{transform:'scale(0) rotate(-20deg)'},{delay:200,ease:K.POP})}
    if(o){z.el.style.setProperty('--ow',m.ow+'px');z.el.style.setProperty('--oh',m.oh+'px');z.el.insertAdjacentHTML('beforeend',texte(r));const H=enMots($('h2',z.el)),P=enMots($('.txt p',z.el));tient(z.el,m.oh);$$('.ver>*',z.el).forEach((e,i)=>from(e,{transform:'translateX(-40px) scale(.5)'},{delay:200+i*110,ease:K.POP}));defile(H,{d:300,p:45});defile(P,{d:480,p:12,y:14,r:0,ease:K.SOFT})}})}
function ranger(){$('.jeu').classList.remove('rep');S.i++;S.Z.forEach(z=>{const t=$('.txt',z.el);if(t){if(calm())t.remove();else t.animate([{opacity:1},{opacity:0}],{duration:130,fill:'forwards'}).onfinish=()=>t.remove()}const e=$('.zt em',z.el);e&&e.remove();z.el.disabled=false;z.el.classList.remove('ouv','fer');z.f.to(1,{k:120,z:.6})});
  const J=S.J;J.g.to(0,{k:200,z:.8});J.a.to(0,{k:140,z:.7});J.cible=0;$('.baro').classList.remove('vif');J.c.forEach(e=>{delete e.dataset.c;e.classList.remove('ici')});etiquette()}

/* ---------- Le baromètre ---------- */
/* les repères se soulèvent au passage de la goutte, qui penche avec la vitesse */
function jauge(){const c=$$('.ech>i'),g=$('.gou'),J=S.J={c,g:null,cible:0,x:.5,b:c.map(()=>.64)};let der=0;
  const h=()=>{for(let i=0;i<c.length;i++){const d=i+.5-J.x,a=J.a?J.a.x:0;c[i].style.height=clamp((J.b[i]+(1-J.b[i])*a*Math.exp(-d*d/(J.w?J.w.x:2.2)))*100,8,125).toFixed(1)+'%'}};
  const p=()=>{const w=$('.ech').offsetWidth/c.length,s=J.g?J.g.x:0;g.style.transform=`translateX(${(J.x*w).toFixed(1)}px) rotate(${clamp(-J.p.v*2.1,-38,38).toFixed(1)}deg) scale(${Math.max(0,s).toFixed(3)})`;g.style.opacity=clamp(s*2,0,1)};
  J.a=new Spring(0,h,{eps:.002});J.w=new Spring(2.2,h,{eps:.01});J.g=new Spring(0,()=>J.p&&p(),{eps:.002});
  J.p=new Spring(.5,x=>{J.x=x;h();p();const i=clamp(Math.floor(x)+1,1,c.length);if(J.att&&Math.abs(x-J.att.n+.5)<.3){const a=J.att;J.att=null;a.f()}if(i!==der){der=i;if(J.cible&&!S.revue)K.note(260+i*16,0,.05,'sine',.03)}},{k:44,z:.7,eps:.004});J.h=h;J.p.cb(.5)}
function poser(r){const J=S.J,P=S;J.cible=r.n;$('.baro').classList.add('vif');J.w.set(2.2);J.g.to(1,{k:300,z:.45});J.a.to(1,{k:150,z:.5});
  const n=r.n;J.att={n,f:()=>{if(P!==S||J.cible!==n||S.revue)return;J.c[n-1].dataset.c=r.ref;J.c[n-1].classList.add('ici');J.w.to(.1,{k:90,z:1});buzz(10);onde(n)}};J.p.to(n-.5,{k:44,z:.66});if(J.att&&J.p.x===n-.5)J.p.cb(J.p.x)}
const onde=(n,f=1)=>{if(!calm())S.J.c.forEach((e,i)=>{const d=Math.abs(i+1-n),a=46*f*Math.exp(-d/6);a>2&&e.animate([{transform:'none'},{transform:`translateY(${-a}%)`,offset:.3},{transform:`translateY(${a*.3}%)`,offset:.62},{transform:'none'}],{duration:560,delay:d*34,easing:'ease-out'})})};

/* ---------- Consultation ---------- */
const sorte=r=>r.ok?'just':rang[r.choix]<rang[r.ref]?'min':'max',visible=r=>S.filtre==='tous'||S.filtre===sorte(r);
const FL={tous:'Toutes',just:'Justes',min:'Minimisées',max:'Dramatisées'};
/* dans le baromètre complet, chaque repère est consultable, joué ou non */
const vus=()=>S.revue==='complet'?(S.tout=S.tout||S.b.cartes.map((_,i)=>({n:i+1,ref:zoneDe(i+1),seul:true}))):S.faits.filter(visible);
function revue(m){if(m===true)m='oeil';if(S.etat==='vol'||S.revue===m)return;const b=$('.baro'),av=rect(b).y,etait=S.revue,on=!!m;S.revue=m;const Jx=$('.jeu');Jx.classList.toggle('revue',on);Jx.classList.toggle('complet',m==='complet');ajuste();if(on&&!etait)from($('[data-complet]'),{transform:'scale(0) rotate(-90deg)'},{delay:260,ease:K.POP});
  for(const[q,id,a,z]of[['oeil','[data-oeil]','Revoir les cartes jouées','Revenir à la partie'],['complet','[data-complet]','Voir le baromètre complet','Revenir à tes résultats']]){const o=$(id),y=m===q;o.classList.toggle('on',y);o.setAttribute('aria-pressed',y);o.setAttribute('aria-label',y?z:a)}
  const J=S.J;from(b,{transform:`translateY(${av-rect(b).y}px)`,opacity:1});
  if(on){S.filtre='tous';J.b.fill(.76);if(m==='oeil'){filtres();$$('.fil').forEach((f,i)=>{from(f,{transform:'translateY(-60px) scale(.7)'},{delay:i*55,ease:K.POP});K.roll($('b',f),S.faits.filter(r=>i===0||sorte(r)===Object.keys(FL)[i]).length,{delay:120+i*55})});cligne()}else gulp($('[data-complet] .ic'),.4);
    peindre(true);if(!calm()&&!etait)J.c.forEach((e,i)=>e.animate([{transform:`translateY(${-innerHeight*.7}px) rotate(${i%2?50:-50}deg) scale(1.3)`},{transform:'translateY(0) scale(1.15,.7)',offset:.62,easing:'ease-out'},{transform:'translateY(-14%) scale(.94,1.08)',offset:.8},{transform:'none'}],{duration:620,delay:i*26,easing:'cubic-bezier(.5,0,.8,.6)',fill:'backwards'}));else if(etait)onde(m==='complet'?1:S.N,1);
    const vu=m==='oeil'&&S.dernier&&S.i<S.N-1&&S.etat==='rep'?S.dernier:null;if(vu)montrer(vu);else repos();if(m==='oeil')from($('.pan'),{transform:'translateY(120px)'},{delay:140})}
  else{S.focus=null;J.b.fill(.64);J.c.forEach(e=>{delete e.dataset.c;e.classList.remove('vu','ici');e.style.transitionDelay=''});J.h();
    if(S.etat==='rep'){poser(S.dernier);remesure()}else{J.cible=0;J.g.to(0);J.a.to(0);b.classList.remove('vif')}from($('.pioche'),{transform:'translateX(-40vw) rotate(-8deg)'});S.Z.forEach((z,i)=>from(z.el,{transform:'translateY(80px)'},{delay:i*60}));etiquette()}}
function filtres(){$('.filtres').innerHTML=Object.keys(FL).map(k=>`<button class="fil press big ${S.filtre===k?'on':''}" data-f="${k}" aria-pressed="${S.filtre===k}"><b>${S.faits.filter(r=>k==='tous'||sorte(r)===k).length}</b><span>${k==='tous'?'':IC[k==='just'?'ok':k]}${FL[k]}</span></button>`).join('');
  $$('.fil').forEach(f=>f.onclick=()=>{S.filtre=f.dataset.f;snd.pop();buzz(5);$$('.fil').forEach(x=>{x.classList.toggle('on',x===f);x.setAttribute('aria-pressed',x===f)});gulp($('b',f),.25);peindre();repos()})}
function peindre(vague){const J=S.J,L=vus(),v=new Map(L.map(r=>[r.n,r]));J.c.forEach((e,i)=>{e.style.transitionDelay=vague&&!calm()?i*22+'ms':'';e.dataset.c=zoneDe(i+1);e.classList.toggle('vu',v.has(i+1))});J.h();etiquette();if(S.revue==='complet')return;
  $$('.moi i').forEach((e,i)=>{const q=v.get(i+1);e.className='';if(!q){e.innerHTML='';delete e.dataset.c;return}e.dataset.c=q.choix;e.classList.add(q.ok?'just':'faux');e.innerHTML=IC[q.ok?'ok':sorte(q)];from(e,{transform:'scale(0) translateY(-120%)'},{delay:vague?420+i*24:Math.abs(i-11)*12,ease:K.POP})})}
function repos(){const J=S.J,p=$('.pan');$$('.moi i').forEach(e=>e.classList.remove('foc'));J.c.forEach(e=>e.classList.remove('ici'));S.focus=null;J.cible=0;J.g.to(0);J.a.to(0);$('.baro').classList.remove('vif');delete p.dataset.z;p.classList.toggle('tout',S.revue==='complet');
  if(S.revue==='complet'){const c=S.b;p.innerHTML=ZS.map((z,k)=>{const a=[0,c.vert,c.jaune][k],b=[c.vert,c.jaune,S.N][k];return b>a?`<section class="blo" data-z="${z}" style="--n:${b-a}"><h2>${esc(ZN[z])}</h2><div>${c.cartes.slice(a,b).map((q,i)=>`<button class="lig press big" data-n="${a+i+1}"><b>${a+i+1}</b><span>${esc(q[0])}</span></button>`).join('')}</div></section>`:''}).join('');
    p.style.gridTemplateColumns=droit.matches?'':$$('.blo',p).map(x=>`minmax(170px,${x.style.getPropertyValue('--n')}fr)`).join(' ');p.scrollTop=0;
    /* on lit de haut en bas, puis colonne suivante ; le même espace entre toutes les phrases, dans les trois zones */
    const larg=Math.max(200,Math.min(innerWidth/100,innerHeight/56.25)*17);
    $$('.blo',p).forEach(x=>{const d=$('div',x),L=$$('.lig',d),C=droit.matches?1:Math.max(1,Math.min(3,Math.floor(d.clientWidth/larg),Math.ceil(L.length/3))),h=Math.ceil(L.length/C);for(let c=0;c<C;c++){const e=document.createElement('div');e.className='cl';e.append(...L.slice(c*h,c*h+h));d.append(e)}});
    p.style.removeProperty('--e');p.style.setProperty('--k',1);if(!droit.matches){const plein=()=>$$('.blo',p).some(x=>x.scrollHeight>x.clientHeight+1);let k=1,e=2;p.style.setProperty('--e',e+'px');while(k>.62&&plein())p.style.setProperty('--k',(k-=.04).toFixed(2));const max=Math.min(innerWidth/100,innerHeight/56.25)*1.5;while(e<max&&!plein())p.style.setProperty('--e',(e+=1)+'px');if(plein())p.style.setProperty('--e',(e-1)+'px')}
    $$('.lig',p).forEach((l,i)=>{l.onclick=()=>montrer(vus()[l.dataset.n-1]);from(l,{transform:'translateY(50px) scale(.9)'},{delay:160+i*26,ease:K.POP})});$$('.blo',p).forEach((x,i)=>from(x,{transform:'translateY(90px)'},{delay:60+i*80}));return}
  const v=vus().length;p.innerHTML=`<div class="txt"><h2>${v?(S.faits.length===S.N?`Les ${S.N} situations sont explorées`:'Cartes explorées'):S.faits.length?'Aucune carte ici':'Tu n’as pas encore joué'}</h2><p>${v?'En haut, la référence. Juste dessous, ton classement : la couleur que tu avais choisie, avec une flèche quand elle est à corriger. Touche un repère pour lire la correction.':S.faits.length?'Essaie un autre filtre.':'Tes résultats s’afficheront ici. Pour voir le baromètre déjà rempli, touche le cadran en haut.'}</p></div>`;tient(p,p.offsetHeight);$$('.txt>*',p).forEach((e,i)=>from(e,{transform:'translateY(40px)'},{delay:i*60}))}
function montrer(r,dir=1){if(S.focus===r)return;S.focus=r;$$('.moi i').forEach((e,i)=>e.classList.toggle('foc',i+1===r.n));S.J.c.forEach((e,i)=>e.classList.toggle('ici',i+1===r.n));$('.pan').classList.remove('tout');$('.pan').style.gridTemplateColumns='';const J=S.J,p=$('.pan');J.cible=r.n;$('.baro').classList.add('vif');J.g.to(1,{k:300,z:.45});J.a.to(1,{k:200,z:.5});J.w.set(2.2);J.att={n:r.n,f:()=>J.w.to(.1,{k:90,z:1})};J.p.to(r.n-.5,{k:210,z:.6});K.note(260+r.n*16,0,.06,'sine',.05);buzz(5);
  p.dataset.z=r.ref;p.innerHTML=texte(r);if(r.seul){p.insertAdjacentHTML('beforeend',`<button class="rev press">${icon('back')}Toutes les phrases</button>`);$('.rev',p).onclick=()=>{snd.pop();repos()}}{const H=enMots($('h2',p));tient(p,p.offsetHeight);$$('.ver>*',p).forEach((e,i)=>from(e,{transform:'translateX(-34px) scale(.6)'},{delay:i*90,ease:K.POP}));defile(H,{x:dir*50,y:0,p:22});from($('.txt p',p),{transform:`translateX(${dir*60}px)`},{delay:90})}$('.vh').textContent=`Repère ${r.n}. ${$('.txt',p).textContent}`}
function viser(x){const e=$('.ech').getBoundingClientRect(),n=(x-e.left)/e.width*S.N+.5,v=vus();if(!v.length)return;const r=v.reduce((a,b)=>Math.abs(b.n-n)<Math.abs(a.n-n)?b:a);montrer(r,S.focus&&r.n<S.focus.n?-1:1)}
let frotte=false;
stage().addEventListener('pointerdown',e=>{if(S&&S.revue&&e.target.closest('.ech,.moi')){frotte=true;viser(e.clientX)}});
addEventListener('pointermove',e=>frotte&&S&&S.revue&&viser(e.clientX));['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>frotte=false));

/* clavier : 1, 2, 3 pour classer, espace pour tirer, flèches pour parcourir */
addEventListener('keydown',e=>{if(!S||pris||K.sheets.length||e.ctrlKey||e.metaKey||e.altKey)return;
  if(S.revue){const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();const v=vus().slice().sort((a,b)=>a.n-b.n);if(!v.length)return;const i=S.focus?v.indexOf(S.focus)+d:d>0?0:v.length-1;v[i]&&montrer(v[i],d);return}
  const i='123'.indexOf(e.key);if(i>=0&&e.key&&S.etat==='face'){e.preventDefault();classer(S.Z[i])}
  else if(e.key===' '&&(S.etat==='dos'||S.etat==='rep')&&!e.target.closest('button,a')){e.preventDefault();tirer()}});
function remesure(){if(!S||S.etat!=='rep'||S.revue)return;const m=mesure(),z=S.Z.find(z=>z.el.classList.contains('ouv'));if(!z)return;z.f.set(m.ow/m.F);z.el.style.setProperty('--ow',m.ow+'px');z.el.style.setProperty('--oh',m.oh+'px');tient(z.el,m.oh)}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{ajuste();if(!S)return;S.J.p.cb(S.J.p.x);remesure();if(S.revue==='complet'&&!S.focus)repos();else if(S.revue){const p=$('.pan');tient(p,p.offsetHeight)}},120)});

/* ---------- Ouverture ---------- */
addEventListener('load',async()=>{await Promise.race([document.fonts.load('900 76px MA'),K.wait(700)]).catch(()=>{});
  await K.splash('baromètres',{pre:CAD,delay:260,time:1500,init(s){const a=aiguille($('.cad',s),-88);from($('.cad',s),{transform:'scale(.3)'},{ease:K.POP});setTimeout(()=>a.to(80,{k:60,z:.5}),120);setTimeout(()=>a.to(0,{k:110,z:.24}),620)}});accueil();window.ATELIER.recevoir()});
/* une nouvelle version s'affiche d'elle-même, sauf au milieu d'une partie ou d'une saisie */
if('serviceWorker'in navigator&&location.protocol==='https:'){const deja=!!navigator.serviceWorker.controller;let fait=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(deja&&!fait&&!S&&!K.sheets.length&&!$('.atel')){fait=true;location.reload()}});navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{})}
window.BAROJEU={droit,HEX,nuancier,teinte,accueil,ajuste,lancer:k=>{accueil(false);setTimeout(()=>{const t=$(`.tuile[data-k=${k}]`);t.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});$('.go',t).click()},30)},quitter(){clearInterval(vie);regard=null;S=null},outils,brancher,ZS,ZN0,get S(){return S},tirer,classer:i=>classer(S.Z[i]),revue,montrer};
})();
