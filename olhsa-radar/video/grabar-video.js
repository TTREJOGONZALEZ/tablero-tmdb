/* Graba el video explicativo de la app.
   Requiere Node.js y Playwright (npm i playwright && npx playwright install chromium).
   Uso: node video/grabar-video.js  -> deja un .webm en video/grabacion/ */
const {chromium}=require('playwright');
const W=1280,H=720;
(async()=>{
 const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:W,height:H},recordVideo:{dir:require('path').resolve(__dirname,'grabacion'),size:{width:W,height:H}}});
 const p=await ctx.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const wait=ms=>p.waitForTimeout(ms);
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));
 await wait(3300);
 await p.addStyleTag({content:`
 #v-spot{position:fixed;z-index:90;border-radius:14px;box-shadow:0 0 0 9999px rgba(8,9,11,.72);outline:3px solid #e8262d;outline-offset:4px;transition:all .7s cubic-bezier(.3,.8,.3,1);pointer-events:none;opacity:0}
 #v-cap{position:fixed;z-index:95;left:50%;width:min(760px,90vw);transform:translate(-50%,20px);opacity:0;background:#fff;color:#16191e;border-radius:16px;padding:18px 24px;box-shadow:0 18px 50px rgba(0,0,0,.45);transition:opacity .45s,transform .45s,top .5s,bottom .5s;font-family:"Hanken Grotesk",system-ui,sans-serif;pointer-events:none}
 #v-cap.on{opacity:1;transform:translate(-50%,0)}
 #v-cap .n{display:inline-block;background:#e8262d;color:#fff;font-weight:700;font-size:14px;border-radius:12px;padding:2px 10px;margin-right:8px;vertical-align:3px}
 #v-cap b{font-size:24px}
 #v-cap p{margin:6px 0 0;font-size:18px;line-height:1.4;color:#3a4048}
 #v-card{position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,#2a0d10 0,#0f1114 65%);color:#fff;opacity:0;transition:opacity .6s;font-family:"Hanken Grotesk",system-ui,sans-serif;pointer-events:none;text-align:center}
 #v-card.on{opacity:1}
 #v-card img{width:110px;margin-bottom:14px;animation:vspin 1.2s ease both}
 #v-card h1{font-size:46px;font-weight:600;margin:0 0 12px;max-width:none}
 #v-card .t{font-size:24px;color:#c9cfd6;max-width:820px;line-height:1.45;margin:0 auto}
 #v-card .row{display:flex;gap:22px;justify-content:center;margin-top:26px}
 #v-card .box{background:#1d2127;border:1px solid #3a4048;border-radius:16px;padding:20px 24px;width:300px;text-align:left;opacity:0;transform:translateY(18px);animation:vup .6s ease forwards}
 #v-card .box:nth-child(2){animation-delay:.5s}#v-card .box:nth-child(3){animation-delay:1s}
 #v-card .box b{display:block;color:#ff6b70;font-size:15px;margin-bottom:6px}
 #v-card .box span{font-size:19px;line-height:1.4}
 #v-card .arr{align-self:center;font-size:34px;color:#e8262d;opacity:0;animation:vup .5s ease .3s forwards}
 #v-cur{position:fixed;z-index:97;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:rgba(255,255,255,.9);border:3px solid #e8262d;box-shadow:0 2px 10px rgba(0,0,0,.5);transition:left .8s cubic-bezier(.4,0,.2,1),top .8s cubic-bezier(.4,0,.2,1);left:${W-80}px;top:${H-60}px;pointer-events:none}
 #v-cur.click{animation:vclick .35s}
 @keyframes vclick{50%{transform:scale(.7);background:#e8262d}}
 @keyframes vup{to{opacity:1;transform:none}}
 @keyframes vspin{from{opacity:0;transform:scale(.4) rotate(-180deg)}to{opacity:1;transform:none}}
`});
 await p.evaluate(()=>{for(const id of ['v-spot','v-cap','v-card','v-cur']){const d=document.createElement('div');d.id=id;document.body.appendChild(d)}});
 const card=async(html,ms)=>{await p.evaluate(h=>{const c=document.getElementById('v-card');c.innerHTML=h;c.classList.add('on')},html);await wait(ms);await p.evaluate(()=>document.getElementById('v-card').classList.remove('on'));await wait(700)};
 const scrollTo=async(sel,off=90)=>{await p.evaluate(([s,o])=>{const e=document.querySelector(s);window.scrollTo({top:e.getBoundingClientRect().top+scrollY-o,behavior:'smooth'})},[sel,off]);await wait(1100)};
 let n=0;
 const spot=async(sel,title,text,ms=4200,pad=10)=>{
  n++;
  const moved=await p.evaluate(([s,H])=>{const r=document.querySelector(s).getBoundingClientRect();if(r.top<70||r.bottom>H-20&&r.height<H-120){window.scrollTo({top:r.top+scrollY-110,behavior:'instant'});return true}return false},[sel,H]);
  if(moved)await wait(250);
  await p.evaluate(([s,t,x,num,pad,H])=>{
   const r=document.querySelector(s).getBoundingClientRect(),sp=document.getElementById('v-spot'),c=document.getElementById('v-cap');
   const top=Math.max(8,r.top-pad),bot=Math.min(H-8,r.bottom+pad);
   Object.assign(sp.style,{left:(r.left-pad)+'px',top:top+'px',width:(r.width+pad*2)+'px',height:(bot-top)+'px',opacity:1});
   c.classList.remove('on');
   setTimeout(()=>{c.innerHTML=`<span class="n">${num}</span><b>${t}</b><p>${x}</p>`;
    const low=(top+bot)/2>H*0.55;c.style.top=low?'24px':'auto';c.style.bottom=low?'auto':'24px';c.classList.add('on')},350);
  },[sel,title,text,n,pad,H]);
  await wait(ms);
 };
 const unspot=async()=>{await p.evaluate(()=>{document.getElementById('v-spot').style.opacity=0;document.getElementById('v-cap').classList.remove('on')});await wait(500)};
 const click=async(sel)=>{
  const bx=await p.locator(sel).first().boundingBox();
  await p.evaluate(([x,y])=>{const c=document.getElementById('v-cur');c.style.left=x+'px';c.style.top=y+'px'},[bx.x+bx.width/2,bx.y+bx.height/2]);
  await wait(900);
  await p.evaluate(()=>{const c=document.getElementById('v-cur');c.classList.remove('click');void c.offsetWidth;c.classList.add('click')});
  await p.locator(sel).first().click();await wait(900);
 };

 // Intro
 await card(`<div><img src="assets/logo-olhsa.png"><h1>Radar OLHSA</h1><p class="t">Cómo funciona, sección por sección</p></div>`,3200);
 await card(`<div><h1>Son 2 piezas</h1><div class="row"><div class="box"><b>Pieza 1 · El agente</b><span>Busca precios de laptops en tiendas de México y entrega una lista.</span></div><div class="arr">→</div><div class="box"><b>Pieza 2 · La app</b><span>Acomoda la lista y te dice quién está más barato.</span></div></div></div>`,6000);

 await p.evaluate(()=>window.scrollTo(0,0));await wait(400);
 await spot('#finding','El resumen','La frase grande contesta lo más importante: ¿tu marca está más cara o más barata que la competencia?',5200);
 await spot('#mechips','Ver desde','Elige la marca que quieres defender: HP, Lenovo o Dell.',2600);
 await click('[data-m=Lenovo]');await spot('#finding','El resumen cambia solo','Ahora compara viendo desde Lenovo.',3400);
 await click('[data-m=HP]');
 await spot('#famchips','Tipo de laptop','Cada botón es una familia de las battle cards de OLHSA. Al cambiarla, todo se vuelve a calcular.',3000);
 await click('[data-f=s200]');await spot('#finding','Gama de entrada','En Serie 200, HP sale más barato que Lenovo: buena noticia para vender.',3800);
 await click('[data-f=pro]');
 await spot('#specchips','Comparar parejo','Misma memoria y mismo disco, para no comparar peras con manzanas.',4200);
 await scrollTo('#figs',40);
 await spot('#figs','Los números clave','Precio más bajo de tu marca, del rival más barato, la diferencia en % y cuántos equipos se compararon.',5200);
 await scrollTo('#fig',60);
 await spot('#fig','La gráfica','Cada punto es una laptop. Rojo: tu marca. Gris: la competencia. Más a la izquierda, más barata.',5200);
 await unspot();
 await click('#chart circle.dot');
 await spot('#pick','Detalle de un equipo','Toca cualquier punto y ves modelo, precio, tienda y el link para comprobarlo.',4400);
 await unspot();
 await scrollTo('#storeT',150);
 await spot('#storeT','Precio por tienda','La laptop más barata de cada marca en cada tienda. En verde, la más barata de la fila.',5000);
 await spot('#same','Mismo modelo, otra tienda o fecha','El mismo equipo exacto en otro lado. Aquí se ven las subidas y bajadas de precio.',5600);
 await unspot();
 await scrollTo('#promos',120);
 await spot('#promos','Promociones','Descuentos y meses sin intereses. "Agresiva" = 15% o más de descuento, o 12 MSI o más.',5600);
 await spot('#copy','Copiar para WhatsApp','Un resumen listo para mandarlo al equipo de ventas.',3600);
 await unspot();
 await scrollTo('#q',140);
 await spot('.ctl','Todos los equipos','Es el Excel de siempre, pero con buscador y filtros.',3000);
 await click('#q');await p.keyboard.type('ProBook 4',{delay:110});await wait(700);
 await spot('#allT','Búsqueda al instante','Escribes y la tabla se filtra sola.',3800,6);
 await unspot();
 await scrollTo('#paste',220);
 await spot('#paste','Cargar resultados del agente','Pegas aquí la lista que entrega el agente (o arrastras un Excel) y toda la app se actualiza.',5600);
 await unspot();
 await p.evaluate(()=>window.scrollTo({top:0,behavior:'smooth'}));await wait(900);
 await card(`<div><h1>¿Qué sigue?</h1><div class="row"><div class="box"><b>Hoy</b><span>El agente se corre a mano y su lista se pega en la app.</span></div><div class="arr">→</div><div class="box"><b>Versión automática</b><span>Con Claude, revisa las tiendas todos los días y la app se actualiza sola.</span></div></div></div>`,6500);
 await card(`<div><img src="assets/logo-olhsa.png"><h1>Radar OLHSA</h1><p class="t">Saber quién está más barato, antes de cotizar.</p></div>`,3500);
 const v=p.video();await ctx.close();console.log(await v.path());console.log('errors',errs);await b.close();
})();
