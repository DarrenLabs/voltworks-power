/* Plant Walk behaviour: movement, labels, drawing, X-Ray routes, live data, intro and tour. */
(async()=>{
const $=s=>document.querySelector(s),B=document.body,{T,V,U}=PWKit,{P,X,ROUTES}=PWSite,Q=new URLSearchParams(location.search);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
if(Q.has('embed'))B.classList.add('embed');
const fail=m=>{$('#load').textContent=m;$('#load').classList.add('err')};
let w;try{w=PWWorld.make($('#view'))}catch(e){fail('This browser cannot show the 3D plant. The drawing and calculators still work from the home page.');return}
const {cam,scene}=w,svg=(a,v)=>VWSheet.svg(a,v),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---------- equipment ---------- */
const spec=id=>VWSheet.byId[id].specs;
const E={
 GRID1:{tag:'GRID 1',name:'66 kV incoming line',d:'GRID1',text:'The overhead line lands on this gantry and drops into the bay.',spec:spec('GRID1'),v:[[-18.6,1.72,10.2],[-25.6,5.4,0]],calc:['Power flow','sec-flow'],near:['ISO1']},
 ISO1:{tag:'ISO1',name:'Line isolator',d:'ISO1',text:'Gives a visible open point. It is opened only after BRK1 has cleared the load.',spec:spec('ISO1'),v:[[-14.6,1.72,8.2],[-19,3,.2]],near:['GRID1','BRK1']},
 BRK1:{tag:'BRK1',name:'SF6 circuit breaker',d:'BRK1',text:'Carries the load in normal service and interrupts faults when a relay trips it.',spec:spec('BRK1'),v:[[-8.4,1.72,8.8],[-12.8,2.9,.4]],calc:['Arc flash','sec-arcflash'],near:['ISO1','CT1','PROT']},
 CT1:{tag:'CT1',name:'Current transformers',d:'CT1',text:'Scale the primary current to 1 A for metering and protection.',spec:spec('CT1'),v:[[-4.2,1.72,7],[-7,3.1,0]],calc:['Network analysis','sec-analysis'],near:['BRK1','VT1','PROT']},
 VT1:{tag:'VT1',name:'Voltage transformers',d:'VT1',text:'Give the relays and meters a safe copy of the bay voltage.',spec:spec('VT1'),v:[[.3,1.72,7],[-2.5,3.1,0]],near:['CT1','ARR1']},
 ARR1:{tag:'ARR1',name:'Surge arresters',d:'ARR1',text:'Clamp lightning and switching surges before they reach T1.',spec:spec('ARR1'),v:[[4.6,1.72,7],[1.7,3.1,0]],near:['VT1','T1']},
 T1:{tag:'T1',name:'Power transformer',d:'T1',text:'Steps 66 kV down to 11 kV. Radiators and fans carry the heat out of the oil.',spec:spec('T1'),v:[[1.9,1.75,9.7],[9.3,2.75,0]],calc:['Transformer sizing','sec-power'],near:['ARR1','DUCT','PROT'],route:1},
 DUCT:{tag:'C1',name:'11 kV cable ducts',d:'C1',text:'Three aluminium ducts carry the 11 kV cable from T1 to BUS B, one per phase.',spec:[['Voltage','11 kV'],['Rated current','630 A'],['T1 full load','787 A']],warn:'Rated below the full-load current of T1. This is the deliberate error in the sample bay.',v:[[5,1.72,9.6],[10.8,1.5,6.6]],calc:['Cable withstand','sec-cablesc'],near:['T1','BUSB'],route:1},
 BUSB:{tag:'BUS B',name:'11 kV switchboard',d:'BUSB',text:'Eight panels feed the 11 kV circuits. F6 is the incomer from T1.',spec:[['Rated voltage','11 kV'],['Rated current','1250 A'],['Panels','8']],v:[[4.2,1.72,8.9],[7.4,1.6,13.4]],calc:['Arc flash','sec-arcflash'],near:['DUCT','CAP'],route:1},
 PROT:{tag:'50/51  87T',name:'Protection panel',d:'R87',text:'Overcurrent, transformer differential and Buchholz relays for this bay.',spec:[['50/51','Overcurrent, trips BRK1'],['87T','T1 differential'],['63','T1 Buchholz']],v:[[.9,1.72,-1.7],[-1,1.55,-6.8]],calc:['Network analysis','sec-analysis'],near:['CT1','BRK1','T1']},
 CAP:{tag:'CAP1',name:'Capacitor bank',text:'Raises the 11 kV power factor. It is outside the scope of sheet E101.',spec:[['Voltage','11 kV'],['Rating','4 Mvar'],['Stages','4']],v:[[-9.6,1.72,6.2],[-11.4,2,13]],calc:['Power factor','sec-pf'],near:['BUSB']},
 FWT:{tag:'FWT1',name:'Fire-water tank',text:'Supplies the deluge pipe around T1.',spec:[['Volume','180 m³'],['Feeds','T1 deluge']],v:[[15.4,1.72,8.6],[25,3.9,-5.6]],near:['T1']},
 BAY2:{tag:'BAY 2',name:'Second line bay',text:'A repeat of bay 1 for the second incoming line.',spec:[['Voltage','66 kV'],['State','Energised']],v:[[-3.6,5.4,-14],[-13,3.6,-20.4]],near:['T2'],high:1},
 T2:{tag:'T2',name:'Power transformer',text:'Second 66/11 kV unit, same rating as T1.',spec:spec('T1'),v:[[23.6,1.75,-13],[31.4,2.7,-19]],near:['BAY2']},
};
for(const id in E){E[id].id=id;E[id].box=w.box[id]}
const pinAt={};for(const id in E){const b=E[id].box;pinAt[id]=V((b.min.x+b.max.x)/2,b.max.y+.25,(b.min.z+b.max.z)/2)}
pinAt.T1.set(P.T1-.55,4.05,2.7);pinAt.BUSB.set(8.3,3.7,12.9);pinAt.DUCT.set(P.T1+1.4,1.75,7.2);pinAt.CAP.set(-11.2,3.7,11.6);pinAt.GRID1.set(P.GRID1,9.2,0);for(const id of['ISO1','BRK1','CT1','VT1','ARR1'])pinAt[id].z=2;pinAt.ISO1.y=5.2;pinAt.BRK1.y=5.4;pinAt.CT1.y=5.4;pinAt.VT1.y=5.2;pinAt.ARR1.y=5.2;pinAt.PROT.set(-1,3,-6.6);
const sheetTag=Object.fromEntries(VWSheet.TAGS.map(t=>[t.id,t])),pct=(t,W=VWSheet.W,H=VWSheet.H)=>[t.x/W*100,(t.id==='T1'?t.y+48:t.eq?VWSheet.ROW:t.y)/H*100];
const to3D={R50:'PROT',R87:'PROT',R63:'PROT',C1:'DUCT',BUSB:'BUSB'};VWSheet.EQ.forEach(e=>to3D[e.id]=e.id);

/* ---------- camera and movement ---------- */
const EYE=1.72,HERO=E.T1.v,pos=V(...HERO[0]);let yaw=0,pitch=0,fly=false,vy=0,air=false,tween=null,sel='T1',busy=false;
const keys={},dir=(y,p,o=V(0,0,0))=>o.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p));
function aim(l){const d=V(...l).sub(pos);yaw=Math.atan2(d.x,d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))}
aim(HERO[1]);
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function goTo([p,l],ms=1300,done){const a=pos.clone(),d0=dir(yaw,pitch).multiplyScalar(8).add(a),b=V(...p),L=V(...l),D=a.distanceTo(b);if(calm)ms=0;if(D>45){B.querySelector('#fade').classList.add('on');setTimeout(()=>{pos.copy(b);aim(l);tween=null;$('#fade').classList.remove('on');done&&done()},calm?0:190);return}
  tween={t0:performance.now(),ms:ms||1,step(k){const e=ease(k);pos.lerpVectors(a,b,e);pos.y+=Math.sin(Math.PI*e)*Math.min(1.6,D*.05);const q=d0.clone().lerp(L,e);aim([q.x,q.y,q.z])},done}}
