/* Plant Walk behaviour: movement, labels, drawing, X-Ray routes, live data, intro and tour. */
(async()=>{
const $=s=>document.querySelector(s),B=document.body,{T,V,U}=PWKit,S=PWSite,{ROUTES}=S,Q=new URLSearchParams(location.search);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
if(Q.has('embed'))B.classList.add('embed');
const fail=m=>{$('#load').textContent=m;$('#load').classList.add('err')};
let w;try{w=PWWorld.make($('#view'))}catch(e){fail('This browser cannot show the 3D plant. The drawing and calculators still work from the home page.');return}
const {cam,scene}=w,svg=(a,v)=>VWSheet.svg(a,v),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---------- equipment ---------- */
const spec=id=>VWSheet.byId[id].specs,TX=S.bay.T1.x,LX=S.bay.L1.x;
const E={
 T1:{tag:'T1',name:'Power transformer',d:'T1',text:'Steps 150 kV down to 20 kV. Oil carries the heat out to the fins, and fans push the rating to 60 MVA.',spec:spec('T1'),v:[[TX-4.4,1.75,47.6],[TX+.6,3.3,36.6]],calc:'transformer'},
 BRK1:{tag:'BRK1',name:'SF6 circuit breaker',d:'BRK1',text:'The only device in this bay that can interrupt load or fault current.',spec:spec('BRK1'),v:[[TX-6.6,1.72,21],[TX-.2,3.2,15.6]],calc:'fault',sw:1},
 ISO1:{tag:'ISO1',name:'Busbar 1 isolator',d:'ISO1',text:'Its folding arm reaches up and grips busbar 1. It gives a visible gap when open, but it cannot break load current.',spec:spec('ISO1'),v:[[TX-7,1.72,-1.4],[TX-.4,6,-8]],sw:1},
 ISO2:{tag:'ISO2',name:'Busbar 2 isolator',text:'The same device under busbar 2. In normal service T1 is on busbar 1, so this one is open.',spec:[['Rated voltage','150 kV'],['Rated current','2000 A']],v:[[TX-7,1.72,1.4],[TX-.4,6,8]],sw:1},
 CT1:{tag:'CT1',name:'Current transformers',d:'CT1',text:'Scale the bay current down to 1 A for meters and relays.',spec:spec('CT1'),v:[[TX-6.6,1.72,25.4],[TX-.3,3.9,20.2]]},
 VT1:{tag:'VT1',name:'Voltage transformers',d:'VT1',text:'Give the relays and meters a safe copy of the bay voltage.',spec:spec('VT1'),v:[[TX-6.6,1.72,29.4],[TX-.3,3.9,24.4]]},
 ARR1:{tag:'ARR1',name:'Surge arresters',d:'ARR1',text:'Clamp lightning and switching surges before they reach T1.',spec:spec('ARR1'),v:[[TX-5.4,1.72,23.4],[TX-.6,4.1,28.4]]},
 DUCT:{tag:'C1',name:'20 kV cables',d:'C1',text:'Nine single-core cables run from T1 through a covered trench to the switchgear room.',spec:[['Voltage','20 kV'],['Rated current','1250 A'],['T1 full load',VWSheet.flc(20)+' A']],warn:'Rated below the full-load current of T1. This is the deliberate error in the sample station.',v:[[TX+3.2,1.75,45.6],[TX+.2,1.5,39]],calc:'cable'},
 BUSB:{tag:'BUS B',name:'20 kV switchboard',d:'BUSB',text:'Sixteen metal-clad panels feed the city. T1 and T2 come in on separate halves joined by a tie.',spec:[['Rated voltage','20 kV'],['Rated current','2500 A'],['Panels','16']],v:[[-10.4,1.83,55.4],[-18,1.6,59.2]],calc:'fault'},
 BUS1:{tag:'BUS 1',name:'150 kV busbar 1',d:'BUS1',text:'Strung conductors that every bay can connect to. Two busbars let one be worked on while the other keeps the station alive.',spec:[['Voltage','150 kV'],['Rated current','2000 A'],['Height','10 m']],v:[[-22.3,1.72,.6],[-11,9.4,-8]]},
 BUS2:{tag:'BUS 2',name:'150 kV busbar 2',text:'The second busbar. The coupler ties it to busbar 1.',spec:[['Voltage','150 kV'],['Rated current','2000 A']],v:[[-22.3,1.72,-.6],[-11,9.4,8]]},
 BC:{tag:'BC1',name:'Bus coupler',text:'A breaker between the two busbars. While it is closed, a bay can change busbar without losing supply.',spec:[['Rated voltage','150 kV'],['Rated current','3150 A'],['State','Closed']],v:[[1.6,1.72,4.4],[-5.6,3.8,-.4]]},
 L1G:{tag:'LINE 1',name:'150 kV line 1',text:'The overhead line lands on this gantry and drops into its bay.',spec:[['Voltage','150 kV'],['State','Energised']],v:[[LX+6.6,1.72,-25.4],[LX+.4,8,-36.8]],calc:'line'},
 L1A:{tag:'L1 SA',name:'Line surge arresters',text:'First in the path of a lightning surge arriving on line 1.',spec:spec('ARR1'),v:[[LX+6,1.72,-28.4],[LX,4,-33.4]]},
 L1V:{tag:'L1 CVT',name:'Capacitor voltage transformers',text:'Measure line voltage. The drums on two phases are line traps for the carrier signal.',spec:[['Ratio','150 kV / 110 V'],['Class','0.5']],v:[[LX+6,1.72,-25.2],[LX,4.4,-30.4]]},
 L1I:{tag:'L1 ISO',name:'Line isolator',text:'Two arms meet in the middle. It isolates the line and carries the earth switch.',spec:[['Rated voltage','150 kV'],['Rated current','2000 A'],['State','Closed']],v:[[LX+6.4,1.72,-20.6],[LX,3.9,-25.8]]},
 L1C:{tag:'L1 CT',name:'Line current transformers',text:'Feed the distance and differential relays of line 1.',spec:[['Ratio','1000/1 A'],['Class','5P20']],v:[[LX+6.2,1.72,-15.4],[LX,3.9,-20.6]]},
 L1B:{tag:'L1 CB',name:'Line breaker',text:'Connects line 1 to the station and clears faults on the line.',spec:[['Rated current','3150 A'],['Breaking capacity','40 kA'],['State','Closed']],v:[[LX+6.4,1.72,-11],[LX,3.2,-16.2]],calc:'fault'},
 L1Q:{tag:'L1 Q1/Q2',name:'Line 1 busbar isolators',text:'Choose the busbar for line 1. Q1 is closed on busbar 1.',spec:[['On busbar','1']],v:[[LX+6.8,1.72,-1],[LX,6,-8]]},
 PROT:{tag:'RELAYS',name:'Protection panels',d:'R87',text:'One panel per bay. The relays watch the current and voltage signals and decide when to trip.',spec:[['87T','T1 differential'],['50/51','Overcurrent'],['21','Line distance'],['87B','Busbar']],v:[[2,1.83,59.7],[-1,1.7,63.6]],calc:'fault'},
 CTRL:{tag:'CONTROL',name:'Control building',text:'The 20 kV switchgear room and the control room share one building beside the ring road.',spec:[['Rooms','2'],['Staffing','Remote, sample']],v:[[10.4,1.83,55.2],[4.6,1.6,60.6]]},
 T2:{tag:'T2',name:'Transformer 2 bay',text:'The same bay as T1, connected to busbar 2.',spec:spec('T1'),v:[[S.bay.T2.x-4.4,1.75,47.6],[S.bay.T2.x+.6,3.3,36.6]],calc:'transformer'},
 T3:{tag:'T3',name:'Transformer 3 bay',text:'The third 60 MVA unit. Any two can carry the station if one is out.',spec:spec('T1'),v:[[S.bay.T3.x-4.4,1.75,47.6],[S.bay.T3.x+.6,3.3,36.6]],calc:'transformer'},
 L2:{tag:'LINE 2',name:'Line 2 bay',text:'A repeat of the line 1 bay, on busbar 2.',spec:[['Voltage','150 kV'],['On busbar','2']],v:[[S.bay.L2.x+6.6,1.72,-10.4],[S.bay.L2.x,4,-19]],calc:'line'},
 L3:{tag:'LINE 3',name:'Line 3 bay',text:'A repeat of the line 1 bay, on busbar 1.',spec:[['Voltage','150 kV'],['On busbar','1']],v:[[S.bay.L3.x-6.6,1.72,-10.4],[S.bay.L3.x,4,-19]],calc:'line'},
 L4:{tag:'LINE 4',name:'Line 4 bay',text:'A repeat of the line 1 bay, on busbar 2.',spec:[['Voltage','150 kV'],['On busbar','2']],v:[[S.bay.L4.x-6.6,1.72,-10.4],[S.bay.L4.x,4,-19]],calc:'line'},
 MAST:{tag:'MAST',name:'Lightning masts',text:'Tall grounded poles that take a strike before it reaches the live conductors.',spec:[['Height','26 m'],['Count','6']],v:[[-21.6,1.72,13],[-32,8,33]]},
 AUX:{tag:'TPS1',name:'Station service transformer',text:'Supplies the pumps, fans, lights and battery chargers of the station itself.',spec:[['Voltage','20 kV / 400 V'],['Rating','250 kVA']],v:[[17.2,1.72,51.2],[21,1.2,56]]},
 GEN:{tag:'GEN1',name:'Diesel generator',text:'Keeps the control building alive if the whole station goes dark.',spec:[['Rating','500 kVA'],['Voltage','400 V']],v:[[26.6,1.72,51.8],[31,1.5,56.6]]},
};
const mid=(b,y)=>V((b.min.x+b.max.x)/2,y===undefined?b.max.y+.25:y,(b.min.z+b.max.z)/2);
for(const id in E){E[id].id=id;E[id].box=w.box[id]}
const pinAt={};for(const id in E)pinAt[id]=mid(E[id].box);
for(const id of['T1','T2','T3'])pinAt[id].set(S.bay[id].x,5.6,37.6);for(const id of['L2','L3','L4'])pinAt[id].set(S.bay[id].x,7.6,-16);
pinAt.BUSB.set(-17.5,3.75,59);pinAt.CTRL.set(5.6,3.75,60);pinAt.PROT.set(-.6,3.3,63.6);pinAt.DUCT.set(TX,3.9,38.7);pinAt.BUS1.set(-11,10.7,-8);pinAt.BUS2.set(-11,10.7,8);pinAt.L1G.set(LX,14.6,-36.8);pinAt.MAST.set(-32,15,33);pinAt.L1V.y=7.6;
const PLACES=[['Overview',null,[[52,33,80],[-3,0,9]]],['Transformer T1','T1'],['T1 switchgear','BRK1'],['Busbars','BUS1'],['Line 1 bay','L1C'],['20 kV switchboard','BUSB'],['Control room','PROT']];
const sheetTag=Object.fromEntries(VWSheet.TAGS.map(t=>[t.id,t])),pct=(t,W=VWSheet.W,H=VWSheet.H)=>[t.x/W*100,(t.id==='T1'?t.y+48:t.eq?VWSheet.ROW:t.y)/H*100];
const to3D={BUS1:'BUS1',R50:'PROT',R87:'PROT',R63:'PROT',C1:'DUCT',BUSB:'BUSB'};VWSheet.EQ.forEach(e=>to3D[e.id]=e.id);

/* ---------- camera and movement ---------- */
const EYE=1.72,HERO=[[-7.4,1.75,31.5],[-17.4,4.7,18.6]],pos=V(...HERO[0]);let yaw=0,pitch=0,fly=false,vy=0,air=false,hop=false,tween=null,sel='T1',busy=false;
const keys={},dir=(y,p,o=V(0,0,0))=>o.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p));
function aim(l){const d=V(...l).sub(pos);yaw=Math.atan2(d.x,d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))}
aim(HERO[1]);
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function goTo([p,l],ms=1300,done){const a=pos.clone(),d0=dir(yaw,pitch).multiplyScalar(8).add(a),b=V(...p),L=V(...l),D=a.distanceTo(b);if(calm)ms=0;if(D>34){B.querySelector('#fade').classList.add('on');setTimeout(()=>{pos.copy(b);aim(l);tween=null;$('#fade').classList.remove('on');done&&done()},calm?0:190);return}
  tween={t0:performance.now(),ms:ms||1,step(k){const e=ease(k);pos.lerpVectors(a,b,e);pos.y+=Math.sin(Math.PI*e)*Math.min(1.6,D*.05);const q=d0.clone().lerp(L,e);aim([q.x,q.y,q.z])},done}}
