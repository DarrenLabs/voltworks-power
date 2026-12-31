/* VoltWorks home page: 3D bay, drawing and connections views, detail card, checked list. */
(()=>{
const $=id=>document.getElementById(id),S=window.VWSheet,T=window.THREE;
const {EQ,byId,LINKS,TAGS}=S,visual=$('visual'),stage=$('stage');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,smooth=t=>t*t*(3-2*t);
const tagOf=id=>TAGS.find(t=>t.id===id);
let selected='BRK1',hovered=null,view='plant',thumbs={},scene3d=null;

/* ---------- 3D ---------- */
function make3D(){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(20,1,1,300),bay=window.VWBay.build(EQ);scene.add(bay.root);
  const hemi=new T.HemisphereLight(0xffffff,0x9aa1ad,.95),key=new T.DirectionalLight(0xffffff,2.1),fill=new T.DirectionalLight(0xdfe8ff,.55);
  key.position.set(-9,22,15);fill.position.set(14,9,-12);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.bias=-.0006;key.shadow.normalBias=.03;
  Object.assign(key.shadow.camera,{left:-20,right:20,top:14,bottom:-14,near:1,far:60});scene.add(hemi,key,fill);
  const ground=new T.Mesh(new T.PlaneGeometry(90,60),new T.ShadowMaterial({opacity:.13}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  // Soft pool of light under the bay in dark mode
  const gc=document.createElement('canvas');gc.width=gc.height=128;const g2=gc.getContext('2d'),gr=g2.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.13)');gr.addColorStop(1,'rgba(255,255,255,0)');g2.fillStyle=gr;g2.fillRect(0,0,128,128);
  const glow=new T.Mesh(new T.PlaneGeometry(46,24),new T.MeshBasicMaterial({map:new T.CanvasTexture(gc),transparent:true,depthWrite:false}));glow.rotation.x=-Math.PI/2;glow.position.set(-.5,-.01,1);scene.add(glow);
  // The drawing, laid on the ground so each symbol sits under its equipment
  const sw=S.W*S.K,sh=S.H*S.K,sz=(S.H/2-S.ROW)*S.K;
  const floor=new T.Mesh(new T.PlaneGeometry(sw,sh),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,toneMapped:false}));floor.rotation.x=-Math.PI/2;floor.position.set(S.CX,.012,sz);scene.add(floor);
  const img=new Image();
  function paintFloor(){const c=document.createElement('canvas');c.width=2100;c.height=1485;const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);
    if(dark()){const d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){const l=255-(a[i]*.3+a[i+1]*.59+a[i+2]*.11);a[i]=a[i+1]=a[i+2]=18+l*.86}x.putImageData(d,0,0)}
    if(floor.material.map)floor.material.map.dispose();const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;floor.material.map=t;floor.material.needsUpdate=true;dirty=true}
  img.onload=paintFloor;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(S.svg('width="2100" height="1485"'));

  const dark=()=>document.documentElement.dataset.theme==='dark';
  function theme(){const d=dark();ground.material.opacity=d?.45:.17;glow.visible=d;hemi.intensity=d?.42:.74;key.intensity=d?1.35:1.75;fill.intensity=d?.45:.4;if(img.complete&&img.naturalWidth)paintFloor();dirty=true}

  // Small renders used in the picker, connections view, card and list
  function shots(){
    const c=new T.PerspectiveCamera(22,1,.1,100),box=new T.Box3(),v=new T.Vector3();renderer.setPixelRatio(1);renderer.setSize(168,168,false);
    ground.visible=glow.visible=floor.visible=bay.conductors.visible=false;renderer.shadowMap.enabled=true;
    EQ.forEach(e=>{EQ.forEach(o=>{bay.items[o.id].g.visible=o.id===e.id});box.setFromObject(bay.items[e.id].g);box.getCenter(v);const r=box.getSize(new T.Vector3()).length()/2;
      c.position.set(v.x-.62*r*4.5,v.y+.42*r*4.5,v.z+.72*r*4.5);c.lookAt(v);c.updateProjectionMatrix();thumbs[e.id]={};
      [0,1].forEach(on=>{bay.paint(e.id,on);renderer.render(scene,c);thumbs[e.id][on]=renderer.domElement.toDataURL()});bay.paint(e.id,0)});
    EQ.forEach(o=>{bay.items[o.id].g.visible=true});ground.visible=floor.visible=bay.conductors.visible=true;
  }

  // Camera: p=0 looks straight down at the drawing, p=1 is the 3D view
  const HOME={az:26,el:17};let az=HOME.az,el=HOME.el,p=1,dirty=true,drag=null,sway=!reduced,swayT=0,inView=true,anim=null,W=1,H=1,dist=60;
  const tgt=new T.Vector3(1.2,2.9,0),C=[[-13.6,5.9,-3],[-13.6,5.9,3],[-12,0,3.4],[15.5,0,3.7],[17.8,.4,1.2],[15.3,0,-3.6],[11,7,-1.6],[12.5,6.9,-1.6]].map(v=>new T.Vector3(...v));
  const pos=(a,e,d,t)=>{const A=a*Math.PI/180,E=e*Math.PI/180;return new T.Vector3(Math.sin(A)*Math.cos(E),Math.sin(E),Math.cos(A)*Math.cos(E)).multiplyScalar(d).add(t)};
  function fits(d){cam.position.copy(pos(HOME.az,HOME.el,d,tgt));cam.lookAt(tgt);cam.updateMatrixWorld();cam.updateProjectionMatrix();const v=new T.Vector3();return C.every(c=>{v.copy(c).project(cam);return Math.abs(v.x)<.93&&Math.abs(v.y)<.97})}
  function resize(){W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();
    let a=20,b=200;for(let i=0;i<18;i++){const m=(a+b)/2;fits(m)?b=m:a=m}dist=b;dirty=true;frame()}
  function place(){
    const art=artSize(),dTop=(art.h?H/art.h:1.06)*sh/(2*Math.tan(cam.fov*Math.PI/360)),q=ease(clamp(p));
    const t=new T.Vector3(lerp(S.CX,tgt.x,q),lerp(0,tgt.y,q),lerp(sz,tgt.z,q));
    cam.position.copy(pos(lerp(0,az+Math.sin(swayT)*5,q),lerp(89.95,el,q),lerp(dTop,dist,q),t));cam.lookAt(t);cam.updateMatrixWorld();
    EQ.forEach((e,i)=>{const s=smooth(clamp((p-.3-i*.045)/.36));const g=bay.items[e.id].g;g.visible=s>0;g.scale.set(1,Math.max(s,.001),1);const it=bay.items[e.id];g.position.x=lerp(it.dx,it.hx,smooth(clamp((p-.45)/.45)))});
    const c=smooth(clamp((p-.88)/.12));bay.conductors.visible=c>0;bay.shared.line.transparent=c<1;bay.shared.line.opacity=c;
    floor.material.opacity=1-smooth(clamp((p-.62)/.36));floor.visible=floor.material.opacity>0;
  }
  function frame(){place();renderer.render(scene,cam);callout()}
  let last=0;
  function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;if(!inView||document.hidden)return;
    if(anim){const k=clamp((now-anim.t0)/anim.ms);p=lerp(anim.a,anim.b,k);dirty=true;if(k===1){const d=anim.done;anim=null;d&&d()}}
    else if(view==='plant'&&sway&&!drag){swayT+=dt*.22;dirty=true}
    if(dirty&&(view==='plant'||anim||visual.classList.contains('moving'))){dirty=false;frame()}}
  function to(v,ms,done){if(reduced)ms=1;anim={a:p,b:v,ms,t0:performance.now(),done};dirty=true}

  // Pointer: drag to rotate, tap to select
  const el3=renderer.domElement,ray=new T.Raycaster(),m=new T.Vector2();
  function pick(e){const r=el3.getBoundingClientRect();m.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(m,cam);const h=ray.intersectObjects(EQ.map(q=>bay.items[q.id].g),true)[0];return h?h.object.userData.id:null}
  el3.addEventListener('pointerdown',e=>{if(anim)return;drag={x:e.clientX,y:e.clientY,az:az+Math.sin(swayT)*5,el,moved:false};swayT=0;az=drag.az});
  window.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<5)return;drag.moved=true;sway=false;hovered=null;az=drag.az-dx*.32;if(e.pointerType!=='touch')el=clamp(drag.el+dy*.2,6,78);dirty=true});
  window.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;if(!d.moved&&e.target===el3){const id=pick(e);if(id){if(id===selected)openCard(id);else select(id)}}});
  window.addEventListener('pointercancel',()=>{drag=null});
  el3.addEventListener('pointermove',e=>{if(drag||anim||e.pointerType==='touch')return;const id=pick(e);if(id!==hovered){hovered=id;el3.classList.toggle('hit',!!id);paint()}});
  el3.addEventListener('pointerleave',()=>{if(hovered){hovered=null;paint()}});
  function paint(){EQ.forEach(e=>bay.paint(e.id,e.id===selected,e.id===hovered));dirty=true}

  shots();theme();$('loading').remove();stage.append(el3);el3.setAttribute('role','img');el3.setAttribute('aria-label','3D model of a 150 kV transformer bay and power transformer');
  new ResizeObserver(resize).observe(stage);resize();paint();
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;dirty=true}).observe(stage);
  document.addEventListener('vw-theme',theme);requestAnimationFrame(tick);
  return {to,paint,set p(v){p=v;dirty=true},get p(){return p},stop(){anim=null},
    reset(){az=HOME.az;el=HOME.el;swayT=0;sway=!reduced;dirty=true},
    anchor(id){const v=bay.anchor(id).project(cam);const o=stage.offsetLeft;return {x:(v.x+1)/2*W+o,y:(1-v.y)/2*H}}};
}

