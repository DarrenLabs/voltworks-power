/* Geometry kit for Plant Walk. Every part is written into a bin keyed by
   equipment tag and material, then merged, so a full bay is a few draw calls. */
(()=>{
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),lin=h=>new T.Color(h).convertSRGBToLinear();

/* ---------- shared scan uniforms: build front, daylight front ---------- */
const U={uC:{value:new T.Vector2()},uBuild:{value:999},uReal:{value:999},uWire:{value:0},uTime:{value:0},uX:{value:0},uLines:{value:0}};
const HEAD='uniform vec2 uC;uniform float uBuild,uReal,uTime,uX;varying vec3 vFx;\n'+
 'float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}\n'+
 'float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
const CUT='float fxD=distance(vFx.xz,uC),fxE=fxD-uBuild;if(fxE>2.6||(fxE>0.&&fract(vFx.y*7.)>.34))discard;\n';
function vert(s){return s.vertexShader='varying vec3 vFx;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvFx=(modelMatrix*vec4(transformed,1.)).xyz;')}
function fx(m,o={}){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);vert(s);
    let f=HEAD+s.fragmentShader;
    f=f.replace('#include <clipping_planes_fragment>',(o.real?'float fxD=distance(vFx.xz,uC);if(fxD>uReal)discard;\n':CUT)+'#include <clipping_planes_fragment>');
    if(o.real)f=f.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
    if(!o.clean)f=f.replace('#include <map_fragment>','#include <map_fragment>\n'+
      'float fxG=n3(vFx*vec3(1.7,.55,1.7))*.6+n3(vFx*vec3(7.,2.2,7.))*.4;'+
      'diffuseColor.rgb*=mix(.72,1.08,fxG)*mix(.6,1.,smoothstep(0.,.8,vFx.y));');
    if(!o.real)f=f.replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+
      'if(fxE>0.)gl_FragColor=vec4(.42,.98,.86,1.);else gl_FragColor.rgb+=vec3(.3,.95,.8)*exp(fxE*1.5)*.7*step(uBuild,200.);');
    s.fragmentShader=f};
  m.customProgramCacheKey=()=>'fx'+(o.real?1:0)+(o.clean?1:0);
  return m}

const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
depth.onBeforeCompile=s=>{Object.assign(s.uniforms,U);vert(s);s.fragmentShader='uniform vec2 uC;uniform float uBuild;varying vec3 vFx;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','if(distance(vFx.xz,uC)>uBuild)discard;\n#include <clipping_planes_fragment>')};