const inBox=(s,x,z,m)=>x>s[0]-m&&x<s[2]+m&&z>s[1]-m&&z<s[3]+m;
/* the ground is flat; the building floor is one step up; anything taller than a kerb blocks */
const B1=S.B1,FB=[S.PAD[0]+2,S.PAD[1]+2,S.PAD[2]-2,S.PAD[3]-2];
function height(x,z,y){if(y<4)for(const s of PWKit.solids){if(s[4]<.2)continue;if(inBox(s,x,z,.3)&&y<s[4]-.1)return 9}return x>B1.x0&&x<B1.x1&&z>B1.z0&&z<B1.z1?.12:0}
function tryMove(dx,dz){const f=pos.y-EYE;for(const [ax,az] of[[dx,dz],[dx,0],[0,dz]]){if(!ax&&!az)continue;const x=pos.x+ax,z=pos.z+az;if(x<FB[0]||x>FB[2]||z<FB[1]||z>FB[3])continue;const h=height(x,z,f);if(fly||h<=f+.5){pos.x=x;pos.z=z;return}}}
let joyV=[0,0];
function walk(dt){const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joyV[1],s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joyV[0],m=Math.hypot(f,s),mv=m>.05;B.classList.toggle('moving',mv);
  if(mv){if(tween){tween=null}const k=(keys.ShiftLeft||keys.ShiftRight?9.5:4.4)*(fly?1.8:1)*dt/Math.max(1,m),a=Math.sin(yaw),c=Math.cos(yaw);tryMove((a*f-c*s)*k,(c*f+a*s)*k);if(fly)pos.y+=Math.sin(pitch)*f*k;}
  if(fly){pos.y+=((keys.KeyE?1:0)-(keys.KeyQ?1:0))*6*dt;pos.y=Math.min(70,Math.max(.6,pos.y));return mv||keys.KeyE||keys.KeyQ}
  if(tween)return true;const g=height(pos.x,pos.z,pos.y-EYE),gy=(g>8?0:g)+EYE;if((keys.Space||hop)&&!air&&Math.abs(pos.y-gy)<.06){vy=5;air=true}hop=false;
  if(air||pos.y>gy+.02){vy-=13.5*dt;pos.y+=vy*dt;if(pos.y<=gy){pos.y=gy;vy=0;air=false}return true}
  if(pos.y<gy){pos.y+=(gy-pos.y)*Math.min(1,dt*14);if(gy-pos.y<.004)pos.y=gy;return true}return mv}
const GUIDE=['WASD walk · Shift run · Drag to look · Click equipment','WASD fly · E up, Q down · Drag to look · Click equipment'];
function setFly(on){fly=on;$('#fly').setAttribute('aria-pressed',on);$('#fly').textContent=on?'Flying':'Fly';$('#guide').textContent=GUIDE[+on];if(!on){vy=0;air=true}}

/* ---------- pins ---------- */
const pins={};for(const id in E){const b=document.createElement('button');b.type='button';b.className='pin';b.textContent=E[id].tag;b.onclick=()=>pick(id);$('#pins').append(b);pins[id]=b}
const tv=V(0,0,0);
function drawPins(){const W=innerWidth,H=innerHeight,c=[];for(const id in E){tv.copy(pinAt[id]);const D=tv.distanceTo(cam.position);tv.project(cam);const x=(tv.x+1)/2*W,y=(1-tv.y)/2*H,on=id===sel,inR=route&&ROUTES[route].tags.includes(id);
    const ok=tv.z<1&&x>30&&x<W-30&&y>84&&y<H-30&&(route?inR&&D<70:D<(on?90:fly?60:20));c.push({id,x,y,D,ok,on})}
  c.sort((a,b)=>b.on-a.on||a.D-b.D);const used=[];for(const p of c){const b=pins[p.id];if(p.ok){const bw=b.offsetWidth||70,hit=used.some(u=>Math.abs(u[0]-p.x)<(u[2]+bw)/2+6&&Math.abs(u[1]-p.y)<34);if(hit)p.ok=false;else used.push([p.x,p.y,bw])}
    b.style.visibility=p.ok?'visible':'hidden';b.classList.toggle('on',p.on);if(p.ok)b.style.transform=`translate(${p.x.toFixed(1)}px,${(p.y-37).toFixed(1)}px) translateX(-50%)`}
}

