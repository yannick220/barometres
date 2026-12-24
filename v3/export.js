/* Exporter un baromètre : une règle graduée en PDF (A4 paysage) ou un tableur .xlsx.
   Tout est fabriqué sur l'appareil, sans bibliothèque. Seules les phrases et leur classement sortent. */
(()=>{
const enc=new TextEncoder(),ZS=['vert','jaune','rouge'],FOND={vert:'0C8059',jaune:'FFC93D',rouge:'D42A3C'},ENCRE={vert:'FFFFFF',jaune:'17171B',rouge:'FFFFFF'},NOIR='17171B';
const colle=P=>{const o=new Uint8Array(P.reduce((n,p)=>n+p.length,0));let i=0;for(const p of P){o.set(p,i);i+=p.length}return o};
const rang=(b,i)=>i<b.vert?0:i<b.jaune?1:2;
const fichier=b=>(b.nom||'baromètre').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().replace(/^\.+|\.+$/g,'')||'baromètre';

/* ---------- PDF ---------- */
const polices={};
async function police(w){if(polices[w])return polices[w];const r=await fetch(`fonts/ma-${w}.ttf`);if(!r.ok)throw Error('police');const buf=await r.arrayBuffer(),d=new DataView(buf),T={};
  for(let i=0,n=d.getUint16(4);i<n;i++){const o=12+i*16;T[String.fromCharCode(...new Uint8Array(buf,o,4))]=d.getUint32(o+8)}
  const nh=d.getUint16(T.hhea+34),ng=d.getUint16(T.maxp+4),em=d.getUint16(T.head+18),av=g=>d.getUint16(T.hmtx+4*Math.min(g,nh-1))*1000/em,map=new Map();
  for(let i=0,n=d.getUint16(T.cmap+2);i<n;i++){const s=T.cmap+d.getUint32(T.cmap+8+i*8);if(d.getUint16(s)!==4)continue;const c=d.getUint16(s+6),E=s+14,S=E+c+2,D=S+c,R=D+c;
    for(let k=0;k<c;k+=2){const a=d.getUint16(S+k),z=d.getUint16(E+k),dl=d.getInt16(D+k),ro=d.getUint16(R+k);for(let u=a;u<=z&&u<65535;u++){let g=ro?d.getUint16(R+k+ro+(u-a)*2):u;if(g||!ro)g=(g+dl)&65535;if(g)map.set(u,g)}}break}
  return polices[w]={w,map,ng,av,octets:new Uint8Array(buf),vus:new Map(),boite:[36,38,40,42].map(o=>Math.round(d.getInt16(T.head+o)*1000/em))}}
async function pdf(b){const[F6,F9]=await Promise.all([police(600),police(900)]);F6.vus.clear();F9.vus.clear();let perdu=false;
  const W=841.89,H=595.28,M=30,L=W-2*M,cv=[],n2=v=>+v.toFixed(2),rgb=h=>[0,2,4].map(i=>n2(parseInt(h.substr(i,2),16)/255)).join(' ');
  /* les caractères absents de la police (émojis, autres alphabets) sont signalés */
  const propre=(s,F)=>[...String(s).normalize('NFC').replace(/[\u00a0\u202f\u2009]/g,' ')].filter(c=>{const ok=F.map.has(c.codePointAt(0));if(!ok&&!/[\u200b-\u200f\ufe0f]/.test(c))perdu=true;return ok}).join('').replace(/\s+/g,' ').trim();
  const large=(s,F,t,e=-.02)=>{let x=0;for(const c of s)x+=F.av(F.map.get(c.codePointAt(0)))/1000+e;return x*t};
  const ecrit=(s,F,t,x,y,col,debout,e=-.02)=>{let h='';for(const c of s){const g=F.map.get(c.codePointAt(0));F.vus.set(g,c.codePointAt(0));h+=g.toString(16).padStart(4,'0')}cv.push(`BT /F${F.w} ${n2(t)} Tf ${rgb(col)} rg ${n2(e*t)} Tc ${debout?'0 1 -1 0':'1 0 0 1'} ${n2(x)} ${n2(y)} Tm <${h}> Tj ET`)};
  const boite=(x,y,w,h,c)=>cv.push(`${rgb(c)} rg ${n2(x)} ${n2(y)} ${n2(w)} ${n2(h)} re f`);
  /* le titre, en bas, aussi large que la page le permet */
  const nom=propre(b.nom,F9)||'Baromètre',tt=Math.min(92,L/large(nom,F9,1,-.045)),bt=M+tt*.24;ecrit(nom,F9,tt,M-tt*.03,bt,NOIR,false,-.045);
  const noms=34,y0=bt+tt*.98+noms,y1=H-M,grad=24,bande=22,haut=y1-y0-grad-bande;
  /* largeur des zones : une colonne par phrase, avec un minimum pour que le nom de la zone tienne */
  const Z=ZS.map((z,i)=>({z,nom:propre(b.zones[z],F9),c:b.cartes.map((c,k)=>({n:k+1,s:propre(c[0],F6)})).filter((c,k)=>rang(b,k)===i)})).filter(z=>z.c.length),N=b.cartes.length,mini=Math.min(92,L/Z.length);
  let reste=L,m=N;for(const z of[...Z].sort((p,q)=>p.c.length-q.c.length)){z.w=Math.max(mini,reste*z.c.length/m);reste-=z.w;m-=z.c.length}
  {const s=Z.reduce((a,z)=>a+z.w,0);Z.forEach(z=>z.w*=L/s)}
  /* une seule taille de texte pour toutes les phrases : la plus grande qui tient */
  const coupe=(s,t,lim=haut-22)=>{const o=[];let l='';for(const mot of s.split(' ').flatMap(m=>m.length>34?m.match(/.{1,30}/gu):m)){const e=l?l+' '+mot:mot;if(l&&large(e,F6,t)>lim){o.push(l);l=mot}else l=e}if(l)o.push(l);return o};
  let t=21,ok=false;for(;t>4;t-=.25){ok=Z.every(z=>{const w=z.w/z.c.length;return z.c.every(c=>{c.l=coupe(c.s,t);return c.l.length*t*1.14<=w-Math.min(16,w*.24)&&c.l.every(l=>large(l,F6,t)<=haut-20)})});if(ok)break}
  /* lignes de longueurs proches, pour ne pas laisser un mot seul */
  for(const z of Z)for(const c of z.c){const n=c.l.length;if(n>1)for(let q=haut-22;q>40;q-=6){const l=coupe(c.s,t,q);if(l.length>n||l.some(v=>large(v,F6,t)>haut-20))break;c.l=l}}
  const r=20,k=r*.4477;cv.push(`q ${[[M+r,y0,'m'],[M+L-r,y0,'l'],[M+L-k,y0,M+L,y0+k,M+L,y0+r,'c'],[M+L,y1-r,'l'],[M+L,y1-k,M+L-k,y1,M+L-r,y1,'c'],[M+r,y1,'l'],[M+k,y1,M,y1-k,M,y1-r,'c'],[M,y0+r,'l'],[M,y0+k,M+k,y0,M+r,y0,'c']].map(p=>p.map(v=>typeof v==='number'?n2(v):v).join(' ')).join(' ')} h W n`);
  let x=M;for(const z of Z){const w=z.w/z.c.length;z.x=x;boite(x,y0,z.w+.5,y1-y0,FOND[z.z]);const pas=w>60?20:w>26?10:5;
    z.c.forEach((c,i)=>{const X=x+i*w;for(let j=0;j<pas;j++)if(i||j||z!==Z[0]){const h=j?(j===pas/2?12:7):grad;cv.push(`${rgb(ENCRE[z.z])} rg ${n2(X+j*w/pas-.4)} ${n2(y1-h)} .8 ${h} re f`)}
      if(i)cv.push(`${rgb(ENCRE[z.z])} rg ${n2(X-.4)} ${n2(y0)} .8 ${n2(haut)} re f`);
      const h=c.l.length*t*1.14;c.l.forEach((l,j)=>ecrit(l,F6,t,X+w/2-h/2+j*t*1.14+t*.86,y0+13,ENCRE[z.z],true))});x+=z.w}
  boite(M,y1-grad-bande,L,bande,NOIR);for(const z of Z){const w=z.w/z.c.length;z.c.forEach((c,i)=>{const s=String(c.n),q=Math.min(13,w*.62);ecrit(s,F9,q,z.x+(i+.5)*w-large(s,F9,q)/2,y1-grad-bande/2-q*.35,'FFFFFF')})}
  cv.push('Q');for(const z of Z){const q=Math.min(19,(z.w-6)/Math.max(.1,large(z.nom,F9,1,-.035)));ecrit(z.nom,F9,q,z.x+z.w/2-large(z.nom,F9,q,-.035)/2,y0-23,NOIR,false,-.035)}
  /* assemblage du fichier */
  const zip=async u=>{try{return[new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()),'/Filter/FlateDecode']}catch(_){return[u,'']}};
  const O=[],flux=async(u,plus='')=>{const[z,f]=await zip(u);O.push(colle([enc.encode(`<<${plus}${f}/Length ${z.length}>>\nstream\n`),z,enc.encode('\nendstream')]));return O.length},obj=s=>O.push(enc.encode(s)),u16=s=>'<FEFF'+[...s].map(c=>{let o='';for(let i=0;i<c.length;i++)o+=c.charCodeAt(i).toString(16).padStart(4,'0');return o}).join('')+'>';
  obj('<</Type/Catalog/Pages 2 0 R/Lang(fr-FR)/ViewerPreferences<</DisplayDocTitle true>>>>');obj('<</Type/Pages/Kids[3 0 R]/Count 1>>');obj('');obj(`<</Title${u16(b.nom||'Baromètre')}>>`);
  const contenu=await flux(enc.encode(cv.join('\n'))),ref=[];
  for(const F of[F6,F9]){const nomF=`BAROMA+MontserratAlternates-${F.w===900?'Black':'SemiBold'}`,G=[...F.vus].sort((a,c)=>a[0]-c[0]),f=await flux(F.octets,`/Length1 ${F.octets.length}`),hx=(v,n=4)=>v.toString(16).padStart(n,'0');let cm='';for(let i=0;i<G.length;i+=100){const p=G.slice(i,i+100);cm+=`${p.length} beginbfchar\n${p.map(([g,u])=>`<${hx(g)}> <${hx(u)}>`).join('\n')}\nendbfchar\n`}
    const tu=await flux(enc.encode(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo <</Registry(Adobe)/Ordering(UCS)/Supplement 0>> def /CMapName /Adobe-Identity-UCS def /CMapType 2 def\n1 begincodespacerange <0000> <ffff> endcodespacerange\n${cm}endcmap CMapName currentdict /CMap defineresource pop end end`));
    obj(`<</Type/FontDescriptor/FontName/${nomF}/Flags 32/FontBBox[${F.boite.join(' ')}]/ItalicAngle 0/Ascent 968/Descent -251/CapHeight 700/StemV ${F.w===900?200:120}/FontFile2 ${f} 0 R>>`);const ds=O.length;
    obj(`<</Type/Font/Subtype/CIDFontType2/BaseFont/${nomF}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/CIDToGIDMap/Identity/FontDescriptor ${ds} 0 R/DW 600/W[${G.map(([g])=>`${g}[${n2(F.av(g))}]`).join('')}]>>`);const ci=O.length;
    obj(`<</Type/Font/Subtype/Type0/BaseFont/${nomF}/Encoding/Identity-H/DescendantFonts[${ci} 0 R]/ToUnicode ${tu} 0 R>>`);ref.push(`/F${F.w} ${O.length} 0 R`)}
  O[2]=enc.encode(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<<${ref.join('')}>>>>/Contents ${contenu} 0 R>>`);
  const P=[colle([enc.encode('%PDF-1.7\n%'),new Uint8Array([226,227,207,211,10])])],pos=[];let l=P[0].length;const met=u=>{P.push(u);l+=u.length};O.forEach((o,i)=>{pos.push(l);met(enc.encode(`${i+1} 0 obj\n`));met(o);met(enc.encode('\nendobj\n'))});
  const xr=l;met(enc.encode(`xref\n0 ${O.length+1}\n0000000000 65535 f \n${pos.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${O.length+1}/Root 1 0 R/Info 4 0 R>>\nstartxref\n${xr}\n%%EOF\n`));
  return{nom:fichier(b)+'.pdf',blob:new Blob(P,{type:'application/pdf'}),perdu,taille:t}}

/* ---------- Tableur ---------- */
const TC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0}),crc=u=>{let c=~0;for(const o of u)c=TC[(c^o)&255]^(c>>>8);return~c>>>0};
function archive(F){const P=[],C=[];let l=0;const ent=(sig,f,plus)=>{const a=new Uint8Array((plus?46:30)),d=new DataView(a.buffer);d.setUint32(0,sig,true);let o=4;if(plus){d.setUint16(o,20,true);o+=2}[20,0x800,0,0,0x5921].forEach(v=>{d.setUint16(o,v,true);o+=2});[f.c,f.u.length,f.u.length].forEach(v=>{d.setUint32(o,v,true);o+=4});d.setUint16(o,f.n.length,true);if(plus)d.setUint32(42,f.p,true);return a};
  for(const[n,s]of F){const u=enc.encode(s),f={n:enc.encode(n),u,c:crc(u),p:l},h=ent(0x04034b50,f,false);P.push(h,f.n,u);l+=h.length+f.n.length+u.length;C.push(ent(0x02014b50,f,true),f.n)}
  const c=colle(C),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,F.length,true);e.setUint16(10,F.length,true);e.setUint32(12,c.length,true);e.setUint32(16,l,true);return colle([...P,c,new Uint8Array(e.buffer)])}