const inBox=(s,x,z,m)=>x>s[0]-m&&x<s[2]+m&&z>s[1]-m&&z<s[3]+m;
/* walkable height: stairs, roof deck, otherwise ground; tall things block */
function height(x,z,y){if(x>-11.05&&x<-4.3&&z>-8.85&&z<-7.5)return Math.min(4.53,(x+11)/6.65*4.53);if(x>-4.5&&x<17.4&&z>-16.4&&z<-7.4)return 4.53;
  if(y<4)for(const s of PWKit.solids){if(s[4]<.35)continue;if(s[4]===4.3||(s[0]>-7&&s[2]<-3.3&&s[1]<-8))continue;if(inBox(s,x,z,.34))return 9}return 0}
function tryMove(dx,dz){const f=pos.y-EYE;for(const [ax,az] of[[dx,dz],[dx,0],[0,dz]]){if(!ax&&!az)continue;const x=pos.x+ax,z=pos.z+az;if(x<-44||x>45||z<-24||z>25)continue;const h=height(x,z,f);if(fly||(h<=f+.5&&(air||f-h<1.1))){pos.x=x;pos.z=z;return}}}
let joyV=[0,0];
function walk(dt){const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joyV[1],s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joyV[0],m=Math.hypot(f,s),mv=m>.05;B.classList.toggle('moving',mv);
  if(mv){if(tween){tween=null}const k=(keys.ShiftLeft||keys.ShiftRight?9.5:4.4)*(fly?1.8:1)*dt/Math.max(1,m),a=Math.sin(yaw),c=Math.cos(yaw);tryMove((a*f-c*s)*k,(c*f+a*s)*k);if(fly)pos.y+=Math.sin(pitch)*f*k;
    if(route&&!following)0}
  if(fly){pos.y+=((keys.KeyE?1:0)-(keys.KeyQ?1:0))*6*dt;pos.y=Math.min(42,Math.max(.6,pos.y));return mv||keys.KeyE||keys.KeyQ}
  if(tween)return true;const g=height(pos.x,pos.z,pos.y-EYE),gy=(g>8?0:g)+EYE;if(keys.Space&&!air&&Math.abs(pos.y-gy)<.06){vy=5;air=true}
  if(air||pos.y>gy+.02){vy-=13.5*dt;pos.y+=vy*dt;if(pos.y<=gy){pos.y=gy;vy=0;air=false}return true}
  if(pos.y<gy){pos.y+=(gy-pos.y)*Math.min(1,dt*14);if(gy-pos.y<.004)pos.y=gy;return true}return mv}
function setFly(on){fly=on;$('#fly').textContent=on?'Walk · F':'Fly · F';$('#guide').textContent=on?'WASD move · Q / E down and up · Shift faster · H home':GUIDE;if(!on){vy=0;air=true}}
const GUIDE=$('#guide').textContent;

/* ---------- pins ---------- */
const pins={};for(const id in E){const b=document.createElement('button');b.type='button';b.className='pin';b.textContent=E[id].tag;b.onclick=()=>pick(id);$('#pins').append(b);pins[id]=b}
const tv=V(0,0,0);let near='T1';
function drawPins(){const W=innerWidth,H=innerHeight,c=[];for(const id in E){tv.copy(pinAt[id]);const D=tv.distanceTo(cam.position);tv.project(cam);const x=(tv.x+1)/2*W,y=(1-tv.y)/2*H,on=id===sel,inR=route&&ROUTES[route].tags.includes(id);
    const ok=tv.z<1&&x>30&&x<W-30&&y>84&&y<H-30&&(route?inR:D<(on?60:24));c.push({id,x,y,D,ok,on})}
  c.sort((a,b)=>b.on-a.on||a.D-b.D);const used=[];for(const p of c){const b=pins[p.id];if(p.ok){const bw=b.offsetWidth||70,hit=used.some(u=>Math.abs(u[0]-p.x)<(u[2]+bw)/2+6&&Math.abs(u[1]-p.y)<34);if(hit)p.ok=false;else used.push([p.x,p.y,bw])}
    b.style.visibility=p.ok?'visible':'hidden';b.classList.toggle('on',p.on);if(p.ok)b.style.transform=`translate(${p.x.toFixed(1)}px,${(p.y-37).toFixed(1)}px) translateX(-50%)`}
  const front=c.filter(p=>p.ok&&E[p.id].d).sort((a,b)=>(a.D+Math.abs(a.x-W/2)/60)-(b.D+Math.abs(b.x-W/2)/60))[0];if(!sel&&front&&front.id!==near){near=front.id;showNear()}}

