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

  const sun=new T.DirectionalLight(0xffe0ba,3.1);sun.position.set(-46,58,44);sun.castShadow=true;const c=sun.shadow.camera;c.left=-76;c.right=76;c.top=66;c.bottom=-60;c.near=5;c.far=190;sun.shadow.mapSize.setScalar(low?2048:4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;
  const hemi=new T.HemisphereLight(0x9fc0ea,0x6b6458,.62);scene.add(sun,sun.target,hemi);sun.target.position.set(0,0,8);sun.position.z+=8;sun.target.updateMatrixWorld();

  /* sky dome: photo sky <-> blueprint night */
  const sky=new T.Mesh(new T.SphereGeometry(500,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:{value:skyT},k:{value:1}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D t;uniform float k;varying vec3 d;void main(){vec3 n=normalize(d);vec2 u=vec2(atan(n.z,n.x)/6.28318+.5,.5+asin(clamp(n.y*.94+.03,-1.,1.))/3.14159);u.x=fract(u.x+.18);vec3 c=texture2D(t,u,2.2).rgb;c=pow(c,vec3(2.2));float g=dot(c,vec3(.3,.5,.2));c=mix(vec3(g),c,.8)*vec3(.98,1.06,1.16)+vec3(.02,.045,.085)*smoothstep(0.,.5,n.y);c=mix(c,vec3(.40,.47,.54),(1.-smoothstep(-.02,.16,n.y))*.55);c=pow(c,vec3(1./2.2));vec3 b=mix(vec3(.012,.045,.085),vec3(.004,.02,.045),smoothstep(0.,.5,n.y));gl_FragColor=vec4(mix(b,c,k),1.);}'}));
  sky.frustumCulled=false;scene.add(sky);

  /* ---------- ground ---------- */
  const PAD=S.PAD,PW=PAD[2]-PAD[0],PD=PAD[3]-PAD[1],f1=n=>n.toFixed(1);   // x0 z0 x1 z1
  const aoC=document.createElement('canvas');aoC.width=low?1024:2048;aoC.height=Math.round(aoC.width*PD/PW);
  const drawC=document.createElement('canvas');drawC.width=low?1024:2048;drawC.height=Math.round(drawC.width*PD/PW);
  const aoT=new T.CanvasTexture(aoC),drT=new T.CanvasTexture(drawC);drT.anisotropy=8;aoT.flipY=drT.flipY=false;
  const gm=new T.MeshStandardMaterial({map:K.gravelT,normalMap:K.gravelN,normalScale:new T.Vector2(1.15,1.15),roughness:.96,metalness:0});
  gm.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{ao:{value:aoT},dr:{value:drT},rdT:{value:K.roadT},grT:{value:K.grassT}});
    s.vertexShader='varying vec3 vFx;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvFx=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='uniform sampler2D ao,dr,rdT,grT;uniform float uLines;float gl2(vec2 p,float s,float w){vec2 q=abs(fract(p/s-.5)-.5)*s,d=fwidth(p)*1.1;vec2 a=1.-smoothstep(vec2(w),vec2(w)+d,q);a*=min(vec2(1.),vec2(w*2.)/d+.25);return max(a.x,a.y);}\n'+
      'float bx2(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return max(d.x,d.y);}\n'+HEAD+s.fragmentShader
     .replace('#include <map_fragment>',`
      vec2 g=vFx.xz;float fd=distance(g,uC);bool pad=g.x>${f1(PAD[0])}&&g.x<${f1(PAD[2])}&&g.y>${f1(PAD[1])}&&g.y<${f1(PAD[3])};
      /* ring road, the way out through the gate and the apron at the building */
      float ro=bx2(g,vec2(0.,2.4),vec2(52.6,48.)),ri=bx2(g,vec2(0.,2.3),vec2(47.4,42.7)),road=max(ro,-ri);
      float ex=bx2(g,vec2(330.,47.7),vec2(290.,2.7));road=min(road,ex);road=min(road,bx2(g,vec2(33.,53.),vec2(8.,3.)));
      float rd=1.-smoothstep(-.03,.05,road);
      vec3 c1=mapTexelToLinear(texture2D(map,g*.34)).rgb,c2=mapTexelToLinear(texture2D(map,g.yx*.061+.3)).rgb,c3=mapTexelToLinear(texture2D(map,vec2(g.x*.78-g.y*.62,g.x*.62+g.y*.78)*.27)).rgb;
      float l2=dot(c2,vec3(.33)),nn=n3(vec3(g*.11,1.)),n2=n3(vec3(g*.9,3.));vec3 con=mix(c1,c3,.45);con=pow(con*1.25,vec3(1.35))*vec3(.60,.605,.61)*mix(.95,1.03,l2/.3)*mix(.9,1.06,nn)*mix(.92,1.05,n2);
      con=mix(con,con*vec3(.72,.8,.55),smoothstep(.62,.8,n3(vec3(g*.37,9.)))*.25);
      vec3 rc=mapTexelToLinear(texture2D(rdT,g*.12)).rgb;rc=mix(vec3(dot(rc,vec3(.33))),rc,.35)*mix(.62,.95,n3(vec3(g*.23,5.)))*mix(.85,1.,n3(vec3(g*6.,2.)));
      float along=abs(abs(g.x)-50.)<2.7&&g.y>-43.&&g.y<47.7?g.y:g.x,mid=min(min(abs(abs(g.x)-50.)+step(47.7,g.y)*9.+step(g.y,-43.)*9.,abs(g.y+43.)+step(50.,abs(g.x))*9.),abs(g.y-47.7)+step(g.x,-50.)*9.);
      float mk=(1.-smoothstep(.05,.075,mid))*step(fract(along/4.),.45)*.55*n3(vec3(g*5.,4.))*1.4;rc=mix(rc,vec3(.5,.49,.45),clamp(mk,0.,.7));
      con=mix(con,rc,rd);
      vec2 au=vec2((g.x-(${f1(PAD[0])}))/${f1(PW)},(g.y-(${f1(PAD[1])}))/${f1(PD)});float a=pad?texture2D(ao,au).r:1.;con*=mix(.24,1.,a);
      vec3 gs=mapTexelToLinear(texture2D(grT,g*.21)).rgb,g2=mapTexelToLinear(texture2D(grT,g.yx*.047+.2)).rgb;vec3 dirt=mix(gs,g2,.4)*vec3(.34,.42,.24)*mix(.6,1.15,n3(vec3(g*.13,7.)))*mix(.8,1.1,n3(vec3(g*.9,2.)));dirt=mix(dirt,rc,rd);
      float real=1.-smoothstep(uReal-7.,uReal,fd);
      vec3 blue=pad?vec3(.0022,.026,.052):vec3(.0012,.005,.011);
      diffuseColor.rgb=mix(blue,pad?con:dirt,real);`)
     .replace('#include <normal_fragment_maps>','vec3 fxN=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,fxN,pad?rd*.85:.75));')
     .replace('#include <dithering_fragment>',`#include <dithering_fragment>
      float bl=(1.-real),far=exp(-fd*.013);gl_FragColor.rgb=mix(gl_FragColor.rgb,pad?gl_FragColor.rgb*vec3(.8,1.,1.):vec3(.006,.024,.045),bl);gl_FragColor.rgb=mix(gl_FragColor.rgb,pad?vec3(.012,.05,.095):vec3(.006,.024,.045),uX);
      float gr=gl2(g,2.,.012)*.12+gl2(g,10.,.02)*.24;vec3 add=vec3(.16,.62,.82)*gr*far*(pad?1.:.55);
      if(pad)add+=vec3(.36,.86,.98)*texture2D(dr,au).r*(.34+uLines*.62)*exp(-max(fd-uBuild,0.)*.03);
      gl_FragColor.rgb+=add*bl*(1.-.35*uX);
      float ring=abs(fd-uBuild);if(uBuild<200.)gl_FragColor.rgb+=vec3(.2,.98,.78)*(exp(-ring*5.)*.95+exp(-ring*.55)*.22)*exp(-uBuild*.012);
      float rr=abs(fd-uReal);if(uReal<200.&&uReal>0.)gl_FragColor.rgb+=vec3(.35,.95,.8)*exp(-rr*1.4)*.4;
      float hz=smoothstep(90.,330.,distance(vFx,cameraPosition));gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(.012,.045,.085),vec3(.63,.69,.73),real*(1.-uX)),hz);`)};
  const ground=new T.Mesh(new T.PlaneGeometry(900,900).rotateX(-Math.PI/2),gm);ground.receiveShadow=true;scene.add(ground);

  /* ---------- plant ---------- */
  const meshes=S.build(scene);
  { const x=aoC.getContext('2d'),k=aoC.width/PW;x.fillStyle='#fff';x.fillRect(0,0,aoC.width,aoC.height);x.fillStyle='#000';
    const L=document.createElement('canvas');L.width=aoC.width;L.height=aoC.height;const y=L.getContext('2d');for(const [px,pz,w,d] of K.foot)y.fillRect((px-w/2-PAD[0])*k,(pz-d/2-PAD[1])*k,w*k,d*k);
    for(const [b,a] of[[k*1.1,.4],[k*.3,.6]]){x.filter=`blur(${b}px)`;x.globalAlpha=a;x.drawImage(L,0,0)}
    x.filter='none';x.globalAlpha=1;aoT.needsUpdate=true }
  function drawSheet(){S.plan(drawC);drT.needsUpdate=true;return Promise.resolve()}

  /* ---------- trees: leaf cards, darkened toward the trunk ---------- */
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  { const cv=document.createElement('canvas');cv.width=1536;cv.height=512;const x=cv.getContext('2d');
    for(let t=0;t<3;t++){const ox=t*512+256;x.strokeStyle='#3a3226';x.lineCap='round';const limbs=[];const br=(a,b,an,l,w)=>{const e=a+Math.cos(an)*l,f=b+Math.sin(an)*l;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(e,f);x.stroke();if(w>1.6)for(let i=0;i<3;i++)br(e,f,an+(rnd()-.5)*1.5,l*(.62+rnd()*.2),w*.62);else limbs.push([e,f])};
      br(ox,510,-1.57+(rnd()-.5)*.1,120+t*14,13);
      for(const [e,f] of limbs)for(let i=0;i<34;i++){const a=rnd()*6.28,R=Math.sqrt(rnd())*34,lx=e+Math.cos(a)*R,ly=f+Math.sin(a)*R*.8;if(Math.abs(lx-ox)>246||ly<6)continue;const L=.45+.45*rnd()+.25*(1-ly/420);x.fillStyle=`rgb(${50*L|0},${60*L|0},${40*L|0})`;x.beginPath();x.ellipse(lx,ly,2.2+rnd()*3.4,1.4+rnd()*1.8,rnd()*3.1,0,7);x.fill()}}
    const tt=new T.CanvasTexture(cv);tt.encoding=T.sRGBEncoding;tt.anisotropy=4;const tm=K.fx(new T.MeshStandardMaterial({map:tt,alphaTest:.35,side:T.DoubleSide,roughness:1}),{real:1,clean:1});
    const P=[],N=[],UVs=[],I=[];const card=(px,pz,h,ry,k)=>{const w=h*.98,b=P.length/3,cx=Math.cos(ry)*w/2,cz=-Math.sin(ry)*w/2;P.push(px-cx,-.3,pz-cz,px+cx,-.3,pz+cz,px+cx,h,pz+cz,px-cx,h,pz-cz);for(let i=0;i<4;i++)N.push(-.45,.45,.6);UVs.push(k/3+.004,0,(k+1)/3-.004,0,(k+1)/3-.004,1,k/3+.004,1);I.push(b,b+1,b+2,b,b+2,b+3)};
    /* a tree belt around the fence, open to the north where the lines leave */
    for(let i=0;i<420;i++){const side=i%10,e=5+rnd()*rnd()*60,u=rnd();let px,pz;if(side<3){px=PAD[0]-e;pz=PAD[1]-30+u*(PD+60)}else if(side<6){px=PAD[2]+e;pz=PAD[1]-30+u*(PD+60);if(Math.abs(pz-47.7)<7)continue}else if(side<9){px=PAD[0]-40+u*(PW+80);pz=PAD[3]+e}else{px=PAD[0]-60+u*(PW+120);pz=PAD[1]-30-e*2.4;if([-33,27.5].some(t=>Math.abs(px-t+(-96-pz)*.045)<13))continue}
      const h=6.5+rnd()*7.5,k=rnd()*3|0,ry=rnd()*3;card(px,pz,h,ry,k);card(px,pz,h,ry+1.57,k)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(UVs,2));g.setIndex(I);const m=new T.Mesh(g,tm);m.receiveShadow=true;scene.add(m);make.trees=m }

  /* ---------- blueprint wire edges ---------- */
  const wireM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:U,vertexShader:'varying vec3 vFx;void main(){vFx=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec2 uC;uniform float uBuild,uWire;varying vec3 vFx;void main(){float d=distance(vFx.xz,uC);if(d<uBuild||d>uWire)discard;gl_FragColor=vec4(vec3(.22,.92,.86)*mix(.35,1.,1.-smoothstep(uWire-5.,uWire,d)),.62);}'});
  /* crease edges; vertices are matched by position on a 1 mm grid */
  function edges(geo,mx){const P=geo.attributes.position.array,I=geo.index.array,n=P.length/3,id=new Uint32Array(n),H=new Map();for(let i=0;i<n;i++){const k=Math.round(P[i*3]*1e3)+'_'+Math.round(P[i*3+1]*1e3)+'_'+Math.round(P[i*3+2]*1e3);let j=H.get(k);if(j===undefined)H.set(k,j=i);id[i]=j}
    const E=new Map(),N=new Float32Array(I.length),out=[],e=mx.elements,add=(a)=>{const x=P[a*3],y=P[a*3+1],z=P[a*3+2];out.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])};
    for(let t=0;t<I.length;t+=3){const a=id[I[t]],b=id[I[t+1]],c=id[I[t+2]];if(a===b||b===c||a===c)continue;const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;N[t]=x/=l;N[t+1]=y/=l;N[t+2]=z/=l;
      for(const [p,q] of[[a,b],[b,c],[c,a]]){const k=p<q?p*n+q:q*n+p,o=E.get(k);if(o===undefined)E.set(k,t);else{E.delete(k);if(N[o]*x+N[o+1]*y+N[o+2]*z<.788){add(p);add(q)}}}}
    return out}
  let wire;function buildWire(){const parts=[];let n=0;for(const m of meshes){const mt=m.userData.mat;if(['brown','grey','glass','sign','lamp','rubber','black','copper'].includes(mt)||['TWR','FENCE','FW'].includes(m.userData.tag)||mt==='cable')continue;const e=edges(m.geometry,m.matrix);parts.push(e);n+=e.length}
    const P=new Float32Array(n);let i=0;for(const p of parts){P.set(p,i);i+=p.length}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));wire=new T.LineSegments(g,wireM);wire.frustumCulled=false;wire.visible=false;scene.add(wire)}

  /* ---------- X-Ray ghosts and selection ---------- */
  const VN='varying vec3 n,w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}';
  const ghost=(op,fs,extra={})=>new T.ShaderMaterial(Object.assign({transparent:true,uniforms:{o:{value:op},uTime:U.uTime},vertexShader:VN,fragmentShader:'uniform float o,uTime;varying vec3 n,w;void main(){vec3 e=normalize(cameraPosition-w),N=normalize(n)*(gl_FrontFacing?1.:-1.);float f=1.-abs(dot(N,e)),l=.5+.5*dot(N,normalize(vec3(-.5,.8,.5)));'+fs+'}'},extra));
  const X={dim:ghost(1,'float a=(pow(f,2.4)*.34+.018)*o*exp(-distance(cameraPosition,w)*.012);gl_FragColor=vec4(vec3(.1,.42,.86)*a,1.);',{blending:T.AdditiveBlending,depthWrite:false}),
    hot:ghost(1,'vec3 c=mix(vec3(.01,.16,.24),vec3(.09,.66,.72),l*l)+vec3(.3,.95,.95)*pow(f,3.)*.75;gl_FragColor=vec4(c,.93);'),
    sel:ghost(1,'vec3 c=mix(vec3(.01,.2,.2),vec3(.16,.82,.66),l*l)+vec3(.5,1.,.9)*pow(f,2.5)*.6;gl_FragColor=vec4(c,.96);'),
    hi:ghost(1,'vec3 c=mix(vec3(.02,.30,.27),vec3(.13,.72,.60),l)+vec3(.45,1.,.88)*pow(f,3.)*.55;gl_FragColor=vec4(c,(.2+.5*pow(f,2.))*o);',{depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})};
  X.hot.side=X.sel.side=T.FrontSide;
  const byTag={};meshes.forEach(m=>{(byTag[m.userData.tag]||(byTag[m.userData.tag]=[])).push(m)});
  let hiMeshes=[],selTag=null,xray=null;
  function select(tag){hiMeshes.forEach(h=>scene.remove(h));hiMeshes=[];selTag=tag;if(xray)return setXray(xray);if(!tag)return;for(const m of byTag[tag]||[]){if(m.userData.mat==='sign'||m.userData.mat==='block')continue;const h=new T.Mesh(m.geometry,X.hi);h.renderOrder=2;h.matrixAutoUpdate=false;h.matrix=m.matrix;h.matrixWorldNeedsUpdate=true;scene.add(h);hiMeshes.push(h)}}
  function setXray(tags){const was=xray;xray=tags;hiMeshes.forEach(h=>scene.remove(h));hiMeshes=[];
    for(const m of meshes){const t=m.userData.tag;if(!tags){m.material=M[m.userData.mat];m.visible=!m.userData.off;continue}
      const mt=m.userData.mat;m.visible=mt!=='sign'&&!m.userData.off&&t!=='FENCE'&&t!=='ROOF'&&t!=='FW'&&!(t==='site'&&(mt==='conc'||mt==='steel'))&&mt!=='tile';m.material=t===selTag?X.sel:tags.includes(t)?X.hot:X.dim}
    make.trees.visible=!tags;if(!tags&&was)select(selTag)}

  /* ---------- flow tubes ---------- */
  const tubeM=col=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:U.uTime,c:{value:new T.Color(col)},g:{value:0},o:{value:1}},vertexShader:'varying vec2 u;varying vec3 n,w;attribute float len;varying float L;void main(){u=uv;L=len;w=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float uTime,g,o;uniform vec3 c;varying vec2 u;varying vec3 n,w;varying float L;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}void main(){float f=1.-abs(dot(normalize(n),normalize(cameraPosition-w)));float s=u.x*L-uTime*2.6;float dash=smoothstep(.0,.12,fract(s*.28))*(1.-smoothstep(.22,.34,fract(s*.28)));vec2 q=vec2(s*7.,u.y*14.);float sp=step(.8,h(floor(q)))*step(length(fract(q)-.5),.34);vec3 k=mix(c*vec3(.12,.42,.7),c,.28+f*.55)+vec3(1.)*(dash*.75+sp*.5);gl_FragColor=vec4(k,(.5+f*.35+dash*.4)*o);}'});
  const flows={};let flow=null;
  function setFlow(id,live=true){if(flow)flow.visible=false;flow=null;if(!id)return;if(!flows[id]){const R=S.ROUTES[id],G=new T.Group(),mat=tubeM(R.color);for(const l of R.lines){const pts=(l.p||l).map(p=>V(...p)),cp=new T.CurvePath();for(let i=1;i<pts.length;i++)cp.add(new T.LineCurve3(pts[i-1],pts[i]));const len=cp.getLength(),soft=[];const n=Math.max(8,Math.round(len/.3));for(let i=0;i<=n;i++)soft.push(cp.getPointAt(i/n));const g=new T.TubeGeometry(new T.CatmullRomCurve3(soft),n*2,(l.r||R.r)*1.12,12);g.setAttribute('len',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(len),1));const m=new T.Mesh(g,mat);m.renderOrder=4;m.userData.after=l.after;G.add(m)}scene.add(G);flows[id]=G}flow=flows[id];flow.visible=true;flow.children.forEach(m=>m.visible=live||!m.userData.after)}

  /* ---------- picking ---------- */
  const ray=new T.Raycaster(),boxes=[];
  const sphereFor={};for(const t in byTag){const b=new T.Box3();byTag[t].forEach(m=>{m.geometry.computeBoundingBox();m.updateMatrixWorld(true);b.union(m.userData.box=m.geometry.boundingBox.clone().applyMatrix4(m.matrix))});sphereFor[t]=b}
  function pick(nx,ny,tags){ray.setFromCamera({x:nx,y:ny},cam);const near=meshes.filter(m=>m.visible&&m.userData.tag!=='FENCE'&&ray.ray.intersectsBox(m.userData.box));const h=ray.intersectObjects(near,false)[0];return h&&tags.includes(h.object.userData.tag)?h.object.userData.tag:null}

  /* moving parts: isolator arms (1 closed, 0 folded) and the breaker flag */
  const armT={};function arm(tag,t){armT[tag]=t;for(const [i,j,x,z] of S.arms[tag]||[]){const a=S.armM(x,z,t,S.busY(x));[i,j].forEach((n,q)=>K.nodes[n].forEach(m=>{m.matrix.copy(a[q]);m.matrixWorldNeedsUpdate=true}))}}
  function flag(on){[[S.flags.on,on],[S.flags.off,!on]].forEach(([n,v])=>K.nodes[n].forEach(m=>{m.userData.off=!v;m.visible=v}))}flag(true);
  function env(){const p=new T.PMREMGenerator(r);const rt=p.fromEquirectangular(skyT);scene.environment=rt.texture;for(const m of Object.values(M))m.envMapIntensity=.62;gm.envMapIntensity=.4;p.dispose()}
  function size(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;r.setPixelRatio(Math.min(devicePixelRatio||1,api.dpr));r.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<.8?66:52;cam.updateProjectionMatrix()}
  const api={r,scene,cam,sky,sun,U,meshes,byTag,box:sphereFor,PAD,low,dpr:low?1.6:2,select,arm,flag,setXray,setFlow,pick,size,env,drawSheet,buildWire,get wire(){return wire},trees:()=>make.trees,plan:drawC,
    skyMix(k){sky.material.uniforms.k.value=k},shadows(){r.shadowMap.needsUpdate=true},
    ready:()=>Promise.all(K.loads)};
  return api}
window.PWWorld={make};
})();