/* ---------- drawing thumbnails ---------- */
const mark=(id,s=16)=>{const t=sheetTag[E[id].d];if(!t)return'';const [x,y]=pct(t);return `<i class="mark" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px"></i>`};

/* ---------- selection ---------- */
function select(id){sel=id;w.select(id);dirty=true}
function pick(id){if(route){const i=ROUTES[route].stops.findIndex(s=>s[1]===id);if(i>=0)return setStop(i)}select(id);if(data){if(E[id].sw)toggle(id);return}openInfo(id);if(!route)go(id)}
function go(id){if(fly)setFly(false);goTo(E[id].v)}
function openInfo(id){const e=E[id],A=$('#info'),rt=Object.entries(ROUTES).find(([k,r])=>r.tags.includes(id));
  A.innerHTML=`<div class="top"><p class="tag">${esc(e.tag)}</p><button class="x" type="button" aria-label="Close details">×</button></div><h2>${esc(e.name)}</h2><p>${esc(e.text)}</p>${e.warn?`<div class="warnbox">${esc(e.warn)}</div>`:''}<dl>${e.spec.filter(([a])=>!(e.sw&&a==='State')).concat(e.sw?[['State',st[id]?'Closed':'Open']]:[]).map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
  ${e.sw?`<button class="act" type="button">Operate it</button>`:''}${rt?`<button class="row" type="button" data-route="${rt[0]}">See the ${esc(rt[1].name.toLowerCase())} in X-Ray</button>`:''}${e.d?`<button class="row pl" type="button">Find it on the drawing</button>`:''}${e.calc?`<a class="row" href="../calculators.html#${e.calc}">${{transformer:'Size a transformer',cable:'Size this cable',fault:'Work out the fault current',line:'Check a line'}[e.calc]}</a>`:''}`;
  A.hidden=false;A.scrollTop=0;B.classList.add('hasinfo');A.querySelector('.x').onclick=closeInfo;const on=(q,f)=>{const b=A.querySelector(q);if(b)b.onclick=f};on('.act',()=>{setData(true)});on('[data-route]',()=>startRoute(rt[0],id,true));on('.pl',()=>openSheet(id));$('#say').textContent=e.name+' selected'}
function closeInfo(){$('#info').hidden=true;B.classList.remove('hasinfo')}

/* ---------- search ---------- */
const sIn=$('#search input'),hits=$('#hits');let hi=0;
const words=id=>(id+' '+E[id].tag+' '+E[id].name+' '+E[id].text).toLowerCase();
function find(){const q=sIn.value.trim().toLowerCase(),r=Object.keys(E).filter(id=>!q||words(id).includes(q)||words(id).replace(/ /g,'').includes(q.replace(/ /g,''))).sort((a,b)=>q?(words(b).startsWith(q)-words(a).startsWith(q)):0);hi=0;hits.innerHTML=r.length?r.map((id,i)=>`<button type="button" role="option" data-id="${id}" aria-selected="${!i}">${esc(E[id].tag)}<small>${esc(E[id].name)} · ${E[id].d?'On drawing E101':'Yard'}</small></button>`).join(''):'<p>No equipment matches. Try “transformer” or “CT1”.</p>';hits.hidden=false;sIn.setAttribute('aria-expanded','true')}
const shut=()=>{hits.hidden=true;sIn.setAttribute('aria-expanded','false')};
sIn.onfocus=sIn.oninput=find;sIn.onkeydown=e=>{const o=[...hits.querySelectorAll('button')];if(e.key==='Escape'){shut();sIn.blur()}else if(e.key==='Enter'&&o[hi])o[hi].click();else if(/Arrow(Down|Up)/.test(e.key)&&o.length){e.preventDefault();hi=(hi+(e.key==='ArrowDown'?1:-1)+o.length)%o.length;o.forEach((b,i)=>b.setAttribute('aria-selected',i===hi));o[hi].scrollIntoView({block:'nearest'})}};
hits.onclick=e=>{const b=e.target.closest('button');if(!b)return;shut();sIn.value='';sIn.blur();if(route)endRoute();closeSheet();pick(b.dataset.id)};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#search'))shut()});

/* ---------- drawing ---------- */
const PWm=S.PAD[2]-S.PAD[0],PDm=S.PAD[3]-S.PAD[1],paper=$('#paper'),wrap=$('#paperWrap');let pz={x:0,y:0,k:1},base=1;
let sheet='E101';
function buildPaper(){document.querySelectorAll('#sheet [data-s]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===sheet));
  if(sheet==='E102'){const c=document.createElement('canvas');c.width=2280;c.height=Math.round(2280*PDm/PWm);S.plan(c,{bg:'#061a2c',ink:'#3fc9f7'});paper.innerHTML='';paper.append(c);c.setAttribute('role','img');c.setAttribute('aria-label','Layout plan of the switchyard');paper.insertAdjacentHTML('beforeend',['T1','BRK1','CT1','BUS1','BUS2','BC','L1G','L1B','L2','L3','L4','T2','T3','BUSB','PROT'].map(id=>{const p=id==='PROT'?[4.5,61.5]:id==='BUSB'?[-17.5,62.6]:id==='L1G'?[LX,-39.6]:id[0]==='L'&&id.length===2?[S.bay[id].x,-39.6]:/^T/.test(id)?[S.bay[id].x,43.2]:id==='BUS1'?[-50,-8]:id==='BUS2'?[-50,8]:id==='BC'?[-5.5,1]:[E[id].box.min.x-3.6,(E[id].box.min.z+E[id].box.max.z)/2];return `<button class="chip" type="button" data-e="${id}" style="left:${(p[0]-S.PAD[0])/PWm*100}%;top:${(p[1]-S.PAD[1])/PDm*100}%">${esc(E[id].tag)}</button>`}).join(''));return}
  paper.innerHTML=svg('role="img" aria-label="Single-line diagram E101"')+VWSheet.TAGS.map(t=>{const y=t.eq?(t.id==='T1'?t.y:t.y-4):t.y;return `<button class="chip" type="button" data-t="${t.id}" style="left:${t.x/VWSheet.W*100}%;top:${y/VWSheet.H*100}%">${esc(t.tag)}</button>`}).join('');
  const g=paper.querySelector('svg');g.insertAdjacentHTML('beforeend','<path class="hl"/>')}
const pathFor={power:()=>`M${VWSheet.sx(-13)} ${VWSheet.ROW}H${VWSheet.sx(10.5)}V700M${VWSheet.sx(10.5)-190} 700H${VWSheet.sx(10.5)+70}`,trip:()=>{const c=VWSheet.sx(-.6),b=VWSheet.sx(-4.4);return `M${c} 364V501M${c+42} 523H${c+148}M${c-42} 523H${b}V356`},oil:()=>`M${VWSheet.sx(10.5)-38} ${VWSheet.ROW+30}h76v128h-76z`};
function layPaper(){const W=wrap.clientWidth,H=wrap.clientHeight,r=sheet==='E102'?PWm/PDm:VWSheet.W/VWSheet.H;const pw=Math.min(W,H*r);paper.style.width=pw+'px';paper.style.height=pw/r+'px';pz={k:1,x:(W-pw)/2,y:(H-pw/r)/2};lay()}
const lay=()=>{paper.style.transform=`translate(${pz.x}px,${pz.y}px) scale(${pz.k})`;paper.querySelectorAll('.chip').forEach(c=>c.style.transform=`translate(-50%,-50%) scale(${1/Math.sqrt(pz.k)})`)};
function showSheet(id=sel){buildPaper();layPaper();$('#sheet').setAttribute('aria-label','Drawing '+sheet);const t=id&&E[id]&&E[id].d;paper.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c.dataset.e?c.dataset.e===id:c.dataset.t===t));const h=paper.querySelector('.hl');if(h)h.setAttribute('d',route?pathFor[route]():'')}
function openSheet(id=sel){if(!$('#sheet').hidden)return;$('#sheet').hidden=false;B.classList.add('plan');modes();showSheet(id)}
document.querySelectorAll('#sheet [data-s]').forEach(b=>b.onclick=()=>{sheet=b.dataset.s;showSheet()});
function closeSheet(){if($('#sheet').hidden)return;$('#sheet').hidden=true;B.classList.remove('plan');modes();dirty=true}
paper.onclick=e=>{const c=e.target.closest('.chip');if(c&&!moved){closeSheet();if(route)endRoute();if(data)setData(false);pick(c.dataset.e||to3D[c.dataset.t])}};
let moved=false;{const pts=new Map();let g0;const zoom=(cx,cy,f)=>{const k=Math.min(7,Math.max(.6,pz.k*f));pz.x=cx-(cx-pz.x)*k/pz.k;pz.y=cy-(cy-pz.y)*k/pz.k;pz.k=k;lay()};
  wrap.addEventListener('wheel',e=>{e.preventDefault();const r=wrap.getBoundingClientRect();zoom(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*.0016))},{passive:false});
  wrap.addEventListener('pointerdown',e=>{moved=false;pts.set(e.pointerId,[e.clientX,e.clientY]);g0=null});
  addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const a=pts.get(e.pointerId),dx=e.clientX-a[0],dy=e.clientY-a[1];if(Math.abs(dx)+Math.abs(dy)>3)moved=true;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){const [p,q]=[...pts.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]),r=wrap.getBoundingClientRect();if(g0)zoom((p[0]+q[0])/2-r.left,(p[1]+q[1])/2-r.top,d/g0);g0=d}else{pz.x+=dx;pz.y+=dy;lay()}});
  for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{pts.delete(e.pointerId);g0=null})}