/* ---------- drawing thumbnails ---------- */
const mark=(id,s=16)=>{const t=sheetTag[E[id].d];if(!t)return'';const [x,y]=pct(t);return `<i class="mark" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px"></i>`};
function showNear(){const e=E[sel&&E[sel].d?sel:near];$('#inview .mark')?.remove();$('#inview .thumb').insertAdjacentHTML('beforeend',mark(e.id));$('#inview b').textContent=e.tag;$('#inview small').textContent=e.name}
$('#inview .thumb').innerHTML=svg('aria-hidden="true"');$('#inview .thumb').onclick=()=>openSheet();

/* ---------- selection ---------- */
function select(id){sel=id;w.select(id);dirty=true;if(id&&E[id].d)near=id;showNear()}
function pick(id){if(route){const i=ROUTES[route].stops.findIndex(s=>s[1]===id);if(i>=0)return setStop(i);return}select(id);openInfo(id);go(id)}
function go(id){if(E[id].high&&!fly)setFly(true);else if(!E[id].high&&fly)setFly(false);goTo(E[id].v)}
function crop(id){const t=sheetTag[E[id].d],y=t.id==='T1'?t.y+48:t.eq?VWSheet.ROW:t.y,h=165,W=h*1.75;return svg('aria-hidden="true"',`${Math.max(0,Math.min(VWSheet.W-W,t.x-W/2))} ${y-h/2} ${W} ${h}`)}
function openInfo(id){const e=E[id],A=$('#info');const rt=Object.entries(ROUTES).find(([k,r])=>r.tags.includes(id));
  A.innerHTML=`<div class="top"><small>${e.d?'E101 &nbsp; / &nbsp; Bay 1':'Site &nbsp; / &nbsp; Not on E101'}</small><button class="x" type="button" aria-label="Close details">×</button></div><h2>${esc(e.name)}</h2><p class="tag">${esc(e.tag)}</p><p>${esc(e.text)}</p>${e.warn?`<div class="warnbox">${esc(e.warn)}</div>`:''}<dl>${e.spec.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
  <button class="go" type="button">Move to equipment →</button>${rt?`<button class="row" type="button" data-route="${rt[0]}">X-Ray · ${esc(rt[1].name)} →</button>`:''}${e.calc?`<a class="row" href="../calculators.html#${e.calc[1]}">${esc(e.calc[0])} calculator ↗</a>`:''}
  ${e.d?`<button class="thumb" type="button" aria-label="Open the full drawing">${svg('aria-hidden="true"')}${mark(id)}</button><small class="cap">E101 · Full drawing ↗</small><div class="crop">${crop(id)}</div><button class="act" type="button">Locate on drawing ↗</button>`:''}`;
  A.hidden=false;A.scrollTop=0;B.classList.add('hasinfo');A.querySelector('.x').onclick=closeInfo;A.querySelector('.go').onclick=()=>go(id);const r=A.querySelector('[data-route]');if(r)r.onclick=()=>startRoute(r.dataset.route,id,true);
  A.querySelectorAll('.thumb,.act').forEach(b=>b.onclick=()=>openSheet(id));$('#say').textContent=e.name+' selected'}
function closeInfo(){$('#info').hidden=true;B.classList.remove('hasinfo')}

/* ---------- search ---------- */
const sIn=$('#search input'),hits=$('#hits');let hi=0;
const words=id=>(id+' '+E[id].tag+' '+E[id].name+' '+E[id].text).toLowerCase();
function find(){const q=sIn.value.trim().toLowerCase(),r=Object.keys(E).filter(id=>!q||words(id).includes(q)).sort((a,b)=>q?(words(b).startsWith(q)-words(a).startsWith(q)):0);hi=0;hits.innerHTML=r.length?r.map((id,i)=>`<button type="button" role="option" data-id="${id}" aria-selected="${!i}">${esc(E[id].tag)}<small>${esc(E[id].name)} · ${E[id].d?'E101':'Site'}</small></button>`).join(''):'<p>No equipment matches. Try “transformer” or “CT1”.</p>';hits.hidden=false;sIn.setAttribute('aria-expanded','true')}
const shut=()=>{hits.hidden=true;sIn.setAttribute('aria-expanded','false')};
sIn.onfocus=sIn.oninput=find;sIn.onkeydown=e=>{const o=[...hits.querySelectorAll('button')];if(e.key==='Escape'){shut();sIn.blur()}else if(e.key==='Enter'&&o[hi])o[hi].click();else if(/Arrow(Down|Up)/.test(e.key)&&o.length){e.preventDefault();hi=(hi+(e.key==='ArrowDown'?1:-1)+o.length)%o.length;o.forEach((b,i)=>b.setAttribute('aria-selected',i===hi));o[hi].scrollIntoView({block:'nearest'})}};
hits.onclick=e=>{const b=e.target.closest('button');if(!b)return;shut();sIn.value='';sIn.blur();if(route)endRoute();closeSheet();pick(b.dataset.id)};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#search'))shut()});

/* ---------- drawing ---------- */
const paper=$('#paper'),wrap=$('#paperWrap');let pz={x:0,y:0,k:1},base=1;
function buildPaper(){paper.innerHTML=svg('role="img" aria-label="Single-line diagram E101"')+VWSheet.TAGS.map(t=>{const y=t.eq?(t.id==='T1'?t.y:t.y-4):t.y;return `<button class="chip" type="button" data-t="${t.id}" style="left:${t.x/VWSheet.W*100}%;top:${y/VWSheet.H*100}%">${esc(t.tag)}</button>`}).join('');
  const g=paper.querySelector('svg');g.insertAdjacentHTML('beforeend','<path class="hl"/>')}
