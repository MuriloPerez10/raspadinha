{
/* ===== EDITE AQUI: nome e dicas ===== */
const BILHETE={
  nome:'Amigo Ladrão Novata',
  dicas:['Tem gente que sai na mão por mim','Virei febre','Sobrevivo até a incêndio']
};
/* ==================================== */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),2600)};

/* céu estrelado */
const sky=$('#sky'),sc=sky.getContext('2d');let stars=[];
function makeStars(){
  const w=innerWidth,h=innerHeight,dpr=devicePixelRatio||1;
  sky.width=w*dpr;sky.height=h*dpr;sc.setTransform(dpr,0,0,dpr,0,0);
  const n=Math.round(w*h/1400);
  stars=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()<.92?Math.random()*1.1+.3:Math.random()*1.6+1.2,a:Math.random()*.7+.3,s:Math.random()*2+.5,p:Math.random()*6.3}));
}
function drawSky(t){
  sc.fillStyle='#04050a';sc.fillRect(0,0,innerWidth,innerHeight);
  for(const st of stars){
    const a=reduce?st.a:st.a*(.55+.45*Math.sin(t/1000*st.s+st.p));
    sc.globalAlpha=a;sc.fillStyle='#fff';sc.beginPath();sc.arc(st.x,st.y,st.r,0,6.283);sc.fill();
  }
  sc.globalAlpha=1;
  if(!reduce)requestAnimationFrame(drawSky);
}
makeStars();
if(reduce)drawSky(0);else requestAnimationFrame(drawSky);
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{makeStars();if(reduce)drawSky(0)},150)});

function renderTicket(){
  const t=$('#ticket');
  const dicas=BILHETE.dicas.filter(d=>d&&String(d).trim()).slice(0,3);
  t.innerHTML=`<div class="thead"><div><small>Bilhete secreto de</small><strong>${esc(BILHETE.nome)}</strong></div><span class="serial">Nº 00001 · Natal ${new Date().getFullYear()}</span></div>
  <div class="grid" style="grid-template-columns:repeat(${Math.max(1,dicas.length)},minmax(0,1fr))">${dicas.map((d,i)=>`<div class="cell"><span class="n">Dica ${i+1}</span><span class="t">${esc(d)}</span><canvas aria-label="Área para raspar a dica ${i+1}"></canvas></div>`).join('')}</div>
  <div class="tfoot"><span id="prog">Raspe com o dedo ou o mouse</span><span class="row"><button class="btn ghost" id="revealAll" type="button">Revelar tudo</button><button class="btn red" id="reset" type="button">Raspar de novo</button></span></div>`;
  t.querySelectorAll('.cell').forEach(setupScratch);
  updateProg();
}

function drawCover(cv){
  const r=cv.getBoundingClientRect(),dpr=devicePixelRatio||1;
  if(!r.width)return;
  cv.width=r.width*dpr;cv.height=r.height*dpr;
  const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
  c.globalCompositeOperation='source-over';
  const g=c.createLinearGradient(0,0,r.width,r.height);
  g.addColorStop(0,'#cfd3d8');g.addColorStop(.45,'#f4f6f8');g.addColorStop(.55,'#b9bec5');g.addColorStop(1,'#dfe2e6');
  c.fillStyle=g;c.fillRect(0,0,r.width,r.height);
  c.fillStyle='rgba(120,128,138,.35)';
  for(let y=10;y<r.height;y+=22)for(let x=(y/22%2)*14+8;x<r.width;x+=28){c.beginPath();c.arc(x,y,2,0,7);c.fill()}
  c.fillStyle='#7a2030';c.font='400 '+Math.min(22,r.width/8)+'px "Alfa Slab One",serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText('RASPE AQUI',r.width/2,r.height/2-8);
  c.font='500 13px Rubik,sans-serif';c.fillStyle='#55606b';c.fillText('★ dica secreta ★',r.width/2,r.height/2+16);
}

function setupScratch(cell){
  const cv=cell.querySelector('canvas');let down=false,last=null;
  const ro=new ResizeObserver(()=>{if(!cell.classList.contains('done'))drawCover(cv)});ro.observe(cv);
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  const scratch=p=>{const c=cv.getContext('2d');c.globalCompositeOperation='destination-out';c.lineCap='round';c.lineWidth=34;
    c.beginPath();c.moveTo((last||p).x,(last||p).y);c.lineTo(p.x,p.y);c.stroke();last=p};
  const check=()=>{const c=cv.getContext('2d'),d=c.getImageData(0,0,cv.width,cv.height).data;let clear=0,tot=0;
    for(let i=3;i<d.length;i+=64){tot++;if(d[i]<40)clear++}
    if(tot&&clear/tot>.5)finish(cell)};
  cv.addEventListener('pointerdown',e=>{down=true;last=null;cv.setPointerCapture(e.pointerId);scratch(pos(e))});
  cv.addEventListener('pointermove',e=>{if(down)scratch(pos(e))});
  const up=()=>{if(down){down=false;last=null;check()}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
}
function finish(cell){
  if(cell.classList.contains('done'))return;
  cell.classList.add('done');updateProg();
  if([...document.querySelectorAll('.cell')].every(c=>c.classList.contains('done'))){confetti();toast('Todas as dicas reveladas! Já sabe o que é?')}
}
function updateProg(){
  const all=document.querySelectorAll('.cell'),done=document.querySelectorAll('.cell.done').length,p=$('#prog');
  if(p)p.textContent=done===all.length?'Bilhete completo!':`${done} de ${all.length} dicas reveladas`;
}
function confetti(){
  if(reduce)return;
  const cols=['#f2b705','#ffffff','#c8102e','#9fd8ff'];
  for(let i=0;i<70;i++){const s=document.createElement('span');s.className='conf';
    s.style.left=Math.random()*100+'vw';s.style.background=cols[i%cols.length];s.style.animationDelay=Math.random()*.6+'s';
    s.style.animationDuration=2+Math.random()*1.5+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),4200)}
}
$('#ticket').addEventListener('click',e=>{
  if(e.target.id==='reset')renderTicket();
  if(e.target.id==='revealAll')document.querySelectorAll('.cell').forEach(finish);
});
renderTicket();
}