$('#fit').onclick=layPaper;$('#closeSheet').onclick=closeSheet;
$('#print').onclick=()=>{const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';f.srcdoc='<style>@page{size:A3 landscape;margin:8mm}body{margin:0}svg{width:100%;height:auto}</style>'+(sheet==='E102'?(()=>{const c=document.createElement('canvas');c.width=2800;c.height=Math.round(2800*PDm/PWm);S.plan(c,{bg:'#fff',ink:'#16181c'});return `<img src="${c.toDataURL()}" style="height:270mm;display:block;margin:auto">`})():svg());f.onload=()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)};B.append(f)};

/* ---------- X-Ray and routes ---------- */
let route=null,stop=0,xr=false,following=null,sky=1;
const cropR={power:[250,215,1090,560],trip:[440,205,640,395],oil:[1010,300,400,220]};
const XV={L1G:[[-26,9,-24],[-38,9,-37]],L1B:[[-28.6,6,-6],[-38,3.4,-17]],BUS1:[[-33,6.4,5],[-24,9.6,-9]],ISO1:[[-25.6,5,1],[-16.5,7,-9]],BRK1:[[-25.4,5,22.4],[-16.5,3.4,15]],CT1:[[-24.6,5,27],[-16.5,3.4,19.4]],T1:[[-28.5,8.4,49.6],[-16.4,3.2,35.4]],BUSB:[[-9,2.7,55.3],[-19,1.5,59]],PROT:[[4.2,2.7,57],[-1,1.5,63.4]]};
const xrView=id=>XV[id]||E[id].v;
function applyX(on){xr=on;B.classList.toggle('xr',on);U.uReal.value=on?0:999;U.uX.value=on?1:0;w.skyMix(on?0:1);w.setXray(on?ROUTES[route].tags:null);dirty=true;const b=$('#dock .sw');if(b)b.textContent=on?'Show equipment':'X-Ray view';modes()}
function flash(f){if(calm)return f();$('#fade').classList.add('on');setTimeout(()=>{f();render();$('#fade').classList.remove('on')},170)}
function startRoute(id='power',at,x=true){closeInfo();closeSheet();if(data)setData(false);const i=at?ROUTES[id].stops.findIndex(s=>s[1]===at):0;flash(()=>{route=id;B.classList.add('route');setFly(true);w.setFlow(id==='power'?flowId():id,id!=='power'||fed());applyX(x);buildDock();setStop(Math.max(0,i))})}
function endRoute(){if(!route)return;follow(false);const was=xr;route=null;B.classList.remove('route');$('#dock').hidden=true;w.setFlow(null);const id=sel||'T1';const f=()=>{if(was)applyX(false);else modes();setFly(false);pos.set(...E[id].v[0]);aim(E[id].v[1]);tween=null;air=false;select(id)};was?flash(f):f()}
function buildDock(){const R=ROUTES[route],D=$('#dock');D.hidden=false;D.innerHTML=`<div class="body"><div class="line"><select aria-label="Route">${Object.entries(ROUTES).filter(([k,r])=>!r.hidden).map(([k,r])=>`<option value="${k}" ${k===route?'selected':''}>${r.name}</option>`).join('')}</select><button class="sw" type="button">${xr?'Show equipment':'X-Ray view'}</button><button class="x" type="button" aria-label="Leave route">×</button></div>
  <div class="stops">${R.stops.map((s,i)=>`<button type="button" data-i="${i}">${s[0]}</button>`).join('')}</div><p class="lesson" aria-live="polite"></p>
  <div class="line"><button class="prev" type="button" aria-label="Previous stop">←</button><button class="follow" type="button">▶ Play route</button><button class="nx" type="button" aria-label="Next stop">→</button><button class="open" type="button">Details</button></div></div>
  <button class="plan" type="button"><span>${svg('aria-hidden="true"',cropR[route].join(' '))}</span>Open drawing E101</button>`;
  D.querySelector('.plan svg').insertAdjacentHTML('beforeend',`<path class="rt" d="${pathFor[route]()}"/>`);
  D.querySelector('select').onchange=e=>{follow(false);route=e.target.value;w.setFlow(route==='power'?flowId():route,route!=='power'||fed());if(xr)w.setXray(ROUTES[route].tags);buildDock();setStop(0)};
  D.querySelector('.sw').onclick=()=>flash(()=>applyX(!xr));D.querySelector('.x').onclick=endRoute;D.querySelector('.plan').onclick=()=>openSheet();
  D.querySelector('.stops').onclick=e=>{const b=e.target.closest('button');if(b){follow(false);setStop(+b.dataset.i)}};
  D.querySelector('.prev').onclick=()=>{follow(false);setStop(stop-1)};D.querySelector('.nx').onclick=()=>{follow(false);setStop(stop+1)};D.querySelector('.follow').onclick=()=>follow(!following);
  D.querySelector('.open').onclick=()=>{const id=ROUTES[route].stops[stop][1];sel=id;endRoute();setTimeout(()=>{select(id);openInfo(id)},200)}}
function setStop(i){const R=ROUTES[route].stops;i=Math.max(0,Math.min(R.length-1,i));stop=i;const D=$('#dock');D.querySelectorAll('.stops button').forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));D.querySelector('.lesson').textContent=R[i][2];D.querySelector('.prev').disabled=!i;D.querySelector('.nx').disabled=i===R.length-1;select(R[i][1]);goTo(xrView(R[i][1]),1700)}
function follow(on){clearTimeout(following);following=null;const b=$('#dock .follow');if(b)b.textContent=on?'❚❚ Pause':'▶ Play route';if(!on)return;const step=()=>{const n=ROUTES[route].stops.length;if(stop>=n-1){follow(false);return}setStop(stop+1);following=setTimeout(step,4200)};if(stop>=ROUTES[route].stops.length-1)setStop(0);following=setTimeout(step,1200)}