const pathFor={power:()=>`M${VWSheet.sx(-13)} ${VWSheet.ROW}H${VWSheet.sx(10.5)}V700M${VWSheet.sx(10.5)-190} 700H${VWSheet.sx(10.5)+70}`,trip:()=>{const c=VWSheet.sx(-.6),b=VWSheet.sx(-4.4);return `M${c} 364V501M${c+42} 523H${c+148}M${c-42} 523H${b}V356`},oil:()=>`M${VWSheet.sx(10.5)-38} ${VWSheet.ROW+30}h76v128h-76z`};
function layPaper(){const W=wrap.clientWidth,H=wrap.clientHeight,r=VWSheet.W/VWSheet.H;const pw=Math.min(W,H*r);paper.style.width=pw+'px';paper.style.height=pw/r+'px';pz={k:1,x:(W-pw)/2,y:(H-pw/r)/2};lay()}
const lay=()=>{paper.style.transform=`translate(${pz.x}px,${pz.y}px) scale(${pz.k})`;paper.querySelectorAll('.chip').forEach(c=>c.style.transform=`translate(-50%,-50%) scale(${1/Math.sqrt(pz.k)})`)};
function openSheet(id=sel){if(!$('#sheet').hidden)return;if(!paper.firstChild)buildPaper();$('#sheet').hidden=false;B.classList.add('plan');$('#plans').setAttribute('aria-pressed','true');$('#plans span').innerHTML='3D Walk';layPaper();const t=id&&E[id]&&E[id].d;paper.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c.dataset.t===t));paper.querySelector('.hl').setAttribute('d',route?pathFor[route]():'')}
function closeSheet(){if($('#sheet').hidden)return;$('#sheet').hidden=true;B.classList.remove('plan');$('#plans').setAttribute('aria-pressed','false');$('#plans span').innerHTML='Drawing <kbd>M</kbd>';dirty=true}
paper.onclick=e=>{const c=e.target.closest('.chip');if(c&&!moved){closeSheet();if(route)endRoute();pick(to3D[c.dataset.t])}};
let moved=false;{const pts=new Map();let g0;const zoom=(cx,cy,f)=>{const k=Math.min(7,Math.max(.6,pz.k*f));pz.x=cx-(cx-pz.x)*k/pz.k;pz.y=cy-(cy-pz.y)*k/pz.k;pz.k=k;lay()};
  wrap.addEventListener('wheel',e=>{e.preventDefault();const r=wrap.getBoundingClientRect();zoom(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*.0016))},{passive:false});
  wrap.addEventListener('pointerdown',e=>{moved=false;pts.set(e.pointerId,[e.clientX,e.clientY]);g0=null});
  addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const a=pts.get(e.pointerId),dx=e.clientX-a[0],dy=e.clientY-a[1];if(Math.abs(dx)+Math.abs(dy)>3)moved=true;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const [p,q]=[...pts.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]),r=wrap.getBoundingClientRect();if(g0)zoom((p[0]+q[0])/2-r.left,(p[1]+q[1])/2-r.top,d/g0);g0=d}else{pz.x+=dx;pz.y+=dy;lay()}});
  for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{pts.delete(e.pointerId);g0=null})}
$('#fit').onclick=layPaper;$('#closeSheet').onclick=closeSheet;$('#plans').onclick=()=>$('#sheet').hidden?openSheet():closeSheet();
$('#print').onclick=()=>{const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';f.srcdoc='<style>@page{size:A3 landscape;margin:8mm}body{margin:0}svg{width:100%;height:auto}</style>'+svg();f.onload=()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)};B.append(f)};

/* ---------- X-Ray and routes ---------- */
let route=null,stop=0,xr=false,following=null,sky=1;
const cropR={power:[250,215,1090,560],trip:[440,205,640,395],oil:[1010,300,400,220]};
function xrView(id){const e=E[id],c=V(0,0,0);e.box.getCenter(c);const s=Math.max(5,Math.min(9,e.box.getSize(V(0,0,0)).length()*.62));const back=id==='BUSB'?[-7,4.6,-10]:id==='PROT'?[5,2.6,9]:[-s*.75,1.7+s*.36,s*1.55];const l=id==='DUCT'?V(P.T1+1,1.6,6):c;return [[l.x+back[0],id==='BUSB'?4.4:Math.max(2,back[1]+1.2),l.z+back[2]],[l.x+1,Math.min(l.y,3.4),l.z]]}
function applyX(on){xr=on;B.classList.toggle('xr',on);$('#xray').setAttribute('aria-pressed',on);U.uReal.value=on?0:999;U.uX.value=on?1:0;w.skyMix(on?0:1);w.setXray(on?ROUTES[route].tags:null);dirty=true;const b=$('#dock .sw');if(b)b.textContent=on?'See equipment':'X-Ray'}
function flash(f){if(calm)return f();$('#fade').classList.add('on');setTimeout(()=>{f();render();$('#fade').classList.remove('on')},170)}
function startRoute(id='power',at,x=true){closeInfo();closeSheet();const i=at?ROUTES[id].stops.findIndex(s=>s[1]===at):0;flash(()=>{route=id;B.classList.add('route');setFly(true);w.setFlow(id);applyX(x);buildDock();setStop(Math.max(0,i))})}
function endRoute(){if(!route)return;follow(false);const was=xr;route=null;B.classList.remove('route');$('#dock').hidden=true;w.setFlow(null);const id=sel||'T1';const f=()=>{if(was)applyX(false);setFly(false);pos.set(...E[id].v[0]);aim(E[id].v[1]);tween=null;air=false;select(id)};was?flash(f):f()}
function buildDock(){const R=ROUTES[route],D=$('#dock');D.hidden=false;D.innerHTML=`<div class="body"><div class="line"><select aria-label="Route">${Object.entries(ROUTES).map(([k,r])=>`<option value="${k}" ${k===route?'selected':''}>${r.name}</option>`).join('')}</select><button class="sw" type="button">${xr?'See equipment':'X-Ray'}</button><button class="x" type="button" aria-label="Leave route">×</button></div>
  <div class="stops">${R.stops.map((s,i)=>`<button type="button" data-i="${i}">${s[0]}</button>`).join('')}</div><p class="lesson" aria-live="polite"></p>
  <div class="line"><button class="prev" type="button" aria-label="Previous stop">←</button><button class="follow" type="button">▶ Follow flow</button><button class="nx" type="button" aria-label="Next stop">→</button><button class="open" type="button">Details</button></div></div>
  <button class="plan" type="button"><span>${svg('aria-hidden="true"',cropR[route].join(' '))}</span>E101 · Open drawing ↗<small>Illustrative 3D layout</small></button>`;
  D.querySelector('.plan svg').insertAdjacentHTML('beforeend',`<path class="rt" d="${pathFor[route]()}"/>`);
  D.querySelector('select').onchange=e=>{follow(false);route=e.target.value;w.setFlow(route);if(xr)w.setXray(ROUTES[route].tags);buildDock();setStop(0)};
  D.querySelector('.sw').onclick=()=>flash(()=>applyX(!xr));D.querySelector('.x').onclick=endRoute;D.querySelector('.plan').onclick=()=>openSheet();
  D.querySelector('.stops').onclick=e=>{const b=e.target.closest('button');if(b){follow(false);setStop(+b.dataset.i)}};
  D.querySelector('.prev').onclick=()=>{follow(false);setStop(stop-1)};D.querySelector('.nx').onclick=()=>{follow(false);setStop(stop+1)};D.querySelector('.follow').onclick=()=>follow(!following);
  D.querySelector('.open').onclick=()=>{const id=ROUTES[route].stops[stop][1];sel=id;endRoute();setTimeout(()=>{select(id);openInfo(id)},200)}}
function setStop(i){const R=ROUTES[route].stops;i=Math.max(0,Math.min(R.length-1,i));stop=i;const D=$('#dock');D.querySelectorAll('.stops button').forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));D.querySelector('.lesson').textContent=R[i][2];D.querySelector('.prev').disabled=!i;D.querySelector('.nx').disabled=i===R.length-1;select(R[i][1]);goTo(xrView(R[i][1]),1700)}
function follow(on){clearTimeout(following);following=null;const b=$('#dock .follow');if(b)b.textContent=on?'❚❚ Pause':'▶ Follow flow';if(!on)return;const step=()=>{const n=ROUTES[route].stops.length;if(stop>=n-1){follow(false);return}setStop(stop+1);following=setTimeout(step,4200)};if(stop>=ROUTES[route].stops.length-1)setStop(0);following=setTimeout(step,1200)}
$('#xray').onclick=()=>{if(route)return xr?endRoute():flash(()=>applyX(true));startRoute('power',sel&&ROUTES.power.tags.includes(sel)?sel:'T1')};

