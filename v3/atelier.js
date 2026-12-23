/* L'atelier : créer un baromètre à la main ou depuis un PDF, le garder pour soi.
   Tout reste sur l'appareil. Pour publier un baromètre à tous, on le propose par e-mail. */
(()=>{
const {$,$$,esc,clamp,store,snd,buzz,icon,from,gulp,shake,app,stage,calm,Spring}=K,B=window.BARO,J=window.BAROJEU,ZS=J.ZS;
const POI='<svg class="ic" style="stroke:none" viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="8" cy="5" r="2.300"/><circle cx="16" cy="5" r="2.300"/><circle cx="8" cy="12" r="2.300"/><circle cx="16" cy="12" r="2.300"/><circle cx="8" cy="19" r="2.300"/><circle cx="16" cy="19" r="2.300"/></g></svg>';
const POUB='<svg class="ic fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l.9 12.500h9.200L17.500 7M10.300 11v5M13.700 11v5"/></svg>';
const MAX=40,uid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const txt=(v,n)=>String(v??'').replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,n);
const url=v=>{try{const u=new URL(v);return/^https?:$/.test(u.protocol)?u.href:''}catch(_){return''}};
/* tout ce qui entre (stockage, lien, fichier) passe par ce filtre */
function net(d){if(!d||typeof d!=='object'||!Array.isArray(d.cartes))return null;
  const c=d.cartes.slice(0,MAX).map(x=>Array.isArray(x)?[txt(x[0],140),txt(x[1],420),x[2]?1:0]:null).filter(Boolean),n=c.length,z=d.zones||{};
  const v=clamp(parseInt(d.vert)||0,0,n),j=clamp(parseInt(d.jaune)||0,v,n);
  return{perso:true,nom:txt(d.nom,40),note:txt(d.note,90),tag:txt(d.tag,60),aide:txt(d.aide,120),source:txt(d.source,90),lien:url(d.lien),plain:'baromètre',couleur:J.HEX.test(d.couleur)?d.couleur:'',
    zones:{vert:txt(z.vert,14)||'Respect',jaune:txt(z.jaune,14)||'Vigilance',rouge:txt(z.rouge,14)||'Danger'},vert:v,jaune:j,cartes:c,recu:!!d.recu,accord:d.accord?txt(d.accord,30):''}}
const idOk=k=>/^p[a-z0-9_]{3,40}$/.test(k);
{const s=store.get('persos',{});for(const k in s){const b=idOk(k)&&net(s[k]);if(b)B[k]=b}}
let plein=false;
const sauver=()=>{const o={};for(const k in B)if(B[k].perso&&!B[k].publ)o[k]=B[k];try{localStorage.setItem('baro.persos',JSON.stringify(o));plein=false}catch(_){if(!plein){plein=true;K.toast('Enregistrement impossible sur cet appareil','x')}}};
/* baromètres publics proposés à tout le monde : le fichier publics.json du dépôt */
fetch('publics.json').then(r=>r.ok?r.json():[]).then(L=>{if(Array.isArray(L))L.forEach((d,i)=>{const b=net(d);if(b&&prete(b)===''){delete b.perso;b.aide=esc(b.aide);b.publ=true;B['pub_'+i]=b}})}).catch(()=>{});
const zone=(b,i)=>i<b.vert?'vert':i<b.jaune?'jaune':'rouge';
function prete(b){if(!b.nom)return'Donne un nom à ton baromètre';if(b.cartes.some(c=>!c[0]))return'Une phrase est vide';if(b.cartes.length<3)return'Il faut au moins trois phrases';if(!b.vert||b.jaune===b.vert||b.jaune===b.cartes.length)return'Il faut une phrase dans chaque zone';return''}

/* ---------- Commencer ---------- */
const ligne=(id,ic,t,s)=>`<button class="row press big" data-in id="${id}"><span class="dot">${icon(ic)}</span><span class="tx"><b>${t}</b><small>${s}</small></span></button>`;
function nouveau(){snd.pop();K.sheet(`<h2 data-in>Crée ton baromètre</h2><div class="choix">${ligne('cp','card','À partir d’un PDF','Les phrases sont lues, tu choisis lesquelles garder')}${ligne('cm','pen','À la main','Tu écris les phrases une par une')}${contact()?ligne('cq','send','Proposer un baromètre à tous','Par un PDF ou un lien, publié après accord des ayants droit'):''}</div>`,{init(el,s){
  const pq=$('#cq',el);if(pq)pq.onclick=()=>{snd.pop();s.close();setTimeout(proposer,calm()?0:320)};
  $('#cm',el).onclick=()=>{snd.pop();s.close();setTimeout(()=>creer([['',''],['',''],['','']]),calm()?0:260)};
  $('#cp',el).onclick=()=>choisir('application/pdf,.pdf',f=>{s.close();lirePdf(f)})}})}
/* proposer un baromètre pour l'accueil : un e-mail préparé, envoyé par la personne. Caché tant que CONTACT est vide (donnees.js) */
const contact=()=>/^[^\s@?&]+@[^\s@?&]+\.[a-z]{2,}$/i.test(window.CONTACT||'')?window.CONTACT:'';
function proposer(){let par='pdf',accord=false;K.sheet(`<h2 data-in style="margin-bottom:16px">Proposer un baromètre</h2><p class="avis" style="margin-bottom:14px" data-in>${icon('shield')}<span>Le baromètre sera publié seulement une fois l’accord des ayants droit donné.</span></p><div data-in id="pm"></div><div id="pl" style="margin-top:14px"></div>
  <label class="field" data-in><span>Nom du baromètre</span><input id="pn" maxlength="60"></label><label class="field" data-in><span>Qui l’a créé ? (les ayants droit)</span><input id="pa" maxlength="120" placeholder="Association, ville, auteur…"></label><label class="field" data-in><span>Toi et ton établissement</span><input id="pt" maxlength="120"></label>
  <div class="acc" data-in><span>J’ai déjà l’accord écrit des ayants droit</span><span id="pg"></span></div><div class="foot"><button class="btn pri grow press" id="pe" disabled>Continuer</button></div>`,{init(el){
    const q=i=>$('#'+i,el),lien=()=>url(($('#pu',el)||{}).value||''),maj=()=>q('pe').disabled=!(txt(q('pn').value,60)&&txt(q('pa').value,120)&&txt(q('pt').value,120)&&(par==='pdf'||lien()));
    const vue=()=>{q('pl').innerHTML=par==='pdf'?'<p class="aid" style="margin:0 0 14px">Tu joindras le PDF toi-même à l’e-mail, à l’étape suivante.</p>':'<label class="field"><span>Lien vers le baromètre</span><input id="pu" type="url" inputmode="url" maxlength="400" placeholder="https://"></label>';from(q('pl').firstElementChild,{transform:'translateY(20px)'});maj()};
    q('pm').append(K.seg([['pdf','Un PDF'],['lien','Un lien']],par,v=>{par=v;vue()},'Façon de proposer'));q('pg').append(K.toggle(false,v=>{accord=v},'J’ai déjà l’accord écrit'));el.addEventListener('input',maj);vue();
    q('pe').onclick=()=>{const n=txt(q('pn').value,60),c=['Bonjour,','',`Je propose d’ajouter ce baromètre : ${n}`,`Créé par : ${txt(q('pa').value,120)}`,par==='pdf'?'Document : PDF joint à cet e-mail':`Lien : ${lien()}`,`Proposé par : ${txt(q('pt').value,120)}`,`Accord des ayants droit : ${accord?'oui, je peux transmettre leur accord écrit':'pas encore demandé ou reçu'}`,'','J’ai compris qu’il sera publié seulement une fois cet accord donné.'].join('\r\n');
      envoyer('Proposition de baromètre : '+n,c,par==='pdf'?'Pense à joindre le PDF avant d’envoyer.':'')}}})}
/* dernière étape commune : la personne envoie elle-même, par le moyen qu'elle a */
function envoyer(sujet,corps,rappel){snd.drop();const e=encodeURIComponent,A=contact();K.sheet(`<h2 data-in style="margin-bottom:14px">Ton message est prêt</h2>${rappel?`<p class="avis" data-in style="margin-bottom:14px">${icon('box')}<span>${rappel}</span></p>`:''}<p class="aid" data-in style="margin:0 0 16px">Il part de ta propre adresse, vers <b style="color:var(--ink);overflow-wrap:anywhere">${esc(A)}</b>. Choisis comment l’envoyer.</p><div class="stack"><a class="btn pri wide press" id="em" data-in href="${esc(`mailto:${A}?subject=${e(sujet)}&body=${e(corps)}`)}">Ma messagerie</a><a class="btn wide press" id="eg" data-in target="_blank" rel="noopener noreferrer" href="${esc(`https://mail.google.com/mail/?view=cm&fs=1&to=${e(A)}&su=${e(sujet)}&body=${e(corps)}`)}">Gmail</a><button class="btn wide press" id="ec" data-in>Copier le message</button></div>`,{init(el){$('#ec',el).onclick=async()=>K.toast(await copier(`À : ${A}\nObjet : ${sujet}\n\n${corps.replace(/\r/g,'')}`)?'Message copié':'Copie bloquée par le navigateur')}})}

/* ---------- Contact : un questionnaire, une question à la fois ---------- */
const SUJ=[['question','chat','Poser une question','Quelle est ta question ?'],['probleme','gear','Signaler un problème','Que s’est-il passé ?',['Sur quel appareil ?',['Téléphone','Tablette','Ordinateur','Tableau interactif']]],['idee','pen','Donner une idée','Quelle est ton idée ?'],['classe','school','L’utiliser avec un groupe','Qu’aimerais-tu savoir ?',['Avec qui ?',['Collège','Lycée','Association','Autre']]],['autre','send','Autre chose','Je t’écoute']];
function contacter(){snd.pop();const R={sujet:null,puce:'',msg:'',role:'',nom:'',etab:''};let n=0;
  K.sheet(`<div class="pts" aria-hidden="true"><i></i><i></i><i></i></div><div id="q"></div>`,{init(el,S){const q=$('#q',el);
    const puces=(t,L,k)=>`<span class="lab">${t}</span><div class="chips" data-k="${k}" role="group" aria-label="${t}">${L.map(x=>`<button type="button" class="chip press ${R[k]===x?'on':''}" aria-pressed="${R[k]===x}">${x}</button>`).join('')}</div>`;
    const pied=(t)=>`<div class="foot"><button class="btn press" id="av">Retour</button><button class="btn pri grow press" id="su">${t}</button></div>`;
    const vue=(d=1)=>{$$('.pts i',el).forEach((e,i)=>e.className=i<n?'fait':i===n?'ici':'');const s=R.sujet;
      q.innerHTML=n===0?`<h2>Pourquoi m’écris-tu ?</h2><div class="choix">${SUJ.map((s,i)=>`<button class="row press big" data-i="${i}"><span class="dot">${icon(s[1])}</span><span class="tx"><b>${s[2]}</b></span></button>`).join('')}</div><p class="avis" style="margin-top:16px">${icon('heart')}<span>Tu vis une situation difficile ? N’attends pas ma réponse. Harcèlement : 3018. Violences : 3919. Danger immédiat : 17 ou 112.</span></p>`
       :n===1?`<h2>${s[3]}</h2>${s[4]?puces(s[4][0],s[4][1],'puce'):''}<textarea class="col" id="ms" maxlength="1200" style="margin-top:16px;height:150px" aria-label="${s[3]}" placeholder="Écris ici">${esc(R.msg)}</textarea>${pied('Suivant')}`
       :`<h2>Et toi, qui es-tu ?</h2>${puces('Tu es',['Élève','Enseignant·e','CPE ou santé scolaire','Parent','Autre'],'role')}<label class="field" style="margin-top:18px"><span>Ton nom ou prénom</span><input id="nm" maxlength="80" value="${esc(R.nom)}" autocomplete="name"></label><label class="field"><span>Ton établissement (facultatif)</span><input id="et" maxlength="100" value="${esc(R.etab)}"></label>${pied('Préparer le message')}`;
      $('.sheet-in',el).scrollTop=0;[...q.children].forEach((e,i)=>e.classList.contains('foot')||from(e,{transform:`translateX(${d*90}px) rotate(${d*2}deg)`},{delay:i*55,ease:K.POP}));
      $$('.row',q).forEach((b,i)=>{from(b,{transform:`translateX(${d*110}px)`},{delay:60+i*50,ease:K.POP});b.onclick=()=>{if(R.sujet!==SUJ[i])R.puce='';R.sujet=SUJ[i];snd.pop();buzz(5);n=1;vue(1)}});
      $$('.chips',q).forEach(c=>$$('.chip',c).forEach(b=>b.onclick=()=>{const k=c.dataset.k;R[k]=R[k]===b.textContent?'':b.textContent;$$('.chip',c).forEach(x=>{const o=x.textContent===R[k];x.classList.toggle('on',o);x.setAttribute('aria-pressed',o)});gulp(b,.14);snd.pop();maj()}));
      const su=$('#su',q),maj=()=>{if(su)su.disabled=n===1?!R.msg.trim():!R.nom.trim()};for(const[i,k]of[['ms','msg'],['nm','nom'],['et','etab']]){const e=$('#'+i,q);if(e)e.oninput=()=>{R[k]=e.value;maj()}}maj();
      const av=$('#av',q);if(av)av.onclick=()=>{snd.pop();n--;vue(-1)};
      if(su)su.onclick=()=>{if(n===1){snd.pop();n=2;vue(1);return}const l=v=>txt(v,120);envoyer(`Les baromètres : ${R.sujet[2].toLowerCase()}`,['Bonjour,','',...(R.puce?[`${R.sujet[4][0]} ${R.puce}`,'']:[]),R.msg.trim().slice(0,1200).replace(/\r?\n/g,'\r\n'),'',l(R.nom)+(R.role?`, ${R.role.toLowerCase()}`:''),...(l(R.etab)?[l(R.etab)]:[])].join('\r\n'),'')}};
    vue()}})}
function choisir(acc,cb){const i=document.createElement('input');i.type='file';i.accept=acc;i.onchange=()=>i.files[0]&&cb(i.files[0]);i.click()}
function creer(c,o={}){const n=c.length,k=uid();B[k]=net({nom:'',aide:'Urgence : 17 / 112',couleur:'',cartes:c,vert:Math.max(1,Math.round(n*.22)),jaune:Math.max(2,Math.round(n*.7)),...o});sauver();editer(k);return k}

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
function expliquer(b,fini){const vides=b.cartes.filter(c=>c[0]&&!c[1]).length,cible=b.cartes.map((c,i)=>({i,c})).filter(o=>o.c[0]&&(vides?!o.c[1]:true));if(!cible.length){K.toast('Écris d’abord tes phrases','pen');return}
  const d=`Tu aides à préparer un baromètre de prévention pour des jeunes, intitulé « ${b.nom||'baromètre'} »${b.note?` (${b.note})`:''}. Pour chaque situation ci-dessous, écris une explication en français : deux phrases, 210 caractères au plus, langage simple, ton neutre et factuel, sans jugement sur la personne. Explique pourquoi la situation relève de sa zone ou ce qui aide à la repérer. N'invente ni chiffre, ni loi, ni citation.
Réponds uniquement par un tableau JSON, sans autre texte : [{"n":1,"explication":"..."}]

${cible.map(o=>`${o.i+1}. [${b.zones[zone(b,o.i)]}] ${o.c[0]}`).join('\n')}`;
  pont('Explications avec ChatGPT',`Tu passes par ton propre compte ChatGPT, sans frais en plus. ${vides?`${cible.length} explication${cible.length>1?'s':''} à écrire ; celles que tu as déjà ne changent pas.`:'Elles sont toutes écrites : la réponse les remplacera.'}`,d,t=>{const L=json(t);if(!L)return'';const ok=new Set(cible.map(o=>o.i));let n=0;for(const o of L){const i=parseInt(o&&o.n)-1,e=txt(o&&o.explication,420);if(ok.has(i)&&e){b.cartes[i][1]=e;b.cartes[i][2]=1;n++}}if(!n)return'';fini();return`${n} explication${n>1?'s':''} à relire`})}

/* ---------- L'éditeur ---------- */
function editer(k){const b=B[k];J.quitter();const st=stage(),teint=()=>J.teinte(st,k);teint();
  const F=[['nom','Nom','Le respectomètre',40],['note','En une ligne','Les relations entre collègues',90],['tag','En haut de chaque carte','Au travail…',60],['source','Source ou auteur','Qui a écrit les phrases ?',90],['lien','Lien vers la source','https://',300],['aide','Numéros d’aide','Besoin d’aide : 3919',120]];
  st.innerHTML=`<main class="atel"><header class="jh"><button class="rnd press" id="ret" aria-label="Retour à l’accueil">${icon('home')}</button><h1></h1><button class="rnd press" id="sup" aria-label="Supprimer ce baromètre">${POUB}</button><button class="jouer press" id="jou" aria-label="Jouer">${icon('play')}Jouer</button></header>
   <section class="reg"><p><span>Glisse les deux barres pour régler les zones</span><b id="cpt"></b></p><div class="re"></div></section>
   <div class="cols"><div class="fic"><div data-in>${F.map(([n,l,p,m])=>`<label class="field"><span>${l}</span><input data-f="${n}" maxlength="${m}" placeholder="${p}" value="${esc(b[n])}" ${n==='lien'?'type="url" inputmode="url"':''}></label>`).join('')}</div><span class="lab">Nom des trois zones</span><div class="nz" data-in>${ZS.map(z=>`<input data-z="${z}" maxlength="14" value="${esc(b.zones[z])}" aria-label="Nom de la zone">`).join('')}</div><span class="lab">Couleur</span><div id="nu" data-in></div></div>
   <div class="lst"><div class="acts"><button class="btn pri press" id="aj">${icon('plus')}Ajouter une phrase</button><button class="btn press" id="gpt">${icon('chat')}Explications avec ChatGPT</button></div><div id="L"></div></div></div></main>`;
  const titre=()=>{$('.jh h1').textContent=b.nom||'Ton baromètre';J.ajuste()};titre();
  let tm;const garde=()=>{clearTimeout(tm);tm=setTimeout(sauver,250)};
  $$('[data-f]').forEach(i=>i.oninput=()=>{b[i.dataset.f]=i.dataset.f==='lien'?url(i.value):txt(i.value,300);if(i.dataset.f==='nom')titre();garde()});
  $$('[data-z]',$('.nz')).forEach(i=>i.oninput=()=>{b.zones[i.dataset.z]=txt(i.value,14)||J.ZN0[i.dataset.z];garde()});
  $('#nu').append(J.nuancier(b.couleur,c=>{b.couleur=c;teint();garde()}));
  const haut=t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'};
  /* réglette : deux barres à ressort */
  const re=$('.re');let U=[];
  const regle=(saut)=>{const n=b.cartes.length;if($$('i',re).length!==n){re.innerHTML=b.cartes.map((_,i)=>`<i>${i+1}</i>`).join('')+'<u></u><u></u>';U=$$('u',re).map((u,i)=>new Spring(i?b.jaune:b.vert,x=>u.style.left=(n?x/n*100:0)+'%',{k:420,z:.5,eps:.004}))}
    $$('i',re).forEach((e,i)=>{const z=zone(b,i);if(e.dataset.c&&e.dataset.c!==z&&saut)gulp(e,.3);e.dataset.c=z});U[0].to(b.vert);U[1].to(b.jaune);U.forEach(u=>u.cb(u.x));$('#cpt').textContent=`${n} phrase${n>1?'s':''}`;
    $$('.ph').forEach((e,i)=>{e.dataset.c=zone(b,i);$('.num',e).textContent=i+1;$('.num',e).setAttribute('aria-label',`Phrase ${i+1}, zone ${b.zones[zone(b,i)]}. Changer de zone`)})};
  let tire=-1;const place=x=>{const r=re.getBoundingClientRect(),n=b.cartes.length,v=clamp(Math.round((x-r.left)/r.width*n),0,n);if(tire<0)tire=Math.abs(v-b.vert)<Math.abs(v-b.jaune)||(b.vert===b.jaune&&v<b.vert)?0:1;const a=[b.vert,b.jaune];if(tire===0)b.vert=clamp(v,Math.min(1,n),Math.max(0,b.jaune-1));else b.jaune=clamp(v,Math.min(n,b.vert+1),Math.max(b.vert,n-1));if(a[0]!==b.vert||a[1]!==b.jaune){buzz(5);K.note(260+v*16,0,.05,'sine',.05);regle(true);garde()}};
  re.onpointerdown=e=>{tire=-1;try{re.setPointerCapture(e.pointerId)}catch(_){}re._d=1;place(e.clientX)};re.onpointermove=e=>re._d&&place(e.clientX);re.onpointerup=re.onpointercancel=()=>re._d=0;
  const suivante=i=>{const z=zone(b,i);if(z==='vert')b.vert=i;else if(z==='jaune')b.jaune=i;else{b.vert=i+1;b.jaune=Math.max(b.jaune,i+1)}snd.pop();buzz(5);regle(true);gulp($$('.ph .num')[i],.3);garde()};
  function liste(){const L=$('#L');L.innerHTML=b.cartes.map((c,i)=>`<article class="ph"><button class="num"></button><div><textarea class="p1" rows="1" maxlength="140" placeholder="Écris une situation" aria-label="Phrase">${esc(c[0])}</textarea><textarea class="p2" rows="1" maxlength="420" placeholder="Explication, montrée après le classement" aria-label="Explication">${esc(c[1])}</textarea>${c[2]?'<span class="rel" style="display:inline-block">À relire</span>':''}</div><div class="cot"><button class="poi" aria-label="Déplacer, avec les flèches haut et bas">${POI}</button><button class="eff" aria-label="Effacer cette phrase">${icon('x')}</button></div></article>`).join('');
    $$('.ph',L).forEach((e,i)=>{const[p1,p2]=$$('textarea',e);$('.num',e).onclick=()=>suivante(i);p1.oninput=()=>{b.cartes[i][0]=txt(p1.value,140);haut(p1);garde()};p2.oninput=()=>{b.cartes[i][1]=txt(p2.value,420);if(b.cartes[i][2]){b.cartes[i][2]=0;const r=$('.rel',e);r&&r.remove()}haut(p2);garde()};
      p1.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();ajoute(i+1)}};
      const r=$('.rel',e);if(r)p2.onfocus=()=>{b.cartes[i][2]=0;r.remove();garde()};
      $('.eff',e).onclick=()=>{const h=e.offsetHeight,f=()=>{b.cartes.splice(i,1);if(i<b.vert)b.vert--;if(i<b.jaune)b.jaune--;liste();garde()};snd.drop();if(calm())return f();e.style.overflow='hidden';e.animate([{height:h+'px',opacity:1,transform:'none'},{height:h+'px',opacity:0,transform:'translateX(60%) rotate(5deg)',offset:.55},{height:0,opacity:0,transform:'translateX(60%)',padding:0,margin:0}],{duration:380,easing:'ease-in-out',fill:'forwards'}).onfinish=f};
      glisse(e,i)});
    $$('textarea',L).forEach(haut);regle()}
  const bouge=(i,j)=>{b.cartes.splice(j,0,b.cartes.splice(i,1)[0]);liste();garde();gulp($$('.ph .num')[j],.35)};
  function glisse(e,i){const p=$('.poi',e);let d=null;p.onpointerdown=ev=>{ev.preventDefault();const A=$$('.ph');d={y:ev.clientY,s:e.closest('.lst').scrollTop,A,R:A.map(x=>x.getBoundingClientRect()),j:i};p.setPointerCapture(ev.pointerId);e.classList.add('leve');buzz(12);snd.pop()};
    p.onpointermove=ev=>{if(!d)return;const y=ev.clientY-d.y;e.style.transform=`translateY(${y}px) rotate(${clamp(y*.01,-2,2)}deg) scale(1.02)`;const c=d.R[i].top+d.R[i].height/2+y;let j=i;d.R.forEach((r,n)=>{const m=r.top+r.height/2;if(n<i&&c<m)j=Math.min(j,n);if(n>i&&c>m)j=Math.max(j,n)});if(j!==d.j){d.j=j;buzz(5);d.A.forEach((x,n)=>{if(n!==i)x.style.transform=n>=Math.min(i,j)&&n<=Math.max(i,j)?`translateY(${(n<i?1:-1)*(d.R[i].height+9)}px)`:''})}};
    p.onpointerup=p.onpointercancel=()=>{if(!d)return;const j=d.j;d=null;e.classList.remove('leve');snd.drop();if(j===i){$$('.ph').forEach(x=>x.style.transform='');return}bouge(i,j)};
    p.onkeydown=ev=>{const v=ev.key==='ArrowUp'?-1:ev.key==='ArrowDown'?1:0;if(!v||i+v<0||i+v>=b.cartes.length)return;ev.preventDefault();bouge(i,i+v);$$('.poi')[i+v].focus()}}
  function ajoute(i){if(b.cartes.length>=MAX){K.toast(`${MAX} phrases au plus`,'x');return}b.cartes.splice(i,0,['','']);if(i<b.vert)b.vert++;if(i<b.jaune)b.jaune++;liste();garde();snd.pop();const e=$$('.ph')[i];from(e,{transform:'scale(.6) rotate(-3deg)'},{ease:K.POP});e.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});$('.p1',e).focus({preventScroll:true})}
  $('#aj').onclick=()=>ajoute(b.cartes.length);$('#gpt').onclick=()=>{snd.pop();expliquer(b,()=>{liste();garde()})};
  $('#ret').onclick=()=>{snd.pop();clearTimeout(tm);if(!b.nom&&!b.cartes.some(c=>c[0]))delete B[k];sauver();J.accueil()};K.onBack=()=>{const r=$('#ret');if(r){r.click();return true}return J.dos()};
  $('#sup').onclick=()=>{snd.pop();K.confirm('Supprimer ce baromètre ?','Supprimer',()=>{delete B[k];sauver();J.accueil()})};
  $('#jou').onclick=()=>{const m=prete(b);if(m){shake($('#jou'));K.toast(m,'pen');return}clearTimeout(tm);sauver();const v=b.cartes.filter(c=>!c[1]).length;if(!v||b.sans)return J.lancer(k);
    snd.pop();K.sheet(`<h2 data-in style="margin-bottom:14px">${v===b.cartes.length?'Pas encore d’explications':`${v} phrase${v>1?'s':''} sans explication`}</h2><p class="aid" data-in>Le jeu marche sans : après chaque carte, on voit seulement la bonne zone. Tu peux les écrire toi-même sous chaque phrase, ou les demander à ChatGPT.</p><div class="stack" data-in><button class="btn pri wide press" id="ec">Les demander à ChatGPT</button><button class="btn wide press" id="qd">Jouer quand même</button></div>`,{init(el,q){$('#ec',el).onclick=()=>{q.close();setTimeout(()=>$('#gpt').click(),calm()?0:320)};$('#qd',el).onclick=()=>{b.sans=true;q.close();setTimeout(()=>J.lancer(k),calm()?0:320)}}})};
  liste();document.fonts.ready.then(()=>$$('#L textarea').forEach(haut));K.enter(st,40);$$('.ph').slice(0,9).forEach((e,i)=>from(e,{transform:'translateY(70px) scale(.95)'},{delay:80+i*50}));$$('.re i').forEach((e,i)=>from(e,{transform:'scaleY(0)'},{delay:100+i*14,ease:K.POP}))}

