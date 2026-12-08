{
const SAMPLE=window.OLHSA_SAMPLE||[];
const SAMPLE_STORE='Cyberpuerta',SAMPLE_DATE='2026-11-03';
const SHOPPER=window.OLHSA_SHOPPER||'';
const FAMS=[
 {k:'s200',s:{Lenovo:'V14 / V15',Dell:'Pro Essential'},n:'Serie 200',seg:'Empresarial de entrada',r:{Lenovo:'V14 / V15',Dell:'Pro 14 / 15 Essential',ASUS:'ExpertBook P1 / BM1'}},
 {k:'pro',s:{Lenovo:'ThinkPad E / ThinkBook',Dell:'Pro 14 / 16'},n:'ProBook 4',seg:'Empresarial gama media',r:{Lenovo:'ThinkPad E14 / E16, ThinkBook 14 / 16',Dell:'Pro 14 / Pro 16',ASUS:'ExpertBook P3, P1 / B1'}},
 {k:'e6',s:{Lenovo:'ThinkPad L',Dell:'Pro Plus / Latitude'},n:'EliteBook 6',seg:'Corporativo',r:{Lenovo:'ThinkPad L14 / L16',Dell:'Pro 14 Plus / 16 Plus, Latitude 5450',ASUS:'ExpertBook B3',Microsoft:'Surface Laptop 7 / 8'}},
 {k:'e8',s:{Lenovo:'ThinkPad T',Dell:'Pro 7'},n:'EliteBook 8',seg:'Corporativo',r:{Lenovo:'ThinkPad T14 / T16 / T14s',Dell:'Pro 7 14, Pro Plus 14 / 16',ASUS:'ExpertBook B5, P5',Microsoft:'Surface Laptop 7 / 8'}},
 {k:'ex',s:{Lenovo:'ThinkPad X1',Dell:'Pro Premium'},n:'EliteBook X / Ultra',seg:'Corporativo premium',r:{Lenovo:'ThinkPad X1 Carbon / X1 2 en 1',Dell:'Pro 13 / 14 Premium',ASUS:'ExpertBook Ultra',Microsoft:'Surface Laptop / Pro'}},
 {k:'zb',s:{Lenovo:'ThinkPad P',Dell:'Pro Max / Precision'},n:'ZBook',seg:'Estación de trabajo',r:{Lenovo:'ThinkPad P14s / P16s / P16v',Dell:'Pro Max, Precision',ASUS:'ProArt P16'}},
 {k:'om',s:{Lenovo:'IdeaPad / Yoga',Dell:'Inspiron / Dell 14-16'},n:'OmniBook',seg:'Consumo',r:{Lenovo:'IdeaPad Slim 3 / 5, Yoga',Dell:'Inspiron, Dell 14 / 15 / 16',ASUS:'Vivobook',Microsoft:'Surface Laptop 13"'}}
];
const BRANDS=['HP','Lenovo','Dell','ASUS','Microsoft'];
const ME=['HP','Lenovo','Dell'];
const fn=f=>me==='HP'?f.n:f.s[me];
const rivOf=f=>Object.entries({HP:f.n,...f.r}).filter(e=>e[0]!==me);
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fd=d=>/^\d{4}-\d{2}-\d{2}/.test(d)?new Date(d.slice(0,10)+'T12:00').toLocaleDateString('es-MX',{day:'numeric',month:'short'}):'sin fecha';
const mx=n=>n==null?'—':'$'+Math.round(n).toLocaleString('es-MX');
const norm=s=>String(s??'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();

function famKey(t){
 t=norm(t);
 if(/sin equivalente/.test(t))return '';
 if(/zbook|thinkpad p|precision|pro max|proart|workstation/.test(t))return 'zb';
 if(/elitebook x|elite x360|elitebook ultra|x flip|dragonfly|x1 carbon|x1 2|premium|expertbook ultra|surface pro/.test(t))return 'ex';
 if(/elitebook 8|elitebook 8\d0|thinkpad t\d|pro 7|expertbook b5|expertbook p5/.test(t))return 'e8';
 if(/elitebook 6|elitebook 6\d0|thinkpad l\d|latitude|pro \d+ plus|pro plus|expertbook b3|surface/.test(t))return 'e6';
 if(/essential/.test(t))return 's200';
 if(/probook|thinkpad e\d|thinkbook|expertbook p3|expertbook b1|dell pro 1[46]\b|\bpro 1[46]\b/.test(t))return 'pro';
 if(/serie 200|\bhp 2[0-9]{2}r?\b|\b2[45][05]r? g|\b200 g|\bv1[45]\b|essential|expertbook p1|expertbook bm1|expertbook pm1|p1403/.test(t))return 's200';
 if(/omnibook|pavilion|hp 1[45]\b|envy|spectre|victus|ideapad|yoga|inspiron|vivobook|zenbook|dell 1[456]\b/.test(t))return 'om';
 return '';
}
function brandOf(b,txt){
 const s=norm(b||txt);
 if(/\bhp\b|hewlett/.test(s))return 'HP';
 if(/lenovo|thinkpad|ideapad|thinkbook/.test(s))return 'Lenovo';
 if(/dell|latitude|inspiron/.test(s))return 'Dell';
 if(/asus|vivobook|zenbook|expertbook/.test(s))return 'ASUS';
 if(/microsoft|surface/.test(s))return 'Microsoft';
 return b?String(b).trim():'Otra';
}
function spec(t){
 const s=String(t||'');
 const ssd=s.match(/(\d+)\s*(GB|TB)\s*SSD/i);
 const ram=s.replace(ssd?ssd[0]:'','').match(/(\d+)\s*GB/i);
 return ram&&ssd?ram[1]+'GB · '+ssd[1]+ssd[2].toUpperCase():'';
}
function num(v){
 if(v==null||v==='')return null;
 if(typeof v==='number')return v>0?v:null;
 const s=String(v).replace(/[^\d.,]/g,'');
 if(!s)return null;
 const n=parseFloat(s.replace(/,(?=\d{3}(\D|$))/g,'').replace(',','.'));
 return n>100?n:null;
}
function mk(o){
 const txt=[o.model,o.desc].join(' ');
 const brand=brandOf(o.brand,txt);
 let fam=o.famFirst?(famKey(brand==='HP'?txt:(o.famText||''))||famKey(o.famText||'')):(famKey(txt)||famKey(o.famText||''));
 const price=num(o.price),before=num(o.before);
 let pct=before&&price&&before>price?Math.round((1-price/before)*100):(num(o.pct)?null:null);
 if(pct==null){const p=parseFloat(String(o.pct||'').replace(/[^\d.]/g,''));if(p>0&&p<90)pct=Math.round(p)}
 const msi=(String(o.promo||'').match(/(\d+)\s*(msi|meses)/i)||[])[1];
 const st=String(o.store||'Sin tienda').trim(),sm=st.match(/^(.*?)\s*\((?:vende\s*)?([^)]*)\)\s*$/i);
 const part=String(o.part||'').trim();
 return {store:sm?sm[1]:st,seller:sm?sm[2]:'',date:String(o.date||'').trim(),brand,part:/no (verificado|indicado)/i.test(part)?'':part,model:String(o.model||'').trim(),desc:String(o.desc||o.model||'').trim(),price,before,pct,promo:String(o.promo||'').trim(),msi:msi?+msi:0,avail:String(o.avail??'').trim(),fam,aprox:/aprox/i.test(o.famText||''),url:/^https?:\/\//.test(o.url||'')?o.url.trim():'',spec:(()=>{const a=String(o.ram||'').match(/(\d+)\s*GB/i),b=String(o.ssd||'').match(/(\d+)\s*(GB|TB)/i);return a&&b?a[1]+'GB · '+b[1]+b[2].toUpperCase():spec(txt)})()};
}
function sampleRows(){return SAMPLE.map(r=>mk({store:SAMPLE_STORE,date:SAMPLE_DATE,part:r[0],brand:r[1],desc:r[2],model:r[7],price:r[3],before:r[4],avail:r[5]+' pzas',famText:r[6],famFirst:1})).concat(fromTable(parseText(SHOPPER))||[])}

let rows=[],isSample=true,fam='pro',spc='all',page=0,me='HP';

function famRows(){return rows.filter(r=>r.fam===fam&&r.price)}
function view(){return famRows().filter(r=>spc==='all'||r.spec===spc)}
function minBy(a){return a.reduce((m,r)=>!m||r.price<m.price?r:m,null)}

function bestSpec(){
 const c={};famRows().forEach(r=>{if(!r.spec)return;const o=c[r.spec]=c[r.spec]||{hp:0,rv:0};r.brand===me?o.hp++:o.rv++});
 const e=Object.entries(c).filter(([k,o])=>o.hp&&o.rv&&o.hp+o.rv>=3).sort((a,b)=>(b[1].hp+b[1].rv)-(a[1].hp+a[1].rv));
 return e.length?e[0][0]:'all';
}
function renderChips(){
 $('mechips').innerHTML='<span class="lab">Ver desde</span>'+ME.map(b=>`<button class="chip" data-m="${b}" aria-pressed="${b===me}">${b}</button>`).join('');
 $('famchips').innerHTML=`<span class="lab">Familia ${esc(me)}</span>`+FAMS.map(f=>`<button class="chip" data-f="${f.k}" aria-pressed="${f.k===fam}">${esc(fn(f))}</button>`).join('');
 const specs={};famRows().forEach(r=>{if(r.spec)specs[r.spec]=(specs[r.spec]||0)+1});
 const list=Object.entries(specs).filter(e=>e[1]>=3).sort((a,b)=>b[1]-a[1]).slice(0,6).map(e=>e[0]);
 if(spc!=='all'&&!list.includes(spc))spc='all';
 $('specchips').innerHTML='<span class="lab">Configuración</span>'+['all',...list].map(s=>`<button class="chip" data-s="${esc(s)}" aria-pressed="${s===spc}">${s==='all'?'Todas':esc(s)}</button>`).join('');
}

function renderTop(){
 const f=FAMS.find(x=>x.k===fam),v=view();
 const hp=minBy(v.filter(r=>r.brand===me));
 const riv=BRANDS.filter(b=>b!==me).map(b=>minBy(v.filter(r=>r.brand===b))).filter(Boolean).sort((a,b)=>a.price-b.price);
 const r0=riv[0];
 const sp=spc==='all'?'':` con ${spc}`;
 let h,sub;
 if(hp&&r0){
  const g=(hp.price-r0.price)/r0.price*100;
  h=`<b>${esc(fn(f))}${esc(sp)}:</b> ${esc(me)} cuesta ${Math.abs(g).toFixed(0)}% ${g<=0?'menos':'más'} que ${esc(r0.brand)}`;
  sub=`Precio de entrada ${esc(me)} ${mx(hp.price)} (${esc(hp.model||hp.part)}, ${esc(hp.store)}) contra ${mx(r0.price)} de ${esc(r0.brand)} (${esc(r0.model||r0.part)}, ${esc(r0.store)}). ${spc==='all'?'Las configuraciones varían; elige una configuración para comparar parejo.':'Misma RAM y SSD.'}`;
  $('figs').innerHTML=[['Entrada '+me,mx(hp.price),hp.model||hp.part],['Rival más barato',mx(r0.price),r0.brand+' '+(r0.model||'')],['Brecha',(g>0?'+':'')+g.toFixed(1)+'%',g>0?me+' más caro':me+' más barato'],['Equipos comparados',v.length,new Set(v.map(r=>r.store)).size+' tienda(s)']].map(x=>`<div class="fg"><span>${x[0]}</span><strong>${esc(x[1])}</strong><em>${esc(x[2])}</em></div>`).join('');
 }else{
  h=`<b>${esc(fn(f))}${esc(sp)}:</b> ${hp?'sin rivales en los datos':'sin equipos '+esc(me)+' en los datos'}`;
  sub='Carga más resultados del Mystery Shopper para completar la comparación.';
  $('figs').innerHTML=`<div class="fg"><span>Equipos comparados</span><strong>${v.length}</strong><em>${esc(f.seg)}</em></div>`;
 }
 $('finding').innerHTML=h;$('findsub').innerHTML=sub;
 replay($('finding'));replay($('findsub'));
 document.querySelectorAll('#figs strong').forEach(countUp);
 $('rivals').textContent=rivOf(f).map(e=>e[0]+': '+e[1]).join(' · ');
 const st=[...new Set(rows.map(r=>r.store))],dt=[...new Set(rows.map(r=>r.date).filter(d=>/^\d{4}-/.test(d)))].sort();
 $('source').textContent=`Fuente: ${st.join(', ')}${dt.length?' · cortes del '+fd(dt[0])+' al '+fd(dt[dt.length-1]):''}${isSample?' · datos: reporte OLHSA de Cyberpuerta (3 nov) + búsqueda Mystery Shopper (oct–dic)':''} · familias según battle card OLHSA.`;
}

const svg=$('chart');
let animDots=true;
function draw(){
 const v=view(),W=svg.clientWidth||800;
 const br=[me,...BRANDS.filter(b=>b!==me)].filter(b=>v.some(r=>r.brand===b)).concat([...new Set(v.map(r=>r.brand))].filter(b=>!BRANDS.includes(b)));
 const RH=52,T=10,B=34,L=W<520?78:96,R=W<520?16:28,H=T+B+Math.max(1,br.length)*RH;
 svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 if(!v.length){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle">Sin equipos con precio para esta selección</text>`;return}
 let lo=Math.min(...v.map(r=>r.price)),hi=Math.max(...v.map(r=>r.price));
 if(hi===lo){lo*=.9;hi*=1.1}
 const step=[1000,2000,2500,5000,10000,20000,25000,50000].find(s=>(hi-lo)/s<=(W<520?4:8))||100000;
 lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;
 const x=p=>L+(p-lo)/(hi-lo)*(W-L-R);
 let g='';
 for(let t=lo;t<=hi;t+=step){g+=`<line x1="${x(t)}" x2="${x(t)}" y1="${T}" y2="${H-B}" stroke="#30353d"/><text class="tick" x="${x(t)}" y="${H-10}" text-anchor="middle">${t>=1000?'$'+(t/1000)+'k':'$'+t}</text>`}
 let s=1;const rnd=()=>(s=s*16807%2147483647)/2147483647;
 br.forEach((b,i)=>{
  const y=T+i*RH+RH/2,rs=v.filter(r=>r.brand===b),m=minBy(rs),c=b===me?'var(--hp)':'var(--sky)';
  g+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="#262b32"/><text x="${L-12}" y="${y+5}" text-anchor="end" style="font-weight:600">${esc(b)}</text>`;
  if(b===me&&m)g+=`<circle class="halo" cx="${x(m.price)}" cy="${y}" r="8"/>`;
  rs.forEach((r,j)=>{const k=rows.indexOf(r);g+=`<circle class="dot${animDots?' pop':''}" style="animation-delay:${animDots?Math.min(900,i*120+j*14):0}ms" data-k="${k}" cx="${x(r.price)}" cy="${y+(rnd()-.5)*18}" r="6" fill="${c}" fill-opacity="${b===me?.95:.7}" stroke="var(--sea)"><title>${esc(r.model||r.part)} · ${mx(r.price)} · ${esc(r.store)}</title></circle>`});
  const mxp=x(m.price),right=mxp>W*.75;
  g+=`<text x="${right?mxp-12:mxp+12}" y="${y-12}" text-anchor="${right?'end':'start'}" style="font-weight:700">${mx(m.price)}</text>`;
 });
 svg.innerHTML=g;animDots=false;
}
const ro=new ResizeObserver(draw);ro.observe($('fig'));
svg.addEventListener('click',e=>{
 const k=e.target.dataset?.k;if(k==null)return;const r=rows[+k];
 replay($('pick'));$('pick').innerHTML=`<b>${esc(r.brand)} ${esc(r.model||'')}</b> · ${esc(r.part)} · <b>${mx(r.price)}</b>${r.before?` <s>${mx(r.before)}</s>`:''} en ${esc(r.store)}<br><span class="mute">${esc(r.desc)}</span>${r.url?` · <a href="${esc(r.url)}" target="_blank" rel="noopener">Ver en tienda</a>`:''}`;
});

function renderStores(){
 const v=view(),st=[...new Set(v.map(r=>r.store))];
 const br=[me,...BRANDS.filter(b=>b!==me)].filter(b=>v.some(r=>r.brand===b));
 if(!v.length){$('storeT').innerHTML='<tr><td class="empty">Sin datos para esta selección.</td></tr>';return}
 $('storeT').innerHTML=`<thead><tr><th>Tienda</th>${br.map(b=>`<th class="n">${esc(b)}</th>`).join('')}</tr></thead><tbody>`+st.map(s=>{
  const mins=br.map(b=>minBy(v.filter(r=>r.store===s&&r.brand===b)));
  const low=Math.min(...mins.filter(Boolean).map(m=>m.price));
  return `<tr><td>${esc(s)}</td>${mins.map((m,i)=>`<td class="n${m&&m.price===low?' best':''}${br[i]===me&&m?' hpb':''}">${m?mx(m.price):'—'}</td>`).join('')}</tr>`}).join('')+'</tbody>';
}
function renderSame(){
 const by={};rows.filter(r=>r.price&&r.part).forEach(r=>{const k=r.part.toUpperCase().replace(/[^A-Z0-9#]/g,'');(by[k]=by[k]||[]).push(r)});
 const g=Object.values(by).filter(a=>new Set(a.map(r=>r.store+'|'+r.date)).size>1&&new Set(a.map(r=>r.price)).size>1).sort((a,b)=>(b[0].fam===fam)-(a[0].fam===fam)).slice(0,12);
 if(!g.length){$('same').innerHTML=`<div class="empty">Aún no hay el mismo número de parte en dos tiendas o fechas. Carga los resultados del Mystery Shopper de otras tiendas y aquí aparecerá quién lo vende más barato.</div>`;return}
 $('same').innerHTML='<div class="scroll"><table class="stack"><thead><tr><th>Equipo</th><th>Más barato</th><th class="n">Precio</th><th class="n">Diferencia</th></tr></thead><tbody>'+g.map(a=>{a.sort((x,y)=>x.price-y.price);const d=a[a.length-1].price-a[0].price;return `<tr><td>${esc(a[0].brand)} ${esc(a[0].model||a[0].part)}<br><span class="small">${esc(a[0].part)} · ${a.map(r=>esc(r.store)+' '+esc(fd(r.date))+' '+mx(r.price)).join(' · ')}</span></td><td class="best">${esc(a[0].store)}<br><span class="small">${esc(fd(a[0].date))}</span></td><td class="n">${mx(a[0].price)}</td><td class="n">${mx(d)}</td></tr>`}).join('')+'</tbody></table></div>';
}
function promoRows(){return rows.filter(r=>r.price&&(r.pct>0||r.msi>0)).sort((a,b)=>(b.pct||0)-(a.pct||0)||b.msi-a.msi)}
function renderPromos(){
 const p=promoRows().slice(0,12);
 if(!p.length){$('promos').innerHTML='<div class="empty">Sin promociones en los datos cargados.</div>';return}
 $('promos').innerHTML=p.map((r,i)=>{const ag=(r.pct||0)>=15||r.msi>=12;return `<div class="promo" style="animation-delay:${i*60}ms">${ag?'<span class="tag">Agresiva</span> ':''}<span class="small">${esc(r.store)}</span><b>${mx(r.price)} ${r.before?`<s style="font-size:16px">${mx(r.before)}</s>`:''}</b><p><strong>${esc(r.brand)}</strong> ${esc(r.model||r.part)}${r.pct?` · ${r.pct}% menos`:''}${r.msi?` · ${r.msi} MSI`:''}</p>${r.seller?`<p class="small">Vende ${esc(r.seller)}</p>`:''}<p class="small">${esc((f=>f?f.seg:'Sin segmento')(FAMS.find(f=>f.k===r.fam)))}${r.promo?' · '+esc(r.promo):''}</p></div>`}).join('');
}
function fillSel(id,vals,lab){const s=$(id),c=s.value;s.innerHTML=`<option value="">${lab}</option>`+vals.map(v=>`<option>${esc(v)}</option>`).join('');s.value=vals.includes(c)?c:''}
function renderAll(){
 const q=norm($('q').value),b=$('fBrand').value,s=$('fStore').value,ff=$('fFam').value,o=$('fSort').value;
 let a=rows.filter(r=>(ff==='all'||r.fam===fam)&&(!b||r.brand===b)&&(!s||r.store===s)&&(!q||norm([r.part,r.model,r.desc,r.store].join(' ')).includes(q)));
 a.sort(o==='d'?(x,y)=>(y.pct||0)-(x.pct||0):o==='pd'?(x,y)=>(y.price||0)-(x.price||0):(x,y)=>(x.price??1e12)-(y.price??1e12));
 const P=40,n=Math.max(1,Math.ceil(a.length/P));page=Math.min(page,n-1);
 $('allT').innerHTML='<thead><tr><th>Tienda</th><th>Marca</th><th>Equipo</th><th>Segmento</th><th class="n">Precio</th><th class="n">Antes</th><th>Disp.</th></tr></thead><tbody>'+(a.slice(page*P,page*P+P).map((r,i)=>`<tr style="animation-delay:${i*18}ms"><td>${esc(r.store)}${r.seller?`<br><span class="small">vende ${esc(r.seller)}</span>`:''}</td><td class="${r.brand===me?'hpb':''}">${esc(r.brand)}</td><td>${r.url?`<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.desc)}</a>`:esc(r.desc)}<br><span class="small">${esc(r.part)}</span></td><td>${esc((f=>f?f.seg:'—')(FAMS.find(f=>f.k===r.fam)))}${r.aprox?' <span class="small">(aprox.)</span>':''}</td><td class="n">${r.price?mx(r.price):'no verificado'}</td><td class="n">${r.before?mx(r.before):''}</td><td>${esc(r.avail)}</td></tr>`).join('')||'<tr><td colspan="7" class="empty">Ningún equipo coincide.</td></tr>')+'</tbody>';
 $('pg').textContent=`${a.length} equipos · página ${page+1} de ${n}`;
 $('prev').disabled=page===0;$('next').disabled=page>=n-1;
}
function renderAllViews(){
 animDots=true;
 fillSel('fBrand',[...new Set(rows.map(r=>r.brand))].sort(),'Todas las marcas');
 fillSel('fStore',[...new Set(rows.map(r=>r.store))].sort(),'Todas las tiendas');
 $('melab').textContent=me;renderChips();renderTop();draw();renderStores();renderSame();renderPromos();renderAll();
 $('dataNote').textContent=`${rows.length} equipos cargados de ${new Set(rows.map(r=>r.store)).size} tienda(s); ${rows.filter(r=>!r.price).length} sin precio verificado; ${rows.filter(r=>!r.fam).length} sin familia HP asignada.`;
}
document.addEventListener('click',e=>{
 const c=e.target.closest('.chip');if(!c)return;
 if(c.dataset.m){me=c.dataset.m;spc=bestSpec()}else if(c.dataset.f){fam=c.dataset.f;spc=bestSpec()}else if(c.dataset.s)spc=c.dataset.s;
 page=0;$('pick').innerHTML='Rivales según la battle card: <span id="rivals"></span>';renderAllViews();
});
['q','fBrand','fStore','fFam','fSort'].forEach(id=>$(id).addEventListener('input',()=>{page=0;renderAll()}));
$('prev').onclick=()=>{page--;renderAll()};$('next').onclick=()=>{page++;renderAll()};

const MAP=[['store',/tienda|store|retailer|sitio|comercio/],['date',/fecha|date|corte/],['brand',/^marca$|brand|fabricante/],['part',/parte|sku|mpn|part/],['before',/antes|anterior|lista|regular|original/],['pct',/descuento|%|ahorro/],['price',/precio|price|costo/],['promo',/msi|promo|meses/],['avail',/disponib|stock|existencia|inventario/],['famText',/familia|equivalente/],['url',/url|link|enlace/],['model',/modelo|model/],['desc',/descripcion|producto|nombre|equipo/],['ram',/^ram$|memoria/],['ssd',/ssd|almacenamiento|disco/]];
function mapHead(h){const used={};return h.map(c=>{const t=norm(c).trim();if(/may/.test(t)||/^#$/.test(t))return null;const m=MAP.find(([k,re])=>!used[k]&&re.test(t));if(m){used[m[0]]=1;return m[0]}return null})}
function fromTable(tab){
 let hi=-1,map=null;
 for(let i=0;i<Math.min(tab.length,15);i++){const m=mapHead(tab[i].map(c=>String(c??'')));if(m.includes('price')&&m.filter(Boolean).length>=3){hi=i;map=m;break}}
 if(hi<0)return null;
 const def=$('defStore').value.trim()||'Sin tienda';
 return tab.slice(hi+1).map(r=>{const o={};map.forEach((k,i)=>{if(k&&r[i]!=null&&r[i]!=='')o[k]=r[i]});if(!o.store)o.store=def;if(!o.date)o.date=new Date().toLocaleDateString('en-CA');return o}).filter(o=>o.model||o.desc||o.part).map(mk);
}
function parseText(txt){
 const lines=txt.replace(/\r/g,'').split('\n').filter(l=>l.trim()&&!/^\s*```/.test(l));
 if(lines.filter(l=>l.trim().startsWith('|')).length>=2)return lines.filter(l=>l.trim().startsWith('|')&&!/^\s*\|?[\s:|-]+\|?\s*$/.test(l)).map(l=>l.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim().replace(/\*\*/g,'')));
 const h=lines[0]||'',d=[',',';','\t'].sort((a,b)=>h.split(b).length-h.split(a).length)[0];
 return lines.map(l=>{const o=[];let c='',q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(q){if(ch==='"'&&l[i+1]==='"'){c+='"';i++}else if(ch==='"')q=false;else c+=ch}else if(ch==='"')q=true;else if(ch===d){o.push(c.trim());c=''}else c+=ch}o.push(c.trim());return o});
}
function ingest(nr,src){
 const st=$('status');
 if(!nr||!nr.length){st.textContent='No reconocí columnas de precio y modelo en '+src+'. Revisa que la primera fila tenga encabezados.';return}
 const mode=document.querySelector('input[name=mode]:checked').value;
 rows=mode==='rep'?nr:rows.concat(nr);
 isSample=false;
 try{localStorage.setItem('olhsa-radar-v2',JSON.stringify(rows))}catch(e){}
 st.textContent=`Listo: ${nr.length} equipos de ${src}.`;page=0;renderAllViews();
}
$('load').onclick=()=>ingest(fromTable(parseText($('paste').value)),'el texto pegado');
$('reset').onclick=()=>{rows=sampleRows();isSample=true;try{localStorage.removeItem('olhsa-radar-v2')}catch(e){}$('status').textContent='Se restauró el ejemplo.';renderAllViews()};
function loadXLSX(){return window.XLSX?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>ko(new Error('No se pudo cargar el lector de Excel'));document.head.appendChild(s)})}
async function handleFile(f){
 if(!f)return;$('status').textContent='Leyendo '+f.name+'…';
 if($('defStore').value==='Sin tienda'){const m=f.name.match(/cyberpuerta|pcel|ddtech|amazon|mercado ?libre|liverpool|walmart|office ?depot|officemax|coppel|costco|sams|abasteo|intercompras/i);if(m)$('defStore').value=m[0].replace(/^\w/,c=>c.toUpperCase())}
 try{
  if(/\.xlsx?$/i.test(f.name)){
   await loadXLSX();const wb=XLSX.read(await f.arrayBuffer());let res=null;
   for(const n of wb.SheetNames){res=fromTable(XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true}));if(res&&res.length)break}
   ingest(res,f.name);
  }else ingest(fromTable(parseText(await f.text())),f.name);
 }catch(e){$('status').textContent='Error al leer el archivo: '+e.message}
}
$('file').onchange=e=>handleFile(e.target.files[0]);
const dz=$('drop');
['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('on')}));
['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('on')}));
dz.addEventListener('drop',e=>handleFile(e.dataTransfer.files[0]));

$('copy').onclick=async()=>{
 const f=FAMS.find(x=>x.k===fam),v=view(),hp=minBy(v.filter(r=>r.brand==='HP'));
 const lines=[`Radar OLHSA · ${fn(f)} (${f.seg})${spc==='all'?'':' · '+spc}`];
 [me,...BRANDS.filter(b=>b!==me)].forEach(b=>{const m=minBy(v.filter(r=>r.brand===b));if(m)lines.push(`${b}: desde ${mx(m.price)} (${m.model||m.part}, ${m.store})`)});
 const p=promoRows().filter(r=>(r.pct||0)>=15||r.msi>=12).slice(0,3);
 if(p.length)lines.push('Promos agresivas:',...p.map(r=>`- ${r.brand} ${r.model||r.part} ${mx(r.price)} en ${r.store}${r.pct?' ('+r.pct+'% menos)':''}${r.msi?' '+r.msi+' MSI':''}`));
 const t=lines.join('\n');
 try{await navigator.clipboard.writeText(t);$('copied').textContent='Copiado.'}catch(e){$('paste').value=t;$('copied').textContent='No se pudo copiar; quedó en el cuadro de abajo.'}
};
try{const s=JSON.parse(localStorage.getItem('olhsa-radar-v2')||'null');if(s&&s.length){rows=s;isSample=false}}catch(e){}
if(!rows.length)rows=sampleRows();
spc=bestSpec();
renderAllViews();
}

/* Animaciones de la interfaz */
function replay(el){if(!el)return;el.classList.remove('swap');void el.offsetWidth;el.classList.add('swap')}
function countUp(el){
 const t=el.textContent.trim(),m=t.match(/^([+\-$]*)([\d,]+(?:\.\d+)?)(%?)$/);
 if(!m||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const end=parseFloat(m[2].replace(/,/g,'')),dec=(m[2].split('.')[1]||'').length,t0=performance.now(),D=800;
 const step=now=>{const k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);el.textContent=m[1]+(end*e).toLocaleString('es-MX',{minimumFractionDigits:dec,maximumFractionDigits:dec})+m[3];if(k<1)requestAnimationFrame(step)};
 requestAnimationFrame(step);
}
/* Animación de entrada: se cierra sola o con un clic */
{
 const sp=document.getElementById('splash');
 if(sp){
  const close=()=>sp.classList.add('out');
  const quick=matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(close,quick?600:2600);
  sp.addEventListener('click',close);
  sp.addEventListener('transitionend',()=>sp.remove());
 }
}


/* Onda al tocar botones */
document.addEventListener('pointerdown',e=>{
 const b=e.target.closest('.chip,.btn');if(!b||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height),d=document.createElement('span');
 d.className='ripple';Object.assign(d.style,{width:s+'px',height:s+'px',left:(e.clientX-r.left-s/2)+'px',top:(e.clientY-r.top-s/2)+'px'});
 b.appendChild(d);d.addEventListener('animationend',()=>d.remove());
});
/* Las secciones aparecen al bajar */
{
 const secs=[...document.querySelectorAll('section.band')].slice(1);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  secs.forEach(s=>s.classList.add('reveal'));
  const check=()=>secs.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*0.92)s.classList.add('seen')});
  addEventListener('scroll',check,{passive:true});addEventListener('resize',check);check();
 }
}