/* ---------- Drawing view ---------- */
function artSize(){const w=visual.clientWidth,h=visual.clientHeight-65,k=Math.min((h-8)/S.H,(w-28)/S.W);return {w:S.W*k,h:S.H*k,k}}
const art=$('art');art.innerHTML=S.svg('role="img" aria-label="Single-line diagram, sheet E101"');
EQ.forEach(e=>{const b=document.createElement('button');b.type='button';b.dataset.id=e.id;b.setAttribute('aria-label',e.tag+', '+e.type);
  const y=e.id==='T1'?S.ROW+77:S.ROW;b.style.cssText=`left:${S.sx(e.x)/S.W*100}%;top:${y/S.H*100}%;width:${(e.id==='T1'?150:96)/S.W*100}%;aspect-ratio:1`;b.onclick=()=>e.id===selected?openCard(e.id):select(e.id);art.append(b)});

/* ---------- Connections view ---------- */
const NODE={BUS1:[.05,.62],ISO1:[.225,.62],BRK1:[.4,.62],CT1:[.58,.62],VT1:[.58,.2],T1:[.775,.2],ARR1:[.95,.62]};
function drawFlow(){
  const f=$('flow'),w0=f.clientWidth,h=f.clientHeight,w=Math.min(w0-(w0<650?34:90),780),ox=(w0-w)/2,r=w0<650?24:37,P=Object.fromEntries(Object.entries(NODE).map(([k,[x,y]])=>[k,[ox+(x-.02)*w,y*h]])),q=14,g=r+5;
  const edges=[['BUS1','ISO1'],['ISO1','BRK1'],['BRK1','CT1'],['CT1','T1'],['CT1','VT1'],['T1','ARR1'],['CT1','BRK1','dash'],['T1','BUSB']];
  const round=(...pts)=>{let d=`M${pts[0]}`;for(let i=1;i<pts.length-1;i++){const [a,b,c]=[pts[i-1],pts[i],pts[i+1]],n=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1]);const k=Math.min(q,l/2)/l;return [u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k]};d+=`L${n(b,a)}Q${b} ${n(b,c)}`}return d+`L${pts[pts.length-1]}`};
  const low=.93*h,mid=(P.CT1[0]+P.T1[0])/2;
  const paths={
    'CT1T1':round([P.CT1[0]+r,P.CT1[1]],[mid,P.CT1[1]],[mid,P.T1[1]],[P.T1[0]-g,P.T1[1]]),'CT1VT1':`M${P.CT1[0]} ${P.CT1[1]-r}V${P.VT1[1]+g}`,
    'T1ARR1':round([P.T1[0]+r,P.T1[1]],[P.ARR1[0],P.T1[1]],[P.ARR1[0],P.ARR1[1]-g]),
    'CT1BRK1dash':round([P.CT1[0],P.CT1[1]+r],[P.CT1[0],low],[P.BRK1[0],low],[P.BRK1[0],P.BRK1[1]+g]),
    'T1BUSB':round([P.T1[0],P.T1[1]+r],[P.T1[0],low],[P.ARR1[0]-r*.4,low])};
  let s='<svg aria-hidden="true"><defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 .5 10 5 0 9.500Z"/></marker></defs>';
  edges.sort((a,b)=>(a.includes(selected))-(b.includes(selected))).forEach(([a,b,k])=>{const d=paths[a+b+(k||'')]||`M${P[a][0]+r} ${P[a][1]}H${P[b][0]-g}`;s+=`<path class="${k||''} ${a===selected||b===selected?'on':''}" d="${d}" marker-end="url(#ar)"/>`});
  f.innerHTML=s+'</svg>'+EQ.map(e=>`<button type="button" data-id="${e.id}" aria-pressed="${e.id===selected}" aria-label="${e.tag}, ${e.type}" style="left:${P[e.id][0]}px;top:${P[e.id][1]}px">${thumbs[e.id]?`<img alt="" src="${thumbs[e.id][+(e.id===selected)]}">`:''}</button>`).join('')
    +EQ.map(e=>{const [x,y]=P[e.id],up={VT1:[-r-24,0],T1:[r*.2+18,r+13],BRK1:[-r*.6-14,r+12],CT1:[r*.6+14,r+12]}[e.id]||[0,r+17];return `<span style="left:${x+up[0]}px;top:${y+up[1]}px">${e.tag}</span>`}).join('')
    +`<em style="left:${(P.BRK1[0]+P.CT1[0])/2}px;top:${low-12}px">Trip, 50/51</em><em style="left:${P.ARR1[0]-r*.4-26}px;top:${low+13}px">20 kV BUS B</em>`;
}
$('flow').addEventListener('click',e=>{const b=e.target.closest('button');if(b){select(b.dataset.id);openCard(b.dataset.id)}});