/* ---------- materials ---------- */
const BASE=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,'');
const loads=[];
function tex(n,srgb){let ok;loads.push(new Promise(r=>ok=r));const t=new T.TextureLoader().load(BASE+'tex/'+n,ok,undefined,ok);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.encoding=T.sRGBEncoding;return t}
const S=(c,r,m,o={})=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:r,metalness:m},o));
const floorT=tex('floor.jpg',1),floorN=tex('floor_n.jpg'),floorR=tex('floor_r.jpg'),wallT=tex('wall.jpg',1),wallN=tex('wall_n.jpg'),ironT=tex('iron.jpg',1),ironN=tex('iron_n.jpg'),gravelT=tex('gravel.jpg',1),gravelN=tex('gravel_n.jpg'),roadT=tex('road.jpg',1),grassT=tex('grass.jpg',1),plasT=tex('plaster.jpg',1);
const N2=v=>new T.Vector2(v,v);
const M={
  blue:S(0x1f5492,.4,.3),navy:S(0x223650,.55,.35),green:S(0x175c49,.45,.2),silver:S(0xaeb5bd,.3,.92),galv:S(0x8b949c,.46,.75),
  yellow:S(0xdb9c22,.5,.1),red:S(0x8c2a20,.48,.15),white:S(0xcfd1cb,.55,.05),black:S(0x15181b,.62,.1),rubber:S(0x1b1d20,.85,0),
  brown:S(0x5f2816,.24,.05),grey:S(0xb8c1c8,.24,.05),glass:S(0x1d7f5c,.12,.1),alu:S(0xc4ccd2,.34,.85),copper:S(0x8d5a3a,.42,.8),
  steel:S(0x44515c,.5,.45),conc:S(0xffffff,.92,0,{map:wallT,normalMap:floorN,normalScale:N2(.5)}),
  block:S(0xb9b9b4,.94,0,{map:wallT,normalMap:wallN}),
  iron:S(0xf4efe4,.55,.25,{map:ironT,normalMap:ironN,normalScale:N2(1.1)}),ironD:S(0x55697c,.55,.35,{map:ironT,normalMap:ironN,normalScale:N2(1.1)}),
  tank:S(0xeee7d9,.5,.2,{map:ironT,normalMap:ironN,normalScale:N2(.35)}),
  paint:S(0x8d979c,.46,.12),paintD:S(0x6d777d,.5,.15),plaster:S(0xd8d1c0,.93,0,{map:plasT}),wallw:S(0xc9c7bf,.9,0),roofc:S(0xa9abaa,.95,0,{map:wallT}),wallin:S(0xd9dad5,.9,0,{emissive:lin(0xd9dad5),emissiveIntensity:.3}),ceil:S(0xe8e8e4,.95,0,{emissive:lin(0xe8e8e4),emissiveIntensity:.42}),band:S(0x21506f,.7,.05),pane:S(0x16242d,.08,.55),paneL:S(0xffffff,.05,.1,{transparent:true,opacity:.16,depthWrite:false}),tile:S(0xa8aaa6,.3,.05,{emissive:lin(0xa8aaa6),emissiveIntensity:.13}),cable:S(0x17181a,.7,0),cubi:S(0xbfc2bc,.48,.1,{emissive:lin(0xbfc2bc),emissiveIntensity:.14}),screen:S(0x0c1a22,.3,0,{emissive:lin(0x8fd6e8),emissiveIntensity:.55}),
  water:S(0x0f5a55,.08,.1),lamp:S(0xfff3cf,.4,0,{emissive:lin(0xffe9b0),emissiveIntensity:.5}),
};
const WUV={plaster:.3,roofc:.16,conc:.4,block:.35,iron:.62,ironD:.62,tank:.3};
Object.values(M).forEach(m=>fx(m));

/* ---------- sign atlas ---------- */
const AW=2048,AH=4096,ac=document.createElement('canvas');ac.width=AW;ac.height=AH;const ax=ac.getContext('2d');
let sx=0,sy=0,sh=0;const cells={},screens=[];
function cell(key,w,h,draw){if(cells[key])return cells[key];if(sx+w>AW){sx=0;sy+=sh;sh=0}const x=sx,y=sy;sx+=w;sh=Math.max(sh,h);
  ax.save();ax.beginPath();ax.rect(x,y,w,h);ax.clip();ax.translate(x,y);draw(ax,w,h);ax.restore();
  return cells[key]=[(x+1)/AW,1-(y+h-1)/AH,(x+w-1)/AW,1-(y+1)/AH]}
const atlas=new T.CanvasTexture(ac);atlas.encoding=T.sRGBEncoding;atlas.anisotropy=8;
M.sign=fx(new T.MeshStandardMaterial({map:atlas,roughness:.55,metalness:.05}),{});
const STY={navy:['#16263a','#eef3f5','#eef3f5'],green:['#0d5b45','#eafff6','#eafff6'],white:['#e9ebe6','#17212b','#17212b'],yellow:['#f2b01e','#17130a','#17130a'],steel:['#a9b1b6','#1b232a','#3a444c'],red:['#a3231a','#fff','#fff']};
function signCell(t,sub,st,big){const W=big?1024:512,H=W/4;return cell([t,sub,st,big].join('|'),W,H,(c,w,h)=>{const [bg,fg,bd]=STY[st];c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=bd;c.lineWidth=h*.035;c.strokeRect(h*.06,h*.06,w-h*.12,h-h*.12);
  c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';let f=h*(sub?.42:.56);const font=s=>`700 ${s}px "Arial Narrow","DM Sans",Arial,sans-serif`;c.font=font(f);while(c.measureText(t).width>w*.88){f*=.94;c.font=font(f)}
  c.fillText(t,w/2,h*(sub?.38:.53));if(sub){let g=h*.23;c.font=font(g);while(c.measureText(sub).width>w*.88){g*=.94;c.font=font(g)}c.fillText(sub,w/2,h*.74)}})}
