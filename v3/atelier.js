/* L'atelier : créer un baromètre à la main ou depuis un PDF, le garder pour soi.
   Tout reste sur l'appareil. Pour publier un baromètre à tous, on le propose par e-mail. */
(()=>{
const {$,$$,esc,clamp,store,snd,buzz,icon,from,gulp,shake,app,stage,calm,Spring}=K,B=window.BARO,J=window.BAROJEU,ZS=J.ZS;
const POI='<svg class="ic" style="stroke:none" viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="8" cy="5" r="2.300"/><circle cx="16" cy="5" r="2.300"/><circle cx="8" cy="12" r="2.300"/><circle cx="16" cy="12" r="2.300"/><circle cx="8" cy="19" r="2.300"/><circle cx="16" cy="19" r="2.300"/></g></svg>';
const POUB='<svg class="ic fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.9 12.500h9.200L17.500 7M10.300 11v5M13.700 11v5"/></svg>';
const BUL='<svg class="ic fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500H3.500V12A8.500 8.500 0 1 1 12 20.500Z"/></svg>';
const PART='<svg class="ic fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14.500V3.500M7.800 7.300 12 3.200l4.200 4.100M8 10.500H6.800A1.800 1.800 0 0 0 5 12.300v6.400a1.800 1.800 0 0 0 1.800 1.800h10.400a1.800 1.800 0 0 0 1.800-1.800v-6.400a1.800 1.800 0 0 0-1.800-1.800H16"/></svg>';
const EXPO='<svg class="ic fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500v11.200M7.500 10.500 12 15l4.500-4.500M4.500 16v2.500a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V16"/></svg>';
const REGLE='<svg class="ic fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM7.500 7v3.500M12 7v5M16.500 7v3.500"/></svg>';
const GRIL='<svg class="ic fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM4 9.500h16M4 14.700h16M9.500 9.500V20"/></svg>';
const MAX=40,uid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const txt=(v,n)=>String(v??'').replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,n);
const url=v=>{try{const u=new URL(v);return/^https?:$/.test(u.protocol)?u.href:''}catch(_){return''}};
/* tout ce qui entre (stockage, lien, fichier) passe par ce filtre */
function net(d){if(!d||typeof d!=='object'||!Array.isArray(d.cartes))return null;
  const c=d.cartes.slice(0,MAX).map(x=>Array.isArray(x)?[txt(x[0],140),txt(x[1],420),x[2]?1:0]:null).filter(Boolean),n=c.length,z=d.zones||{};
  const v=clamp(parseInt(d.vert)||0,0,n),j=clamp(parseInt(d.jaune)||0,v,n);
  return{perso:true,nom:txt(d.nom,40),note:txt(d.note,90),tag:txt(d.tag,60),aide:txt(d.aide,120),source:txt(d.source,90),lien:url(d.lien),plain:'baromètre',couleur:J.HEX.test(d.couleur)?d.couleur:'',
    zones:{vert:txt(z.vert,14)||'Respect',jaune:txt(z.jaune,14)||'Vigilance',rouge:txt(z.rouge,14)||'Danger'},vert:v,jaune:j,cartes:c,recu:!!d.recu,accord:d.accord?txt(d.accord,30):'',dem:d.dem?1:0}}
const idOk=k=>/^p[a-z0-9_]{3,40}$/.test(k);
{const s=store.get('persos',{});for(const k in s){const b=idOk(k)&&net(s[k]);if(b)B[k]=b}}
try{localStorage.removeItem('baro.moi')}catch(_){}
let plein=false;
const sauver=()=>{const o={};for(const k in B)if(B[k].perso&&!B[k].publ)o[k]=B[k];try{localStorage.setItem('baro.persos',JSON.stringify(o));plein=false}catch(_){if(!plein){plein=true;K.toast('Enregistrement impossible sur cet appareil','x')}}};
/* baromètres publics proposés à tout le monde : le fichier publics.json du dépôt */
fetch('publics.json').then(r=>r.ok?r.json():[]).then(L=>{if(Array.isArray(L))L.forEach((d,i)=>{const b=net(d);if(b&&prete(b)===''){delete b.perso;b.aide=esc(b.aide);b.publ=true;B['pub_'+i]=b}});fete()}).catch(()=>{});
/* la personne qui l'a créé voit aussi la bonne nouvelle dans l'appli, une seule fois */
function fete(){const P=Object.values(B).filter(b=>b.publ);for(const k in B){const b=B[k];if(!b.dem||!P.some(p=>p.nom===b.nom))continue;setTimeout(()=>{b.dem=0;sauver();K.sheet(`<h2 data-in style="margin-bottom:14px">« ${esc(b.nom)} » est public</h2><p class="aid" data-in style="margin:0 0 18px">Il est à l’accueil, tout le monde peut y jouer. Merci !</p><button class="btn pri wide press" id="ok" data-in>Super</button>`,{init(el,S){$('#ok',el).onclick=()=>S.close()}})},2600);return}}
const zone=(b,i)=>i<b.vert?'vert':i<b.jaune?'jaune':'rouge';
function prete(b){if(!b.nom)return'Donne un nom à ton baromètre';if(b.cartes.some(c=>!c[0]))return'Une phrase est vide';if(b.cartes.length<3)return'Il faut au moins trois phrases';if(!b.vert||b.jaune===b.vert||b.jaune===b.cartes.length)return'Il faut une phrase dans chaque zone';return''}

/* ---------- Commencer ---------- */
const ligne=(id,ic,t,s)=>`<button class="row press big" data-in id="${id}"><span class="dot">${ic[0]==='<'?ic:icon(ic)}</span><span class="tx"><b>${t}</b><small>${s}</small></span></button>`;
function nouveau(){snd.pop();const mien=()=>creer([]);if(!contact())return mien();K.sheet(`<h2 data-in>Propose le tien</h2><div class="choix">${ligne('cm','pen','Crée ton propre baromètre','C’est toi qui écris les phrases')}${ligne('cq','card','Propose un baromètre existant','Par un PDF ou par un lien')}</div>`,{init(el,s){
  const va=f=>()=>{snd.pop();s.close();setTimeout(f,calm()?0:320)};$('#cm',el).onclick=va(mien);$('#cq',el).onclick=va(proposer)}})}
/* proposer un baromètre pour l'accueil : un e-mail préparé, envoyé par la personne. Caché tant que CONTACT est vide (donnees.js) */
const contact=()=>/^[^\s@?&]+@[^\s@?&]+\.[a-z]{2,}$/i.test(window.CONTACT||'')?window.CONTACT:'';
function proposer(){let par='pdf',accord=false;K.sheet(`<h2 data-in style="margin-bottom:16px">Propose un baromètre existant</h2><p class="avis" style="margin-bottom:14px" data-in>${icon('shield')}<span>Il sera publié seulement avec l’accord de son auteur.</span></p><div data-in id="pm"></div><div id="pl" style="margin-top:14px"></div>
  <label class="field" data-in><span>Nom du baromètre</span><input id="pn" maxlength="60"></label><label class="field" data-in><span>Qui l’a créé ?</span><input id="pa" maxlength="120" placeholder="Association, ville, auteur…"></label>
  <div class="acc" data-in><span>J’ai déjà son accord écrit</span><span id="pg"></span></div><div class="foot"><button class="btn pri grow press" id="pe">Ouvrir l’e-mail</button></div>`,{init(el){
    const q=i=>$('#'+i,el),lien=()=>url(($('#pu',el)||{}).value||'');
    const vue=()=>{q('pl').innerHTML=par==='pdf'?'<p class="aid" style="margin:0 0 14px">Tu joindras le PDF toi-même à l’e-mail qui va s’ouvrir.</p>':'<label class="field"><span>Lien vers le baromètre</span><input id="pu" type="url" inputmode="url" maxlength="400" placeholder="https://"></label>';from(q('pl').firstElementChild,{transform:'translateY(20px)'})};
    q('pm').append(K.seg([['pdf','Un PDF'],['lien','Un lien']],par,v=>{par=v;vue()},'Façon de proposer'));q('pg').append(K.toggle(false,v=>{accord=v},'J’ai déjà l’accord écrit'));vue();
    q('pe').onclick=()=>{if(manque(el,[...(par==='lien'?[['pu',v=>url(v),'Colle le lien vers le baromètre']]:[]),['pn',v=>v,'Écris le nom du baromètre'],['pa',v=>v,'Écris qui l’a créé']]))return;const n=txt(q('pn').value,60),c=['Bonjour,','',`Je propose d’ajouter ce baromètre : ${n}`,`Créé par : ${txt(q('pa').value,120)}`,par==='pdf'?'Document : PDF joint à cet e-mail':`Lien : ${lien()}`,`Accord de l’auteur : ${accord?'oui, je peux transmettre son accord écrit':'pas encore demandé ou reçu'}`,'','J’ai compris qu’il sera publié seulement une fois cet accord donné.'].join('\n');
      courrier('Proposition de baromètre : '+n,c,par==='pdf'?'Pense à joindre le PDF avant d’envoyer.':'')}}})}
/* Tout passe par la messagerie de la personne : l'e-mail s'ouvre déjà rempli, elle l'envoie elle-même.
   Outlook sous Windows coupe les liens mailto au-delà de 2000 caractères : le texte est alors copié, à coller dans l'e-mail. */
async function courrier(sujet,corps,rappel='',titre='Il te reste à l’envoyer'){const e=encodeURIComponent,A=contact(),t=corps.replace(/\r?\n/g,'\r\n'),max=/Windows/.test(navigator.userAgent)?1900:15000,long=v=>e(t).length>v,colle='(Colle ici le message : Ctrl+V)',cm=long(max),cg=long(6000),
    um=`mailto:${A}?subject=${e(sujet)}&body=${e(cm?colle:t)}`,ug=`https://mail.google.com/mail/?view=cm&fs=1&to=${e(A)}&su=${e(sujet)}&body=${e(cg?colle:t)}`,copie=()=>copier(t);
  if(cm)copie();const ouvrir=()=>{const a=document.createElement('a');a.href=um;document.body.append(a);a.click();a.remove()};ouvrir();snd.drop();buzz(12);
  K.sheet(`<h2 data-in style="margin-bottom:14px">${titre}</h2><p class="aid" data-in style="margin:0 0 16px">Ta messagerie s’ouvre avec un e-mail pour <b style="color:var(--ink);overflow-wrap:anywhere">${esc(A)}</b>.${cm?' <b style="color:var(--ink)">Le message est copié : colle-le dans l’e-mail.</b>':''}</p>${rappel?`<p class="avis" data-in style="margin-bottom:16px">${icon('box')}<span>${rappel}</span></p>`:''}<span class="lab" data-in>Rien ne s’ouvre ?</span><div class="stack"><a class="btn wide press" id="eg" data-in target="_blank" rel="noopener noreferrer" href="${esc(ug)}">Ouvrir dans Gmail</a><button class="btn wide press" id="ec" data-in>${corps?'Copier le message':'Copier l’adresse'}</button></div>`,{init(el){if(cg)$('#eg',el).addEventListener('click',copie);
    $('#ec',el).onclick=async()=>K.toast(await copier(corps?`À : ${A}\nObjet : ${sujet}\n\n${corps}`:A)?(corps?'Message copié':'Adresse copiée'):'Copie bloquée par le navigateur')}})}
const contacter=()=>courrier('Les baromètres','','','Écris-nous');
function manque(el,L){for(const[i,ok,msg]of L){const e=$('#'+i,el);if(!ok(e.value.trim())){shake(e);e.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});e.focus({preventScroll:true});snd.pop();K.toast(msg,'pen');return true}}return false}
/* rendre public un baromètre qu'on a créé */
function proposerMien(b){snd.pop();const p=prete(b);if(p){K.toast(p,'pen');return}let qui='moi',aut=b.source;K.sheet(`<h2 data-in style="margin-bottom:14px">Rends-le public</h2><p class="aid" data-in style="margin:0 0 18px">Tu nous l’envoies par e-mail. On le relit, puis il apparaît à l’accueil pour tout le monde.</p><span class="lab" data-in>Qui a écrit les phrases ?</span><div data-in id="qs"></div><div id="qa" style="margin-top:14px"></div><div class="duo" data-in style="margin-top:16px"><button class="btn press" id="no">Annuler</button><button class="btn pri press" id="ok">Ouvrir l’e-mail</button></div>`,{init(el,S){const Q=$('#qa',el);
    const vue=()=>{Q.innerHTML=qui==='moi'?'':`<label class="field"><span>Son nom (auteur, association…)</span><input id="pa" maxlength="90" value="${esc(aut)}"></label><p class="avis" style="margin-bottom:14px">${icon('shield')}<span>Il sera publié seulement avec son accord.</span></p>`;if(Q.firstElementChild){$('#pa',el).oninput=e=>aut=e.target.value;from(Q,{transform:'translateY(16px)'})}};
    $('#qs',el).append(K.seg([['moi','Moi'],['autre','Quelqu’un d’autre']],qui,v=>{qui=v;vue()},'Qui a écrit les phrases'));$('#no',el).onclick=()=>S.close();
    $('#ok',el).onclick=async()=>{if(qui==='autre'&&manque(el,[['pa',v=>v,'Écris le nom de l’auteur']]))return;const l=await lienPour({...b,source:qui==='autre'?txt(aut,90):b.source});
      const c=['Bonjour,','',`J’aimerais rendre public ce baromètre : ${b.nom}`,`Phrases écrites par : ${qui==='moi'?'moi':txt(aut,90)+' (accord à vérifier)'}`,'',...(l?['Pour le tester :',l]:b.cartes.map((c,i)=>`${i+1}. [${b.zones[zone(b,i)]}] ${c[0]}${c[1]?`\n   ${c[1]}`:''}`))].join('\n');
      b.dem=1;sauver();S.close();courrier('Baromètre à rendre public : '+b.nom,c)}}})}