/* ---------- Tag label with its leader line ---------- */
const OFF={BUS1:[64,-34],ISO1:[-6,-98],BRK1:[34,-104],CT1:[30,-104],VT1:[34,-112],ARR1:[-20,-122],T1:[-150,-92]};
function callout(){
  if(view==='flow')return;
  const pill=$('tagpill'),lead=$('lead');let a,o;
  if(view==='plant'){if(!scene3d)return;a=scene3d.anchor(selected);o=OFF[selected].slice();if(W()<650)o=o.map(v=>v*.62)}
  else{const s=artSize(),e=byId[selected],y=selected==='T1'?S.ROW+77:S.ROW,x0=(visual.clientWidth-s.w)/2,y0=(visual.clientHeight-65-s.h)/2;a={x:x0+S.sx(e.x)*s.k,y:y0+y*s.k};o=selected==='T1'?[-120,54]:[34,74]}
  const w=pill.offsetWidth,h=pill.offsetHeight,x=clamp(a.x+o[0],6,visual.clientWidth-w-6),y=clamp(a.y+o[1],0,visual.clientHeight-70-h);
  pill.style.transform=`translate(${x}px,${y}px)`;
  const right=x+w/2>a.x,ex=right?x:x+w,ey=y+h/2,kx=ex+(right?-11:11);
  lead.querySelector('path').setAttribute('d',Math.abs(ex-a.x)<16||(x<a.x&&x+w>a.x)?`M${a.x} ${a.y}V${ey<a.y?y+h:y}`:`M${a.x} ${a.y}L${kx} ${ey}H${ex}`);
  const c=lead.querySelector('circle');c.setAttribute('cx',a.x);c.setAttribute('cy',a.y);
}
const W=()=>visual.clientWidth;