/* ---------- Liens déjà envoyés : ils s'ouvrent toujours, mais on n'en crée plus ---------- */
const flux=async(u,C)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(C)).arrayBuffer());
const d64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
function recu(b){b.recu=true;K.sheet(`<h2 data-in style="margin-bottom:14px">${esc(b.nom)}</h2><p class="aid" data-in>Un baromètre partagé avec toi : ${b.cartes.length} situations. ${b.source?`Source : ${esc(b.source)}.`:''}</p><div class="duo" data-in><button class="btn press" id="non">Non merci</button><button class="btn pri press" id="oui">Garder et jouer</button></div>`,{init(el,s){$('#non',el).onclick=()=>s.close();$('#oui',el).onclick=()=>{const m=JSON.stringify(b.cartes);let k=Object.keys(B).find(k=>B[k].perso&&B[k].nom===b.nom&&JSON.stringify(B[k].cartes)===m);if(!k){k=uid();B[k]=b;sauver()}s.close();setTimeout(()=>J.lancer(k),calm()?0:320)}}})}
async function recevoir(){const m=/^#b=([\w-]{20,60000})$/.exec(location.hash);if(!m)return;try{history.replaceState(history.state,'',location.pathname+location.search)}catch(_){}
  try{const u=await flux(d64(m[1]),new DecompressionStream('deflate-raw'));if(u.length>2e5)throw 0;const b=net(JSON.parse(new TextDecoder().decode(u)));if(!b||prete(b))throw 0;setTimeout(()=>recu(b),500)}catch(_){K.toast('Ce lien est incomplet','x')}}
addEventListener('hashchange',recevoir);
J.dos=K.onBack;window.ATELIER={contacter,contact,sauver,nouveau,editer,recevoir,creer,phrases,lignes,trier,lirePdf};
})();