/* ---------- operate mode: real switching rules on the T1 bay, simulated readings ---------- */
const st={ISO1:true,ISO2:false,BRK1:true};let lock=false,task=null,msg='',bad=false;
const fed=()=>st.BRK1&&(st.ISO1||st.ISO2),flowId=()=>st.ISO1||!st.ISO2?'power':'power2';
const load=t=>.72+.07*Math.sin(t/47)+.035*Math.sin(t/13.7+1)+.01*Math.sin(t/3.1),oil=t=>{let s=0;for(let i=0;i<8;i++)s+=load(t-i*22);return 29+42*Math.pow(s/8,1.6)};
let hist=[[-1e9,1]];const on=t=>{let v=1;for(const [a,b] of hist)if(a<=t)v=b;return v};                       // when T1 was carrying load
const DATA={mw:{n:'Load',u:'MW',d:1,f:t=>on(t)*60*.95*load(t),at:'T1',p:V(TX-.2,4.4,38)},iHV:{n:'150 kV current',u:'A',d:0,f:t=>on(t)*VWSheet.flc(150)*load(t),at:'CT1',p:V(TX-2.6,5.3,20.5)},v20:{n:'20 kV voltage',u:'kV',d:1,f:t=>on(t)*(20.1+.09*Math.sin(t/9)+.05*Math.sin(t/2.7)-.3*(load(t)-.78)),at:'BUSB',p:V(-18.6,2.2,58.7)},oil:{n:'Top oil',u:'°C',d:0,f:oil,at:'T1',p:V(TX-2.4,5.9,36.7)}};
let data=false,metric='mw',hover=null;const now=()=>Date.now()/1000%1e6,fmt=(m,t)=>DATA[m].f(t).toFixed(DATA[m].d);
const TASKS={out:{n:'Take T1 out of service',ok:'T1 is isolated: two open gaps you can see. On site you would now lock them and apply earths.',next:()=>st.BRK1?'Open BRK1 first. It is the only one that can break the load.':st.ISO1?'Now open ISO1 for a visible gap.':st.ISO2?'Now open ISO2 for a visible gap.':null},
  bus2:{n:'Move T1 to busbar 2, no outage',ok:'T1 now runs from busbar 2 with no interruption. Busbar 1 can be freed for work.',next:()=>!st.BRK1&&!st.ISO2?'T1 is off load. Close ISO2, then BRK1.':!st.ISO2?'Close ISO2. The coupler keeps both busbars at the same voltage, so this is safe under load.':st.ISO1?'Open ISO1. The load is already flowing through ISO2.':!st.BRK1?'Close BRK1.':null},
  norm:{n:'Back to normal',ok:'Normal service: T1 on busbar 1.',next:()=>lock?'Reset the lockout relay.':fed()?!st.ISO1?'Close ISO1.':st.ISO2?'Open ISO2.':null:st.BRK1?'Open BRK1 before you move an isolator.':!st.ISO1?'Close ISO1.':st.ISO2?'Open ISO2.':'Close BRK1.'}};
const armNow={ISO1:1,ISO2:0};let armRun=null;
function setSw(id,v){st[id]=v;const t=now(),f=+fed();if(hist[hist.length-1][1]!==f)hist.push([t,f]);if(id==='BRK1'){w.flag(v);w.shadows()}else{const a=armNow[id],t0=performance.now(),D=calm?1:1500;armRun={step(){const k=Math.min(1,(performance.now()-t0)/D),e=ease(k);armNow[id]=a+((v?1:0)-a)*e;w.arm(id,armNow[id]);if(k===1){armRun=null;w.shadows()}}}}
  if(xr)w.setXray(ROUTES[route].tags);else select(id);if(route==='power'||data)w.setFlow(flowId(),fed());dirty=true}
function say(m,b){msg=m;bad=!!b;$('#say').textContent=m}
function toggle(id){const v=!st[id],o=id==='ISO1'?'ISO2':'ISO1';sel=id;
  if(lock&&id==='BRK1'){say('BRK1 stays open: the 87T lockout relay is holding it. Reset the relay first.',1);return panel()}
  if(id!=='BRK1'&&st.BRK1&&!st[o]){say(v?`Blocked. ${id} cannot make load current. Open BRK1 first.`:`Blocked. ${id} is carrying ${Math.round(DATA.iHV.f(now()))} A and would draw an arc. Open BRK1 first, or close ${o}.`,1);return panel()}
  setSw(id,v);const nx=task&&TASKS[task].next();say(id==='BRK1'?(v?(fed()?'BRK1 closed. T1 is carrying load.':'BRK1 closed, but both isolators are open, so nothing flows.'):'BRK1 open. The load current is broken.'):`${id} ${v?'closed':'open'}.`+(st.ISO1&&st.ISO2?' T1 is on both busbars, held together by the coupler.':''));
  if(task&&!nx){say(TASKS[task].ok);task=null}goTo(id==='BRK1'?E.BRK1.v:E[id].v,1100);panel()}
function fault(){if(lock){lock=false;say('Lockout reset. BRK1 can be closed again.');return panel()}if(!fed()){say('T1 is already dead, so there is nothing to trip.',1);return panel()}setSw('BRK1',false);lock=true;task=null;say('Fault inside T1. Relay 87T saw the difference between the two sides and tripped BRK1 in about 60 ms.');goTo(E.BRK1.v,1100);panel()}
function setData(v){if(v===data)return;if(v&&!(sel&&E[sel].sw))sel='BRK1';if(v&&route)endRoute();data=v;B.classList.toggle('data',v);$('#studio').hidden=$('#callout').hidden=!v;modes();if(v){closeInfo();closeSheet();task=null;say('Click a switch in this diagram, or the real one in the yard.');w.setFlow(flowId(),fed());panel();select(sel);goTo(E[sel].v)}else w.setFlow(null);dirty=true}
/* one-line of the bay; bright means live */
function oneLine(){const L=c=>c?'var(--lime)':'#6c828d',x=150,iso=(id,X,y0,y1,live)=>{const c=st[id];return `<g data-sw="${id}" class="sw" tabindex="0" role="button" aria-pressed="${c}" aria-label="${id}, ${c?'closed':'open'}"><rect x="${X-40}" y="${y0}" width="80" height="${y1-y0}" fill="transparent"/><path d="M${X} ${y0}V${y0+9}" stroke="${L(1)}"/><path d="M${X} ${y1-9}V${y1}" stroke="${L(live)}"/><path d="M${X} ${y1-9}${c?`V${y0+9}`:`l-13 -${y1-y0-22}`}" stroke="${L(c)}" stroke-width="4"/><circle cx="${X}" cy="${y0+9}" r="3.5" fill="${L(1)}"/></g>`};
  const lane=st.ISO1||st.ISO2,f=fed(),c=st.BRK1;return `<svg viewBox="0 0 330 262" fill="none" stroke-width="3">
  <path d="M12 26H318" stroke="${L(1)}" stroke-width="5"/><path d="M12 52H318" stroke="${L(1)}" stroke-width="5"/><text x="12" y="17">BUS 1</text><text x="12" y="70">BUS 2</text>
  <path d="M292 26V52" stroke="${L(1)}"/><rect x="284" y="32" width="16" height="14" fill="#dcf794"/><text x="292" y="70" text-anchor="middle">Coupler</text>
  <path d="M100 26V72M200 52V72" stroke="${L(1)}"/>${iso('ISO1',100,72,112,lane)}${iso('ISO2',200,72,112,lane)}<path d="M100 112V120H200V112M${x} 120V134" stroke="${L(lane)}"/><text x="82" y="97" text-anchor="end">ISO1</text><text x="222" y="97">ISO2</text>
  <g data-sw="BRK1" class="sw" tabindex="0" role="button" aria-pressed="${c}" aria-label="BRK1, ${c?'closed':'open'}"><rect x="${x-15}" y="134" width="30" height="30" rx="3" fill="${c?(f?'#dcf794':'#8aa0ab'):'#0b1a22'}" stroke="${c&&f?'#dcf794':'#a9bbc4'}"/><path d="${c?`M${x} 141V157`:`M${x-8} 149H${x+8}`}" stroke="${c?'#0c2028':'#dce3e8'}" stroke-width="4"/></g><text x="172" y="153">BRK1</text><text x="128" y="153" text-anchor="end" class="st">${lock?'locked out':c?'closed':'open'}</text>
  <path d="M${x} 164V178" stroke="${L(f)}"/><circle cx="${x}" cy="190" r="12" stroke="${L(f)}"/><circle cx="${x}" cy="206" r="12" stroke="${L(f)}"/><text x="172" y="202">T1</text><path d="M${x} 218V238M60 240H240" stroke="${L(f)}"/><text x="60" y="256">20 kV BUS B</text></svg>`}