/* ---------- Selection and views ---------- */
const choices=$('choices');
function buildChoices(){choices.innerHTML=EQ.map(e=>`<button type="button" data-id="${e.id}"><img alt="" ${thumbs[e.id]?'':'hidden'}><span><b>${e.tag}</b><small>${e.short}</small></span></button>`).join('')}
choices.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(b.dataset.id)});
function select(id){
  selected=id;$('tagpill').firstElementChild.textContent=byId[id].tag;$('tagpill').setAttribute('aria-label',byId[id].tag+', open details');
  document.querySelectorAll('#choices button,#art button').forEach(b=>{const on=b.dataset.id===id;b.setAttribute('aria-pressed',on);const i=b.querySelector('img');if(i&&thumbs[b.dataset.id])i.src=thumbs[b.dataset.id][+on]});
  scene3d&&scene3d.paint();if(view==='flow')drawFlow();callout();
}
let seq=0;
function setView(v){
  if(v===view&&!visual.classList.contains('moving'))return;
  const from=view,id=++seq;view=v;visual.dataset.view=v;$('play').classList.remove('on');
  document.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.layer===v));
  if(scene3d){scene3d.stop();const land=()=>{if(id===seq){visual.classList.remove('moving');callout()}};
    if(v==='plant'&&(from==='drawing'||scene3d.p<1)){if(from==='drawing')scene3d.p=0;visual.classList.add('moving');scene3d.to(1,1700,land)}
    else if(v==='drawing'&&from==='plant'){visual.classList.add('moving');scene3d.to(0,1200,land)}
    else{visual.classList.remove('moving');scene3d.p=v==='drawing'?0:1}}
  if(v==='flow')drawFlow();callout();
}
document.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>setView(b.dataset.layer));
function replay(){
  if(!scene3d)return;const id=++seq;view='plant';visual.dataset.view='plant';document.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.layer==='plant'));
  scene3d.stop();scene3d.reset();scene3d.p=0;visual.classList.add('moving');$('play').classList.add('on');
  setTimeout(()=>{if(id===seq)scene3d.to(1,2600,()=>{if(id===seq){visual.classList.remove('moving');$('play').classList.remove('on');callout()}})},reduced?0:650);
}
$('play').onclick=()=>{if($('play').classList.contains('on')){seq++;scene3d.stop();scene3d.p=1;visual.classList.remove('moving');$('play').classList.remove('on')}else replay()};
$('reset').onclick=()=>{select('BRK1');scene3d&&scene3d.reset();if(scene3d)setView('plant')};
$('tagpill').onclick=()=>openCard(selected);
document.addEventListener('click',e=>{const m=$('more');if(m.open&&!m.contains(e.target)&&!visual.contains(e.target))m.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('more').open=false});
function sizeArt(){const s=artSize();art.style.width=s.w+'px';if(view==='flow')drawFlow();callout()}
new ResizeObserver(sizeArt).observe(visual);