function xlsx(b){const X=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,''),T='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',R='http://schemas.openxmlformats.org',S=`${R}/spreadsheetml/2006/main`,D=`${R}/officeDocument/2006/relationships`;
  const cel=(r,s,v)=>`<c r="${r}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`,feuille=(b.nom||'').replace(/[\\/:*?[\]]/g,' ').trim().slice(0,31).replace(/^'+|'+$/g,'')||'Baromètre';
  const lig=b.cartes.map((c,i)=>{const z=rang(b,i),r=i+2;return`<row r="${r}" ht="${22*Math.ceil(Math.max(1,c[0].length)/72)}" customHeight="1"><c r="A${r}" s="${2+z*2}"><v>${i+1}</v></c>${cel('B'+r,2+z*2,b.zones[ZS[z]])}${cel('C'+r,3+z*2,c[0])}</row>`}).join('');
  const al=h=>`applyAlignment="1"><alignment horizontal="${h}" vertical="center" wrapText="1"/></xf>`,xf=(p,f,h)=>`<xf numFmtId="0" fontId="${p}" fillId="${f}" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" ${al(h)}`,co='<color rgb="FFFFFFFF"/>',bd=['left','right','top','bottom'].map(k=>`<${k} style="thin">${co}</${k}>`).join('');
  const F=[['[Content_Types].xml',`${T}<Types xmlns="${R}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
  ['_rels/.rels',`${T}<Relationships xmlns="${R}/package/2006/relationships"><Relationship Id="rId1" Type="${D}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml',`${T}<workbook xmlns="${S}" xmlns:r="${D}"><sheets><sheet name="${X(feuille)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
  ['xl/_rels/workbook.xml.rels',`${T}<Relationships xmlns="${R}/package/2006/relationships"><Relationship Id="rId1" Type="${D}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${D}/styles" Target="styles.xml"/></Relationships>`],
  ['xl/styles.xml',`${T}<styleSheet xmlns="${S}"><fonts count="3">${[['','FF'+NOIR],['<b/>','FFFFFFFF'],['<b/>','FF'+NOIR]].map(([g,c])=>`<font>${g}<sz val="12"/><color rgb="${c}"/><name val="Calibri"/><family val="2"/></font>`).join('')}</fonts><fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${[NOIR,...ZS.map(z=>FOND[z])].map(c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>${bd}<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(1,2,'left')}${[1,2,1].map((p,i)=>xf(p,3+i,'center')+xf(p,3+i,'left')).join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
  ['xl/worksheets/sheet1.xml',`${T}<worksheet xmlns="${S}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="16"/><cols><col min="1" max="1" width="7" customWidth="1"/><col min="2" max="2" width="20" customWidth="1"/><col min="3" max="3" width="85" customWidth="1"/></cols><sheetData><row r="1" ht="24" customHeight="1">${cel('A1',1,'N°')}${cel('B1',1,'Zone')}${cel('C1',1,'Situation')}</row>${lig}</sheetData><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/></worksheet>`]];
  return{nom:fichier(b)+'.xlsx',blob:new Blob([archive(F)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}}
function donner(f){const u=URL.createObjectURL(f.blob),a=document.createElement('a');a.href=u;a.download=f.nom;a.style.display='none';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
window.EXPORT={pdf,xlsx,donner};
})();