/* ---------- live data (simulated) ---------- */
const load=t=>.78+.09*Math.sin(t/47)+.045*Math.sin(t/13.7+1)+.012*Math.sin(t/3.1),oil=t=>{let s=0;for(let i=0;i<8;i++)s+=load(t-i*22);return 27+42*Math.pow(s/8,1.6)};
const DATA={mw:{n:'Load',u:'MW',d:2,f:t=>15*.95*load(t),at:'T1'},i66:{n:'66 kV current',u:'A',d:1,f:t=>VWSheet.flc(66)*load(t),at:'CT1'},v11:{n:'11 kV voltage',u:'kV',d:2,f:t=>11.02+.05*Math.sin(t/9)+.03*Math.sin(t/2.7)-.1*(load(t)-.78),at:'BUSB'},oil:{n:'Top oil',u:'°C',d:1,f:oil,at:'T1'}};
const leadAt={mw:V(P.T1+.42,2.65,3.6),i66:V(P.CT1,4.7,2),v11:V(9.3,1.9,12.85),oil:V(P.T1-.46,2.1,3.34)};
let data=false,metric='mw',tab='Overview',hover=null;const now=()=>Date.now()/1000%1e6,fmt=(m,t)=>DATA[m].f(t).toFixed(DATA[m].d);
function setData(on){data=on;B.classList.toggle('data',on);$('#live').setAttribute('aria-pressed',on);$('#studio').hidden=$('#callout').hidden=!on;if(on){closeInfo();closeSheet();studio();if(!route)look(metric)}dirty=true}
function look(m){if(route)return;setFly(false);const v={mw:[[4.6,1.75,10.2],[10,2.4,2]],i66:[[-3.6,1.72,7.6],[-7,3.4,0]],v11:E.BUSB.v,oil:[[5.2,1.72,8.6],[9.2,2.3,2.4]]}[m];select(DATA[m].at);goTo(v)}
function studio(){const S=$('#studio');S.innerHTML=`<div class="tabs">${['Overview','Trend','Compare'].map(t=>`<button type="button" data-tab="${t}" aria-pressed="${t===tab}">${t}</button>`).join('')}<span class="sim">SIMULATED</span><time></time></div>
  <div class="tiles">${Object.entries(DATA).map(([k,d])=>`<button type="button" data-m="${k}" aria-pressed="${k===metric}">${d.n}<span class="num"></span></button>`).join('')}</div>${tab==='Trend'?`<div class="chart" data-c="${metric}"></div>`:tab==='Compare'?'<div class="chart" data-c="mw"></div><div class="chart" data-c="oil"></div>':''}`;tick(true)}
function chart(el){const m=el.dataset.c,d=DATA[m],W=440,H=tab==='Compare'?104:150,L=44,R=W-8,Tp=8,Bt=H-20,t1=Math.floor(now()/5)*5,n=120,ys=[];for(let i=0;i<=n;i++)ys.push(d.f(t1-600+i*5));let lo=Math.min(...ys),hi=Math.max(...ys);const st=[.05,.1,.2,.5,1,2,5,10,20].find(s=>(hi-lo)/s<=3)||20;lo=Math.floor(lo/st)*st;hi=Math.ceil(hi/st)*st;const x=i=>L+(R-L)*i/n,y=v=>Bt-(Bt-Tp)*(v-lo)/(hi-lo||1);let g='';for(let v=lo;v<=hi+st/9;v+=st)g+=`<path class="grid" d="M${L} ${y(v)}H${R}"/><text x="${L-6}" y="${y(v)+3.5}" text-anchor="end">${v.toFixed(st<.1?2:st<1?1:0)}</text>`;
  for(const [i,s] of[[0,'10 min ago'],[60,'5 min'],[120,'now']])g+=`<text x="${x(i)}" y="${H-5}" text-anchor="${i?i===120?'end':'middle':'start'}">${s}</text>`;
  const k=hover&&hover[0]===m?hover[1]:null,q=k===null?n:k;el.innerHTML=`<h3><span>${d.n}, ${d.u}</span><b>${ys[q].toFixed(d.d)} ${d.u}${k===null?'':' · '+Math.round((n-k)*5/60*10)/10+' min ago'}</b></h3><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${d.n} over the last 10 minutes, simulated. Now ${ys[n].toFixed(d.d)} ${d.u}.">${g}<path class="ln" d="M${ys.map((v,i)=>x(i).toFixed(1)+' '+y(v).toFixed(1)).join('L')}"/>${k===null?'':`<path class="cx" d="M${x(k)} ${Tp}V${Bt}"/>`}<circle class="dot" cx="${x(q)}" cy="${y(ys[q])}" r="4.5"/></svg>`;
  el.onpointermove=e=>{const r=el.querySelector('svg').getBoundingClientRect(),i=Math.round(((e.clientX-r.left)/r.width*W-L)/(R-L)*n);hover=[m,Math.max(0,Math.min(n,i))];document.querySelectorAll('.chart').forEach(c=>{hover[0]=c.dataset.c;chart(c)})};el.onpointerleave=()=>{hover=null;document.querySelectorAll('.chart').forEach(chart)}}