const dialCell=()=>cell('dial',256,256,(c,w)=>{const r=w/2;c.fillStyle='#22272b';c.fillRect(0,0,w,w);c.fillStyle='#f4f3ec';c.beginPath();c.arc(r,r,r*.95,0,7);c.fill();c.strokeStyle='#1b1f23';for(let i=0;i<=20;i++){const a=2.3+i*.23;c.lineWidth=i%5?3:7;c.beginPath();c.moveTo(r+Math.cos(a)*r*.82,r+Math.sin(a)*r*.82);c.lineTo(r+Math.cos(a)*r*(i%5?.72:.62),r+Math.sin(a)*r*(i%5?.72:.62));c.stroke()}
  c.strokeStyle='#c22a1d';c.lineWidth=9;c.beginPath();c.moveTo(r-10,r+16);c.lineTo(r+48,r-62);c.stroke();c.fillStyle='#1b1f23';c.beginPath();c.arc(r,r,12,0,7);c.fill()});
const warnCell=()=>cell('warn',256,256,(c,w)=>{c.fillStyle='#f4b81f';c.fillRect(0,0,w,w);c.strokeStyle=c.fillStyle='#16130b';c.lineWidth=12;c.lineJoin='round';c.beginPath();c.moveTo(128,28);c.lineTo(232,216);c.lineTo(24,216);c.closePath();c.stroke();c.beginPath();c.moveTo(140,72);c.lineTo(100,146);c.lineTo(128,146);c.lineTo(114,200);c.lineTo(158,124);c.lineTo(130,124);c.closePath();c.fill()});

/* ---------- bins ---------- */
const bins=new Map(),foot=[],solids=[];let cur='site';const at=[0,0,0];
const protos={},placed=[];let lite=false,rec=null;
const m4=new T.Matrix4(),q=new T.Quaternion(),nm=new T.Matrix3(),v=V(0,0,0);
function put(g,mat,mx,uvRect){
  const P=g.attributes.position,N=g.attributes.normal,uv=g.attributes.uv,n=P.count,k=cur+'|'+mat,b=bins.get(k)||(bins.set(k,{tag:cur,mat,parts:[],n:0,i:0}),bins.get(k));
  const p=new Float32Array(n*3),o=new Float32Array(n*3),t=new Float32Array(n*2),w=WUV[mat];nm.getNormalMatrix(mx);const flip=mx.determinant()<0;
  for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(mx);p[i*3]=v.x;p[i*3+1]=v.y;p[i*3+2]=v.z;const X=v.x,Y=v.y,Z=v.z;
    v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();o[i*3]=v.x;o[i*3+1]=v.y;o[i*3+2]=v.z;
    if(uvRect){t[i*2]=uvRect[0]+uv.getX(i)*(uvRect[2]-uvRect[0]);t[i*2+1]=uvRect[1]+uv.getY(i)*(uvRect[3]-uvRect[1])}
    else if(mat==='tank'&&uv){t[i*2]=uv.getX(i)*9;t[i*2+1]=Y*w}
    else if(w){const a=Math.abs(v.x),c=Math.abs(v.y),d=Math.abs(v.z);if(c>a&&c>d){t[i*2]=X*w;t[i*2+1]=Z*w}else if(a>d){t[i*2]=Z*w;t[i*2+1]=Y*w}else{t[i*2]=X*w;t[i*2+1]=Y*w}}}
  let ix;if(g.index)ix=new Uint32Array(g.index.array);else{ix=new Uint32Array(n);for(let i=0;i<n;i++)ix[i]=i}
  if(flip)for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a}
  b.parts.push([p,o,t,ix]);b.n+=n;b.i+=ix.length}
