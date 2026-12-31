// VoltWorks authored substation equipment library. Clean-room original. Vendored locally, no CDN.
(function(){
'use strict';
// VoltWorks authored substation equipment library. Clean-room original.
// World unit = 1 metre. Every builder returns a THREE.Group whose origin is
// ground centre, with userData {tag,type,dimensionsM,rating,access,clearanceM,parts[]}.
const TAG_DB = [
  {tag:'GRID',type:'gantry',name:'Grid infeed gantry',rating:'11 kV incoming',dims:[9,7.2,1.2],access:'2.5 m bay access',clearance:2.5,sld:'gantry'},
  {tag:'ISO1',type:'isolator',name:'Line isolator',rating:'11 kV · 630 A',dims:[2.4,3.1,0.9],access:'1.5 m operating side',clearance:1.5,sld:'isolator'},
  {tag:'ES1',type:'earthSwitch',name:'Line earth switch',rating:'11 kV · 25 kA 1 s',dims:[1.8,2.6,0.8],access:'1.5 m operating side',clearance:1.5,sld:'earth'},
  {tag:'BRK',type:'breaker',name:'Vacuum circuit breaker',rating:'11 kV · 630 A · 25 kA',dims:[2.6,3.4,1.4],access:'1.8 m front',clearance:1.8,sld:'breaker'},
  {tag:'CT1',type:'ct',name:'Current transformers',rating:'11 kV · 400/5 A',dims:[2.4,2.9,0.7],access:'1.2 m all round',clearance:1.2,sld:'ct'},
  {tag:'VT1',type:'vt',name:'Voltage transformers',rating:'11 kV / 110 V',dims:[2.4,2.9,0.7],access:'1.2 m all round',clearance:1.2,sld:'vt'},
  {tag:'ARR1',type:'arrester',name:'Surge arresters',rating:'12 kV · 10 kA',dims:[2.4,2.7,0.6],access:'1.2 m all round',clearance:1.2,sld:'arrester'},
  {tag:'HVBUS',type:'busbar',name:'11 kV busbar bay',rating:'11 kV · 800 A',dims:[10,4.6,2.2],access:'2.0 m under-bus',clearance:2.0,sld:'bus'},
  {tag:'TX',type:'transformer',name:'Power transformer T1',rating:'1000 kVA · 11/0.415 kV · ONAN',dims:[3.6,3.4,2.2],access:'1.5 m + oil bund',clearance:1.5,sld:'transformer'},
  {tag:'NGR',type:'resistor',name:'Neutral earthing resistor',rating:'415 V · 400 A 10 s',dims:[1.2,1.6,0.9],access:'1.0 m front',clearance:1.0,sld:'resistor'},
  {tag:'LVSW',type:'switchgear',name:'LV switchgear lineup',rating:'415 V · 1600 A · 50 kA',dims:[7.2,2.2,1.0],access:'1.5 m front',clearance:1.5,sld:'switchgear'},
  {tag:'CAP',type:'capacitor',name:'Capacitor bank',rating:'415 V · 300 kvar',dims:[3.6,2.3,1.6],access:'1.2 m + fence gate',clearance:1.2,sld:'capacitor'},
  {tag:'MOTOR',type:'motor',name:'Motor starter load',rating:'415 V · 160 kW',dims:[2.2,1.5,1.1],access:'1.2 m coupling guard',clearance:1.2,sld:'motor'},
  {tag:'LOAD',type:'load',name:'Distribution load feeder',rating:'415 V · 630 A',dims:[2.0,1.9,0.9],access:'1.2 m front',clearance:1.2,sld:'load'},
  {tag:'BLDG',type:'building',name:'Control building',rating:'Protection + SCADA',dims:[10,3.4,5],access:'1.5 m perimeter',clearance:1.5,sld:'building'},
  {tag:'BATT',type:'battery',name:'Battery + charger container',rating:'110 V DC',dims:[3.0,2.4,1.6],access:'1.0 m front',clearance:1.0,sld:'battery'},
  {tag:'HVAC',type:'hvac',name:'HVAC condensers',rating:'2 × 7 kW cooling',dims:[2.4,1.2,0.9],access:'0.8 m service',clearance:0.8,sld:'hvac'},
  {tag:'MAST1',type:'mast',name:'Lighting + lightning mast',rating:'12 m galvanised',dims:[0.6,12,0.6],access:'2.0 m base',clearance:2.0,sld:'mast'},
  {tag:'SPARE',type:'spareBay',name:'Spare feeder bay',rating:'11 kV · future feeder',dims:[2.6,3.0,1.0],access:'1.5 m operating side',clearance:1.5,sld:'isolator'},
  {tag:'FP1',type:'feederPillar',name:'Feeder pillar FP1',rating:'415 V · 400 A',dims:[1.1,1.5,0.6],access:'1.0 m front',clearance:1.0,sld:'load'},
  {tag:'DRUM1',type:'cableDrum',name:'Cable drum store',rating:'XLPE spare cable',dims:[3.2,1.9,1.6],access:'1.2 m forklift side',clearance:1.2,sld:'load'},
  {tag:'SHED',type:'toolshed',name:'Maintenance toolshed',rating:'Tools + spares',dims:[3.4,2.5,2.2],access:'1.2 m door side',clearance:1.2,sld:'building'},
  {tag:'PROT1',type:'feederPillar',name:'Protection relay kiosk',rating:'11 kV feeder protection · IEC 61850',dims:[1.4,1.7,0.7],access:'1.0 m front',clearance:1.0,sld:'load'},
  {tag:'MET1',type:'feederPillar',name:'Metering cubicle',rating:'400/5 A CT · 110 V VT',dims:[1.2,1.6,0.6],access:'1.0 m front',clearance:1.0,sld:'load'},
  {tag:'JB1',type:'feederPillar',name:'HV cable junction box',rating:'11 kV XLPE · CBL-HV-01',dims:[0.9,1.1,0.5],access:'0.9 m front',clearance:0.9,sld:'load'},
  {tag:'JB2',type:'feederPillar',name:'LV cable junction box',rating:'415 V · CBL-LV-04',dims:[0.9,1.1,0.5],access:'0.9 m front',clearance:0.9,sld:'load'},
  {tag:'AUX1',type:'battery',name:'Auxiliary supply cabinet',rating:'230 V AC + 110 V DC',dims:[1.6,1.8,0.8],access:'1.0 m front',clearance:1.0,sld:'battery'},
  {tag:'EARTH1',type:'feederPillar',name:'Earth grid test point',rating:'Earth grid · <1 ohm target',dims:[0.7,0.9,0.5],access:'0.8 m all round',clearance:0.8,sld:'earth'},
  {tag:'FDR2',type:'feederPillar',name:'Feeder pillar F2',rating:'415 V · 250 A · F2',dims:[1.1,1.5,0.6],access:'1.0 m front',clearance:1.0,sld:'load'},
  {tag:'FDR3',type:'feederPillar',name:'Feeder pillar F3',rating:'415 V · 250 A · F3',dims:[1.1,1.5,0.6],access:'1.0 m front',clearance:1.0,sld:'load'},
];
const ASSET_MANIFEST={format:'glTF-equivalent authored builders',unit:'metre',version:'2026.12.17',assets:TAG_DB.map(t=>({tag:t.tag,type:t.type,dimsM:t.dims,rating:t.rating,sld:t.sld,lod:['near:fasteners/labels','mid:equipment','far:envelope/chips']}))};
const tagById = Object.fromEntries(TAG_DB.map(t=>[t.tag,t]));

function createMaterials(THREE){
  const M=(c,r=0.65,m=0.05,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
  /* Procedural canvas textures: clean-room, deterministic, no external assets.
     Each map bakes its base colour; material colour stays near-white so the
     map reads true under ACES tone mapping. */
  const texCache={};
  function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
  function makeTex(kind,base,seed,rep){
    const key=kind+base; if(texCache[key])return texCache[key];
    if(typeof document==='undefined')return null;
    const cv=document.createElement('canvas');cv.width=cv.height=256;
    const g=cv.getContext('2d');const R=rng(seed);
    g.fillStyle=base;g.fillRect(0,0,256,256);
    const speck=(n,cols,rMin,rMax,aMax)=>{for(let i=0;i<n;i++){g.globalAlpha=.12+R()*aMax;
      g.fillStyle=cols[(R()*cols.length)|0];const r=rMin+R()*(rMax-rMin);
      g.beginPath();g.ellipse(R()*256,R()*256,r,r*(.55+R()*.7),R()*3.2,0,6.3);g.fill();}g.globalAlpha=1;};
    const streaks=(n,col,aMax,wMax)=>{for(let i=0;i<n;i++){const x=R()*256,y=R()*160,l=30+R()*110;
      const gr=g.createLinearGradient(0,y,0,y+l);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');
      g.globalAlpha=.05+R()*aMax;g.fillStyle=gr;g.fillRect(x,y,1+R()*wMax,l);}g.globalAlpha=1;};
    if(kind==='gravel'){speck(2600,['#8a7a5c','#a08e6e','#6f6049','#b3a37f','#7d6c52','#97876a'],1.2,4.2,.5);
      speck(500,['#5d5140','#c2b294'],.8,2,.45);}
    else if(kind==='concrete'){speck(1500,['#a49c8c','#c4bda9','#8f8878','#b8b2a4'],.7,2.6,.4);
      g.globalAlpha=.16;g.strokeStyle='#6e685c';g.lineWidth=2;
      g.beginPath();g.moveTo(0,128);g.lineTo(256,128);g.moveTo(128,0);g.lineTo(128,256);g.stroke();g.globalAlpha=1;
      streaks(14,'#5d574c',.16,5);}
    else if(kind==='asphalt'){speck(3200,['#2e3236','#4a4f54','#5c6165','#23272b'],.6,2,.5);
      g.globalAlpha=.35;g.strokeStyle='#1c1f22';g.lineWidth=1.4;
      for(let i=0;i<5;i++){g.beginPath();let x=R()*256,y=R()*256;g.moveTo(x,y);
        for(let j=0;j<6;j++){x+=(R()-.5)*70;y+=(R()-.5)*70;g.lineTo(x,y);}g.stroke();}g.globalAlpha=1;}
    else if(kind==='galv'){ /* hot-dip spangle: overlapping pale crystal polygons */
      for(let i=0;i<340;i++){g.globalAlpha=.1+R()*.22;
        g.fillStyle=['#aeb6ba','#8b959b','#c3c9cc','#7e888e'][(R()*4)|0];
        const x=R()*256,y=R()*256,r=5+R()*15;g.beginPath();
        for(let j=0;j<6;j++){const a=j/6*6.28+R();const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;j?g.lineTo(px,py):g.moveTo(px,py);}
        g.closePath();g.fill();}g.globalAlpha=1;streaks(10,'#5d666c',.14,3);}
    else if(kind==='paint'){speck(1900,['rgba(255,255,255,.5)','rgba(0,0,0,.45)'],.5,1.5,.14);
      streaks(18,'#3a332a',.13,4);streaks(8,'#7a4b32',.12,2.5);
      g.globalAlpha=.1;g.fillStyle='#2e2a22';g.fillRect(0,232,256,24);g.globalAlpha=1; /* dust skirt */}
    else if(kind==='porcelain'){speck(700,['rgba(255,255,255,.55)','rgba(0,0,0,.4)'],.5,1.6,.12);
      streaks(22,'#4a3a2e',.16,3);}
    else if(kind==='rust'){speck(1700,['#8a5a38','#5f3d26','#a06a3e','#4a2f1e'],1,5,.55);streaks(16,'#4a2f1e',.25,4);}
    else if(kind==='dust'){speck(1200,['#d8d2c2','#b8b09c','#e8e4da'],.6,2.4,.3);streaks(12,'#8a8272',.14,4);}
    const t=new THREE.CanvasTexture(cv);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep||2,rep||2);
    if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=4;texCache[key]=t;return t;
  }
  function dataTex(kind,seed,rep,mode){
    const key='pbr'+mode+kind+seed;if(texCache[key])return texCache[key];
    if(typeof document==='undefined')return null;
    const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');const R=rng(seed*17+mode.length);
    const img=g.createImageData(256,256);
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){
      const n=Math.sin(x*.31+seed)*Math.cos(y*.27-seed)*.5+(R()-.5);
      const grain=(kind==='gravel'||kind==='asphalt')?R()*.9:(kind==='galv'?Math.sin((x+y)*.18)*.35:R()*.35);
      let r=128,gg=128,b=255;
      if(mode==='normal'){r=128+(n+grain)*42;gg=128+(Math.cos(x*.23)*Math.sin(y*.29)+grain)*42;b=235-Math.abs(grain)*28;}
      else if(mode==='rough'){const v=kind==='porcelain'?72+Math.abs(n)*45:kind==='galv'?118+Math.abs(n)*55:185+Math.abs(n)*58;r=gg=b=v;}
      else if(mode==='metal'){const v=kind==='galv'?218:kind==='paint'?42:8;r=gg=b=v+(R()-.5)*18;}
      else if(mode==='ao'){const v=218-Math.abs(n+grain)*42;r=gg=b=v;}
      const i=(y*256+x)*4;img.data[i]=Math.max(0,Math.min(255,r));img.data[i+1]=Math.max(0,Math.min(255,gg));img.data[i+2]=Math.max(0,Math.min(255,b));img.data[i+3]=255;
    }
    g.putImageData(img,0,0);
    const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep||2,rep||2);t.anisotropy=8;texCache[key]=t;return t;
  }
  const T=(kind,base,seed,rep)=>{const map=makeTex(kind,base,seed,rep);if(!map)return{};
    return{map,normalMap:dataTex(kind,seed,rep,'normal'),normalScale:new THREE.Vector2(kind==='porcelain'?.18:.42,kind==='porcelain'?.18:.42),
      roughnessMap:dataTex(kind,seed,rep,'rough'),metalnessMap:dataTex(kind,seed,rep,'metal'),aoMap:dataTex(kind,seed,rep,'ao'),aoMapIntensity:.72};};
  const W=0xffffff;
  return {
    galv:M(W,.48,.72,T('galv','#9aa3a8',11)), galvDark:M(W,.55,.65,T('galv','#6f7a80',12)), steel:M(W,.45,.75,T('galv','#59636a',13)),
    paintGreen:M(W,.58,.18,T('paint','#4d6258',21)), paintGrey:M(W,.6,.15,T('paint','#8b9296',22)), paintBlue:M(W,.55,.2,T('paint','#31566b',23)),
    porcelain:M(W,.32,.02,T('porcelain','#6e4a3a',31)), porcelainGrey:M(W,.35,.02,T('porcelain','#9b968d',32)), polymer:M(W,.5,.02,T('porcelain','#7d2f28',33)),
    copper:M(0xb87333,.34,.9), aluminium:M(0xc8ccd0,.3,.9), brass:M(0xb08d3e,.35,.85),
    concrete:M(W,.92,0,T('concrete','#b8b2a4',41)), concreteDark:M(W,.95,0,T('concrete','#8f8a7e',42)), gravel:M(W,1,0,T('gravel','#a79c88',43,3)),
    asphalt:M(W,.96,0,T('asphalt','#3c4145',44,3)), white:M(W,.7,0,T('dust','#f2efe6',45)), black:M(0x1d2124,.7,.1),
    red:M(W,.55,.1,T('paint','#b3392e',51)), yellow:M(W,.55,.1,T('paint','#e3a008',52)), lime:M(0xa6c93c,.5,.05),
    cyan:M(0x19b8c9,.4,.05,{emissive:0x0a5a66,emissiveIntensity:.55}),
    glass:M(0x9fc6cf,.15,.1,{transparent:true,opacity:.55}),
    rust:M(W,.9,.05,T('rust','#7a4b32',61)), oil:M(0x2c2a24,.35,.2),
    dust:M(0x9a8f78,.95,0,{transparent:true,opacity:.5}),
    _makeTex:makeTex,
  };
}