let lastTick=0;function tick(force){if(!data||(!force&&performance.now()-lastTick<1000))return;lastTick=performance.now();const t=now();$('#studio time').textContent=new Date().toISOString().slice(11,19)+' UTC';document.querySelectorAll('#studio [data-m]').forEach(b=>b.querySelector('.num').innerHTML=fmt(b.dataset.m,t)+`<em>${DATA[b.dataset.m].u}</em>`);const d=DATA[metric];$('#callout').innerHTML=`<label>${E[d.at].tag} &nbsp;/&nbsp; ${d.n}</label><span class="num">${fmt(metric,t)}<em>${d.u}</em></span>`;if(!hover)document.querySelectorAll('.chart').forEach(chart)}
$('#studio').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab)tab=b.dataset.tab;if(b.dataset.m){metric=b.dataset.m;look(metric)}studio()};
function drawLead(){if(!data)return;tv.copy(leadAt[metric]).project(cam);const W=innerWidth,H=innerHeight,x=(tv.x+1)/2*W,y=(1-tv.y)/2*H,ok=tv.z<1&&x>0&&x<W&&y>60&&y<H,c=$('#callout'),l=$('#lead');c.style.visibility=l.style.visibility=ok?'visible':'hidden';if(!ok)return;const cw=c.offsetWidth,ch=c.offsetHeight,cx=Math.min(W-cw-12,Math.max(12,x+38)),cy=Math.max(W<721?300:84,y-ch-56);c.style.transform=`translate(${cx}px,${cy}px)`;l.querySelector('polyline').setAttribute('points',`${x},${y} ${x},${cy+ch+22} ${cx+24},${cy+ch}`);l.querySelectorAll('circle').forEach(o=>{o.setAttribute('cx',x);o.setAttribute('cy',y)})}
$('#live').onclick=()=>setData(!data);

/* ---------- site map ---------- */
const mc=$('#map canvas'),mx=mc.getContext('2d'),mk=410/93,mX=x=>(x+46)*mk,mZ=z=>(z+27)*mk+30;let still;
function mapBase(){still=document.createElement('canvas');still.width=410;still.height=300;const c=still.getContext('2d');c.fillStyle='#16303c';c.fillRect(0,0,410,300);c.strokeStyle='#ffffff0f';for(let i=0;i<410;i+=41){c.beginPath();c.moveTo(i,0);c.lineTo(i,300);c.stroke()}for(let i=0;i<300;i+=41){c.beginPath();c.moveTo(0,i);c.lineTo(410,i);c.stroke()}c.strokeStyle='#7fa3b140';c.strokeRect(mX(-45),mZ(-25),91*mk,51*mk);
  c.fillStyle='#5f8795';c.strokeStyle='#a5c6d0aa';for(const [x,z,a,b] of PWKit.foot){if(a*b<.3)continue;c.globalAlpha=a*b>60?.45:.85;c.fillRect(mX(x-a/2),mZ(z-b/2),Math.max(3,a*mk),Math.max(3,b*mk));if(a*b>4)c.strokeRect(mX(x-a/2),mZ(z-b/2),a*mk,b*mk)}c.globalAlpha=1}
function drawMap(){if(!still)mapBase();const c=mx;c.drawImage(still,0,0);if(sel){const b=E[sel].box;c.fillStyle='#65f3d3';c.fillRect(mX(b.min.x),mZ(b.min.z),Math.max(8,(b.max.x-b.min.x)*mk),Math.max(8,(b.max.z-b.min.z)*mk))}const x=mX(pos.x),y=mZ(pos.z),a=Math.PI/2-yaw,f=.62;const g=c.createRadialGradient(x,y,2,x,y,92);g.addColorStop(0,'#dcf794b0');g.addColorStop(1,'#dcf79400');c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.arc(x,y,92,a-f,a+f);c.fill();
  c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#dcf794';c.strokeStyle='#0a1b26';c.lineWidth=2;c.beginPath();c.moveTo(13,0);c.lineTo(-8,9);c.lineTo(-3,0);c.lineTo(-8,-9);c.closePath();c.fill();c.stroke();c.restore()}
mc.onclick=e=>{const r=mc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*410/mk-46,z=((e.clientY-r.top)/r.height*300-30)/mk-27;let best=null;for(const id in E){const b=E[id].box;if(x>b.min.x-1&&x<b.max.x+1&&z>b.min.z-1&&z<b.max.z+1)best=id}if(best){select(best);go(best);return}const X1=Math.max(-43,Math.min(44,x)),Z1=Math.max(-23,Math.min(24,z));if(height(X1,Z1,0)>1)return;const d=dir(yaw,0);goTo([[X1,EYE,Z1],[X1+d.x*8,EYE+.4,Z1+d.z*8]])};
document.querySelectorAll('.fold').forEach(b=>b.onclick=()=>{const c=b.parentNode.classList.toggle('collapsed');b.setAttribute('aria-expanded',!c);b.querySelector('span').textContent=c?'+':'–'});

/* ---------- pointer and keys ---------- */
const cv=w.r.domElement;cv.tabIndex=0;cv.setAttribute('aria-label','3D substation. Use W A S D to move and drag to look.');let drag=null;
cv.addEventListener('pointerdown',e=>{cv.focus({preventScroll:true});drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||busy)return;const k=cam.fov/innerHeight*.0175*1.05;yaw+=(e.clientX-drag.x)*k;pitch=Math.max(-1.35,Math.min(1.35,pitch+(e.clientY-drag.y)*k));drag.x=e.clientX;drag.y=e.clientY;if(Math.abs(e.clientX-drag.sx)+Math.abs(e.clientY-drag.sy)>5){tween=null;drag.m=1;follow(false)}dirty=true});
cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.m||busy)return;if(B.classList.contains('cinema'))return B.classList.remove('cinema');const id=w.pick(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,Object.keys(E));if(id)pick(id);else{closeInfo();if(!route)select(null)}});
cv.addEventListener('pointercancel',()=>drag=null);
cv.addEventListener('wheel',e=>{if(busy||route)return;e.preventDefault();const d=dir(yaw,fly?pitch:0),k=-e.deltaY*.006;tween=null;tryMove(d.x*k,d.z*k);if(fly)pos.y=Math.min(42,Math.max(.6,pos.y+d.y*k));dirty=true},{passive:false});
let mT=0;addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;if(busy){if(e.key==='Escape')endShow();return}
  if(e.code==='Space'&&e.target.closest('button'))return;if(/^(Arrow|Space|Key[WASDQE]|Shift)/.test(e.code)){if(!$('#sheet').hidden)return;keys[e.code]=1;if(route&&/Arrow|Key[WASD]/.test(e.code))follow(false);if(/Arrow|Space/.test(e.code))e.preventDefault();dirty=true;return}
  if(e.repeat)return;const k=e.key.toLowerCase();if(k==='/'){e.preventDefault();sIn.focus()}else if(k==='x')$('#xray').click();else if(k==='l')$('#live').click();else if(k==='f'&&!route)setFly(!fly);else if(k==='h')home();else if(k==='c')B.classList.toggle('cinema');else if(k==='m'){if($('#sheet').hidden){mT=performance.now();openSheet()}else{mT=0;closeSheet()}}
  else if(k==='escape'){if(B.classList.contains('cinema'))B.classList.remove('cinema');else if(!$('#sheet').hidden)closeSheet();else if(!$('#info').hidden)closeInfo();else if(route)endRoute();else if(data)setData(false)}});
