/* Scene, light, ground, sky, trees, X-Ray materials, highlight and flow tubes. */
(()=>{
const K=PWKit,{T,V,U,M,lin,HEAD}=K,S=PWSite;
const low=matchMedia('(pointer:coarse)').matches||innerWidth<820;

function make(host){
  const r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.86;
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;
  host.prepend(r.domElement);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.08,900);
  const skyT=K.tex('sky.jpg',1);skyT.mapping=T.EquirectangularReflectionMapping;skyT.wrapT=T.ClampToEdgeWrapping;

  const sun=new T.DirectionalLight(0xffe0ba,3.1);sun.position.set(-34,44,38);sun.castShadow=true;const c=sun.shadow.camera;c.left=-52;c.right=52;c.top=42;c.bottom=-42;c.near=5;c.far=130;sun.shadow.mapSize.setScalar(low?2048:4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;
  const hemi=new T.HemisphereLight(0x9fc0ea,0x5b4c38,.36);scene.add(sun,sun.target,hemi);

  /* sky dome: photo sky <-> blueprint night */
  const sky=new T.Mesh(new T.SphereGeometry(500,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:{value:skyT},k:{value:1}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D t;uniform float k;varying vec3 d;void main(){vec3 n=normalize(d);vec2 u=vec2(atan(n.z,n.x)/6.28318+.5,.5+asin(clamp(n.y*.94+.03,-1.,1.))/3.14159);u.x=fract(u.x+.18);vec3 c=texture2D(t,u,2.2).rgb;c=pow(c,vec3(2.2));float g=dot(c,vec3(.3,.5,.2));c=mix(vec3(g),c,.62)*vec3(.62,.66,.74);c=mix(c,vec3(.30,.34,.38),(1.-smoothstep(-.02,.16,n.y))*.55);c=pow(c,vec3(1./2.2));vec3 b=mix(vec3(.012,.045,.085),vec3(.004,.02,.045),smoothstep(0.,.5,n.y));gl_FragColor=vec4(mix(b,c,k),1.);}'}));
  sky.frustumCulled=false;scene.add(sky);

  /* ---------- ground ---------- */
  const PAD=[-46,-26,47,27];                                      // x0 z0 x1 z1
  const aoC=document.createElement('canvas');aoC.width=2048;aoC.height=Math.round(2048*53/93);
  const drawC=document.createElement('canvas');drawC.width=2048;drawC.height=1448;
  const aoT=new T.CanvasTexture(aoC),drT=new T.CanvasTexture(drawC);drT.anisotropy=8;aoT.flipY=drT.flipY=false;
  const gm=new T.MeshStandardMaterial({map:K.floorT,normalMap:K.floorN,normalScale:new T.Vector2(.7,.7),roughness:.95,metalness:0});
  gm.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{ao:{value:aoT},dr:{value:drT}});
    s.vertexShader='varying vec3 vFx;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvFx=(modelMatrix*vec4(transformed,1.)).xyz;');
    const R=[S.sheet2x(0),S.sheet2z(0),S.sheet2x(VWSheet.W),S.sheet2z(VWSheet.H)].map(n=>n.toFixed(4));
    s.fragmentShader='uniform sampler2D ao,dr;uniform float uLines;float gl2(vec2 p,float s,float w){vec2 q=abs(fract(p/s-.5)-.5)*s,d=fwidth(p)*1.1;vec2 a=1.-smoothstep(vec2(w),vec2(w)+d,q);a*=min(vec2(1.),vec2(w*2.)/d+.25);return max(a.x,a.y);}\n'+HEAD+s.fragmentShader
     .replace('#include <map_fragment>',`
      vec2 g=vFx.xz;float fd=distance(g,uC);bool pad=g.x>${PAD[0]}.&&g.x<${PAD[2]}.&&g.y>${PAD[1]}.&&g.y<${PAD[3]}.;
      vec3 c1=mapTexelToLinear(texture2D(map,g*.16)).rgb,c2=mapTexelToLinear(texture2D(map,g.yx*.053+.3)).rgb;
      float lu=dot(c1,vec3(.33)),l2=dot(c2,vec3(.33));vec3 con=mix(vec3(.205,.19,.165),c1*vec3(1.1,1.06,1.05),.42)*mix(1.,l2/.16,.28)*.86;
      float jt=gl2(g+vec2(.7,1.1),4.6,.012);con*=1.-.62*jt;con*=mix(.78,1.08,n3(vec3(g*.22,1.)));con*=mix(.9,1.05,n3(vec3(g*1.7,3.)));
      vec2 au=vec2((g.x-(${PAD[0]}.))/${PAD[2]-PAD[0]}.,(g.y-(${PAD[1]}.))/${PAD[3]-PAD[1]}.);float a=pad?texture2D(ao,au).r:1.;con*=mix(.3,1.,a);
      vec3 dirt=mix(vec3(.085,.068,.045),vec3(.085,.088,.048),n3(vec3(g*.13,7.)))*mix(.6,1.25,c1.r*3.)*mix(.75,1.1,n3(vec3(g*.9,2.)));
      float real=1.-smoothstep(uReal-7.,uReal,fd);
      vec3 blue=pad?vec3(.0022,.026,.052):vec3(.0012,.005,.011);
      diffuseColor.rgb=mix(blue,pad?con:dirt,real);`)
     .replace('#include <dithering_fragment>',`#include <dithering_fragment>
      float bl=(1.-real),far=exp(-fd*.016);gl_FragColor.rgb=mix(gl_FragColor.rgb,pad?gl_FragColor.rgb*vec3(.8,1.,1.):vec3(.006,.024,.045),bl*(pad?1.:1.));gl_FragColor.rgb=mix(gl_FragColor.rgb,pad?vec3(.012,.05,.095):vec3(.006,.024,.045),uX);
      float gr=gl2(g,2.,.012)*.16+gl2(g,10.,.02)*.26;vec3 add=vec3(.16,.62,.82)*gr*far*(pad?1.:.55);
      vec2 su=(g-vec2(${R[0]},${R[1]}))/vec2(${(R[2]-R[0]).toFixed(4)},${(R[3]-R[1]).toFixed(4)});
      if(su.x>0.&&su.x<1.&&su.y>0.&&su.y<1.)add+=vec3(.36,.86,.98)*texture2D(dr,su).r*(.30+uLines*.66)*exp(-max(fd-uBuild,0.)*.03);
      if(pad){vec2 e=min(g-vec2(${PAD[0]}.,${PAD[1]}.),vec2(${PAD[2]}.,${PAD[3]}.)-g);add+=vec3(.2,.75,.95)*exp(-min(e.x,e.y)*9.)*.8*(1.-uX);}
      gl_FragColor.rgb+=add*bl*(1.-.35*uX);
      float ring=abs(fd-uBuild);if(uBuild<200.)gl_FragColor.rgb+=vec3(.2,.98,.78)*(exp(-ring*5.)*.95+exp(-ring*.55)*.22)*exp(-uBuild*.012);
      float rr=abs(fd-uReal);if(uReal<200.&&uReal>0.)gl_FragColor.rgb+=vec3(.35,.95,.8)*exp(-rr*1.4)*.4;
      float hz=smoothstep(70.,240.,fd);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(.012,.045,.085),vec3(.46,.5,.53),real*(1.-uX)),hz);`)};
  const ground=new T.Mesh(new T.PlaneGeometry(900,900).rotateX(-Math.PI/2),gm);ground.receiveShadow=true;scene.add(ground);

  /* ---------- plant ---------- */
  const meshes=S.build(scene);
  { const x=aoC.getContext('2d'),k=aoC.width/93;x.fillStyle='#fff';x.fillRect(0,0,aoC.width,aoC.height);x.fillStyle='#000';
    for(const [b,a] of[[k*.9,.42],[k*.28,.6]]){x.filter=`blur(${b}px)`;x.globalAlpha=a;for(const [px,pz,w,d] of K.foot)x.fillRect((px-w/2-PAD[0])*k,(pz-d/2-PAD[1])*k,w*k,d*k)}
    x.filter='blur(14px)';x.globalAlpha=.12;let q=7;const R=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<120;i++){x.beginPath();x.ellipse(R()*2048,R()*1167,10+R()*60,8+R()*24,R()*3,0,7);x.fill()}aoT.needsUpdate=true }
  function drawSheet(){const im=new Image();return new Promise(ok=>{im.onload=()=>{const x=drawC.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,2048,1448);x.drawImage(im,0,0,2048,1448);const d=x.getImageData(0,0,2048,1448),p=d.data;for(let i=0;i<p.length;i+=4){const v=255-Math.min(p[i],p[i+1],p[i+2]);p[i]=p[i+1]=p[i+2]=Math.min(255,v*1.25)}x.putImageData(d,0,0);drT.needsUpdate=true;ok()};im.onerror=ok;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(VWSheet.svg('width="2048" height="1448"'))})}

  /* ---------- trees: leaf cards, darkened toward the trunk ---------- */
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  { const cv=document.createElement('canvas');cv.width=1536;cv.height=512;const x=cv.getContext('2d');
    for(let t=0;t<3;t++){const ox=t*512+256;x.strokeStyle='#3a3226';x.lineCap='round';const limbs=[];const br=(a,b,an,l,w)=>{const e=a+Math.cos(an)*l,f=b+Math.sin(an)*l;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(e,f);x.stroke();if(w>1.6)for(let i=0;i<3;i++)br(e,f,an+(rnd()-.5)*1.5,l*(.62+rnd()*.2),w*.62);else limbs.push([e,f])};
      br(ox,510,-1.57+(rnd()-.5)*.1,120+t*14,13);
      for(const [e,f] of limbs)for(let i=0;i<34;i++){const a=rnd()*6.28,R=Math.sqrt(rnd())*34,lx=e+Math.cos(a)*R,ly=f+Math.sin(a)*R*.8;if(Math.abs(lx-ox)>246||ly<6)continue;const L=.45+.45*rnd()+.25*(1-ly/420);x.fillStyle=`rgb(${50*L|0},${60*L|0},${40*L|0})`;x.beginPath();x.ellipse(lx,ly,2.2+rnd()*3.4,1.4+rnd()*1.8,rnd()*3.1,0,7);x.fill()}}
    const tt=new T.CanvasTexture(cv);tt.encoding=T.sRGBEncoding;tt.anisotropy=4;const tm=K.fx(new T.MeshStandardMaterial({map:tt,alphaTest:.35,side:T.DoubleSide,roughness:1}),{real:1,clean:1});
    const P=[],N=[],UVs=[],I=[];const card=(px,pz,h,ry,k)=>{const w=h*.98,b=P.length/3,cx=Math.cos(ry)*w/2,cz=-Math.sin(ry)*w/2;P.push(px-cx,-.3,pz-cz,px+cx,-.3,pz+cz,px+cx,h,pz+cz,px-cx,h,pz-cz);for(let i=0;i<4;i++)N.push(-.45,.45,.6);UVs.push(k/3+.004,0,(k+1)/3-.004,0,(k+1)/3-.004,1,k/3+.004,1);I.push(b,b+1,b+2,b,b+2,b+3)};
    for(let i=0;i<270;i++){const a=rnd()*6.283,e=1+rnd()*rnd()*1.1,px=Math.cos(a)*58*e+1,pz=Math.sin(a)*39*e;if(Math.abs(pz-3)<5&&px<-40)continue;const h=6.5+rnd()*6.5,k=rnd()*3|0,ry=rnd()*3;card(px,pz,h,ry,k);card(px,pz,h,ry+1.57,k)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(UVs,2));g.setIndex(I);const m=new T.Mesh(g,tm);m.receiveShadow=true;scene.add(m);make.trees=m }

  /* ---------- lattice towers and line outside the fence ---------- */
  { const pts=[],bar=(a,b)=>pts.push(...a,...b);const tower=(x,z)=>{const H=30,w=y=>y<20?3.4-y*.125:.9;for(const [a,b] of[[1,1],[1,-1],[-1,-1],[-1,1]])for(let y=0;y<H;y+=2.5){const p=w(y),q=w(y+2.5);bar([x+a*p,y,z+b*p],[x+a*q,y+2.5,z+b*q]);bar([x+a*p,y,z+b*p],[x-b*q*(a*b>0?1:-1)*(a*b>0?1:1),y+2.5,z+a*q*(a*b>0?1:-1)*(a*b>0?1:1)]);bar([x+a*p,y,z+b*p],[x-a*q,y+2.5,z+b*q])}
      for(const y of[20,24,28])for(const s of[-1,1]){bar([x,y,z+s*.9],[x,y+.6,z+s*5]);bar([x,y+1.6,z+s*.9],[x,y+.6,z+s*5])}};
    tower(-78,0);tower(-150,4);for(const s of[-1,1])for(const y of[19.2,23.2,27.2]){let a=[-150,y,4+s*5];for(let i=1;i<=16;i++){const t=i/16,b=[-150+72*t,y-Math.sin(t*3.14)*3,4-4*t+s*5];bar(a,b);a=b}}
    for(const z of S.PH){let a=[-78,19.2,z*2.4];for(let i=1;i<=16;i++){const t=i/16,b=[-78+(S.P.GRID1+78)*t,19.2-(19.2-10.6)*t-Math.sin(t*3.14)*2.2,z*2.4+(z*1.35-z*2.4)*t];bar(a,b);a=b}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));make.tower=new T.LineSegments(g,new T.LineBasicMaterial({color:lin(0x5c6872),transparent:true}));scene.add(make.tower)}

  /* ---------- blueprint wire edges ---------- */
  const wireM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:U,vertexShader:'varying vec3 vFx;void main(){vFx=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec2 uC;uniform float uBuild,uWire;varying vec3 vFx;void main(){float d=distance(vFx.xz,uC);if(d<uBuild||d>uWire)discard;gl_FragColor=vec4(vec3(.22,.92,.86)*mix(.35,1.,1.-smoothstep(uWire-5.,uWire,d)),.62);}'});
  let wire;function buildWire(){const parts=[];let n=0;for(const m of meshes){const mt=m.userData.mat;if(['brown','grey','glass','sign','lamp','rubber','black','copper'].includes(mt)||(mt==='galv'&&m.userData.tag==='FENCE'))continue;const cnt=m.geometry.index.count;if(cnt>170000)continue;const e=new T.EdgesGeometry(m.geometry,38).attributes.position.array;parts.push(e);n+=e.length}
    const P=new Float32Array(n);let i=0;for(const p of parts){P.set(p,i);i+=p.length}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));wire=new T.LineSegments(g,wireM);wire.frustumCulled=false;wire.visible=false;scene.add(wire)}

  /* ---------- X-Ray ghosts and selection ---------- */
  const VN='varying vec3 n,w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}';
  const ghost=(op,fs,extra={})=>new T.ShaderMaterial(Object.assign({transparent:true,uniforms:{o:{value:op},uTime:U.uTime},vertexShader:VN,fragmentShader:'uniform float o,uTime;varying vec3 n,w;void main(){vec3 e=normalize(cameraPosition-w),N=normalize(n)*(gl_FrontFacing?1.:-1.);float f=1.-abs(dot(N,e)),l=.5+.5*dot(N,normalize(vec3(-.5,.8,.5)));'+fs+'}'},extra));
  const X={dim:ghost(1,'float a=(pow(f,2.4)*.34+.018)*o*exp(-distance(cameraPosition,w)*.012);gl_FragColor=vec4(vec3(.1,.42,.86)*a,1.);',{blending:T.AdditiveBlending,depthWrite:false}),
    hot:ghost(1,'vec3 c=mix(vec3(.01,.16,.24),vec3(.09,.66,.72),l*l)+vec3(.3,.95,.95)*pow(f,3.)*.75;gl_FragColor=vec4(c,.93);'),
    sel:ghost(1,'vec3 c=mix(vec3(.01,.2,.2),vec3(.16,.82,.66),l*l)+vec3(.5,1.,.9)*pow(f,2.5)*.6;gl_FragColor=vec4(c,.96);'),
    hi:ghost(1,'vec3 c=mix(vec3(.02,.30,.27),vec3(.13,.72,.60),l)+vec3(.45,1.,.88)*pow(f,3.)*.55;gl_FragColor=vec4(c,.66*o);',{depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})};
  X.hot.side=X.sel.side=T.FrontSide;
  const byTag={};meshes.forEach(m=>{(byTag[m.userData.tag]||(byTag[m.userData.tag]=[])).push(m)});
  let hiMeshes=[],selTag=null,xray=null;
  function select(tag){hiMeshes.forEach(h=>scene.remove(h));hiMeshes=[];selTag=tag;if(xray)return setXray(xray);if(!tag)return;for(const m of byTag[tag]||[]){if(m.userData.mat==='sign'||m.userData.mat==='block')continue;const h=new T.Mesh(m.geometry,X.hi);h.renderOrder=2;h.matrixAutoUpdate=false;scene.add(h);hiMeshes.push(h)}}
  function setXray(tags){const was=xray;xray=tags;hiMeshes.forEach(h=>scene.remove(h));hiMeshes=[];
    for(const m of meshes){const t=m.userData.tag;if(!tags){m.material=M[m.userData.mat];m.visible=true;continue}
      const mt=m.userData.mat;m.visible=mt!=='sign'&&t!=='FENCE'&&t!=='SHED'&&!(t==='site'&&mt==='conc');m.material=t===selTag?X.sel:tags.includes(t)?X.hot:X.dim}
    make.trees.visible=make.tower.visible=!tags;if(!tags&&was)select(selTag)}

  /* ---------- flow tubes ---------- */
  const tubeM=col=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:U.uTime,c:{value:new T.Color(col)},g:{value:0},o:{value:1}},vertexShader:'varying vec2 u;varying vec3 n,w;attribute float len;varying float L;void main(){u=uv;L=len;w=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uTime,g,o;uniform vec3 c;varying vec2 u;varying vec3 n,w;varying float L;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}void main(){float f=1.-abs(dot(normalize(n),normalize(cameraPosition-w)));float s=u.x*L-uTime*2.6;float dash=smoothstep(.0,.12,fract(s*.28))*(1.-smoothstep(.22,.34,fract(s*.28)));vec2 q=vec2(s*7.,u.y*14.);float sp=step(.8,h(floor(q)))*step(length(fract(q)-.5),.34);vec3 k=mix(c*vec3(.12,.42,.7),c,.28+f*.55)+vec3(1.)*(dash*.75+sp*.5);gl_FragColor=vec4(k,(.5+f*.35+dash*.4)*o);}'});
  const flows={};let flow=null;
  function setFlow(id){if(flow)flow.visible=false;flow=null;if(!id)return;if(!flows[id]){const R=S.ROUTES[id],G=new T.Group(),mat=tubeM(R.color);for(const l of R.lines){const pts=(l.p||l).map(p=>V(...p)),cp=new T.CurvePath();for(let i=1;i<pts.length;i++)cp.add(new T.LineCurve3(pts[i-1],pts[i]));const len=cp.getLength(),soft=[];const n=Math.max(8,Math.round(len/.3));for(let i=0;i<=n;i++)soft.push(cp.getPointAt(i/n));const g=new T.TubeGeometry(new T.CatmullRomCurve3(soft),n*2,(l.r||R.r)*1.12,12);g.setAttribute('len',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(len),1));const m=new T.Mesh(g,mat);m.renderOrder=4;G.add(m)}scene.add(G);flows[id]=G}flow=flows[id];flow.visible=true}

  /* ---------- picking ---------- */
  const ray=new T.Raycaster(),boxes=[];
  const sphereFor={};for(const t in byTag){const b=new T.Box3();byTag[t].forEach(m=>{m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox)});sphereFor[t]=b}
  function pick(nx,ny,tags){ray.setFromCamera({x:nx,y:ny},cam);const near=meshes.filter(m=>m.userData.tag!=='FENCE'&&ray.ray.intersectsBox(m.geometry.boundingBox));const h=ray.intersectObjects(near,false)[0];return h&&tags.includes(h.object.userData.tag)?h.object.userData.tag:null}

  function env(){const p=new T.PMREMGenerator(r);const rt=p.fromEquirectangular(skyT);scene.environment=rt.texture;for(const m of Object.values(M))m.envMapIntensity=.62;gm.envMapIntensity=.4;p.dispose()}
  function size(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;r.setPixelRatio(Math.min(devicePixelRatio||1,api.dpr));r.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<.8?66:52;cam.updateProjectionMatrix()}
  const api={r,scene,cam,sky,sun,U,meshes,byTag,box:sphereFor,PAD,low,dpr:low?1.6:2,select,setXray,setFlow,pick,size,env,drawSheet,buildWire,get wire(){return wire},trees:()=>make.trees,tower:()=>make.tower,
    skyMix(k){sky.material.uniforms.k.value=k;make.tower.material.opacity=k},shadows(){r.shadowMap.needsUpdate=true},
    ready:()=>Promise.all(K.loads)};
  return api}
window.PWWorld={make};
})();