function createBuilders(THREE, mat){
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  function part(g,name,mesh){mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);(g.userData.parts??=[]).push(name);return mesh;}
  const geoCache=new Map();
  function boxGeo(w,h,d){const k='b'+w+','+h+','+d;if(!geoCache.has(k))geoCache.set(k,new THREE.BoxGeometry(w,h,d));return geoCache.get(k);}
  function cylGeo(rt,rb,h,seg){const k='c'+rt+','+rb+','+h+','+seg;if(!geoCache.has(k))geoCache.set(k,new THREE.CylinderGeometry(rt,rb,h,seg));return geoCache.get(k);}
  function box(g,name,w,h,d,m,x=0,y=h/2,z=0,ry=0){const q=new THREE.Mesh(boxGeo(w,h,d),m);q.position.set(x,y,z);q.rotation.y=ry;return part(g,name,q);}
  function cyl(g,name,rt,rb,h,m,x=0,y=h/2,z=0,seg=20,rx=0,rz=0){const q=new THREE.Mesh(cylGeo(rt,rb,h,seg),m);q.position.set(x,y,z);q.rotation.x=rx;q.rotation.z=rz;return part(g,name,q);}
  function beam(g,name,a,b,r,m){const d=V3(...b).sub(V3(...a)),len=d.length();const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,10),m);q.position.copy(V3(...a)).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());return part(g,name,q);}
  function tube(g,name,pts,r,m){const curve=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)));const q=new THREE.Mesh(new THREE.TubeGeometry(curve,32,r,8),m);return part(g,name,q);}
  function conductor(g,name,a,b,sag=.35,r=.022){const mid=[(a[0]+b[0])/2,Math.min(a[1],b[1])-sag,(a[2]+b[2])/2];return tube(g,name,[a,mid,b],r,mat.aluminium);}
  // Porcelain post/bushing: tapered core + stacked sheds (discs), metal caps, terminal stud.
  function insulator(g,name,x,y,z,h=.9,r=.09,m=mat.porcelain,sheds=7){
    cyl(g,name+' core',r*.55,r*.8,h,m,x,y+h/2,z,16);
    for(let i=0;i<sheds;i++){const t=i/(sheds-1||1);cyl(g,name+' shed '+(i+1),r*(1.25-t*.35),r*(1.05-t*.3),.035,m,x,y+.06+t*(h-.12),z,18);}
    cyl(g,name+' base flange',r*1.25,r*1.35,.06,mat.galvDark,x,y+.03,z,18);
    cyl(g,name+' top cap',r*.75,r*.85,.07,mat.galvDark,x,y+h+.02,z,16);
    cyl(g,name+' terminal stud',.018,.018,.16,mat.copper,x,y+h+.12,z,10);
    box(g,name+' terminal palm',.16,.025,.07,mat.copper,x,y+h+.19,z);
  }
  function plinth(g,w,d,h=.18){box(g,'concrete plinth',w,h,d,mat.concrete,0,h/2,0);box(g,'plinth chamfer strip',w+.06,.04,d+.06,mat.concreteDark,0,.02,0);}
  function earthLead(g,x,z,h=1.1){tube(g,'earth lead',[[x,h,z],[x+.12,h*.55,z+.08],[x+.18,.05,z+.15]],.016,mat.copper);box(g,'earth pit cover',.42,.05,.42,mat.concreteDark,x+.25,.025,z+.2);}
  function nameplate(g,x,y,z,w=.42,text='RATING',sub=null){labelPlate(g,'rating nameplate',text,x,y,z,w,'#e9e6da','#20242b',sub);}

  /* ---- detail helpers: bolts (instanced), flanges, hinges, glands, labels ---- */
  function bolts(g,name,pts,r=.022,h=.05,m=mat.steel,axis='y'){
    if(!pts.length)return;
    const geo=cylGeo(r,r,h,6);
    const inst=new THREE.InstancedMesh(geo,m,pts.length);
    const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(axis==='z'?Math.PI/2:axis==='x'?0:0,0,axis==='x'?Math.PI/2:0);
    Q.setFromEuler(E);
    pts.forEach((p,i)=>{M4.compose(V3(p[0],p[1],p[2]),Q,V3(1,1,1));inst.setMatrixAt(i,M4);});
    inst.instanceMatrix.needsUpdate=true;
    return part(g,name+' x'+pts.length,inst);
  }
  function boltRect(g,name,cx,cy,cz,w,d,nx=4,nz=3){
    const pts=[];for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      if(i>0&&i<nx-1&&j>0&&j<nz-1)continue;
      pts.push([cx-w/2+w*i/(nx-1),cy,cz-d/2+d*j/(nz-1)]);}
    return bolts(g,name,pts);
  }
  function boltCircle(g,name,cx,cy,cz,rad,n=8,axis='y'){
    const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;
      pts.push(axis==='z'?[cx+Math.cos(a)*rad,cy+Math.sin(a)*rad,cz]:[cx+Math.cos(a)*rad,cy,cz+Math.sin(a)*rad]);}
    return bolts(g,name,pts,.018,.045,mat.steel,axis);
  }
  function hingeLatch(g,x,y,z,hh=1.1){
    box(g,'door hinge',.05,.14,.04,mat.galvDark,x,y+hh/2-.18,z);
    box(g,'door hinge',.05,.14,.04,mat.galvDark,x,y-hh/2+.18,z);
    box(g,'door latch plate',.07,.16,.03,mat.steel,x+.0,y,z+.01);
    cyl(g,'latch handle',.016,.016,.2,mat.black,x,y,z+.06,8,0,.5);
  }
  function cableGland(g,x,y,z,n=3,spread=.16){
    for(let i=0;i<n;i++){const gx=x+(i-(n-1)/2)*spread;
      cyl(g,'cable gland',.035,.045,.09,mat.brass,gx,y,z,10);
      tube(g,'gland cable tail',[[gx,y-.04,z],[gx+.03,y-.3,z+.1],[gx+.08,.04,z+.28]],.026,mat.black);}
  }
  const labelCache={};
  function labelTex(text,bg,fg,sub){
    const key=text+bg+(sub||'');if(labelCache[key])return labelCache[key];
    if(typeof document==='undefined')return null;
    const cv=document.createElement('canvas');cv.width=256;cv.height=sub?128:96;
    const c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,256,cv.height);
    c.strokeStyle=fg;c.lineWidth=6;c.strokeRect(4,4,248,cv.height-8);
    c.fillStyle=fg;c.textAlign='center';c.font='800 44px system-ui,sans-serif';
    c.fillText(text,128,sub?56:62);
    if(sub){c.font='600 30px system-ui,sans-serif';c.fillText(sub,128,100);}
    const t=new THREE.CanvasTexture(cv);
    if(THREE.SRGBColorSpace!==undefined)t.colorSpace=THREE.SRGBColorSpace;
    labelCache[key]=t;return t;
  }
  function labelPlate(g,name,text,x,y,z,w=.5,bg='#f4f3ec',fg='#20242b',sub=null,ry=0){
    const h=sub?w*.5:w*.375;
    const tex=labelTex(text,bg,fg,sub);
    const m=tex?new THREE.MeshStandardMaterial({map:tex,roughness:.6}):mat.white;
    const q=new THREE.Mesh(boxGeo(w,h,.018),m);q.position.set(x,y,z);q.rotation.y=ry;
    return part(g,name,q);
  }
  function phaseLabels(g,x,y,z,spread=.85,ry=0){
    [['R','#b3392e'],['Y','#e3a008'],['B','#2456a6']].forEach((p,i)=>{
      labelPlate(g,'phase label '+p[0],p[0],x+(i-1)*spread,y,z,.2,p[1],'#ffffff',null,ry);});
  }
  function warnSign(g,x,y,z,text='11 kV',ry=0){
    labelPlate(g,'warning sign',text,x,y,z,.46,'#ffb224','#20242b','DANGER',ry);
    box(g,'warning sign post',.04,.5,.04,mat.galvDark,x,y-.42,z-.03);
  }
  function weatherStreaks(g,x,y,z,w,n=4,seed=7){
    let s=seed*997+13;const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
    for(let i=0;i<n;i++){const sx=x+(R()-.5)*w,sy=y-R()*.5,len=.35+R()*.7;
      const q=new THREE.Mesh(boxGeo(.05+R()*.09,len,.006),
        new THREE.MeshStandardMaterial({color:i%3?0x6e5138:0x8a7a5c,roughness:.95,transparent:true,opacity:.34}));
      q.position.set(sx,sy-len/2,z);q.castShadow=false;part(g,'weather streak',q);}
  }
  function dustSkirt(g,w,d,y=.32){
    box(g,'dust skirt front',w,y,.012,mat.dust,0,y/2+.14,d/2+.008);
    box(g,'dust skirt back',w,y,.012,mat.dust,0,y/2+.14,-d/2-.008);
  }
  function finish(g,tag){const t=tagById[tag];g.name=tag;Object.assign(g.userData,{tag,type:t.type,name:t.name,rating:t.rating,dimensionsM:t.dims,access:t.access,clearanceM:t.clearance,sldSymbol:t.sld});return g;}

  function transformer(){
    const g=new THREE.Group();plinth(g,4.4,3.0,.2);
    box(g,'oil bund wall front',4.6,.45,.14,mat.concrete,0,.225,1.55);box(g,'oil bund wall back',4.6,.45,.14,mat.concrete,0,.225,-1.55);
    box(g,'oil bund wall left',.14,.45,3.2,mat.concrete,-2.3,.225,0);box(g,'oil bund wall right',.14,.45,3.2,mat.concrete,2.3,.225,0);
    box(g,'bund gravel bed',4.4,.08,2.9,mat.gravel,0,.24,0);
    box(g,'main tank',2.5,1.75,1.35,mat.paintGreen,0,1.28,0);
    box(g,'tank lid',2.62,.1,1.47,mat.paintGrey,0,2.2,0);
    for(const sx of[-1,1])for(const sz of[-1,1]){cyl(g,'transport wheel',.17,.17,.09,mat.steel,sx*.95,.37,sz*.55,20,Math.PI/2);box(g,'lifting lug',.06,.24,.16,mat.galvDark,sx*1.18,2.32,sz*.55);}
    // Radiator banks both long sides: pressed fins + headers + fans
    for(const sz of[-1,1]){for(let i=0;i<9;i++)box(g,'radiator fin',.16,1.35,.5,mat.paintGreen,-1.05+i*.26,1.28,sz*1.02);
      cyl(g,'radiator top header',.055,.055,2.3,mat.paintGreen,0,1.98,sz*1.02,12,0,Math.PI/2);
      cyl(g,'radiator bottom header',.055,.055,2.3,mat.paintGreen,0,.58,sz*1.02,12,0,Math.PI/2);
      for(const fx of[-.65,.65]){cyl(g,'cooling fan cowl',.27,.27,.1,mat.galvDark,fx,.62,sz*1.32,24,Math.PI/2);for(let b=0;b<5;b++)box(g,'fan blade',.4,.07,.02,mat.steel,fx,.62,sz*1.38,b*Math.PI/5);}}
    // Conservator on support frame + Buchholz pipe + breather
    for(const sx of[-.7,.7])beam(g,'conservator support',[sx,2.25,-.45],[sx,2.95,-.45],.035,mat.galv);
    cyl(g,'conservator tank',.34,.34,1.9,mat.paintGreen,0,3.18,-.45,24,0,Math.PI/2);
    cyl(g,'conservator end cap',.36,.36,.06,mat.paintGrey,-.98,3.18,-.45,24,0,Math.PI/2);
    tube(g,'Buchholz relay pipe',[[.55,2.25,-.2],[.55,2.72,-.38],[.35,2.95,-.45]],.045,mat.paintGrey);
    box(g,'Buchholz relay',.2,.16,.16,mat.yellow,.55,2.62,-.34);
    tube(g,'breather pipe',[[.9,3.0,-.45],[1.15,2.5,-.45],[1.15,2.05,-.45]],.025,mat.galv);
    cyl(g,'silica gel breather',.11,.13,.34,mat.glass,1.15,1.85,-.45,16);cyl(g,'breather oil cup',.12,.1,.1,mat.paintGrey,1.15,1.64,-.45,16);
    // HV bushings (tall, brown sheds) + LV bushings (short, grey)
    [-.8,0,.8].forEach((x,i)=>insulator(g,'HV bushing '+(i+1),x,2.25,.32,.95,.105,mat.porcelain,9));
    [-.6,-.2,.2,.6].forEach((x,i)=>insulator(g,'LV bushing '+(i+1),x,2.25,-.05,.5,.075,mat.porcelainGrey,5));
    box(g,'tap changer cabinet',.55,1.15,.28,mat.paintGrey,1.42,1.15,.35);box(g,'tap changer door seam',.47,1.0,.02,mat.galvDark,1.42,1.15,.5);
    cyl(g,'oil level gauge',.07,.07,.04,mat.white,-1.28,1.75,.45,18,0,Math.PI/2);
    cyl(g,'drain valve',.035,.035,.22,mat.brass,-1.05,.55,.78,12,Math.PI/2);cyl(g,'sampling valve',.028,.028,.18,mat.brass,.95,.72,.78,12,Math.PI/2);
    nameplate(g,-.55,1.45,.69,.55,'T1','1000 kVA');earthLead(g,1.3,.75,1.0);
    boltRect(g,'tank lid bolts',0,2.27,0,2.45,1.3,7,4);
    boltCircle(g,'conservator flange bolts',-1.02,3.18,-.45,.3,10,'x');
    phaseLabels(g,0,2.02,.7,.8);warnSign(g,-1.85,1.15,1.72,'11 kV');
    hingeLatch(g,1.2,1.15,.52,1.0);cableGland(g,1.42,.52,.42,3,.14);
    weatherStreaks(g,0,2.1,.69,2.2,6,3);dustSkirt(g,2.52,1.37);
    tube(g,'earthing strap tank',[[1.28,1.6,.5],[1.45,.7,.62],[1.55,.06,.72]],.02,mat.copper);
    return finish(g,'TX');
  }

  function breaker(){
    const g=new THREE.Group();plinth(g,3.0,1.8);
    for(const sx of[-1.15,1.15])for(const sz of[-.55,.55])beam(g,'support frame leg',[sx,.18,sz],[sx*1.08,1.05,sz*1.1],.045,mat.galv);
    box(g,'support frame beam',2.7,.12,.14,mat.galv,0,1.08,.6);box(g,'support frame beam',2.7,.12,.14,mat.galv,0,1.08,-.6);
    [-.85,0,.85].forEach((x,i)=>{
      cyl(g,'breaker pole tank '+(i+1),.21,.23,.95,mat.paintGrey,x,1.62,0,22);
      insulator(g,'interrupter insulator '+(i+1),x,2.08,0,1.0,.1,mat.porcelainGrey,8);
      box(g,'pole terminal pad',.2,.04,.12,mat.copper,x,3.28,0);
      tube(g,'grading link',[[x,2.1,.22],[x+.15,1.65,.3],[x,1.2,.24]],.018,mat.copper);
    });
    box(g,'operating mechanism cabinet',1.15,1.25,.55,mat.paintBlue,0,.82,.78);
    box(g,'mechanism door',1.0,1.08,.025,mat.paintGrey,0,.82,1.07);cyl(g,'door handle',.025,.025,.22,mat.steel,.38,.85,1.12,10);
    box(g,'position indicator',.3,.14,.03,mat.white,0,1.18,1.09);box(g,'open flag',.12,.1,.035,mat.lime,-.07,1.18,1.1);
    nameplate(g,-.3,.62,1.09,.4,'BRK B1','25 kA');earthLead(g,1.35,.7,1.05);
    phaseLabels(g,0,1.32,1.1,.85);hingeLatch(g,-.46,.82,1.1,1.0);
    cableGland(g,.25,.24,1.0,4,.15);boltRect(g,'frame anchor bolts',0,.2,0,2.7,1.5,5,3);
    weatherStreaks(g,0,1.35,1.09,.9,4,5);warnSign(g,1.55,1.1,1.05,'11 kV');
    return finish(g,'BRK');
  }

  function isolator(tag='ISO1'){
    const g=new THREE.Group();plinth(g,2.8,1.3);
    box(g,'base channel',2.5,.14,.5,mat.galv,0,.95,0);
    for(const sx of[-1.1,1.1])beam(g,'support leg',[sx,.18,0],[sx,.95,0],.05,mat.galv);
    [-.85,0,.85].forEach((x,i)=>{
      insulator(g,'post insulator '+(i+1),x,1.02,-.22,.95,.085,mat.porcelain,7);
      insulator(g,'rotating post '+(i+1),x,1.02,.24,.95,.085,mat.porcelain,7);
      box(g,'fixed contact jaw',.1,.16,.3,mat.copper,x,2.12,-.22);
      const blade=box(g,'disconnector blade',.055,.05,1.05,mat.aluminium,x,2.32,.02);blade.rotation.x=-.5;
      box(g,'blade contact fingers',.09,.08,.18,mat.copper,x,2.16,-.2);
    });
    tube(g,'operating rod',[[0,1.0,.45],[0,.55,.75],[.45,.45,.8]],.025,mat.galvDark);
    box(g,'operating mechanism box',.5,.75,.35,mat.paintGrey,.72,.58,.8);cyl(g,'handwheel',.19,.19,.04,mat.red,.72,.72,1.0,24,Math.PI/2);
    earthLead(g,1.3,.5,.95);
    phaseLabels(g,0,.78,.28,.85);boltRect(g,'base anchor bolts',0,.2,0,2.5,1.0,5,3);
    labelPlate(g,'isolator tag',tag,.72,1.02,1.0,.34,'#20242b','#ffb224');
    weatherStreaks(g,.72,.85,.99,.4,3,9);
    return finish(g,tag);
  }

  function instrument(tag){ // CT / VT three-phase set
    const g=new THREE.Group();plinth(g,2.8,1.2);
    [-.85,0,.85].forEach((x,i)=>{
      box(g,'support stand',.12,1.0,.12,mat.galv,x,.68,0);box(g,'stand crossarm',.5,.08,.3,mat.galv,x,1.2,0);
      cyl(g,(tag==='CT1'?'CT tank ':'VT tank ')+(i+1),.24,.26,.62,mat.paintGrey,x,1.56,0,22);
      insulator(g,'primary bushing '+(i+1),x,1.87,0,.82,.09,mat.porcelain,7);
      box(g,'secondary terminal box',.34,.3,.16,mat.paintBlue,x,1.35,.3);
      cyl(g,'oil sight glass',.045,.045,.03,mat.glass,x+.16,1.68,.24,14,Math.PI/2);
    });
    tube(g,'secondary cable conduit',[[-.85,1.2,.38],[0,.5,.45],[.85,.25,.5]],.028,mat.galvDark);
    phaseLabels(g,0,1.02,.34,.85);cableGland(g,0,.32,.42,3,.18);
    boltRect(g,'stand anchor bolts',0,.2,0,2.5,.9,5,2);
    earthLead(g,1.3,.45,1.0);
    return finish(g,tag);
  }

  function arrester(){
    const g=new THREE.Group();plinth(g,2.8,1.1);
    [-.85,0,.85].forEach((x,i)=>{
      box(g,'arrester stand',.12,.95,.12,mat.galv,x,.66,0);
      insulator(g,'arrester stack '+(i+1),x,1.14,0,1.25,.11,mat.polymer,11);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.24,.022,10,28),mat.aluminium);ring.position.set(x,2.42,0);ring.rotation.x=Math.PI/2;part(g,'grading ring',ring);
      tube(g,'earth lead with counter',[[x,1.14,.12],[x+.14,.7,.2],[x+.14,.35,.2]],.016,mat.copper);
      box(g,'surge counter',.2,.26,.12,mat.black,x+.14,.48,.24);box(g,'counter window',.12,.08,.02,mat.white,x+.14,.54,.31);
    });
    phaseLabels(g,0,.78,.3,.85);boltRect(g,'stand anchor bolts',0,.2,0,2.5,.8,5,2);
    earthLead(g,1.3,.4,.9);
    return finish(g,'ARR1');
  }

  function capacitor(){
    const g=new THREE.Group();plinth(g,4.0,2.0);
    for(let r=0;r<2;r++)for(let i=0;i<6;i++){const x=-1.5+i*.6,z=-.42+r*.84;
      cyl(g,'capacitor can',.19,.19,.72,mat.paintGrey,x,.72,z,20);
      cyl(g,'can lid',.2,.2,.05,mat.galvDark,x,1.1,z,20);
      insulator(g,'can bushing',x-.08,1.12,z,.34,.05,mat.porcelainGrey,4);
      tube(g,'external fuse lead',[[x-.08,1.5,z],[x+.18,1.62,z],[x+.3,1.35,z]],.014,mat.copper);
      cyl(g,'fuse tube',.03,.03,.34,mat.white,x+.24,1.5,z,12,0,.7);
    }
    box(g,'capacitor rack rail',3.6,.1,.12,mat.galv,0,1.18,-.42);box(g,'capacitor rack rail',3.6,.1,.12,mat.galv,0,1.18,.42);
    [-1.2,0,1.2].forEach((x,i)=>{ // detuned reactors: air-core coils
      for(let t=0;t<6;t++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.3,.035,10,26),mat.copper);ring.position.set(x,1.55+t*.11,-.95);ring.rotation.x=Math.PI/2;part(g,'reactor coil turn',ring);}
      insulator(g,'reactor support',x,1.18,-.95,.32,.06,mat.porcelainGrey,4);
    });
    // Safety fence + gate + discharge resistor box
    for(let i=0;i<=8;i++)cyl(g,'fence post',.03,.03,1.8,mat.galv,-2+i*.5,.9,1.15,10);
    box(g,'fence top rail',4.05,.05,.05,mat.galv,0,1.78,1.15);box(g,'fence mid rail',4.05,.04,.04,mat.galv,0,.95,1.15);
    box(g,'fence gate frame',.9,1.65,.04,mat.galvDark,1.45,.85,1.18);box(g,'warning sign',.42,.3,.02,mat.yellow,-.8,1.35,1.19);
    box(g,'discharge resistor box',.7,.55,.35,mat.paintBlue,-1.65,.48,1.0);
    warnSign(g,.4,1.15,1.24,'415 V');phaseLabels(g,0,1.32,.86,1.2);
    cableGland(g,-1.65,.18,1.12,3,.16);hingeLatch(g,1.02,.85,1.22,1.5);
    earthLead(g,1.9,.8,.8);
    return finish(g,'CAP');
  }

  function switchgear(){
    const g=new THREE.Group();plinth(g,7.8,1.7,.16);
    for(let i=0;i<6;i++){const x=-3+i*1.2;
      box(g,'switchgear cubicle '+(i+1),1.14,2.2,.95,i===2?mat.paintBlue:mat.paintGrey,x,1.26,0);
      box(g,'cubicle door',1.0,1.55,.03,mat.white,x,1.42,.49);
      for(let v=0;v<5;v++)box(g,'door vent louvre',.8,.035,.02,mat.galvDark,x,.72+v*.09,.51);
      cyl(g,'door handle',.022,.022,.3,mat.steel,x+.4,1.45,.54,10);
      box(g,'meter window',.34,.24,.02,mat.black,x-.18,1.95,.51);box(g,'meter display',.26,.14,.025,mat.cyan,x-.18,1.95,.52);
      box(g,'mimic busbar strip',1.05,.07,.02,mat.yellow,x,2.22,.5);
      cyl(g,'indicator lamp',.035,.035,.03,i%2?mat.lime:mat.red,x+.3,1.95,.52,14,Math.PI/2);
      nameplate(g,x+.05,1.12,.51,.36);
    }
    box(g,'cable trench cover row',7.6,.07,.7,mat.concreteDark,0,.2,1.05);
    for(let i=0;i<8;i++)box(g,'trench cover joint',.04,.075,.72,mat.steel,-3.3+i*.95,.2,1.05);
    for(let i=0;i<6;i++){const x=-3+i*1.2;hingeLatch(g,x-.46,1.42,.52,1.45);
      labelPlate(g,'feeder label','F'+(i+1),x+.22,2.02,.52,.3,'#20242b','#ffffff');}
    phaseLabels(g,0,2.42,.52,1.2);cableGland(g,-2.4,.14,1.05,5,.22);
    warnSign(g,4.15,1.1,1.15,'415 V');weatherStreaks(g,0,1.15,.52,6.4,7,17);dustSkirt(g,7.2,.97);
    earthLead(g,3.8,.6,.7);
    return finish(g,'LVSW');
  }

  function gantry(){
    const g=new THREE.Group();
    for(const sx of[-4.2,4.2]){
      for(const sz of[-.55,.55])beam(g,'lattice leg',[sx+sz*.35,0,sz],[sx,6.4,0],.07,mat.galv);
      for(let i=0;i<6;i++){const y=.6+i*1.0;beam(g,'lattice brace',[sx-.35*(1-y/7),y,-.55*(1-y/7)],[sx+.35*(1-y/7),y+.9,.55*(1-y/7)],.028,mat.galvDark);beam(g,'lattice brace',[sx+.35*(1-y/7),y,-.55*(1-y/7)],[sx-.35*(1-y/7),y+.9,.55*(1-y/7)],.028,mat.galvDark);}
      box(g,'column base plate',.7,.12,1.4,mat.concrete,sx,.06,0);
    }
    box(g,'portal beam',9.2,.32,.32,mat.galv,0,6.55,0);box(g,'portal beam lower chord',9.2,.12,.12,mat.galvDark,0,6.05,0);
    for(let i=0;i<12;i++)beam(g,'beam diagonal',[-4.2+i*.76,6.05,0],[-3.82+i*.76,6.55,0],.024,mat.galvDark);
    [-2.6,0,2.6].forEach((x,i)=>{
      for(let s=0;s<6;s++)cyl(g,'strain insulator disc',.13,.1,.07,mat.porcelain,x,5.95-s*.13,0,16);
      conductor(g,'incoming conductor',[x,5.15,0],[x,4.35,2.8],.28,.026);
      box(g,'conductor clamp',.12,.14,.12,mat.aluminium,x,5.12,0);
    });
    cyl(g,'earth wire peak',.02,.02,9.2,mat.steel,0,7.05,0,8,0,Math.PI/2);
    phaseLabels(g,0,6.55,.2,2.6);boltRect(g,'column base bolts L',-4.2,.15,0,.55,1.2,3,4);
    boltRect(g,'column base bolts R',4.2,.15,0,.55,1.2,3,4);
    labelPlate(g,'gantry tag','GRID',-4.2,2.6,.62,.6,'#20242b','#ffb224');
    warnSign(g,4.2,1.15,.85,'11 kV');
    return finish(g,'GRID');
  }

  function busbar(){
    const g=new THREE.Group();
    [-4.5,-1.5,1.5,4.5].forEach(x=>{for(const z of[-.8,0,.8])insulator(g,'busbar post insulator',x,.18,z,3.1,.085,mat.porcelain,10);box(g,'busbar support plinth',.7,.18,2.3,mat.concrete,x,.09,0);});
    [-.8,0,.8].forEach((z,i)=>{
      cyl(g,'busbar tube phase '+(i+1),.045,.045,10.4,mat.aluminium,0,3.62,z,14,0,Math.PI/2);
      for(const x of[-3,0,3])conductor(g,'busbar dropper',[x,3.62,z],[x,2.75,z+1.15],.18,.02);
    });
    phaseLabels(g,-4.5,3.95,.95,.8);phaseLabels(g,4.5,3.95,.95,.8);
    labelPlate(g,'busbar tag','BUS-A',0,3.95,.95,.7,'#20242b','#ffb224');
    return finish(g,'HVBUS');
  }

  function motor(){
    const g=new THREE.Group();plinth(g,2.6,1.5);
    cyl(g,'motor stator body',.42,.42,1.25,mat.paintBlue,-.35,.78,0,26,0,Math.PI/2);
    for(let i=0;i<10;i++)box(g,'motor cooling fin',1.15,.06,.08,mat.paintBlue,-.35,.78+Math.sin(i/10*Math.PI*2)*.44,Math.cos(i/10*Math.PI*2)*.44);
    cyl(g,'motor fan cowl',.45,.45,.28,mat.galvDark,-1.12,.78,0,26,0,Math.PI/2);
    box(g,'motor terminal box',.5,.34,.42,mat.paintGrey,-.35,1.32,0);
    for(const sx of[-.8,.1])box(g,'motor foot',.3,.34,.7,mat.steel,sx,.35,0);
    cyl(g,'shaft coupling guard',.24,.24,.5,mat.yellow,.55,.78,0,20,0,Math.PI/2);
    box(g,'driven pump volute',.75,.95,.8,mat.paintGreen,1.15,.72,0);cyl(g,'pump discharge flange',.17,.17,.12,mat.steel,1.15,1.32,0,20);
    nameplate(g,-.35,.85,.45,.4,'M1','160 kW');earthLead(g,.9,.65,.7);
    boltCircle(g,'pump flange bolts',1.15,1.39,0,.13,8);cableGland(g,-.35,1.12,.3,3,.15);
    phaseLabels(g,-.35,1.58,.24,.3);weatherStreaks(g,1.15,.95,.42,.6,3,23);
    return finish(g,'MOTOR');
  }

  function loadFeeder(){
    const g=new THREE.Group();plinth(g,2.4,1.4);
    box(g,'feeder pillar cabinet',1.5,1.75,.65,mat.paintGrey,0,1.05,0);
    box(g,'pillar door',1.34,1.55,.03,mat.white,0,1.05,.34);
    for(let v=0;v<6;v++)box(g,'pillar vent',1.1,.04,.02,mat.galvDark,0,.5+v*.1,.36);
    cyl(g,'pillar handle',.022,.022,.28,mat.steel,.55,1.1,.4,10);nameplate(g,-.25,1.55,.36,.42,'LOAD','630 A');
    hingeLatch(g,-.62,1.05,.37,1.45);cableGland(g,.3,.24,.4,4,.16);
    phaseLabels(g,0,1.82,.37,.4);weatherStreaks(g,0,1.4,.37,1.2,4,29);dustSkirt(g,1.52,.67);
    tube(g,'outgoing cable bundle',[[.5,.35,.35],[.9,.15,.7],[1.3,.05,1.0]],.05,mat.black);
    return finish(g,'LOAD');
  }

  function building(){
    const g=new THREE.Group();plinth(g,10.6,5.6,.16);
    box(g,'control building walls',10,3.1,5,mat.white,0,1.71,0);
    box(g,'roof slab',10.5,.22,5.5,mat.concreteDark,0,3.37,0);box(g,'roof parapet',10.5,.3,.14,mat.concrete,0,3.55,2.68);
    box(g,'entrance door',1.0,2.1,.06,mat.paintBlue,-3.6,1.21,2.53);cyl(g,'door handle',.025,.025,.3,mat.steel,-3.22,1.25,2.6,10);
    for(let i=0;i<4;i++){box(g,'window frame',1.5,1.1,.06,mat.galvDark,-1.4+i*1.9,2.0,2.53);box(g,'window glass',1.36,.96,.07,mat.glass,-1.4+i*1.9,2.0,2.54);}
    box(g,'building sign band',3.2,.42,.05,mat.paintBlue,2.6,2.95,2.54);
    for(let i=0;i<3;i++)box(g,'wall vent grille',.7,.5,.05,mat.galvDark,-4.2+i*.9,.75,2.53);
    box(g,'entrance canopy',1.7,.08,1.0,mat.galv,-3.6,2.45,2.95);box(g,'entrance step',1.6,.16,1.0,mat.concrete,-3.6,.08,2.95);
    labelPlate(g,'building sign','CONTROL',2.6,2.95,2.58,2.6,'#31566b','#ffffff','PROTECTION + SCADA');
    hingeLatch(g,-4.02,1.21,2.58,1.9);
    cyl(g,'rain downpipe',.045,.045,3.2,mat.galvDark,4.85,1.75,2.6,10);
    box(g,'roof walkway pads',6,.05,.8,mat.concreteDark,0,3.52,0);
    weatherStreaks(g,0,2.6,2.54,8.5,8,31);dustSkirt(g,10.02,5.02);
    return finish(g,'BLDG');
  }

  function battery(){
    const g=new THREE.Group();plinth(g,3.4,2.0);
    box(g,'battery container',3.0,2.3,1.6,mat.paintGrey,0,1.33,0);
    for(let i=0;i<8;i++)box(g,'container corrugation',.09,2.1,.05,mat.galvDark,-1.3+i*.37,1.33,.82);
    box(g,'container door',.95,1.95,.05,mat.paintBlue,1.0,1.2,.83);nameplate(g,-.8,1.8,.84,.45,'BATT','110 V DC');
    hingeLatch(g,.56,1.2,.87,1.8);cableGland(g,-1.1,.3,.86,3,.16);
    warnSign(g,-1.85,1.1,1.05,'DC');weatherStreaks(g,0,2.0,.84,2.6,5,37);
    return finish(g,'BATT');
  }
  function hvac(){
    const g=new THREE.Group();plinth(g,2.8,1.3);
    [-.65,.65].forEach(x=>{box(g,'condenser casing',1.1,.95,.55,mat.white,x,.66,0);
      cyl(g,'condenser fan grille',.34,.34,.04,mat.galvDark,x,.7,.3,26,Math.PI/2);
      for(let b=0;b<4;b++)box(g,'fan blade',.58,.08,.02,mat.steel,x,.7,.33,b*Math.PI/4);});
    cableGland(g,0,.2,.34,3,.2);labelPlate(g,'hvac tag','HVAC',0,1.28,.3,.5,'#20242b','#ffffff');
    return finish(g,'HVAC');
  }
  function resistor(){
    const g=new THREE.Group();plinth(g,1.6,1.3);
    box(g,'NGR enclosure',1.15,1.45,.85,mat.paintGrey,0,.9,0);
    for(let v=0;v<7;v++)box(g,'NGR vent louvre',.95,.05,.02,mat.galvDark,0,.45+v*.14,.44);
    insulator(g,'neutral bushing',0,1.62,0,.55,.065,mat.porcelainGrey,5);nameplate(g,0,1.35,.44,.4,'NGR','400 A');earthLead(g,.7,.5,.7);
    hingeLatch(g,-.5,.9,.45,1.25);warnSign(g,.85,1.05,.75,'415 V');weatherStreaks(g,0,1.25,.44,.9,3,41);
    return finish(g,'NGR');
  }
  function mast(){
    const g=new THREE.Group();box(g,'mast foundation',1.1,.5,1.1,mat.concrete,0,.25,0);
    cyl(g,'tapered lighting mast',.07,.16,11.5,mat.galv,0,6.25,0,16);
    box(g,'floodlight crossarm',1.5,.08,.08,mat.galv,0,10.6,0);
    [-.6,0,.6].forEach(x=>box(g,'floodlight fitting',.34,.2,.24,mat.black,x,10.45,.12));
    cyl(g,'lightning spike',.012,.03,1.1,mat.copper,0,12.5,0,10);earthLead(g,.45,.45,1.2);
    boltCircle(g,'mast base bolts',0,.53,0,.34,8);
    for(let i=0;i<10;i++)box(g,'mast ladder rung',.3,.035,.035,mat.galvDark,0,.9+i*.85,.24);
    labelPlate(g,'mast tag','MAST1',0,1.6,.3,.5,'#20242b','#ffb224');
    return finish(g,'MAST1');
  }
  function human(x=0,z=0,ry=0,vest=mat.yellow){
    const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.name='human 1.8 m';
    cyl(g,'legs',.09,.11,.82,mat.black,-.11,.41,0,10);cyl(g,'legs',.09,.11,.82,mat.black,.11,.41,0,10);
    box(g,'hi-vis torso',.42,.62,.24,vest,0,1.13,0);box(g,'reflective stripe',.44,.07,.26,mat.white,0,1.08,0);
    cyl(g,'arm',.055,.06,.58,vest,-.29,1.12,0,10,0,.18);cyl(g,'arm',.055,.06,.58,vest,.29,1.12,0,10,0,-.18);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.13,18,14),new THREE.MeshStandardMaterial({color:0xc9976f,roughness:.7}));head.position.y=1.62;part(g,'head',head);
    cyl(g,'hard hat',.16,.17,.09,mat.white,0,1.74,0,18);
    g.userData={type:'human',heightM:1.8,parts:g.userData.parts||[]};return g;
  }


  function spareBay(){
    const g=new THREE.Group();plinth(g,3.0,1.4);
    box(g,'spare bay base channel',2.5,.14,.5,mat.galv,0,.95,0);
    for(const sx of[-1.1,1.1])beam(g,'spare support leg',[sx,.18,0],[sx,.95,0],.05,mat.galv);
    [-.85,0,.85].forEach((x,i)=>{
      insulator(g,'spare post insulator '+(i+1),x,1.02,-.22,.95,.085,mat.porcelain,7);
      insulator(g,'spare rotating post '+(i+1),x,1.02,.24,.95,.085,mat.porcelain,7);
      box(g,'spare contact jaw',.1,.16,.3,mat.copper,x,2.12,-.22);
      const blade=box(g,'spare blade parked open',.055,.05,1.05,mat.aluminium,x,2.45,.1);blade.rotation.x=-1.05;
    });
    box(g,'spare mechanism box',.5,.75,.35,mat.paintGrey,.72,.58,.8);
    cyl(g,'spare handwheel',.19,.19,.04,mat.red,.72,.72,1.0,24,Math.PI/2);
    phaseLabels(g,0,.78,.28,.85);
    labelPlate(g,'spare bay sign','SPARE BAY',-.55,1.35,.62,1.1,'#20242b','#ffb224','FUTURE FEEDER');
    boltRect(g,'spare anchor bolts',0,.2,0,2.5,1.0,5,3);
    earthLead(g,1.3,.5,.95);
    return finish(g,'SPARE');
  }
  function feederPillar(){
    const g=new THREE.Group();plinth(g,1.5,1.0,.16);
    box(g,'feeder pillar cabinet',1.05,1.45,.55,mat.paintGrey,0,.92,0);
    box(g,'feeder pillar door',.92,1.28,.03,mat.white,0,.92,.29);
    for(let v=0;v<5;v++)box(g,'pillar vent',.72,.035,.02,mat.galvDark,0,.48+v*.09,.31);
    nameplate(g,-.12,1.38,.31,.42,'FP1','400 A');
    hingeLatch(g,-.42,.92,.32,1.15);cableGland(g,.18,.2,.34,3,.15);
    phaseLabels(g,0,1.66,.3,.32);weatherStreaks(g,0,1.25,.31,.85,3,43);dustSkirt(g,1.07,.57);
    earthLead(g,.62,.42,.6);
    return finish(g,'FP1');
  }
  function cableDrum(){
    const g=new THREE.Group();plinth(g,3.6,2.0,.14);
    [[-.95,.62],[.75,.52]].forEach((dp,di)=>{
      const x=dp[0],r=dp[1];
      for(const sz of[-.42,.42])cyl(g,'cable drum flange',r,r,.07,mat.rust,x,r+.14,sz,26,Math.PI/2);
      cyl(g,'cable drum barrel',r*.55,r*.55,.8,mat.black,x,r+.14,0,22,Math.PI/2);
      for(let i=0;i<5;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(r*.62,.045,8,26),mat.black);
        ring.position.set(x,r+.14,-.3+i*.15);part(g,'wound cable turn',ring);}
      boltCircle(g,'drum flange bolts',x,r+.14,.47,r*.78,8,'z');
      labelPlate(g,'drum label','XLPE',x,r+.14,.48,.5,'#f4f3ec','#20242b','11 kV');
    });
    /* spare insulator rack */
    box(g,'spare rack frame',1.1,.08,.5,mat.galv,1.55,.55,-.45);
    for(const sx of[1.1,2.0])box(g,'spare rack leg',.07,.55,.07,mat.galv,sx,.28,-.45);
    [-.3,0,.3].forEach((dx,i)=>insulator(g,'spare insulator '+(i+1),1.55+dx,.59,-.45,.62,.07,mat.porcelain,6));
    return finish(g,'DRUM1');
  }
  function toolshed(){
    const g=new THREE.Group();plinth(g,3.8,2.6,.16);
    box(g,'toolshed walls',3.4,2.3,2.2,mat.paintGreen,0,1.31,0);
    const roof=box(g,'toolshed pitched roof',3.7,.1,2.6,mat.galvDark,0,2.62,0);roof.rotation.z=.06;
    for(let i=0;i<9;i++)box(g,'shed corrugation',.07,2.1,.04,mat.galvDark,-1.5+i*.38,1.31,1.12);
    box(g,'shed double door L',.78,1.9,.05,mat.paintGrey,-.42,1.12,1.14);
    box(g,'shed double door R',.78,1.9,.05,mat.paintGrey,.42,1.12,1.14);
    hingeLatch(g,-.8,1.12,1.18,1.7);hingeLatch(g,.8,1.12,1.18,1.7);
    labelPlate(g,'shed sign','TOOLS',0,2.18,1.16,1.0,'#20242b','#ffb224','SPARES + PPE');
    /* maintenance trolley with toolbox + spare breaker pole on stand */
    box(g,'trolley deck',1.1,.07,.6,mat.steel,-1.15,.42,1.75);
    for(const sx of[-1.6,-.7])for(const sz of[1.55,1.95])cyl(g,'trolley wheel',.11,.11,.06,mat.black,sx,.11,sz,16,Math.PI/2);
    tube(g,'trolley handle',[[-.62,.45,1.55],[-.45,.95,1.75],[-.62,.45,1.95]],.025,mat.galv);
    box(g,'toolbox',.55,.28,.3,mat.red,-1.25,.6,1.75);
    box(g,'spare pole stand',.5,.5,.5,mat.galv,1.35,.25,1.7);
    cyl(g,'spare breaker pole',.17,.19,.8,mat.paintGrey,1.35,.9,1.7,20);
    insulator(g,'spare pole insulator',1.35,1.3,1.7,.55,.075,mat.porcelainGrey,6);
    weatherStreaks(g,0,2.0,1.13,3.0,6,47);dustSkirt(g,3.42,2.22);
    return finish(g,'SHED');
  }

  const builders={transformer,breaker,isolator:()=>isolator('ISO1'),earthSwitch:()=>isolator('ES1'),
    ct:()=>instrument('CT1'),vt:()=>instrument('VT1'),arrester,capacitor,switchgear,gantry,busbar,
    motor,load:loadFeeder,building,battery,hvac,resistor,mast,spareBay,feederPillar,cableDrum,toolshed};
  return {builders,human,insulator,conductor,beam,tube,box,cyl,plinth,earthLead,nameplate,part,bolts,phaseLabels,warnSign,labelPlate};
}

window.VoltWorksEquipment={TAG_DB:TAG_DB,tagById:tagById,ASSET_MANIFEST:ASSET_MANIFEST,createMaterials:createMaterials,createBuilders:createBuilders};
})();