addEventListener('keyup',e=>{delete keys[e.code];if(e.key.toLowerCase()==='m'&&mT&&performance.now()-mT>420)closeSheet()});addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
function home(){if(route)endRoute();closeInfo();closeSheet();setFly(false);select('T1');goTo(HERO)}
$('#fly').onclick=()=>{if(route)endRoute();setFly(!fly);if(fly&&pos.y<4)goTo([[pos.x-dir(yaw,0).x*5,7,pos.z-dir(yaw,0).z*5],[pos.x+dir(yaw,0).x*9,2,pos.z+dir(yaw,0).z*9]],900)};
$('#full').onclick=()=>B.classList.add('cinema');
{const j=$('#joy'),k=j.firstElementChild;let id=null;const mv=e=>{const r=j.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}joyV=[x,y];k.style.transform=`translate(${x*34}px,${y*34}px)`;dirty=true};j.onpointerdown=e=>{id=e.pointerId;j.setPointerCapture(id);mv(e)};j.onpointermove=e=>{if(e.pointerId===id)mv(e)};j.onpointerup=j.onpointercancel=()=>{id=null;joyV=[0,0];k.style.transform=''}}

/* ---------- intro and tour ---------- */
let show=null;const logo=$('.brand').cloneNode(true);logo.querySelector('span').remove();
const lerp=(a,b,t)=>a+(b-a)*t,cl=t=>Math.max(0,Math.min(1,t)),sm=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
function rail(keysA,t){let i=0;while(i<keysA.length-2&&t>keysA[i+1][0])i++;const a=keysA[Math.max(0,i-1)],b=keysA[i],c=keysA[i+1],d=keysA[Math.min(keysA.length-1,i+2)],u=cl((t-b[0])/(c[0]-b[0])),cr=(p,q,r,s)=>.5*((2*q)+(-p+r)*u+(2*p-5*q+4*r-s)*u*u+(-p+3*q-3*r+s)*u*u*u);const o=[1,2].map(k=>[0,1,2].map(j=>cr(a[k][j],b[k][j],c[k][j],d[k][j])));pos.set(...o[0]);aim(o[1])}
function caption(a,b,c){const x=$('#tour .cap');x.innerHTML=`<b>${a}</b><h2>${b}</h2><p>${c}</p>`;$('#say').textContent=b+'. '+c}
function overlay(exit){const D=$('#tour');D.className='';D.hidden=false;D.innerHTML=`<div class="head"></div><div class="cap"></div><div class="steps"></div><div class="bar"></div>`;D.querySelector('.head').append(logo.cloneNode(true));D.querySelector('.head').insertAdjacentHTML('beforeend','<button class="btn" type="button">'+exit+' ×</button>');D.querySelector('.head .btn').onclick=endShow;B.classList.add('touring');busy=true;closeInfo();closeSheet();if(route){route=null;B.classList.remove('route');$('#dock').hidden=true}if(data)setData(false);tween=null}
function reset(){U.uBuild.value=U.uReal.value=999;U.uWire.value=0;U.uX.value=0;U.uLines.value=0;w.skyMix(1);w.wire.visible=false;w.setFlow(null);w.setXray(null);w.trees().visible=true;xr=false;B.classList.remove('xr');$('#xray').setAttribute('aria-pressed','false');w.shadows()}
function endShow(){show=null;busy=false;$('#tour').hidden=true;B.classList.remove('touring');reset();setFly(false);air=false;pos.set(...HERO[0]);aim(HERO[1]);select('T1');cv.focus({preventScroll:true});dirty=true;if(/[?&]enter\b/.test(location.search))history.replaceState(null,'',location.pathname)}
const KI=[[0,[3.2,3.4,9.4],[9.6,2.2,.4]],[3.6,[1,6.4,14.5],[8.6,1.4,1]],[7.5,[-6,14,25],[4,1,0]],[12,[-12,25,36],[1,-1,0]],[15.5,[-9,24,37],[1,-1,0]],[19,[-3,13,23],[5,1,0]],[22,[.6,4.2,13.4],[8.6,2.3,0]],[24.5,HERO[0],HERO[1]]];
function intro(){if(calm)return endShow();overlay('Skip');select(null);w.wire.visible=true;U.uC.value.set(P.T1+.6,1.5);fly=true;caption('E101','Step inside the drawing','Watch the substation rise from its own drawing.');let phase=0,n=0;w.setFlow('power');w.setFlow(null);
  show={t0:performance.now(),len:24.5,step(t){rail(KI,t);
    U.uBuild.value=t<16?lerp(0,6.8,sm(.3,3.4,t))+60*Math.pow(cl((t-3.2)/9.2),1.5):999;U.uWire.value=lerp(4,34,sm(0,2.6,t))+70*cl((t-4)/7);U.uLines.value=1-.55*sm(4,9,t);U.uReal.value=t<14.2?0:t>18.6?999:120*Math.pow((t-14.2)/4.4,1.4);w.skyMix(sm(14.4,18,t));w.trees().visible=t>14.2;if(t<13&&++n%3===0)w.shadows();if(t>12.4&&t<13.4)w.shadows();
    if(t>10.6&&!phase){phase=1;w.setFlow('power')}if(t>14.6&&phase===1){phase=2;w.wire.visible=false;caption('66 kV power path','Follow the current','Walk beside the ducts or press X-Ray to see the live path.')}if(t>19.5&&phase===2){phase=3;w.setFlow(null)}},done:endShow}}