/* ---------- Detail card ---------- */
const card=$('card');
function tab(k){['spec','link'].forEach(n=>{$('t-'+n).setAttribute('aria-selected',n===k);$('t-'+n).tabIndex=n===k?0:-1;$('p-'+n).hidden=n!==k})}
$('t-spec').onclick=()=>tab('spec');$('t-link').onclick=()=>tab('link');
document.querySelector('.tabs').addEventListener('keydown',e=>{if(/Arrow/.test(e.key)){const k=$('p-spec').hidden?'spec':'link';tab(k);$('t-'+k).focus()}});
function openCard(id){
  const e=byId[id],t=tagOf(id),links=LINKS.filter(l=>l.a===id||l.b===id);
  $('c-title').textContent=e.tag;$('c-type').textContent=e.type;$('c-img').hidden=!thumbs[id];if(thumbs[id])$('c-img').src=thumbs[id][1];
  const cx=id==='T1'?S.sx(e.x)-20:S.sx(e.x),cy=id==='T1'?S.ROW+72:S.ROW-10,vw=id==='T1'?560:460,vh=vw*127/394;
  $('c-crop').innerHTML=S.svg('preserveAspectRatio="xMidYMid slice" aria-hidden="true"',`${cx-vw/2} ${cy-vh/2} ${vw} ${vh}`).replace('</g></svg>',`<rect x="${t.x-t.w/2}" y="${t.y-t.h/2}" width="${t.w}" height="${t.h}" fill="#c8f05f" fill-opacity=".42" stroke="#5f7c17"/></g></svg>`);
  $('p-spec').innerHTML=e.specs.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');$('c-count').textContent=links.length;
  $('p-link').innerHTML=links.map(l=>{const o=byId[l.a===id?l.b:l.a];return `<button type="button" data-id="${o.id}"><span>${o.tag}<br><small>${o.type}</small></span><small>${l.label}</small></button>`}).join('');
  tab('spec');if(!card.open)card.showModal();
}
$('p-link').addEventListener('click',e=>{const b=e.target.closest('button');if(b){select(b.dataset.id);openCard(b.dataset.id)}});
$('c-close').onclick=()=>card.close();card.addEventListener('click',e=>{if(e.target===card)card.close()});
$('c-view').onclick=()=>{card.close();setView('drawing')};