/* emporter un baromètre : la règle graduée en PDF, ou un tableur */
function exporter(b){snd.pop();const p=!b.nom?'Donne un nom à ton baromètre':!b.cartes.length?'Place d’abord une phrase dans une zone':'';if(p){K.toast(p,'pen');if(!b.nom&&$('#nom')){shake($('#nom'));$('#nom').focus()}return}
  K.sheet(`<h2 data-in>Exporte ton baromètre</h2><div class="choix">${ligne('xp',REGLE,'PDF','Une règle à imprimer, en A4')}${ligne('xt',GRIL,'Tableur','Pour Excel, LibreOffice…')}</div>`,{init(el,S){let pris=false;const va=f=>async()=>{if(pris)return;pris=true;snd.drop();buzz(12);try{const x=await f(b);EXPORT.donner(x);S.close();setTimeout(()=>K.toast(x.perdu?'Des caractères manquent dans le PDF':'Baromètre exporté',x.perdu?'pen':'check'),calm()?0:300)}catch(e){console.warn(e);pris=false;K.toast('L’export n’a pas marché, réessaie','x')}};
    $('#xp',el).onclick=va(EXPORT.pdf);$('#xt',el).onclick=va(EXPORT.xlsx)}})}
function choisir(acc,cb){const i=document.createElement('input');i.type='file';i.accept=acc;i.onchange=()=>i.files[0]&&cb(i.files[0]);i.click()}
function creer(c,o={}){const n=c.length,k=uid();B[k]=net({nom:'',aide:'Urgence : 17 / 112',couleur:'',cartes:c,vert:n?Math.max(1,Math.round(n*.22)):0,jaune:n?Math.max(2,Math.round(n*.7)):0,...o});sauver();editer(k);return k}