const CH=[
 {s:7,c:['Bay 1','Read the bay left to right','The line lands on the gantry, then passes the isolator and the breaker.'],k:[[0,[-17.4,2.4,9.9],[-25.4,5.2,0]],[3.5,[-12.6,2.1,9.4],[-18,3.2,0]],[7,[-7.4,1.9,9.2],[-12.6,3,0]]],on(){w.setFlow('power');select(null)}},
 {s:7,c:['X-Ray','See what is live','Bright equipment carries the load. Everything else fades back.'],k:[[0,[-6,3.6,11.5],[-3,3.2,0]],[4,[-1.5,3.8,11.6],[5,2.8,0]],[7,[1.4,3.4,11],[9.4,2.4,1]]],on(){route='power';applyX(true);route=null;select('T1')}},
 {s:7,c:['87T','A fault inside T1 trips BRK1','The relay compares both sides of T1 and signals the breaker.'],k:[[0,[2.6,3.4,9.6],[-1,2.2,-3]],[3.5,[-3,3.2,9.6],[-6,2.4,-1]],[7,[-8,2.8,9.4],[-12.4,2.4,1]]],on(){route='trip';w.setFlow('trip');applyX(true);route=null;select('BRK1')}},
 {s:6,c:['11 kV','Out to the switchboard','T1 delivers 787 A at 11 kV through three ducts to BUS B.'],k:[[0,HERO[0],HERO[1]],[3,[4.4,1.9,9.6],[10.4,1.7,5]],[6,[4.4,1.8,9.4],[8.2,1.7,13]]],on(){route='power';applyX(false);route=null;w.setFlow('power');select(null)}}];
function tour(){overlay('Exit');fly=true;const S=$('#tour .steps');S.innerHTML='<button class="btn prev" type="button">←</button><button class="btn next" type="button">Next →</button>';let i=0;const total=CH.reduce((a,c)=>a+c.s,0),before=n=>CH.slice(0,n).reduce((a,c)=>a+c.s,0);
  const play=n=>{if(n>=CH.length)return ask();i=Math.max(0,n);const c=CH[i];const f=()=>{c.on();caption(...c.c);show={t0:performance.now(),len:c.s,base:before(i),total,step:t=>rail(c.k,t),done:()=>play(i+1)}};show=null;flash(f)};
  S.querySelector('.next').onclick=()=>play(i+1);S.querySelector('.prev').onclick=()=>play(i-1);play(0)}
function ask(){show=null;route=null;const D=$('#tour');D.classList.add('question');D.querySelector('.cap').remove();D.querySelector('.steps').remove();D.querySelector('.bar').style.transform='scaleX(1)';const o=['ISO1','BRK1','CT1','ARR1'];
  D.insertAdjacentHTML('beforeend',`<div class="ask"><h2>Which device clears a fault in T1?</h2><p role="status">Pick it on the drawing.</p><div class="plan">${svg('aria-hidden="true"','200 190 1190 380')}${o.map(id=>{const t=sheetTag[id];return `<button type="button" data-id="${id}" style="left:${(t.x-200)/11.9}%;top:${(t.y-190)/3.8}%">${id}</button>`}).join('')}</div></div>`);
  D.querySelector('.plan').onclick=e=>{const b=e.target.closest('button');if(!b)return;const ok=b.dataset.id==='BRK1';b.classList.add(ok?'yes':'no');D.querySelector('.ask p').innerHTML=ok?'Correct. BRK1 interrupts the fault current. ISO1 opens afterwards, with no load. <button class="btn next" type="button">Start walking →</button>':{ISO1:'Not ISO1. An isolator cannot break fault current.',CT1:'Not CT1. It only measures the current.',ARR1:'Not ARR1. It limits voltage surges.'}[b.dataset.id];if(ok)D.querySelector('.ask .next').onclick=endShow}}
$('#playTour').onclick=tour;$('#enter').onclick=intro;

/* ---------- loop ---------- */
let dirty=true,last=performance.now(),slow=0,seen=0;
function render(){cam.position.copy(pos);cam.lookAt(tv.copy(pos).add(dir(yaw,pitch,V(0,0,0))));cam.updateMatrixWorld();w.sky.position.copy(pos);w.r.render(scene,cam);drawPins();drawLead()}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000),raw=t-last;last=t;if(document.hidden||B.classList.contains('plan')&&!busy)return;
  U.uTime.value+=dt;let act=dirty||route||data;dirty=false;
  if(show){const e=(performance.now()-show.t0)/1000,k=Math.min(e,show.len);show.step(k);$('#tour .bar').style.transform=`scaleX(${((show.base||0)+k)/(show.total||show.len)})`;act=true;if(e>=show.len){const d=show.done;show=null;d()}}
  else if(tween){const k=Math.min(1,(performance.now()-tween.t0)/tween.ms);tween.step(k);act=true;if(k>=1){const d=tween.done;tween=null;d&&d()}}
  if(!busy&&walk(dt))act=true;if(!act)return;render();tick();if(!busy)drawMap();
  /* keep motion smooth: drop resolution one step when frames run long */
  if(raw<400){slow=slow*.95+raw*.05;if(++seen>70&&slow>30&&w.dpr>.75){w.dpr=Math.max(.75,w.dpr-.35);w.size();seen=0;dirty=true}}}
addEventListener('resize',()=>{w.size();dirty=true;if(!$('#sheet').hidden)layPaper()});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('The 3D view stopped. Reload the page to continue.')});

w.size();await Promise.all([w.ready(),w.drawSheet(),new Promise(r=>setTimeout(r,60))]);w.env();w.buildWire();w.shadows();select('T1');render();drawMap();
B.classList.remove('loading');requestAnimationFrame(loop);
window.PW={w,U,pos,E,select,pick,go,startRoute,endRoute,setData,openSheet,closeSheet,intro,tour,endShow,home,setFly,get state(){return{sel,route,xr,fly,data,busy,near,dpr:w.dpr,yaw,pitch}},at(t){show&&(show.t0=performance.now()-t*1000)},cam(p,l){tween=null;pos.set(...p);aim(l);dirty=true}};
try{parent!==window&&parent.postMessage({type:'voltworks-walk6-ready',version:151},location.origin)}catch(e){}
if(Q.has('enter'))intro();
})();