/* ---------- Checked list ---------- */
const page=$('page'),sheet=$('sheet'),rows=$('rows'),marks=$('marks'),link=$('link');
let step=1,cable=1250,cur=null,seen=new Set(TAGS.map(t=>t.id)),scan=0;
$('pageart').innerHTML=S.svg('aria-hidden="true"');
marks.innerHTML=TAGS.map(t=>`<button type="button" tabindex="-1" data-id="${t.id}" class="seen" aria-label="${t.tag}" style="left:${(t.x-t.w/2)/S.W*100}%;top:${(t.y-t.h/2)/S.H*100}%;width:${t.w/S.W*100}%;height:${t.h/S.H*100}%"></button>`).join('');
const checks=()=>S.check(cable);
const status=t=>{const c=checks()[t.id];return step===1?t.kind:c?(c.ok?'Pass':'Needs review'):step===3?'Listed':'Not checked'};
function drawRows(fresh){
  const y=rows.scrollTop;
  rows.innerHTML=TAGS.map(t=>seen.has(t.id)?`<button type="button" data-id="${t.id}" class="${t.id===cur?'current ':''}${step>1&&checks()[t.id]&&!checks()[t.id].ok?'flag ':''}${fresh===t.id?'fresh':''}"${t.id===cur?' aria-current="true"':''}><strong>${t.tag}${step>1&&checks()[t.id]?' · '+checks()[t.id].rating:''}</strong><span>${status(t)}</span></button>`:'<button type="button" class="ghost" tabindex="-1" aria-hidden="true"><strong></strong><span></span></button>').join('');
  rows.scrollTop=y;marks.querySelectorAll('button').forEach(b=>{b.classList.toggle('seen',seen.has(b.dataset.id));b.classList.toggle('current',b.dataset.id===cur);b.classList.toggle('fresh',!!scan&&seen.has(b.dataset.id))});
}
function head(){
  const c=checks().C1,need=Math.round(c.need);
  const h={1:[`${seen.size} tags read`,'Select a tag to see it on the drawing.'],2:c.ok?['All ratings pass',`C1 now carries ${need} A within its rating.`]:['C1 is undersized',`Full load is ${need} A. The cable is rated ${cable} A.`],3:[`${TAGS.length} tags in this export`,c.ok?'Includes your correction.':'Includes the undersized cable.']}[step];
  $('subtitle').innerHTML=`<b>${h[0]}</b><small>${h[1]}</small>`;
}
function foot(){
  const n=$('next'),need=checks().C1.need;n.className='next'+(step===3?' two':'');
  if(step===1)n.innerHTML='<button class="btn" type="button" data-go="2">Check the ratings</button>';
  else if(step===2)n.innerHTML=checks().C1.ok?'<button class="btn" type="button" data-go="3">Export the list</button>':`<label for="amps">Enter a C1 rating of ${need} A or more.</label><div class="in"><input id="amps" type="number" inputmode="numeric" min="1" value="${cable}"><span>A</span></div><button class="btn" type="button" data-save>Save rating</button>`;
  else n.innerHTML='<button class="btn" type="button" data-dl="csv">Download CSV</button><button class="btn alt" type="button" data-dl="json">Download JSON</button>';
}
function zoom(id){
  if(!id){page.style.transform='';sheet.classList.remove('zoomed');return}
  const t=tagOf(id),k=3.1,w=page.offsetWidth,h=page.offsetHeight,x=t.x/S.W*w,y=t.y/S.H*h;
  page.style.transform=`translate(${sheet.clientWidth*.42-page.offsetLeft-x*k}px,${sheet.clientHeight*.56-page.offsetTop-y*k}px) scale(${k})`;sheet.classList.add('zoomed');
}
function wire(){
  const work=$('work'),r0=work.getBoundingClientRect(),row=rows.querySelector('.current'),mk=marks.querySelector('.current');
  if(step!==1||scan||!row||!mk||sheet.classList.contains('zoomed')){link.classList.remove('on');return}
  const a=mk.getBoundingClientRect(),b=row.getBoundingClientRect(),rr=rows.getBoundingClientRect(),by=b.top+b.height/2;
  if(by<rr.top||by>rr.bottom){link.classList.remove('on');return}
  const t=tagOf(cur),ro=link.querySelector('.readout'),im=ro.querySelector('img');ro.querySelector('strong').textContent=t.tag;im.hidden=!thumbs[cur];if(thumbs[cur])im.src=thumbs[cur][1];ro.style.paddingLeft=thumbs[cur]?'':'12px';
  const w=ro.offsetWidth,h=38,ax=a.left+a.width/2-r0.left,ay=a.top-r0.top,sw=sheet.clientWidth,x=clamp(ax-w/2,8,sw-w-8),y=Math.max(8,ay-h-26);ro.style.transform=`translate(${x}px,${y}px)`;
  const bx=b.left-r0.left,yb=by-r0.top,yc=y+h/2,narrow=sheet.offsetWidth>=work.offsetWidth-2;
  const d=narrow?`M${ax} ${ay}V${y+h}M${x} ${yc}H18Q8 ${yc} 8 ${yc+10}V${yb}`:`M${ax} ${ay}V${y+h}M${x+w} ${yc}C${x+w+(bx-x-w)*.55} ${yc} ${bx-(bx-x-w)*.4} ${yb} ${bx} ${yb}`;
  link.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));const [c1,c2]=link.querySelectorAll('circle');c1.setAttribute('cx',ax);c1.setAttribute('cy',ay);c2.setAttribute('cx',narrow?8:bx);c2.setAttribute('cy',yb);link.classList.add('on');
}
function reveal(id){const b=rows.querySelector(`[data-id="${id}"]`);if(b){const t=b.offsetTop-rows.offsetTop;if(t<rows.scrollTop||t+b.offsetHeight>rows.scrollTop+rows.clientHeight)rows.scrollTop=t-rows.clientHeight/2+18}}
function choose(id,z){cur=id;drawRows();id&&reveal(id);zoom(z?id:null);wire()}
function go(k){
  endScan();step=k;$('replay').hidden=k!==1;document.querySelectorAll('#steps button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.k===k));
  head();foot();k===1?choose('BRK1'):k===2?choose('C1',true):(choose(null),rows.scrollTop=0);
}
function endScan(){if(scan)cancelAnimationFrame(scan);scan=0;$('beam').style.opacity=0;seen=new Set(TAGS.map(t=>t.id))}
function runScan(){
  go(1);if(reduced)return;seen=new Set();cur=null;const t0=performance.now(),beam=$('beam'),w=page.clientWidth;scan=1;drawRows();rows.scrollTop=0;wire();
  const f=now=>{const k=clamp((now-t0)/2800),x=k*S.W;beam.style.opacity=k<1?1:0;beam.style.transform=`translateX(${k*w}px)`;
    let hit;TAGS.forEach(t=>{if(!seen.has(t.id)&&t.x<x){seen.add(t.id);hit=t.id}});if(hit){drawRows(hit);head()}
    if(k<1)scan=requestAnimationFrame(f);else{endScan();head();choose('BRK1')}};
  head();scan=requestAnimationFrame(f);
}
$('steps').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.k)});$('replay').onclick=runScan;$('fit').onclick=()=>zoom(null);
rows.addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b&&!scan)choose(b.dataset.id,step===2)});
marks.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!scan)choose(b.dataset.id,step===2)});
rows.addEventListener('scroll',wire,{passive:true});new ResizeObserver(()=>{if(sheet.classList.contains('zoomed'))zoom(cur);wire()}).observe($('work'));
function save(){const i=$('amps'),v=Math.round(+i.value),need=checks().C1.need;if(!(v>=need&&v<=5000)){i.parentElement.classList.add('bad');i.setAttribute('aria-invalid','true');document.querySelector('.next label').textContent=v>5000?'Enter 5000 A or less.':`That is still below ${need} A.`;i.focus();return}
  cable=v;head();foot();choose('C1',true)}