/* ---------- Lire un PDF ---------- */
let pdfjs=null;
const cad=()=>$('.cad')?.outerHTML||'';
async function lignes(f){if(!pdfjs){pdfjs=await import('./pdf/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc=new URL('pdf/pdf.worker.min.mjs',location.href).href}
  const T=pdfjs.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false}),d=await T.promise,out=[];
  for(let p=1;p<=Math.min(d.numPages,12);p++){const c=await(await d.getPage(p)).getTextContent(),I=c.items.filter(i=>i.str&&i.str.trim()).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width,h:Math.hypot(i.transform[2],i.transform[3])||i.height||10}));
    /* mots posés sur la même ligne et proches : un même morceau */
    I.sort((a,b)=>Math.abs(a.y-b.y)>Math.min(a.h,b.h)*.45?b.y-a.y:a.x-b.x);const L=[];
    for(const i of I){const l=L.findLast(l=>Math.abs(l.y-i.y)<Math.min(l.h,i.h)*.5&&i.x-l.x2<l.h*1.6&&i.x-l.x2>-l.h*2);if(l){l.s+=(i.x-l.x2>l.h*.14&&!/\s$/.test(l.s)&&!/^\s/.test(i.s)?' ':'')+i.s;l.x2=i.x+i.w}else L.push({...i,x2:i.x+i.w,p})}
    out.push(...L)}
  T.destroy();return out}