const cache={};const geo=(k,f)=>cache[k]||(cache[k]=f());
const bx=()=>geo('b',()=>new T.BoxGeometry(1,1,1));
const cy=(a,b,s,open)=>geo('c'+a.toFixed(4)+'_'+b.toFixed(4)+s+(open?1:0),()=>new T.CylinderGeometry(a,b,1,s,1,!!open));
const mxf=(x,y,z,ry=0,sx=1,sy=1,sz=1,rx=0,rz=0)=>m4.compose(v.set(x+at[0],y+at[1],z+at[2]).clone(),q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz));
const K={T,V,U,M,fx,depth,lin,loads,tex,atlas,floorT,floorN,floorR,gravelT,gravelN,roadT,grassT,HEAD,foot,solids,bins,BASE,cell,
  tag(t){cur=t;return K},origin(x=0,y=0,z=0){at[0]=x;at[1]=y;at[2]=z;return K},
  put(g,mat,mx){put(g,mat,mx);return K},
  box(w,h,d,mat,x,y,z,ry=0,rx=0,rz=0){put(bx(),mat,mxf(x,y,z,ry,w,h,d,rx,rz));return K},
  cyl(r0,r1,h,mat,x,y,z,s=16,rx=0,rz=0,ry=0,open){put(cy(r0,r1,s,open),mat,mxf(x,y,z,ry,1,h,1,rx,rz));return K},
  get lite(){return lite},set lite(v){lite=v},
  /* a device drawn once in its own frame, then placed many times */
  proto(name,fn,o={}){const keep=[cur,...at];cur='#'+name;at[0]=at[1]=at[2]=0;rec={foot:[],solids:[]};lite=!!o.lite;fn(K);protos[name]=rec;rec=null;lite=false;[cur,at[0],at[1],at[2]]=keep;return K},
  place(name,tag,x,z,yaw=0,y=0,o={}){const m=new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z);placed.push([name,tag,m,o.dyn]);const c=Math.round(Math.cos(yaw)),s=Math.round(Math.sin(yaw)),p=protos[name],f=(a,b)=>[a*c+b*s+x,-a*s+b*c+z];
    for(const [a,b,w,d] of p.foot){const q=f(a,b);foot.push([q[0],q[1],c?w:d,c?d:w])}for(const [a,b,e,g,h] of p.solids){const q=f(a,b),t=f(e,g);solids.push([Math.min(q[0],t[0]),Math.min(q[1],t[1]),Math.max(q[0],t[0]),Math.max(q[1],t[1]),h])}return K},
  placed:()=>placed.length,
  placeM(name,tag,m,dyn){placed.push([name,tag,m,dyn]);return placed.length-1},
  rod(a,b,r,mat,s=8,r2){if(lite)s=Math.min(s,10);const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length();q.setFromUnitVectors(V(0,1,0),d.normalize());m4.compose(A.add(B).multiplyScalar(.5).add(V(...at)),q,V(1,L,1));put(cy(r2===undefined?r:r2,r,s),mat,m4);return K},
  /* square bar between two points, for rails, braces and channels */
  bar(a,b,w,h,mat){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length();const o=new T.Object3D();o.position.copy(A).add(B).multiplyScalar(.5).add(V(...at));o.up.set(0,1,0);if(Math.abs(d.y)/L>.98)o.up.set(1,0,0);o.lookAt(o.position.clone().add(d));o.scale.set(w,h,L);o.updateMatrix();put(bx(),mat,o.matrix);return K},
  lathe(pts,mat,x,y,z,s=16,rx=0,rz=0,ry=0){put(geo('l'+pts.length+pts.map(p=>p.map(n=>n.toFixed(3))).join()+s,()=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),s);g.computeVertexNormals();return g}),mat,mxf(x,y,z,ry,1,1,1,rx,rz));return K},
  /* flange: two plates and a ring of bolts, axis given by a direction */
  flange(p,dir,r,mat='silver',bolts=8){if(lite)bolts=0;const d=V(...dir).normalize();for(const s of[-1,1]){const a=V(...p).addScaledVector(d,s*.012),b=V(...p).addScaledVector(d,s*.062);K.rod(a.toArray(),b.toArray(),r*1.36,mat,20)}
    const u=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0),w=d.clone().cross(u).normalize(),e=w.clone().cross(d);
    for(let i=0;i<bolts;i++){const a=i/bolts*6.283,c=V(...p).addScaledVector(w,Math.cos(a)*r*1.2).addScaledVector(e,Math.sin(a)*r*1.2);K.rod(c.clone().addScaledVector(d,-.1).toArray(),c.clone().addScaledVector(d,.1).toArray(),r*.075,'galv',6)}return K},
  pipe(pts,r,mat='silver',o={}){const P=pts.map(p=>V(...p)),bend=o.bend||r*2.6,s=o.seg||16;let from=P[0].clone();
    for(let i=1;i<P.length;i++){const d=P[i].clone().sub(P[i-1]).normalize();
      if(i<P.length-1){const n=P[i+1].clone().sub(P[i]).normalize(),a=P[i].clone().addScaledVector(d,-bend),b=P[i].clone().addScaledVector(n,bend);
        K.rod(from.toArray(),a.toArray(),r,mat,s);const c=new T.QuadraticBezierCurve3(a.clone().add(V(...at)),P[i].clone().lerp(a.clone().add(b).multiplyScalar(.5),.12).add(V(...at)),b.clone().add(V(...at)));
        put(new T.TubeGeometry(c,9,r,s),mat,new T.Matrix4());if(o.flange!==0){K.flange(a.toArray(),d.toArray(),r,o.fm||mat);if(o.flange===2)K.flange(b.toArray(),n.toArray(),r,o.fm||mat)}from=b}
      else K.rod(from.toArray(),P[i].toArray(),r,mat,s)}return K},
  curve(pts,r,mat,n=24,s=8){const c=pts.length===3?new T.QuadraticBezierCurve3(...pts.map(p=>V(...p).add(V(...at)))):new T.CatmullRomCurve3(pts.map(p=>V(...p).add(V(...at))));put(new T.TubeGeometry(c,n,r,s),mat,new T.Matrix4());return K},
  insul(x,y,z,h,r,mat='brown',o={}){const n=o.n||Math.max(5,Math.round(h/(lite?.15:.085))),p=[[r*.55,0]];if(lite){for(let i=0;i<n;i++){const a=i/n*h,b=h/n;p.push([r*.6,a+b*.1],[r,a+b*.5],[r*.6,a+b*.9])}p.push([r*.55,h]);return K.lathe(p,mat,x,y,z,10,o.rx||0,o.rz||0,o.ry||0)}for(let i=0;i<n;i++){const a=i/n*h,b=h/n,k=o.alt&&i%2?.82:1;p.push([r*.58,a+b*.12],[r*k,a+b*.38],[r*k*.97,a+b*.5],[r*.6,a+b*.86])}p.push([r*.55,h]);
    K.lathe(p,mat,x,y,z,o.seg||18,o.rx||0,o.rz||0,o.ry||0);return K},
  sign(t,sub,st,x,y,z,w,ry=0,o={}){const c=signCell(t,sub,st,o.big);put(geo('p',()=>new T.PlaneGeometry(1,1)),'sign',mxf(x,y,z,ry,w,w/4,1,o.rx||0),c);if(!o.flat)K.box(w+.03,w/4+.03,.03,'steel',x-Math.sin(ry)*.022,y,z-Math.cos(ry)*.022,ry,o.rx||0);return K},
  postSign(t,sub,st,x,z,w,ry=0,y=1.9){for(const s of[-1,1])K.rod([x+Math.cos(ry)*s*w*.38-Math.sin(ry)*.05,0,z-Math.sin(ry)*s*w*.38-Math.cos(ry)*.05],[x+Math.cos(ry)*s*w*.38-Math.sin(ry)*.05,y+w/8,z-Math.sin(ry)*s*w*.38-Math.cos(ry)*.05],.03,'galv',8);return K.sign(t,sub,st,x,y,z,w,ry)},
  quad(c,x,y,z,w,h,ry=0){put(geo('p',()=>new T.PlaneGeometry(1,1)),'sign',mxf(x,y,z,ry,w,h,1),c);return K},
  warn(x,y,z,w,ry=0){put(geo('p',()=>new T.PlaneGeometry(1,1)),'sign',mxf(x,y,z,ry,w,w,1),warnCell());return K},
  gauge(x,y,z,r,ry=0){const n=[Math.sin(ry),0,Math.cos(ry)];K.rod([x-n[0]*.05,y,z-n[2]*.05],[x+n[0]*.04,y,z+n[2]*.04],r*1.1,'black',24);put(geo('ci',()=>new T.CircleGeometry(1,28)),'sign',mxf(x+n[0]*.044,y,z+n[2]*.044,ry,r,r,1),dialCell());return K.rod([x-n[0]*.02,y-r,z-n[2]*.02],[x-n[0]*.02,y-r-.16,z-n[2]*.02],.018,'galv',8)},
  wheel(x,y,z,r,mat='red',rx=0,ry=0){const t=geo('to'+r,()=>new T.TorusGeometry(r,r*.11,8,24));put(t,mat,mxf(x,y,z,ry,1,1,1,rx));for(let i=0;i<3;i++)K.box(r*1.9,r*.12,r*.1,mat,x,y,z,ry,rx,i*1.047);return K},
  plinth(w,h,d,x,z,mat='conc',solid=true){K.box(w,h,d,mat,x,h/2,z);(rec||K).foot.push([x+at[0],z+at[2],w,d]);if(solid)(rec||K).solids.push([x+at[0]-w/2,z+at[2]-d/2,x+at[0]+w/2,z+at[2]+d/2,h]);return K},
  solid(x0,z0,x1,z1,h=9){(rec||K).solids.push([x0+at[0],z0+at[2],x1+at[0],z1+at[2],h]);return K},
  shade(x,z,w,d){(rec||K).foot.push([x+at[0],z+at[2],w,d]);return K},
  /* yellow handrail along a polyline at deck height */
  rail(pts,mat='yellow',h=1.08){for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.round(L/1.45));
      const up=(p,k)=>[p[0],p[1]+k,p[2]];K.bar(up(a,h),up(b,h),.055,.055,mat);K.bar(up(a,h*.54),up(b,h*.54),.042,.042,mat);
      if(Math.abs(a[1]-b[1])<.01)K.bar(up(a,.07),up(b,.07),.012,.14,mat);
      for(let j=0;j<=n;j++){const t=j/n,p=[0,1,2].map(k=>a[k]+(b[k]-a[k])*t);K.box(.05,h,.05,mat,p[0],p[1]+h/2,p[2])}}return K},
  /* stairs from a (foot) to b (head) with stringers, grating treads and rails */
  stairs(a,b,w){const n=Math.round((b[1]-a[1])/.2),d=[b[0]-a[0],b[2]-a[2]],L=Math.hypot(...d),ux=d[0]/L,uz=d[1]/L,px=-uz*w/2,pz=ux*w/2,ry=Math.atan2(-uz,ux);
    for(const s of[-1,1])K.bar([a[0]+px*s,a[1]+.02,a[2]+pz*s],[b[0]+px*s,b[1]-.1,b[2]+pz*s],.05,.26,'steel');
    for(let i=1;i<=n;i++){const t=(i-.35)/n;K.box(.27,.045,w-.04,'white',a[0]+d[0]*t,a[1]+(b[1]-a[1])*i/n-.02,a[2]+d[1]*t,ry);K.box(.05,.05,w-.02,'yellow',a[0]+d[0]*t-ux*.13,a[1]+(b[1]-a[1])*i/n-.02,a[2]+d[1]*t-uz*.13,ry)}
    for(const s of[-1,1])K.rail([[a[0]+px*s,a[1],a[2]+pz*s],[b[0]+px*s,b[1],b[2]+pz*s]]);return K},
  /* corrugated canopy on steel posts */
  canopy(x0,z0,x1,z1,h,rise,mat='iron'){const w=x1-x0,d=z1-z0,a=Math.atan2(rise,d);K.box(w,.05,Math.hypot(d,rise)+.5,mat,(x0+x1)/2,h+rise/2+.14,(z0+z1)/2,0,a);
    const n=Math.max(1,Math.round(w/4.2));for(let i=0;i<=n;i++){const x=x0+.35+(w-.7)*i/n;K.box(.2,h+rise-.1,.2,'steel',x,(h+rise-.1)/2,z0+.35);K.box(.2,h-.1,.2,'steel',x,(h-.1)/2,z1-.35);K.bar([x,h+rise-.02,z0+.1],[x,h-.02,z1-.1],.12,.24,'steel');
      for(const z of[z0+.35,z1-.35])K.plinth(.5,.32,.5,x,z)}
    for(const t of[.08,.5,.92])K.bar([x0,h+rise*(1-t)+.08,z0+d*t],[x1,h+rise*(1-t)+.08,z0+d*t],.08,.12,'steel');return K},
  /* merge all bins into meshes */
  build(scene){const out=[],G={};for(const b of bins.values()){const P=new Float32Array(b.n*3),N=new Float32Array(b.n*3),I=b.n>65535?new Uint32Array(b.i):new Uint16Array(b.i),UV=new Float32Array(b.n*2);let n=0,i=0;
      for(const [p,o,t,ix] of b.parts){P.set(p,n*3);N.set(o,n*3);UV.set(t,n*2);for(let j=0;j<ix.length;j++)I[i+j]=ix[j]+n;i+=ix.length;n+=p.length/3}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(UV,2));g.setIndex(new T.BufferAttribute(I,1));
      if(b.tag[0]==='#'){(G[b.tag.slice(1)]||(G[b.tag.slice(1)]=[])).push([g,b.mat]);b.parts=null;continue}const m=new T.Mesh(g,M[b.mat]);m.castShadow=m.receiveShadow=true;m.customDepthMaterial=depth;m.userData={tag:b.tag,mat:b.mat};m.matrixAutoUpdate=false;scene.add(m);out.push(m);b.parts=null}
    /* moving parts stay separate meshes; everything else is merged by tag and material */
    const add=(g,mat,tag,mx)=>{const m=new T.Mesh(g,M[mat]);m.castShadow=mat!=='paneL';m.receiveShadow=true;m.customDepthMaterial=depth;m.userData={tag,mat};m.matrixAutoUpdate=false;if(mx)m.matrix.copy(mx);m.matrixWorldNeedsUpdate=true;scene.add(m);out.push(m);return m};
    K.nodes=[];const J=new Map();placed.forEach(([name,tag,mx,dyn],i)=>{const parts=G[name]||[];if(dyn){K.nodes[i]=parts.map(([g,mat])=>add(g,mat,tag,mx));return}
      for(const [g,mat] of parts){const k=tag+'|'+mat,j=J.get(k)||(J.set(k,{tag,mat,l:[],n:0,i:0}),J.get(k));j.l.push([g,mx]);j.n+=g.attributes.position.count;j.i+=g.index.count}});
    for(const j of J.values()){const P=new Float32Array(j.n*3),N=new Float32Array(j.n*3),UV=new Float32Array(j.n*2),I=j.n>65535?new Uint32Array(j.i):new Uint16Array(j.i);let n=0,i=0;
      for(const [g,mx] of j.l){const e=mx.elements,p=g.attributes.position.array,o=g.attributes.normal.array,ix=g.index.array,c=p.length/3;UV.set(g.attributes.uv.array,n*2);
        for(let k=0;k<c;k++){const a=k*3,b=(n+k)*3,x=p[a],y=p[a+1],z=p[a+2],u=o[a],v=o[a+1],w=o[a+2];P[b]=e[0]*x+e[4]*y+e[8]*z+e[12];P[b+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[b+2]=e[2]*x+e[6]*y+e[10]*z+e[14];N[b]=e[0]*u+e[4]*v+e[8]*w;N[b+1]=e[1]*u+e[5]*v+e[9]*w;N[b+2]=e[2]*u+e[6]*v+e[10]*w}
        for(let k=0;k<ix.length;k++)I[i+k]=ix[k]+n;i+=ix.length;n+=c}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(UV,2));g.setIndex(new T.BufferAttribute(I,1));add(g,j.mat,j.tag)}
    atlas.needsUpdate=true;return out},
};
window.PWKit=K;
})();