$('next').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='amps')save()});
$('next').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go)go(+b.dataset.go);else if('save' in b.dataset)save();else if(b.dataset.dl){
  const c=checks(),data=TAGS.map(t=>({tag:t.tag,type:byId[t.id]?byId[t.id].type:t.kind,sheet:'E101',rating:c[t.id]?c[t.id].rating:'',required_A:c[t.id]?Math.round(c[t.id].need):'',result:c[t.id]?(c[t.id].ok?'Pass':'Needs review'):''}));
  const out=b.dataset.dl==='json'?JSON.stringify(data,null,2):[Object.keys(data[0]),...data.map(Object.values)].map(r=>r.map(v=>/[",\n]/.test(v)?`"${String(v).replace(/"/g,'""')}"`:v).join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([out],{type:b.dataset.dl==='json'?'application/json':'text/csv'}));a.download='voltworks-E101.'+b.dataset.dl;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e3)}});

/* ---------- Questions ---------- */
document.querySelectorAll('.q button').forEach(b=>b.onclick=()=>{const open=b.getAttribute('aria-expanded')==='true';document.querySelectorAll('.q button').forEach(o=>o.setAttribute('aria-expanded',o===b&&!open))});

/* ---------- Start ---------- */
try{if(T&&window.VWBay)scene3d=make3D()}catch(e){console.warn('3D unavailable, showing the drawing instead.',e);scene3d=null}
buildChoices();sizeArt();select(selected);go(1);
if(!scene3d){const l=$('loading');l&&l.remove();document.querySelector('[data-layer=plant]').hidden=true;$('play').hidden=true;setView('drawing')}
else if(!reduced)replay();
let ran=false;new IntersectionObserver(([e],o)=>{if(e.isIntersecting&&!ran){ran=true;o.disconnect();runScan()}},{threshold:.45}).observe($('work'));
document.fonts&&document.fonts.ready.then(()=>{callout();wire()});
})();