function phrases(L){const P=[];
  for(const l of L){let s=l.s.replace(/\s+/g,' ').trim();const num=/^(\d{1,2})\s*([.):\-–•]|\s|$)/.exec(s),puce=/^[•●▪◦■►✓*\-–—]\s*/.test(s);if(/^\d{1,3}\s*[.)]?$/.test(s))continue;
    s=s.replace(/^\d{1,2}\s*[.):\-–•]?\s+/,'').replace(/^[•●▪◦■►✓*\-–—]\s*/,'').trim();if(!s)continue;
    /* une ligne sans majuscule continue la phrase du dessus, dans la même colonne */
    const q=P.findLast(q=>q.p===l.p&&q.y-l.y>0&&q.y-l.y<Math.max(q.h,l.h)*1.9&&Math.abs(q.h-l.h)<q.h*.3&&l.x<q.x2&&l.x2>q.x);
    const suite=/^[a-zà-ÿœ(«»"'’,;:!?…]/.test(s)&&!puce&&!num;
    const ouverte=q&&!num&&!puce&&(/[,;:'’(-]$/.test(q.s)||q.s.split('(').length>q.s.split(')').length);
    if(q&&(suite||ouverte)){q.s+=(/-$/.test(q.s)?'':' ')+s;q.y=l.y;q.x=Math.min(q.x,l.x);q.x2=Math.max(q.x2,l.x2)}else P.push({s,x:l.x,x2:l.x2,y:l.y,h:l.h,p:l.p})}
  const vu=new Set();return P.map(p=>p.s.replace(/\s+([,.…])/g,'$1').trim()).filter(s=>s.length>2&&!vu.has(s)&&vu.add(s)).slice(0,160).map(s=>({s:s.slice(0,140),on:s.length>=12&&s.length<=140&&/\s/.test(s)&&s!==s.toUpperCase()&&!/https?:|www\.|@|©|\b0\d([ .]?\d\d){4}|\b(3919|3018|3928|39 28)\b/i.test(s)}))}
async function lirePdf(f){const s=K.sheet(`<h2 data-in>Lecture du PDF</h2><div class="lect" data-in>${cad()}</div><p class="aid" style="margin:0;text-align:center">Le fichier reste sur ton appareil.</p>`,{});const g=$('.lect .ai',s.el);let n=0;const a=g&&new Spring(-60,x=>g.setAttribute('transform',`rotate(${x} 120 118)`),{k:60,z:.3}),t=setInterval(()=>a&&a.to(n++%2?-60:60),420);
  let P=null,err=false;try{[P]=await Promise.all([lignes(f).then(phrases),K.wait(900)])}catch(e){err=true;console.warn(e)}clearInterval(t);if(s.dead)return;s.close();
  setTimeout(()=>err?K.toast('Ce PDF ne s’ouvre pas','x'):P.filter(p=>p.on).length<3?scan():trier(P,f.name),calm()?0:360)}
function trier(P,nom){const s=K.sheet(`<h2 data-in style="margin-bottom:16px">Quelles phrases garder ?</h2><p class="aid" data-in>Dans l’ordre, de la plus saine à la plus grave. Tu pourras tout corriger ensuite.</p><div class="stack">${P.map((p,i)=>`<button class="cand press big ${p.on?'on':''}" data-i="${i}" aria-pressed="${p.on}"><i>${icon('check')}</i>${esc(p.s)}</button>`).join('')}</div><div class="foot"><button class="btn press" id="inv">Inverser</button><button class="btn pri grow press" id="ok"></button></div>`,{init(el,S){
    const maj=()=>{const n=P.filter(p=>p.on).length,b=$('#ok',el);b.textContent=n>MAX?`${n} phrases, ${MAX} au plus`:`Garder ${n} phrase${n>1?'s':''}`;b.disabled=n<3||n>MAX};maj();
    $$('.cand',el).forEach(b=>b.onclick=()=>{const p=P[b.dataset.i];p.on=!p.on;b.classList.toggle('on',p.on);b.setAttribute('aria-pressed',p.on);snd.pop();buzz(5);maj()});
    $('#inv',el).onclick=()=>{S.close();P.reverse();setTimeout(()=>trier(P,nom),calm()?0:360)};
    $('#ok',el).onclick=()=>{S.close();snd.drop();setTimeout(()=>creer(P.filter(p=>p.on).map(p=>[p.s,'']),{nom:''}),calm()?0:260)}}})}
/* PDF fait d'images : ChatGPT peut le lire */
function scan(){pont('Ce PDF est une image',`Aucun texte à lire dedans. ChatGPT peut le faire : joins-lui le PDF avec la demande.`,
`Voici un PDF de baromètre de prévention (violentomètre ou équivalent). Recopie ses phrases exactement, sans rien ajouter ni reformuler, dans l'ordre, de la situation la plus saine à la plus grave.
Réponds uniquement par un tableau JSON, sans autre texte, sous cette forme :
[{"zone":"vert","phrase":"..."},{"zone":"jaune","phrase":"..."},{"zone":"rouge","phrase":"..."}]
La zone est celle imprimée sur le document : vert (sain), jaune (vigilance), rouge (danger).`,
  t=>{const L=json(t);if(!L)return'';const c=L.map(o=>({s:txt(o&&o.phrase,140),z:ZS.indexOf(o&&o.zone)})).filter(o=>o.s).slice(0,MAX);if(c.length<3)return'';c.forEach(o=>{if(o.z<0)o.z=1});c.sort((a,b)=>a.z-b.z);const v=c.filter(o=>o.z===0).length,j=v+c.filter(o=>o.z===1).length;setTimeout(()=>creer(c.map(o=>[o.s,'']),{vert:v,jaune:j}),calm()?0:300);return`${c.length} phrases reprises`})}

/* ---------- Le pont avec ChatGPT : une demande copiée, une réponse collée ---------- */
const json=t=>{const a=t.indexOf('['),b=t.lastIndexOf(']');if(a<0||b<a)return null;try{const L=JSON.parse(t.slice(a,b+1));return Array.isArray(L)?L:null}catch(_){return null}};
async function copier(t){try{await navigator.clipboard.writeText(t);return true}catch(_){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}}
function pont(titre,aide,demande,lire){K.sheet(`<h2 data-in style="margin-bottom:16px">${titre}</h2><p class="aid" data-in>${aide}</p>
  <div class="etp" data-in><i>1</i>Envoie la demande</div><button class="btn pri wide press" id="ch" data-in>Copier et ouvrir ChatGPT</button>
  <div class="etp" data-in><i>2</i>Colle sa réponse ici</div><textarea class="col" id="rep" data-in aria-label="Réponse de ChatGPT" placeholder="Copie toute la réponse, puis colle-la ici"></textarea>
  <div class="foot"><button class="btn press" id="col">Coller</button><button class="btn pri grow press" id="ok" disabled>Utiliser</button></div>`,{init(el,s){const r=$('#rep',el),ok=$('#ok',el),maj=()=>ok.disabled=!r.value.trim();
    $('#ch',el).onclick=()=>{const u='https://chatgpt.com/?q='+encodeURIComponent(demande);copier(demande).then(c=>K.toast(c?'Demande copiée':'Copie bloquée par le navigateur',c?'check':'x'));window.open(u.length<7000?u:'https://chatgpt.com/','_blank','noopener')};
    r.oninput=maj;$('#col',el).onclick=async()=>{try{r.value=await navigator.clipboard.readText();maj()}catch(_){r.focus();K.toast('Colle avec un appui long ou Ctrl+V','pen')}};
    ok.onclick=()=>{const m=lire(r.value);if(!m){shake(r);K.toast('Réponse incomplète : copie-la en entier','x');return}snd.drop();s.close();K.toast(m)}}})}

/* ---------- L'éditeur ---------- */
/* une seule carte à écrire, qu'on glisse ensuite à sa place, comme dans le jeu. L'ordre va du plus sain au plus grave. */
const brou={};
function editer(k){const b=B[k];J.quitter();const st=stage(),teint=()=>J.teinte(st,k),D=brou[k]=brou[k]||['',''];teint();
  st.innerHTML=`<main class="atel"><header class="jh"><button class="rnd press" id="ret" aria-label="Retour à l’accueil">${icon('home')}</button><input id="nom" maxlength="40" placeholder="Nom du baromètre" aria-label="Nom du baromètre" value="${esc(b.nom)}"><button class="rnd press" id="det" aria-label="Couleur, source et autres détails">${icon('tune')}</button><button class="rnd press" id="exp" aria-label="Exporter en PDF ou en tableur">${EXPO}</button><button class="jouer press" id="jou" aria-label="Jouer">${icon('play')}Jouer</button></header>
   <div class="fab"><div class="gau"><section class="cmp"><div class="ct"><b></b><button class="press" id="fini">Terminé</button></div><textarea class="p1" maxlength="140" aria-label="Phrase" placeholder="Écris une situation"></textarea><textarea class="p2" maxlength="420" aria-label="Explication" placeholder="L’explication, montrée après le classement (facultatif)"></textarea><button class="prise" aria-label="Glisser la carte à sa place">${POI}<span></span></button></section></div>
   <div class="rang">${ZS.map(z=>`<section class="bz" data-z="${z}"><button class="bt press big"><b></b></button><div class="lb"></div></section>`).join('')}</div></div></main>`;
  let ed=-1,tm;const garde=()=>{clearTimeout(tm);tm=setTimeout(sauver,250)};
  const p1=$('.p1'),p2=$('.p2'),cmp=$('.cmp'),prise=$('.prise'),R=()=>$$('.lg').filter(e=>!e.classList.contains('parti')),base=z=>z==='vert'?0:z==='jaune'?b.vert:b.jaune;
  const ote=i=>{const c=b.cartes.splice(i,1)[0];if(i<b.vert)b.vert--;if(i<b.jaune)b.jaune--;return c},met=(c,z,n)=>{const i=base(z)+n;b.cartes.splice(i,0,c);if(z==='vert')b.vert++;if(z!=='rouge')b.jaune++;return i};
  /* les lignes glissent vers leur nouvelle place */
  const flip=f=>{const A=new Map($$('.lg').map(e=>[e._c,e.getBoundingClientRect()]));f();$$('.lg').forEach(e=>{const o=A.get(e._c);if(!o||!o.height)return;const n=e.getBoundingClientRect(),x=o.left-n.left,y=o.top-n.top;if(x||y)from(e,{transform:`translate(${x}px,${y}px)`,opacity:1})})};
  const vue=()=>{const e=ed>=0;cmp.classList.toggle('ed',e);$('.ct b').textContent=e?`Phrase ${ed+1}`:'Nouvelle phrase';$('span',prise).textContent=e?'Glisse-la pour la déplacer':'Glisse-la à sa place';$$('.lg').forEach((l,i)=>l.classList.toggle('sel',i===ed))};
  const charge=()=>{const c=ed>=0?b.cartes[ed]:D;p1.value=c[0];p2.value=c[1];vue()};
  const choisis=i=>{ed=i;charge();from(cmp,{transform:'scale(.95) rotate(-1.5deg)',opacity:1},{ease:K.POP});if(i>=0&&b.cartes[i][2]){b.cartes[i][2]=0;const t=$$('.lg')[i]&&$('.rel',$$('.lg')[i]);t&&t.remove();garde()}};
  function liste(){$$('.bz').forEach(s=>{const z=s.dataset.z,B0=base(z),L=b.cartes.slice(B0,z==='vert'?b.vert:z==='jaune'?b.jaune:undefined),l=$('.lb',s);$('.bt b',s).textContent=b.zones[z];$('.bt',s).setAttribute('aria-label',`Placer la carte dans ${b.zones[z]}`);l.innerHTML='';
      L.forEach((c,n)=>{const i=B0+n,e=document.createElement('div');e.className='lg';e._c=c;e.innerHTML=`<button class="lt"><b>${i+1}</b><span>${esc(c[0])}${c[2]?' <em class="rel">À relire</em>':''}</span></button><button class="eff" aria-label="Effacer la phrase ${i+1}">${icon('x')}</button><i class="poi" aria-hidden="true">${POI}</i>`;l.append(e);const t=$('.lt',e);t.setAttribute('aria-label',`Phrase ${i+1} : ${c[0]}. Entrée pour modifier, flèches haut et bas pour déplacer`);
        t.onclick=()=>{if(e._d)return;snd.pop();choisis(ed===i?-1:i);if(ed>=0&&matchMedia('(pointer:fine)').matches)p1.focus()};
        t.onkeydown=v=>{const d=v.key==='ArrowUp'?-1:v.key==='ArrowDown'?1:0;if(!d)return;v.preventDefault();pas(i,d)};
        $('.eff',e).onclick=()=>{snd.drop();const f=()=>flip(()=>{ote(i);if(ed===i){ed=-1;charge()}else if(ed>i)ed--;liste();garde()});if(calm())return f();e.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(50%) rotate(6deg)'}],{duration:200,easing:'ease-in',fill:'forwards'}).onfinish=f};
        const go=v=>{if(v.button||v.target.closest('.eff'))return;if(v.pointerType==='touch'&&!v.target.closest('.poi'))return;porte(v,{c,i,src:e})};e.addEventListener('pointerdown',go)});
      if(!L.length)l.innerHTML='<p class="vid">Glisse une carte ici</p>'});vue()}
  /* au clavier : d'une ligne à l'autre, et d'une zone à la suivante */
  function pas(i,d){const z=zone(b,i),m=ZS.indexOf(z);let c=i;flip(()=>{const dern=z==='vert'?b.vert-1:z==='jaune'?b.jaune-1:b.cartes.length-1;if(d>0&&i===dern){if(m===2)return;met(ote(i),ZS[m+1],0)}else if(d<0&&i===base(z)){if(m===0)return;const y=ZS[m-1];const q=ote(i);met(q,y,(y==='vert'?b.vert:b.jaune-b.vert))}else{const q=ote(i);c=met(q,z,i-(z==='vert'?0:z==='jaune'?b.vert:b.jaune)+d)}liste();garde()});snd.pop();ed=-1;charge();const t=$$('.lt')[c];t&&t.focus()}
  const pose=(z,n,o)=>{let i;flip(()=>{const c=o.i>=0?ote(o.i):[txt(D[0],140),txt(D[1],420)];i=met(c,z,n);if(o.i<0){D[0]=D[1]='';ed=-1}else ed=-1;liste();charge();garde()});const e=$$('.lg')[i];snd.drop();buzz(12);gulp(e,.1);gulp($('.bt',e.closest('.bz')),.12);e.scrollIntoView({block:'nearest',behavior:calm()?'auto':'smooth'});if(o.i<0&&matchMedia('(pointer:fine)').matches)p1.focus({preventScroll:true})};
  const pret=()=>{if(ed<0&&!txt(D[0],140)){shake(cmp);p1.focus();K.toast('Écris d’abord la phrase','pen');return false}if(ed<0&&b.cartes.length>=MAX){K.toast(`${MAX} phrases au plus`,'x');return false}return true};
  /* porter une carte : elle suit le doigt, la liste s'écarte là où elle va tomber */
  function porte(ev,o){let g=null,cible=null,sc=0,x=ev.clientX,y=ev.clientY,vx=0;const x0=x,y0=y,id=ev.pointerId,el=ev.currentTarget,trou=document.createElement('div');trou.className='trou';let X,Y,Q;
    const lever=()=>{if(o.i<0&&!pret()){fin(false);return false}const w=Math.min(320,$('.lb').offsetWidth),c=o.i>=0?b.cartes[o.i]:D,q=o.src.getBoundingClientRect(),A=app().getBoundingClientRect();g=document.createElement('div');g.className='vol';g.style.width=w+'px';g.innerHTML=`<span>${esc(c[0])}</span>`;app().append(g);const h=g.offsetHeight;trou.style.height=h+'px';
      const dr=()=>g&&(g.style.transform=`translate3d(${(X.x-A.left-w/2).toFixed(1)}px,${(Y.x-A.top-h/2).toFixed(1)}px,0) rotate(${Q.x.toFixed(1)}deg)`),n=()=>{};X=new Spring(q.left+q.width/2,n,{k:520,z:.68});Y=new Spring(q.top+q.height/2,n,{k:520,z:.68});Q=new Spring(0,n,{k:200,z:.4,eps:.05});X.cb=Y.cb=Q.cb=dr;dr();from(g.firstChild,{transform:'scale(1.25)'},{ease:K.POP});
      if(o.i>=0){const l=$$('.lg')[o.i];flip(()=>l.classList.add('parti'))}cmp.classList.toggle('porte',o.src===cmp);buzz(12);snd.pop();
      sc=setInterval(()=>{const c=J.droit.matches?$('.fab'):cible&&cible.l;if(!c)return;const r=c.getBoundingClientRect(),v=y<r.top+60?-9:y>r.bottom-60?9:0;if(v){c.scrollTop+=v;viser()}},16);return true};
    const viser=()=>{const s=$$('.bz').find(s=>{const r=s.getBoundingClientRect();return x>=r.left-6&&x<=r.right+6&&y>=r.top-6&&y<=r.bottom+6});let n=null;if(s){const l=$('.lb',s),t=l.getBoundingClientRect().top-l.scrollTop,L=R().filter(e=>e.parentNode===l);n={s,l,n:L.filter(e=>t+e.offsetTop+e.offsetHeight/2<y).length,L}}
      if((n&&cible&&n.l===cible.l&&n.n===cible.n)||(!n&&!cible))return;if(n&&(!cible||n.l!==cible.l))gulp($('.bt',n.s),.08);cible=n;buzz(5);$$('.bz').forEach(e=>e.classList.toggle('vise',!!n&&e===n.s));flip(()=>{if(n)n.l.insertBefore(trou,n.L[n.n]||null);else trou.remove()});if(n)K.note(300+(base(n.s.dataset.z)+n.n)*16,0,.05,'sine',.04)};
    const mv=e=>{if(e.pointerId!==id)return;vx=vx*.7+.3*(e.clientX-x);x=e.clientX;y=e.clientY;if(!g){if(Math.hypot(x-x0,y-y0)<7)return;if(!lever())return;o.src._d=1}if(e.cancelable)e.preventDefault();X.to(x);Y.to(y);Q.to(clamp(vx*1.4,-14,14));viser()};
    const fin=ok=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',an);clearInterval(sc);setTimeout(()=>o.src._d=0,60);if(!g)return;const G=g,c=ok?cible:null,A=app().getBoundingClientRect(),q=(c?trou:o.src.classList.contains('parti')?$('.rang'):o.src).getBoundingClientRect();
      const bout=()=>{g=null;G.remove();trou.remove();$$('.bz').forEach(e=>e.classList.remove('vise'));cmp.classList.remove('porte');if(c)pose(c.s.dataset.z,c.n,o);else{flip(()=>$$('.parti').forEach(e=>e.classList.remove('parti')))}};
      [X,Y,Q].forEach(s=>s.set(s.x));const T=G.style.transform;if(calm())return bout();G.animate([{transform:T},{transform:`translate3d(${q.left-A.left+(c?0:q.width/2-G.offsetWidth/2)}px,${q.top-A.top+(c?0:q.height/2)}px,0)`,opacity:c?1:0}],{duration:c?170:260,easing:'cubic-bezier(.3,.8,.4,1)',fill:'forwards'}).onfinish=bout};
    const up=e=>e.pointerId===id&&fin(true),an=e=>e.pointerId===id&&fin(false);addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',an)}
  cmp.addEventListener('pointerdown',v=>{if(v.button||v.target.closest('textarea,#fini'))return;if(v.pointerType==='touch'&&!v.target.closest('.prise'))return;porte(v,{i:ed,src:cmp})});
  prise.onclick=()=>{if(cmp._d)return;if(pret()){$$('.bt').forEach((e,i)=>setTimeout(()=>gulp(e,.16),i*80));K.toast('Glisse-la dans une zone','pen')}};
  $$('.bt').forEach(t=>t.onclick=()=>{if(!pret())return;const z=t.closest('.bz').dataset.z,o={i:ed};let n=(z==='vert'?b.vert:z==='jaune'?b.jaune:b.cartes.length)-base(z);if(ed>=0&&zone(b,ed)===z)n--;pose(z,n,o)});
  p1.oninput=()=>{const v=p1.value.replace(/\n/g,' ');if(ed<0)D[0]=v;else if(txt(v,140)){b.cartes[ed][0]=txt(v,140);const e=$$('.lg')[ed];$('span',e).textContent=b.cartes[ed][0];garde()}};
  p2.oninput=()=>{if(ed<0)D[1]=p2.value;else{b.cartes[ed][1]=txt(p2.value,420);garde()}};
  p1.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();p2.focus()}};$('#fini').onclick=()=>{snd.pop();choisis(-1)};
  $('#nom').oninput=e=>{b.nom=txt(e.target.value,40);garde()};$('#nom').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
  $('#det').onclick=()=>{snd.pop();const F=[['note','En une ligne','Les relations entre camarades',90],['tag','Au dos de chaque carte','Au lycée…',60],['source','Source ou auteur','Qui a écrit les phrases ?',90],['lien','Lien vers la source','https://',300],['aide','Numéros d’aide','Besoin d’aide : 3919',120]];
    K.sheet(`<h2 data-in>Détails</h2><span class="lab">Couleur</span><div id="nu" data-in></div>${F.map(([n,l,p,m])=>`<label class="field" data-in><span>${l}</span><input data-f="${n}" maxlength="${m}" placeholder="${p}" value="${esc(b[n])}" ${n==='lien'?'type="url" inputmode="url"':''}></label>`).join('')}<span class="lab">Nom des trois zones</span><div class="nz" data-in>${ZS.map(z=>`<input data-z="${z}" maxlength="14" value="${esc(b.zones[z])}" aria-label="Nom de la zone">`).join('')}</div><button class="btn wide press" id="ex2">${EXPO}Exporter</button>${contact()?`<button class="btn wide press" id="pr2">${PART}Rendre public</button>`:''}<button class="btn bye wide press" id="sup">Supprimer ce baromètre</button>`,{init(el,S){const n=J.nuancier(b.couleur,c=>{b.couleur=c;teint();garde()});$('#nu',el).append(n);n.ouvre();
      $$('[data-f]',el).forEach(i=>i.oninput=()=>{b[i.dataset.f]=i.dataset.f==='lien'?url(i.value):txt(i.value,300);garde()});$$('.nz input',el).forEach(i=>i.oninput=()=>{b.zones[i.dataset.z]=txt(i.value,14)||J.ZN0[i.dataset.z];$(`.bz[data-z=${i.dataset.z}] .bt b`).textContent=b.zones[i.dataset.z];garde()});
      $('#ex2',el).onclick=()=>{S.close();setTimeout(()=>exporter(b),calm()?0:320)};
      const p2=$('#pr2',el);if(p2)p2.onclick=()=>{S.close();setTimeout(()=>proposerMien(b),calm()?0:320)};
      $('#sup',el).onclick=()=>{S.close();setTimeout(()=>K.confirm('Supprimer ce baromètre ?','Supprimer',()=>{delete B[k];delete brou[k];sauver();J.accueil()}),calm()?0:300)}}})};
  $('#exp').onclick=()=>exporter(b);
  $('#ret').onclick=()=>{snd.pop();clearTimeout(tm);if(!b.nom&&!b.cartes.length&&!txt(D[0],1))delete B[k];sauver();J.accueil()};K.onBack=()=>{const r=$('#ret');if(r){r.click();return true}return J.dos()};
  $('#jou').onclick=()=>{const m=prete(b);if(m){shake($('#jou'));K.toast(m,'pen');if(!b.nom)$('#nom').focus();return}clearTimeout(tm);sauver();const v=b.cartes.filter(c=>!c[1]).length;if(!v||b.sans)return J.lancer(k);
    snd.pop();K.sheet(`<h2 data-in style="margin-bottom:14px">${v===b.cartes.length?'Pas encore d’explications':`${v} phrase${v>1?'s':''} sans explication`}</h2><p class="aid" data-in>Le jeu marche sans : après chaque carte, on voit seulement la bonne zone. Pour en ajouter une, touche la phrase.</p><div class="stack" data-in><button class="btn pri wide press" id="ec">Les écrire</button><button class="btn wide press" id="qd">Jouer quand même</button></div>`,{init(el,q){$('#ec',el).onclick=()=>{q.close();setTimeout(()=>{choisis(b.cartes.findIndex(c=>!c[1]));p2.focus()},calm()?0:320)};$('#qd',el).onclick=()=>{b.sans=true;q.close();setTimeout(()=>J.lancer(k),calm()?0:320)}}})};
  liste();charge();from($('.jh'),{transform:'translateY(-100%)'},{delay:40});from(cmp,{transform:'translateY(60px) rotate(-5deg) scale(.9)'},{delay:90,ease:K.POP});$$('.bz').forEach((e,i)=>from(e,{transform:J.droit.matches?'translateY(90px)':'translateX(80px)'},{delay:120+i*70}));$$('.lg').slice(0,30).forEach((e,i)=>from(e,{transform:'scale(.7)'},{delay:240+i*22,ease:K.POP}))}

/* ---------- Liens déjà envoyés : ils s'ouvrent toujours, mais on n'en crée plus ---------- */
const flux=async(u,C)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(C)).arrayBuffer());
const d64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
function recu(b){b.recu=true;K.sheet(`<h2 data-in style="margin-bottom:14px">${esc(b.nom)}</h2><p class="aid" data-in>Un baromètre partagé avec toi : ${b.cartes.length} situations. ${b.source?`Source : ${esc(b.source)}.`:''}</p><div class="duo" data-in><button class="btn press" id="non">Non merci</button><button class="btn pri press" id="oui">Garder et jouer</button></div>`,{init(el,s){$('#non',el).onclick=()=>s.close();$('#oui',el).onclick=()=>{const m=JSON.stringify(b.cartes);let k=Object.keys(B).find(k=>B[k].perso&&B[k].nom===b.nom&&JSON.stringify(B[k].cartes)===m);if(!k){k=uid();B[k]=b;sauver()}s.close();setTimeout(()=>J.lancer(k),calm()?0:320)}}})}
/* lien contenu dans l'e-mail de proposition : la personne qui gère le site teste, puis fait ajouter le baromètre à publics.json. */
const pur=b=>({nom:b.nom,note:b.note,tag:b.tag,aide:b.aide,source:b.source,lien:b.lien,zones:b.zones,vert:b.vert,jaune:b.jaune,cartes:b.cartes.map(c=>[c[0],c[1]])});
async function lienPour(b){try{const u=await flux(new TextEncoder().encode(JSON.stringify(pur(b))),new CompressionStream('deflate-raw'));let t='';for(const o of u)t+=String.fromCharCode(o);return location.origin+location.pathname+'#p='+btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}catch(_){return''}}
function relire(b){K.sheet(`<h2 data-in style="margin-bottom:14px">${esc(b.nom)}</h2><p class="aid" data-in style="margin:0 0 16px">Un baromètre à rendre public : ${b.cartes.length} situations.${b.source?` Source : ${esc(b.source)}.`:''}</p><div class="stack" data-in><button class="btn pri wide press" id="vo">Le tester</button><button class="btn wide press" id="pu">Copier le lien</button></div><span class="lab" data-in style="margin-top:22px">Copier une réponse pour l’auteur</span><div class="duo" data-in><button class="btn press" id="oui">C’est public</button><button class="btn press" id="non">Pas retenu</button></div>`,{init(el,S){const cp=(f,m)=>async()=>{const c=await copier(await f);snd.pop();K.toast(c?m:'Copie bloquée par le navigateur',c?'check':'x')};
    $('#vo',el).onclick=()=>{snd.pop();S.close();setTimeout(()=>{const c=JSON.stringify(b.cartes);let k=Object.keys(B).find(k=>B[k].perso&&B[k].nom===b.nom&&JSON.stringify(B[k].cartes)===c);if(!k){k=uid();B[k]=net(b);sauver()}J.lancer(k)},calm()?0:320)};
    $('#pu',el).onclick=cp(lienPour(b),'Lien copié');
    $('#oui',el).onclick=cp(`Bonjour,\n\nC’est bon : ton baromètre « ${b.nom} » est maintenant public. Tout le monde peut y jouer depuis l’accueil :\n${location.origin+location.pathname.replace(/v3\/(index\.html)?$/,'')}\n\nMerci pour ton travail !`,'Copié : colle-le dans ta réponse');
    $('#non',el).onclick=cp(`Bonjour,\n\nMerci d’avoir proposé ton baromètre « ${b.nom} ». Il n’a pas été retenu pour être rendu public.\n\nIl reste sur ton appareil : tu peux continuer à y jouer, à le modifier et à l’exporter.`,'Copié : colle-le dans ta réponse')}})}
async function recevoir(){const m=/^#([bp])=([\w-]{20,60000})$/.exec(location.hash);if(!m)return;try{history.replaceState(history.state,'',location.pathname+location.search)}catch(_){}
  try{const u=await flux(d64(m[2]),new DecompressionStream('deflate-raw'));if(u.length>2e5)throw 0;const b=net(JSON.parse(new TextDecoder().decode(u)));if(!b||prete(b))throw 0;setTimeout(()=>m[1]==='p'?relire(b):recu(b),500)}catch(_){K.toast('Ce lien est incomplet','x')}}
addEventListener('hashchange',recevoir);
J.dos=K.onBack;window.ATELIER={BUL,contacter,contact,sauver,nouveau,editer,recevoir,creer,phrases,lignes,trier,lirePdf};
})();