function panel(){const P=$('#studio'),nx=task&&TASKS[task].next();P.innerHTML=`<div class="op"><div class="top"><b>Operate the T1 bay</b><button class="x" type="button" aria-label="Leave operate mode">×</button></div>${oneLine()}
  <p class="msg${bad?' bad':''}" role="status">${esc(msg)}</p>${nx?`<p class="next"><b>${esc(TASKS[task].n)}</b>${esc(nx)}</p>`:''}
  <div class="tasks">${nx?'<button type="button" data-t="">Stop this task</button>':`<small>Try a task</small>${Object.entries(TASKS).filter(([k,t])=>t.next()).map(([k,t])=>`<button type="button" data-t="${k}">${t.n}</button>`).join('')}`}<button type="button" class="flt">${lock?'Reset lockout relay':'Fault inside T1'}</button></div></div>
  <div class="read"><div class="tiles">${Object.entries(DATA).map(([k,d])=>`<button type="button" data-m="${k}" aria-pressed="${k===metric}">${d.n}<span class="num"></span></button>`).join('')}</div><div class="chart" data-c="${metric}"></div><small>Simulated readings</small></div>`;tick(true)}
function chart(el){const m=el.dataset.c,d=DATA[m],W=330,H=92,L=34,R=W-8,Tp=8,Bt=H-18,t1=now(),n=100,ys=[];for(let i=0;i<=n;i++)ys.push(d.f(t1-300+i*3));let lo=Math.min(...ys),hi=Math.max(...ys);const st=[.1,.2,.5,1,2,5,10,20,50,100].find(s=>(hi-lo)/s<=2.5)||100;lo=Math.floor(lo/st)*st;hi=Math.ceil(hi/st)*st;const x=i=>L+(R-L)*i/n,y=v=>Bt-(Bt-Tp)*(v-lo)/(hi-lo||1);let g='';for(let v=lo;v<=hi+st/9;v+=st)g+=`<path class="grid" d="M${L} ${y(v)}H${R}"/><text x="${L-5}" y="${y(v)+3.5}" text-anchor="end">${v.toFixed(st<1?1:0)}</text>`;
  g+=`<text x="${L}" y="${H-4}">5 min ago</text><text x="${R}" y="${H-4}" text-anchor="end">now</text>`;const k=hover,q=k===null?n:k;
  el.innerHTML=`<h3><span>${d.n}, ${d.u}</span><b>${ys[q].toFixed(d.d)} ${d.u}${k===null?'':' · '+Math.round((n-k)*3)+' s ago'}</b></h3><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${d.n} over the last 5 minutes, simulated. Now ${ys[n].toFixed(d.d)} ${d.u}.">${g}<path class="ln" d="M${ys.map((v,i)=>x(i).toFixed(1)+' '+y(v).toFixed(1)).join('L')}"/>${k===null?'':`<path class="cx" d="M${x(k)} ${Tp}V${Bt}"/>`}<circle class="dot" cx="${x(q)}" cy="${y(ys[q])}" r="4"/></svg>`;
  el.onpointermove=e=>{const r=el.querySelector('svg').getBoundingClientRect(),i=Math.round(((e.clientX-r.left)/r.width*W-L)/(R-L)*n);hover=Math.max(0,Math.min(n,i));chart(el)};el.onpointerleave=()=>{hover=null;chart(el)}}
let lastTick=0;function tick(force){if(!data||(!force&&performance.now()-lastTick<1000))return;lastTick=performance.now();const t=now();document.querySelectorAll('#studio [data-m]').forEach(b=>b.querySelector('.num').innerHTML=fmt(b.dataset.m,t)+`<em>${DATA[b.dataset.m].u}</em>`);const d=DATA[metric];$('#callout').innerHTML=`<label>${d.n}</label><span class="num">${fmt(metric,t)}<em>${d.u}</em></span>`;if(hover===null)document.querySelectorAll('.chart').forEach(chart)}
$('#studio').onclick=e=>{const g=e.target.closest('[data-sw]');if(g)return toggle(g.dataset.sw);const b=e.target.closest('button');if(!b)return;if(b.matches('.x'))return setData(false);if(b.matches('.flt'))return fault();if('t' in b.dataset){task=b.dataset.t||null;bad=false;if(!task)say('Task stopped.');else say('Follow the next step, or try your own order and see what the interlocks do.');return panel()}if(b.dataset.m){metric=b.dataset.m;const d=DATA[metric];select(d.at);goTo(metric==='oil'?[[TX-4.6,1.75,46],[TX-1.6,4.6,36.7]]:E[d.at].v);panel()}};
$('#studio').onkeydown=e=>{const g=e.target.closest('[data-sw]');if(g&&/Enter| /.test(e.key)){e.preventDefault();e.stopPropagation();const id=g.dataset.sw;toggle(id);$(`#studio [data-sw=${id}]`).focus()}};
function drawLead(){if(!data)return;tv.copy(DATA[metric].p);const D=tv.distanceTo(cam.position);tv.project(cam);const W=innerWidth,H=innerHeight,x=(tv.x+1)/2*W,y=(1-tv.y)/2*H,ok=W>720&&D<40&&tv.z<1&&x>30&&x<W-420&&y>90&&y<H-120,c=$('#callout'),l=$('#lead');c.style.visibility=l.style.visibility=ok?'visible':'hidden';if(!ok)return;const cw=c.offsetWidth,ch=c.offsetHeight,cx=Math.min(W-cw-400,Math.max(12,x+38)),cy=Math.max(84,y-ch-56);c.style.transform=`translate(${cx}px,${cy}px)`;l.querySelector('polyline').setAttribute('points',`${x},${y} ${x},${cy+ch+22} ${cx+24},${cy+ch}`);l.querySelectorAll('circle').forEach(o=>{o.setAttribute('cx',x);o.setAttribute('cy',y)})}

/* ---------- the four modes ---------- */
const MODE={walk(){if(data)setData(false);if(route)endRoute();closeSheet()},xray(){closeSheet();if(data)setData(false);if(!route)startRoute('power',sel&&ROUTES.power.stops.some(s=>s[1]===sel)?sel:'T1')},operate(){closeSheet();setData(true)},plan(){openSheet()}};
function modes(){const m=!$('#sheet').hidden?'plan':route?'xray':data?'operate':'walk';document.querySelectorAll('#modes [data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));B.dataset.mode=m}
document.querySelectorAll('#modes [data-mode]').forEach(b=>b.onclick=()=>MODE[b.dataset.mode]());
$('#spots').innerHTML=PLACES.map(([n],i)=>`<button type="button" data-i="${i}">${n}</button>`).join('');
$('#spots').onclick=e=>{const b=e.target.closest('button');if(!b)return;const [,id,v]=PLACES[b.dataset.i];MODE.walk();closeInfo();if(id){select(id);setFly(false);setTimeout(()=>goTo(E[id].v),0)}else{select(null);setFly(true);goTo(v)}};
$('#helpBtn').onclick=()=>{const h=$('#help');h.hidden=!h.hidden;closeInfo();if(!h.hidden)h.querySelector('.x').focus()};$('#help .x').onclick=()=>{$('#help').hidden=true;$('#helpBtn').focus()};

/* ---------- site map ---------- */
const mc=$('#map canvas'),mx=mc.getContext('2d'),mk=mc.width/PWm,mX=x=>(x-S.PAD[0])*mk,mZ=z=>(z-S.PAD[1])*mk;mc.height=Math.round(PDm*mk);let still;
function mapBase(){still=document.createElement('canvas');still.width=mc.width;still.height=mc.height;const c=still.getContext('2d');c.fillStyle='#12303d';c.fillRect(0,0,still.width,still.height);c.globalCompositeOperation='screen';c.globalAlpha=.55;c.imageSmoothingQuality='high';c.drawImage(w.plan,0,0,still.width,still.height)}
function drawMap(){if(!still)mapBase();const c=mx;c.drawImage(still,0,0);if(sel){const b=E[sel].box;c.fillStyle='#65f3d3b0';c.fillRect(mX(b.min.x),mZ(b.min.z),Math.max(9,(b.max.x-b.min.x)*mk),Math.max(9,(b.max.z-b.min.z)*mk))}const x=mX(pos.x),y=mZ(pos.z),a=Math.PI/2-yaw,f=.62;const g=c.createRadialGradient(x,y,2,x,y,80);g.addColorStop(0,'#dcf794b0');g.addColorStop(1,'#dcf79400');c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.arc(x,y,80,a-f,a+f);c.fill();
  c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#dcf794';c.strokeStyle='#0a1b26';c.lineWidth=2;c.beginPath();c.moveTo(13,0);c.lineTo(-8,9);c.lineTo(-3,0);c.lineTo(-8,-9);c.closePath();c.fill();c.stroke();c.restore()}
mc.onclick=e=>{const r=mc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*PWm+S.PAD[0],z=(e.clientY-r.top)/r.height*PDm+S.PAD[1],cl2=(v,a,b)=>Math.max(a,Math.min(b,v));let X1=cl2(x,FB[0],FB[2]),Z1=cl2(z,FB[1],FB[3]);for(let q=0;q<60&&height(X1,Z1,0)>1;q++){const a=q*2.4,R=.5+q*.09;X1=cl2(x+Math.cos(a)*R,FB[0],FB[2]);Z1=cl2(z+Math.sin(a)*R,FB[1],FB[3])}const d=dir(yaw,0);goTo([[X1,fly?Math.max(pos.y,EYE):EYE,Z1],[X1+d.x*8,EYE+.4,Z1+d.z*8]])};
document.querySelectorAll('.fold').forEach(b=>b.onclick=()=>{const c=b.parentNode.classList.toggle('collapsed');b.setAttribute('aria-expanded',!c);b.querySelector('span').textContent=c?'+':'–'});

/* ---------- pointer and keys ---------- */
const cv=w.r.domElement;cv.tabIndex=0;cv.setAttribute('aria-label','3D substation. Use W A S D to move and drag to look.');let drag=null;
cv.addEventListener('pointerdown',e=>{cv.focus({preventScroll:true});drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||busy)return;const k=cam.fov/innerHeight*.0175*1.05;yaw+=(e.clientX-drag.x)*k;pitch=Math.max(-1.35,Math.min(1.35,pitch+(e.clientY-drag.y)*k));drag.x=e.clientX;drag.y=e.clientY;if(Math.abs(e.clientX-drag.sx)+Math.abs(e.clientY-drag.sy)>5){tween=null;drag.m=1;follow(false)}dirty=true});
cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.m||busy)return;if(B.classList.contains('cinema'))return B.classList.remove('cinema');const id=w.pick(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,Object.keys(E));if(id)pick(id);else{closeInfo();if(!route)select(null)}});
cv.addEventListener('pointercancel',()=>drag=null);
cv.addEventListener('wheel',e=>{if(busy||route)return;e.preventDefault();const d=dir(yaw,fly?pitch:0),k=-e.deltaY*.006;tween=null;tryMove(d.x*k,d.z*k);if(fly)pos.y=Math.min(70,Math.max(.6,pos.y+d.y*k));dirty=true},{passive:false});
let mT=0;addEventListener('keydown',e=>{if(e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;if(busy){if(e.key==='Escape')endShow();return}
  if(e.code==='Space'&&e.target.closest('button'))return;if(/^(Arrow|Space|Key[WASDQE]|Shift)/.test(e.code)){if(!$('#sheet').hidden)return;keys[e.code]=1;if(e.code==='Space'&&!fly)hop=true;if(route&&/Arrow|Key[WASD]/.test(e.code))follow(false);if(/Arrow|Space/.test(e.code))e.preventDefault();dirty=true;return}
  if(e.repeat)return;const k=e.key.toLowerCase();if(k==='/'){e.preventDefault();sIn.focus()}else if(k==='x')route?MODE.walk():MODE.xray();else if(k==='o')data?MODE.walk():MODE.operate();else if(k==='f'&&!route)$('#fly').click();else if(k==='h')home();else if(k==='c')B.classList.toggle('cinema');else if(k==='m'){if($('#sheet').hidden){mT=performance.now();openSheet()}else{mT=0;closeSheet()}}
  else if(k==='escape'){if(B.classList.contains('cinema'))B.classList.remove('cinema');else if(!$('#sheet').hidden)closeSheet();else if(!$('#help').hidden)$('#help').hidden=true;else if(!$('#info').hidden)closeInfo();else if(route)endRoute();else if(data)setData(false)}});
addEventListener('keyup',e=>{delete keys[e.code];if(e.key.toLowerCase()==='m'&&mT&&performance.now()-mT>420)closeSheet()});addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
function home(){MODE.walk();closeInfo();closeSheet();setFly(false);select(null);goTo(HERO)}
$('#fly').onclick=()=>{if(route)endRoute();setFly(!fly);if(fly&&pos.y<4)goTo([[pos.x-dir(yaw,0).x*9,15,pos.z-dir(yaw,0).z*9],[pos.x+dir(yaw,0).x*12,3,pos.z+dir(yaw,0).z*12]],900);else if(!fly&&height(pos.x,pos.z,0)>1){goTo(HERO)}};
{const j=$('#joy'),k=j.firstElementChild;let id=null;const mv=e=>{const r=j.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}joyV=[x,y];k.style.transform=`translate(${x*34}px,${y*34}px)`;dirty=true};j.onpointerdown=e=>{id=e.pointerId;j.setPointerCapture(id);mv(e)};j.onpointermove=e=>{if(e.pointerId===id)mv(e)};j.onpointerup=j.onpointercancel=()=>{id=null;joyV=[0,0];k.style.transform=''}}

/* ---------- intro and tour ---------- */
let show=null;const logo=$('.brand').cloneNode(true);logo.querySelector('span').remove();
const lerp=(a,b,t)=>a+(b-a)*t,cl=t=>Math.max(0,Math.min(1,t)),sm=(a,b,t)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
function rail(keysA,t){let i=0;while(i<keysA.length-2&&t>keysA[i+1][0])i++;const a=keysA[Math.max(0,i-1)],b=keysA[i],c=keysA[i+1],d=keysA[Math.min(keysA.length-1,i+2)],u=cl((t-b[0])/(c[0]-b[0])),cr=(p,q,r,s)=>.5*((2*q)+(-p+r)*u+(2*p-5*q+4*r-s)*u*u+(-p+3*q-3*r+s)*u*u*u);const o=[1,2].map(k=>[0,1,2].map(j=>cr(a[k][j],b[k][j],c[k][j],d[k][j])));pos.set(...o[0]);aim(o[1])}
function caption(a,b,c){const x=$('#tour .cap');x.innerHTML=`<b>${a}</b><h2>${b}</h2><p>${c}</p>`;$('#say').textContent=b+'. '+c}
function overlay(exit){const D=$('#tour');D.className='';D.hidden=false;D.innerHTML=`<div class="head"></div><div class="cap"></div><div class="steps"></div><div class="bar"></div>`;D.querySelector('.head').append(logo.cloneNode(true));D.querySelector('.head').insertAdjacentHTML('beforeend','<button class="btn" type="button">'+exit+' ×</button>');D.querySelector('.head .btn').onclick=endShow;B.classList.add('touring');busy=true;closeInfo();closeSheet();if(route){route=null;B.classList.remove('route');$('#dock').hidden=true}if(data)setData(false);tween=null}
function reset(){U.uBuild.value=U.uReal.value=999;U.uWire.value=0;U.uX.value=0;U.uLines.value=0;w.skyMix(1);w.wire.visible=false;w.setFlow(null);w.setXray(null);w.trees().visible=true;xr=false;B.classList.remove('xr');w.shadows()}
function endShow(){show=null;busy=false;$('#tour').hidden=true;B.classList.remove('touring');reset();modes();setFly(false);air=false;pos.set(...HERO[0]);aim(HERO[1]);select(null);cv.focus({preventScroll:true});dirty=true;if(/[?&](enter|tour)\b/.test(location.search))history.replaceState(null,'',location.pathname)}
const KI=[[0,[-25.6,4.6,27],[-15.6,3.2,14]],[3.6,[-31,9,33],[-15,2.4,13]],[7.5,[-40,22,58],[-8,0,8]],[12,[-10,46,92],[-3,-2,8]],[15.5,[14,45,93],[-2,-2,8]],[19,[8,24,72],[-9,1,20]],[22,[-2.4,5,42.5],[-14.6,3.6,24]],[24.5,HERO[0],HERO[1]]];
function intro(){if(calm)return endShow();overlay('Skip');if(data)setData(false);select(null);w.wire.visible=true;U.uC.value.set(TX,18);fly=true;caption('E102','Step inside the drawing','Watch a 150 kV substation rise from its own layout plan.');let phase=0,n=0;w.setFlow('power');w.setFlow(null);
  show={t0:performance.now(),len:24.5,step(t){rail(KI,t);
    U.uBuild.value=t<16?lerp(0,9,sm(.3,3.4,t))+112*Math.pow(cl((t-3.2)/9.2),1.5):999;U.uWire.value=lerp(6,46,sm(0,2.6,t))+110*cl((t-4)/7);U.uLines.value=1-.55*sm(4,9,t);U.uReal.value=t<14.2?0:t>18.6?999:160*Math.pow((t-14.2)/4.4,1.4);w.skyMix(sm(14.4,18,t));w.trees().visible=t>14.2;if(t<13&&++n%3===0)w.shadows();if(t>12.4&&t<13.4)w.shadows();
    if(t>10.6&&!phase){phase=1;w.setFlow('power')}if(t>14.6&&phase===1){phase=2;w.wire.visible=false;caption('150/20 kV','Four lines, two busbars, three transformers','Walk anywhere, or operate the T1 bay yourself.')}if(t>19.5&&phase===2){phase=3;w.setFlow(null)}},done:endShow}}
const CH=[
 {s:7,c:['Lines','Power arrives at 150 kV','Four overhead lines land on the gantries at the north end.'],k:[[0,[-22,13,-46],[-36,9,-34]],[3.5,[-28,9,-30],[-38,5,-30]],[7,[-29.4,5,-14],[-38.5,3.4,-20]]],on(){w.setFlow('power');select(null)}},
 {s:7,c:['Busbars','Two busbars join every bay','Folding arms pick the busbar. The coupler ties the two together.'],k:[[0,[-31,5.4,4],[-20,8.6,-8]],[4,[-25,5,3],[-14,8,-6]],[7,[-24.6,4.2,1],[-15.6,6.4,-8]]],on(){w.setFlow('power');select('ISO1')}},
 {s:7,c:['X-Ray','See what is live','Bright equipment carries the load. Everything else fades back.'],k:[[0,[-26,6,16],[-15,4,10]],[4,[-27.5,7,30],[-15.4,3.6,20]],[7,[-28,8,44],[-15.6,3,32]]],on(){route='power';applyX(true);route=null;select('T1')}},
 {s:7,c:['87T','A fault inside T1 trips BRK1','The relay compares both sides of T1 and signals the breaker.'],k:[[0,[-27,7,46],[-14,2,34]],[3.5,[-26,6,32],[-15,2.4,20]],[7,[-25,4.6,22],[-16.2,3,15]]],on(){route='trip';w.setFlow('trip');applyX(true);route=null;select('BRK1')}},
 {s:6,c:['20 kV','Out to the city','T1 sends 1,732 A at 20 kV under the road to the switchboard.'],k:[[0,...E.T1.v],[2.6,[-17.4,1.9,50.4],[-17.6,1.8,56]],[6,[-12.6,1.9,55.8],[-19,1.6,59]]],on(){route='power';applyX(false);route=null;w.setFlow('power');select(null)}}];
function tour(){overlay('Exit');fly=true;const S=$('#tour .steps');S.innerHTML='<button class="btn prev" type="button">←</button><button class="btn next" type="button">Next →</button>';let i=0;const total=CH.reduce((a,c)=>a+c.s,0),before=n=>CH.slice(0,n).reduce((a,c)=>a+c.s,0);
  const play=n=>{if(n>=CH.length)return ask();i=Math.max(0,n);const c=CH[i];const f=()=>{c.on();caption(...c.c);show={t0:performance.now(),len:c.s,base:before(i),total,step:t=>rail(c.k,t),done:()=>play(i+1)}};show=null;flash(f)};
  S.querySelector('.next').onclick=()=>play(i+1);S.querySelector('.prev').onclick=()=>play(i-1);play(0)}
function ask(){show=null;route=null;const D=$('#tour');D.classList.add('question');D.querySelector('.cap').remove();D.querySelector('.steps').remove();D.querySelector('.bar').style.transform='scaleX(1)';const o=['ISO1','BRK1','CT1','ARR1'];
  D.insertAdjacentHTML('beforeend',`<div class="ask"><h2>Which device clears a fault in T1?</h2><p role="status">Pick it on the drawing.</p><div class="plan">${svg('aria-hidden="true"','200 190 1190 380')}${o.map(id=>{const t=sheetTag[id];return `<button type="button" data-id="${id}" style="left:${(t.x-200)/11.9}%;top:${(t.y-190)/3.8}%">${id}</button>`}).join('')}</div></div>`);
  D.querySelector('.plan').onclick=e=>{const b=e.target.closest('button');if(!b)return;const ok=b.dataset.id==='BRK1';b.classList.add(ok?'yes':'no');D.querySelector('.ask p').innerHTML=ok?'Correct. BRK1 interrupts the fault current. ISO1 opens afterwards, with no load. <button class="btn next" type="button">Start walking →</button>':{ISO1:'Not ISO1. An isolator cannot break fault current.',CT1:'Not CT1. It only measures the current.',ARR1:'Not ARR1. It limits voltage surges.'}[b.dataset.id];if(ok)D.querySelector('.ask .next').onclick=endShow}}
$('#playTour').onclick=tour;$('#replay').onclick=()=>{$('#help').hidden=true;intro()};

/* ---------- loop ---------- */
let dirty=true,last=performance.now(),slow=0,seen=0;
function render(){cam.position.copy(pos);cam.lookAt(tv.copy(pos).add(dir(yaw,pitch,V(0,0,0))));cam.updateMatrixWorld();w.sky.position.copy(pos);w.r.render(scene,cam);drawPins();drawLead()}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000),raw=t-last;last=t;if(document.hidden||B.classList.contains('plan')&&!busy)return;
  U.uTime.value+=dt;let act=dirty||route||data||armRun;if(armRun)armRun.step();dirty=false;
  if(show){const e=(performance.now()-show.t0)/1000,k=Math.min(e,show.len);show.step(k);$('#tour .bar').style.transform=`scaleX(${((show.base||0)+k)/(show.total||show.len)})`;act=true;if(e>=show.len){const d=show.done;show=null;d()}}
  else if(tween){const k=Math.min(1,(performance.now()-tween.t0)/tween.ms);tween.step(k);act=true;if(k>=1){const d=tween.done;tween=null;d&&d()}}
  if(!busy&&walk(dt))act=true;if(!act)return;render();tick();if(!busy)drawMap();
  /* keep motion smooth: drop resolution one step when frames run long */
  if(raw<400){slow=slow*.95+raw*.05;if(++seen>70&&slow>30&&w.dpr>.75){w.dpr=Math.max(.75,w.dpr-.35);w.size();seen=0;dirty=true}}}
addEventListener('resize',()=>{w.size();dirty=true;if(!$('#sheet').hidden)layPaper()});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('The 3D view stopped. Reload the page to continue.')});

w.size();await Promise.all([w.ready(),w.drawSheet(),new Promise(r=>setTimeout(r,60))]);w.env();w.buildWire();w.shadows();select(null);w.arm('ISO1',1);w.arm('ISO2',0);w.shadows();modes();setFly(false);if(E[Q.get('at')]){select(Q.get('at'));pos.set(...E[sel].v[0]);aim(E[sel].v[1])}render();drawMap();
B.classList.remove('loading');requestAnimationFrame(loop);
window.PW={w,U,pos,E,select,pick,go,startRoute,endRoute,setData,openSheet,closeSheet,intro,tour,endShow,home,setFly,toggle,fault,st,MODE,height,get state(){return{sel,route,xr,fly,data,msg,task,busy,dpr:w.dpr,yaw,pitch}},at(t){show&&(show.t0=performance.now()-t*1000)},cam(p,l){tween=null;pos.set(...p);aim(l);dirty=true}};
try{parent!==window&&parent.postMessage({type:'voltworks-walk6-ready',version:151},location.origin)}catch(e){}
if(Q.has('enter'))intro();else if(Q.has('tour'))tour();else if(MODE[Q.get('mode')])MODE[Q.get('mode')]();
})();
