/* A 150/20 kV outdoor switchyard laid out the way utilities build them:
   two strung busbars down the middle, line bays to the north, transformer
   bays to the south, a coupler between the busbars, ring road, control building.
   x runs along the busbars, z runs from the lines (-) to the building (+). Metres. */
(()=>{
const K=PWKit,{T,V,U,M,lin}=K;
const PH=[-2.6,0,2.6],HB=5.4,BUS_H=9.7,BUSZ=[-8,8],FR=[-44.5,-11,22,44.5];
const PAD=[-57,-51,57,74];
/* bays: id, x, side (-1 lines, 1 transformers), busbar in use */
const BAYS=[{id:'L1',x:-38.5,s:-1,on:0,name:'Line 1'},{id:'L2',x:-27.5,s:-1,on:1,name:'Line 2'},{id:'T1',x:-16.5,s:1,on:0,name:'Transformer 1'},{id:'BC',x:-5.5,s:0,on:2,name:'Bus coupler'},
  {id:'T2',x:5.5,s:1,on:1,name:'Transformer 2'},{id:'L3',x:16.5,s:-1,on:0,name:'Line 3'},{id:'T3',x:27.5,s:1,on:0,name:'Transformer 3'},{id:'L4',x:38.5,s:-1,on:1,name:'Line 4'}];
const bay=Object.fromEntries(BAYS.map(b=>[b.id,b]));
const D={CB:16,CT:20.5,VT:24.6,LA:28.2,TR:36,LI:25.6,CVT:30.4,LLA:33.4,GAN:36.8};
const B1={x0:-30,x1:14,z0:53,z1:65,h:4.3};
const wx=(b,k)=>b.x-PH[k];                                       // phase k of a bay, world x
const Y=-Math.PI/2;                                              // device +x points to +z

/* ---------- supports and small parts ---------- */
function column(x,z,h,w=.46){K.plinth(1,.35,1,x,z);K.box(w+.16,.04,w+.16,'galv',x,.37,z);const c=[[-1,-1],[1,-1],[1,1],[-1,1]],r=w/2;
  for(const [a,b] of c){K.bar([x+a*r,.36,z+b*r],[x+a*r,h,z+b*r],.07,.07,'galv');K.cyl(.018,.018,.09,'galv',x+a*(r+.06),.41,z+b*(r+.06),6)}
  const n=Math.round((h-.4)/.5),st=(h-.45)/n;for(let i=0;i<n;i++)c.forEach(([a,b],j)=>{const [e,f]=c[(j+1)%4],y=.4+i*st,k=i%2;K.bar([x+(k?e:a)*r,y,z+(k?f:b)*r],[x+(k?a:e)*r,y+st,z+(k?b:f)*r],.036,.036,'galv')});
  K.box(w+.14,.07,w+.14,'galv',x,h,z)}
function lattice(p,q,w,h,n,m=.055){/* box truss between two points along x or z or y */
  const A=V(...p),B=V(...q),d=B.clone().sub(A),L=d.length();d.normalize();const u=Math.abs(d.y)>.9?V(1,0,0):V(0,1,0),r=V(0,0,0).crossVectors(d,u).normalize(),c=[[-1,-1],[1,-1],[1,1],[-1,1]],at=(t,i)=>A.clone().addScaledVector(d,t*L).addScaledVector(r,c[i%4][0]*w/2).addScaledVector(u,c[i%4][1]*h/2).toArray();
  for(let i=0;i<4;i++){K.bar(at(0,i),at(1,i),m*1.5,m*1.5,'galv');for(let j=0;j<n;j++){const k=(j+i)%2;K.bar(at(j/n,i+k),at((j+1)/n,i+1-k),m,m,'galv');K.bar(at((j+1)/n,i),at((j+1)/n,i+1),m*.8,m*.8,'galv')}}}
const kiosk=(x,z,t)=>{K.plinth(1.1,.25,.75,x,z);K.box(.95,1.55,.6,'paint',x,1.03,z);K.box(1.05,.06,.72,'paintD',x,1.84,z);for(const s of[-1,1]){K.box(.43,1.4,.025,'paint',x+s*.225,1.03,z+.31);K.box(.03,.14,.03,'black',x+s*.05,1.05,z+.335)}};

/* ---------- device prototypes, drawn along +x with phases on z ---------- */
function protos(lt){const o={lite:lt},q=lt?'_':'';
  /* pantograph busbar isolator: posts stand diagonally, one under each busbar phase */
  K.proto('panto'+q,()=>PH.forEach((z,k)=>{const x=PH[k];column(x,z,3.1);K.box(.5,.16,.5,'galv',x,3.2,z);K.insul(x,3.28,z,1.6,.165,'brown');K.insul(x+.34,3.28,z,1.6,.06,'brown');K.cyl(.13,.15,.12,'silver',x,4.95,z,16);K.box(.62,.2,.34,'alu',x,5.14,z);K.box(.34,.2,.26,'alu',x,5.34,z);
    K.rod([x+.34,.8,z],[x+.34,3.25,z],.028,'galv');K.box(.42,.6,.34,'paint',x+.44,1.25,z);K.box(.36,.5,.02,'paintD',x+.44,1.25,z+.18);K.rod([x+.3,.95,z],[x+.3,.35,z],.025,'galv')}),o);
  K.proto('arm1'+q,()=>{for(const s of[-.09,.09])K.rod([s,0,0],[s*.7,2.2,0],.032,'alu',10);K.cyl(.09,.09,.3,'silver',0,0,0,14,0,Math.PI/2);K.cyl(.075,.075,.3,'silver',0,2.2,0,14,0,Math.PI/2);K.rod([0,0,.1],[0,1.1,.03],.014,'silver')},o);
  K.proto('arm2'+q,()=>{for(const s of[-.06,.06])K.rod([s,0,0],[s*.6,2.2,0],.026,'alu',10);K.box(.07,.07,.62,'copper',0,2.22,0);for(const s of[-1,1])K.rod([0,2.2,s*.3],[0,2.36,s*.42],.02,'copper')},o);
  /* live-tank SF6 breaker, vertical chambers on a shared drive beam */
  K.proto('cb'+q,()=>{for(const z of PH){column(0,z,2.05,.52);K.box(.62,.42,.62,'paint',0,2.3,z);K.flange([0,2.55,z],[0,1,0],.17,'silver',10);K.insul(0,2.62,z,1.36,.18,'grey');K.cyl(.2,.2,.2,'silver',0,4.06,z,20);K.rod([.16,4.06,z],[.5,4.06,z],.05,'alu');K.box(.16,.14,.05,'alu',.52,4.06,z);K.insul(0,4.18,z,1.1,.21,'grey');K.cyl(.19,.21,.16,'silver',0,5.34,z,20);K.cyl(.1,.16,.06,'silver',0,5.45,z,18);K.rod([-.14,5.36,z],[-.42,5.4,z],.045,'alu');
      K.box(.16,.5,.03,'silver',.33,2.32,z)}
    K.box(.2,.26,5.2,'galv',0,2.3,0);K.rod([.0,2.3,-2.6],[0,2.3,2.6],.05,'silver');
    K.plinth(1,.3,.85,.95,1.3);K.box(.85,1.6,.7,'paint',.95,1.15,1.3);K.box(.95,.06,.8,'paintD',.95,1.98,1.3);K.box(.74,1.46,.03,'paint',.95,1.16,1.66);K.box(.04,.18,.04,'black',1.22,1.15,1.69);K.gauge(.82,1.6,1.67,.09);K.box(.24,.15,.02,'pane',1.08,1.62,1.68);K.rod([.95,1.95,1.3],[.3,2.3,1.3],.05,'galv');K.warn(.74,.78,1.68,.18);
    for(const a of[-.2,.2])K.rod([.95+a,.4,1.3],[.95+a,0,1.3],.04,'galv')},o);
  if(!lt)for(const [n,m,t] of[['flag1','red','I'],['flag0','green','O']])K.proto(n,()=>K.box(.3,.2,.03,m,1.08,1.62,1.7).sign(t,'',n==='flag1'?'red':'green',1.08,1.62,1.72,.28,0,{flat:1}));
  K.proto('ct'+q,()=>{for(const z of PH){column(0,z,2.5);K.box(.6,.42,.6,'paint',0,2.76,z);K.box(.3,.28,.14,'paintD',0,2.72,z+.35);K.flange([0,3,z],[0,1,0],.2,'silver',10);K.insul(0,3.07,z,1.5,.2,'brown');K.cyl(.3,.24,.12,'silver',0,4.64,z,22);K.cyl(.36,.36,.62,'paint',0,5.02,z,26);K.rod([0,5.05,z-.4],[0,5.05,z+.4],.24,'paint',22);K.lathe([[.36,0],[.34,.07],[.2,.12],[.2,.34],[0,.36]],'silver',0,5.33,z,22);
      for(const s of[-1,1]){K.rod([s*.34,5.12,z],[s*.62,5.12,z],.055,'alu');K.box(.05,.2,.16,'alu',s*.64,5.16,z)}K.rod([.18,2.6,z+.36],[.18,.3,z+.36],.026,'galv')}
    kiosk(.0,0,'')},o);
  K.proto('cvt'+q,()=>{for(const z of PH){column(0,z,2.5);K.box(.62,.62,.62,'paint',0,2.86,z);K.box(.3,.34,.14,'paintD',0,2.82,z+.36);K.flange([0,3.2,z],[0,1,0],.19,'silver',10);K.insul(0,3.27,z,.98,.185,'brown');K.cyl(.2,.2,.09,'silver',0,4.29,z,18);K.insul(0,4.34,z,.9,.185,'brown');K.cyl(.2,.22,.14,'silver',0,5.3,z,18);K.cyl(.11,.18,.06,'silver',0,5.4,z,16);K.rod([.18,2.55,z+.36],[.18,.3,z+.36],.026,'galv')}},o);
  K.proto('la'+q,()=>{for(const z of PH){column(0,z,2.5);for(const a of[0,2.1,4.2])K.cyl(.05,.05,.13,'brown',Math.cos(a)*.13,2.6,z+Math.sin(a)*.13,10);K.cyl(.2,.2,.06,'silver',0,2.7,z,18);K.insul(0,2.73,z,1.22,.15,'grey');K.cyl(.13,.13,.1,'silver',0,4,z,16);K.insul(0,4.05,z,1.15,.15,'grey');K.cyl(.13,.13,.1,'silver',0,5.25,z,16);
      K.put(new T.TorusGeometry(.42,.03,lt?6:8,lt?18:32),'alu',new T.Matrix4().makeRotationX(Math.PI/2).setPosition(0,4.95,z));for(const a of[0,2.1,4.2])K.rod([0,5.25,z],[Math.cos(a)*.42,4.95,z+Math.sin(a)*.42],.014,'alu',6);
      K.box(.2,.26,.14,'paint',0,1.7,z+.32);K.gauge(0,1.74,z+.4,.07);K.rod([.12,2.62,z],[.06,1.8,z+.3],.016,'copper',6);K.rod([.06,1.58,z+.32],[.06,.3,z+.32],.016,'copper',6)}},o);
  /* centre-break line isolator with earth switch */
  K.proto('liso'+q,()=>{for(const x of[-1.05,1.05]){for(const z of[-2.6,2.6])column(x,z,2.95,.4);K.box(.22,.2,6.2,'galv',x,3.08,0)}
    for(const z of PH){K.box(2.6,.14,.24,'galv',0,3.24,z);for(const x of[-1.05,1.05]){K.cyl(.17,.17,.07,'silver',x,3.35,z,18);K.insul(x,3.39,z,1.6,.165,'brown');K.cyl(.12,.14,.14,'silver',x,5.08,z,16);K.box(.3,.14,.2,'alu',x,5.2,z);K.rod([x-Math.sign(x)*.05,5.28,z],[x*.04,5.28,z],.045,'alu',12)}K.box(.24,.18,.16,'copper',0,5.28,z);K.rod([1.35,3.3,z],[1.35,3.42,z+2.05],.022,'yellow')}
    K.rod([-1.05,1.1,2.95],[-1.05,3.1,2.95],.035,'galv');K.box(.55,.8,.42,'paint',-1.05,1.35,3.2);K.box(.46,.68,.02,'paintD',-1.05,1.35,3.42);K.rod([-1.05,3.45,-2.6],[-1.05,3.45,2.6],.022,'yellow')},o);
}

/* 60 MVA power transformer. HV side faces -x, 20 kV side +x, coolers on both ends. */
function transformer(lt){K.proto('tr'+(lt?'_':''),()=>{const b='paint',base=.95,H=3.25,w=2.7,L=6.5,top=base+H;
  K.plinth(4,.5,8.2,0,0);for(const a of[-.8,.8]){K.bar([a,.56,-4],[a,.56,4],.1,.14,'steel');for(const z of[-2.3,2.3]){K.rod([a-.09,.74,z],[a+.09,.74,z],.19,'steel',20);K.box(.4,.16,.7,'paintD',a,.9,z)}}
  for(const s of[-1,1]){K.box(.24,.42,13,'conc',s*4.6+.3,.21,0);K.box(9.44,.42,.24,'conc',.3,.21,s*6.5)}
  K.box(w,H,L,b,0,base+H/2,0);K.box(w+.3,.09,L+.3,b,0,top-.03,0);K.box(w+.3,.09,L+.3,b,0,top+.08,0);K.box(w+.2,.12,L+.2,b,0,base+.06,0);
  if(!lt){for(let z=-L/2;z<=L/2+.01;z+=.34)for(const s of[-1,1])K.cyl(.024,.024,.24,'silver',s*(w/2+.1),top+.025,z,6);for(let a=-1.2;a<=1.21;a+=.4)for(const s of[-1,1])K.cyl(.024,.024,.24,'silver',a,top+.025,s*(L/2+.1),6)}
  for(const s of[-1,1]){for(let z=-2.9;z<=2.91;z+=.83)K.box(.12,H-.2,.1,b,s*(w/2+.06),base+H/2,z);for(const y of[.32,.68])K.box(.14,.1,L-.1,b,s*(w/2+.07),base+H*y,0)}
  /* coolers: two finned banks on each end, headers, valves, fans */
  for(const s of[-1,1])for(const a of[-.78,.78]){const zc=s*(L/2+1.18);for(let i=0;i<(lt?9:15);i++)K.box(1.32,2.5,.03,b,a,base+1.72,zc-.72+i*(lt?.18:.103));
    for(const y of[base+.56,base+2.88]){K.rod([a,y,zc-.8],[a,y,zc+.8],.085,b,14);K.rod([a,y,s*L/2],[a,y,zc-s*.8],.085,'silver',14);K.flange([a,y,s*(L/2+.16)],[0,0,1],.085,'silver',6)}
    for(const y of[1.2,2.35]){const f=zc+s*.92;K.rod([a,base+y,f-.07*s],[a,base+y,f+.05*s],.5,'black',26);K.put(new T.TorusGeometry(.5,.03,6,26),'silver',new T.Matrix4().makeTranslation(a,base+y,f+.06*s));for(let i=0;i<4;i++)K.box(.94,.02,.02,'silver',a,base+y,f+.07*s,0,0,i*.785);K.rod([a,base+y,f],[a,base+y,f+.09*s],.1,'silver',14)}}
  /* conservator on its frame, Buchholz relay in the pipe */
  const cy=top+1.72,cx=.72;K.rod([cx,cy,-2.2],[cx,cy,2.2],.52,b,30);for(const s of[-1,1]){K.lathe([[.52,0],[.47,.12],[.28,.2],[0,.23]],b,cx,cy,s*2.2,28,s*Math.PI/2);K.flange([cx,cy,s*2.12],[0,0,1],.47,b,14);K.bar([cx-.35,top+.12,s*1.5],[cx-.3,cy-.35,s*1.5],.1,.14,b);K.bar([cx+.42,top+.12,s*1.5],[cx+.32,cy-.35,s*1.5],.1,.14,b)}
  K.gauge(cx,cy,2.46,.18);K.pipe([[cx,cy-.45,.9],[cx,top+.62,.9],[cx,top+.62,-.1],[cx,top+.1,-.1]],.06,'silver',{seg:12});K.box(.28,.26,.36,'paintD',cx,top+.64,.42);K.box(.14,.1,.2,'black',cx,top+.81,.42);
  K.pipe([[cx+.3,cy+.2,-1.9],[cx+1.05,cy+.2,-1.9],[cx+1.05,base+1.2,-1.9]],.03,'silver',{seg:8,flange:0});K.cyl(.1,.1,.4,'white',cx+1.05,base+1.0,-1.9,14);
  /* 150 kV bushings and neutral */
  for(const z of PH){const Z=z*.85,X=-.72;K.cyl(.3,.33,.62,b,X,top+.4,Z,24);K.flange([X,top+.74,Z],[0,1,0],.25,'silver',12);K.insul(X,top+.82,Z,1.72,.235,'brown',{alt:1});K.cyl(.13,.16,.24,'silver',X,top+2.66,Z,18);K.rod([X,top+2.76,Z],[X,top+2.98,Z],.035,'copper')}
  K.insul(-.72,top+.12,3.0,.72,.12,'brown');K.rod([-.72,top+.84,3],[-.72,top+.94,3],.03,'copper');
  /* 20 kV bushings, sealing-end frame and nine single-core cables */
  for(const z of[-1.1,0,1.1]){K.cyl(.15,.17,.16,b,1.12,top+.2,z,18);K.insul(1.12,top+.28,z,.5,.12,'brown');K.box(.08,.08,.08,'copper',1.12,top+.82,z);K.bar([1.12,top+.86,z],[2.55,top+.86,z],.1,.03,'copper');K.bar([2.55,top+.88,z],[2.55,3.35,z],.03,.1,'copper');K.box(.12,.05,.62,'copper',2.6,3.34,z);
    for(const e of[-.22,0,.22]){K.insul(2.62,2.5,z+e,.78,.075,'brown',{n:6});K.rod([2.62,2.5,z+e],[2.62,1.2,z+e],.042,'cable',10);K.curve([[2.62,1.2,z+e],[2.62,.3,z+e],[3.4,.02,z+e]],.042,'cable',10,8);K.box(.13,.06,.09,'galv',2.62,1.9,z+e)}}
  for(const z of[-1.75,1.75]){K.box(.12,3.4,.12,'galv',2.75,1.7,z);K.plinth(.5,.3,.5,2.75,z)}for(const y of[1.88,2.46,3.38])K.box(.1,.12,3.6,'galv',2.75,y,0);
  /* tap changer drive, cooler cubicle, gauges, ladder */
  K.box(.62,1.5,.95,'paint',-w/2-.42,1.95,-2.5);K.box(.03,1.36,.82,'paint',-w/2-.745,1.95,-2.5);K.box(.03,.18,.05,'black',-w/2-.77,1.9,-2.2);K.rod([-w/2-.4,2.7,-2.5],[-w/2-.4,top-.05,-2.5],.04,'silver');
  K.box(.62,1.7,1.25,'paint',-w/2-.42,1.85,.1);K.box(.03,1.56,1.12,'paint',-w/2-.745,1.85,.1);K.box(.03,.2,.05,'black',-w/2-.77,1.8,.5);for(const z of[-.25,.05,.35])K.gauge(-w/2-.755,2.32,z,.1,Math.PI*1.5);
  for(const e of[-.2,.2])K.rod([-w/2-.24,.6,2.3+e],[-w/2-.24,top+.9,2.3+e],.024,'galv');for(let y=.8;y<top+.8;y+=.3)K.rod([-w/2-.24,y,2.1],[-w/2-.24,y,2.5],.014,'galv',6);
  /* deluge ring */
  for(const s of[-1,1]){K.rod([-2.6,.5,s*5.9],[3.4,.5,s*5.9],.05,'red',10);for(const x of[-2.6,3.4]){K.rod([x,.42,s*5.9],[x,4.6,s*5.9],.045,'red',10);for(const y of[1.6,3,4.4])K.rod([x,y,s*5.9],[x*.93,y-.06,s*5.65],.024,'silver',6)}K.rod([-2.6,4.6,s*5.9],[3.4,4.6,s*5.9],.045,'red',10)}
  K.solid(-2.5,-5.6,3.1,5.6,6)},{lite:lt})}

/* ---------- busbars and gantries ---------- */
const strain=(p,q,r=.12,m='glass')=>{/* insulator string from p towards q, returns its far end */const A=V(...p),d=V(...q).sub(A).normalize(),L=1.7,e=A.clone().addScaledVector(d,.35),f=e.clone().addScaledVector(d,L);K.rod(p,e.toArray(),.025,'galv',6);
  const n=12;for(let i=0;i<n;i++){const a=e.clone().addScaledVector(d,i*L/n),b=e.clone().addScaledVector(d,(i+.55)*L/n);K.rod(a.toArray(),b.toArray(),r,m,12,r*.35)}K.rod(e.toArray(),f.toArray(),.03,'galv',6);const g=f.clone().addScaledVector(d,.25);K.rod(f.toArray(),g.toArray(),.05,'alu',8);return g.toArray()};
const sag=(a,b,s,r=.032,n=18)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2-s*2,(a[2]+b[2])/2];K.curve([a,m,b],r,'alu',n,6)};
function tallColumn(x,z,h,w0=1.05,w1=.62){const c=[[-1,-1],[1,-1],[1,1],[-1,1]],n=Math.round(h/1.15),w=t=>(w0+(w1-w0)*t)/2;K.plinth(1.7,.4,1.7,x,z);
  for(let i=0;i<n;i++){const y0=.4+(h-.4)*i/n,y1=.4+(h-.4)*(i+1)/n,a=w(i/n),b=w((i+1)/n);c.forEach(([p,q],j)=>{const [e,f]=c[(j+1)%4],k=(i+j)%2;K.bar([x+p*a,y0,z+q*a],[x+p*b,y1,z+q*b],.1,.1,'galv');K.bar([x+(k?e:p)*a,y0,z+(k?f:q)*a],[x+(k?p:e)*b,y1,z+(k?q:f)*b],.052,.052,'galv');K.bar([x+p*b,y1,z+q*b],[x+e*b,y1,z+f*b],.045,.045,'galv')})}}
function busbars(){const beam=11.7;for(const x of FR){K.tag('BUSG');for(const z of[-13,0,13])tallColumn(x,z,beam+.4);lattice([x,beam,-13],[x,beam,13],.62,.8,30,.05);K.rod([x,beam+.4,-13],[x,beam+3.2,-13],.035,'galv');K.rod([x,beam+.4,13],[x,beam+3.2,13],.035,'galv')}
  BUSZ.forEach((c,b)=>{K.tag('BUS'+(b+1));for(const p of PH){const z=c+p;for(let i=0;i<FR.length-1;i++){const a=[FR[i]+.35,beam-.35,z],e=[FR[i+1]-.35,beam-.35,z],m=[(a[0]+e[0])/2,BUS_H-1.2,z],g=strain(a,m),h=strain(e,m);for(const s of[-.12,.12])sag([g[0],g[1],g[2]+s],[h[0],h[1],h[2]+s],.62,.03,20);if(i)K.curve([[FR[i]-2.6,g[1],z],[FR[i],g[1]-1.5,z],[FR[i]+2.6,g[1],z]],.03,'alu',14,6)}}});
  K.tag('site');BUSZ.forEach((c,b)=>{K.sign('BUS '+(b+1),'150 kV BUSBAR','navy',FR[0]-.42,3.1,c-4.2+8.6*(b?0:0),2.0,-Math.PI/2);K.box(.12,.9,.12,'galv',FR[0]-.3,3,c-4.2)})}
/* height of a busbar conductor at x (matches the sag above) */
const busY=x=>{for(let i=0;i<FR.length-1;i++)if(x<=FR[i+1]||i===FR.length-2){const a=FR[i]+2.6,b=FR[i+1]-2.6,t=Math.min(1,Math.max(0,(x-a)/(b-a))),y0=11.2;return y0-4*.62*t*(1-t)}return 10.6};

/* ---------- bays ---------- */
const arms={},flags={};                                                   // tag -> [[lower,upper] placement index, pivot]
function pantoAt(b,busI,tag,closed,lt){const q=lt?'_':'',c=BUSZ[busI];K.place('panto'+q,tag,b.x,c,Y);for(let k=0;k<3;k++){const X=wx(b,k),Z=c+PH[k],m=armM(X,Z,closed?1:0,busY(X));const i=K.placeM('arm1'+q,tag,m[0],!lt),j=K.placeM('arm2'+q,tag,m[1],!lt);(arms[tag]||(arms[tag]=[])).push([i,j,X,Z])}
  if(!lt){K.tag(tag).sign(tag,'BUSBAR ISOLATOR','navy',b.x-1.6,2.05,c+3.05,.8);K.box(.04,2.05,.04,'galv',b.x-1.9,1.02,c+3.02);K.box(.04,2.05,.04,'galv',b.x-1.3,1.02,c+3.02)}}
function armM(X,Z,t,top){const L=2.2,py=5.42,full=Math.acos(Math.min(1,(top-py-.02)/(2*L))),a=1.52+(full-1.52)*t,k=[X,py+Math.cos(a)*L,Z+Math.sin(a)*L];const r=(p,q)=>new T.Matrix4().makeRotationX(q).setPosition(...p);return [r([X,py,Z],a),r(k,-a)]}
const lane=(b,z0,z1,tag)=>{K.tag(tag);for(let k=0;k<3;k++)K.rod([wx(b,k),HB,z0],[wx(b,k),HB,z1],.05,'alu',12)};
const link=(b,k,d0,y0,d1,y1,s=.12)=>{const X=wx(b,k),z=b.s||1;for(const e of[-.06,.06])sag([X+e,y0,z*d0],[X+e,y1,z*d1],s,.022,12)};
function names(b,list){for(const [t,sub,d] of list)K.tag(b.hero?t.id||b.tags[t]||b.id:b.id).postSign(t,sub,'navy',b.x-(b.s<0?-4.1:4.1),b.s*d,.95,0,.75)}
function txBay(b,i){const lt=!b.hero,q=lt?'_':'',g=t=>b.hero?t:b.id;pantoAt(b,0,g('ISO1'),b.on===0,lt);pantoAt(b,1,g('ISO2'),b.on===1,lt);lane(b,-10.6,D.CB-.45,'W'+b.id);
  K.place('cb'+q,g('BRK1'),b.x,D.CB,Y).place('ct'+q,g('CT1'),b.x,D.CT,Y).place('cvt'+q,g('VT1'),b.x,D.VT,Y).place('la'+q,g('ARR1'),b.x,D.LA,Y).place('tr'+q,b.id,b.x,D.TR,Y);
  if(b.hero){flags.on=K.placed();K.place('flag1','BRK1',b.x,D.CB,Y,0,{dyn:1});flags.off=K.placed();K.place('flag0','BRK1',b.x,D.CB,Y,0,{dyn:1})}
  K.tag('W'+b.id);for(let k=0;k<3;k++){link(b,k,D.CB+.55,4.1,D.CT-.64,5.2,.35);link(b,k,D.CT+.64,5.2,D.VT,5.44);link(b,k,D.VT,5.44,D.LA,5.32);const X=wx(b,k),X2=b.x-PH[k]*.85;sag([X,5.32,D.LA],[X2,7.16,D.TR-.72],.3,.035,20)}
  K.tag('FW');for(const s of[-1,1]){const x=b.x+s*7.6;K.box(.34,6.3,9.6,'block',x,3.15,D.TR+.3);K.box(.5,.18,9.8,'conc',x,6.38,D.TR+.3);for(const z of[-4.6,-1.5,1.6,4.6])K.box(.56,6.3,.42,'block',x,3.15,D.TR+.3+z);K.shade(x,D.TR+.3,.7,9.8).solid(x-.3,D.TR-4.6,x+.3,D.TR+5.2,6.3)}
  K.tag('site').sign('T'+i,'60 MVA  150/20 kV','navy',b.x-7.6,4.4,D.TR-4.52,2.0,Math.PI,{big:1});K.sign('T'+i,'60 MVA  150/20 kV','navy',b.x-7.6,4.4,D.TR+5.12,2.0,0,{big:1});
  names(b,[['BRK'+i,'SF6 CIRCUIT BREAKER',D.CB+1.6],['CT'+i,'CURRENT TRANSFORMER',D.CT+1.3],['VT'+i,'VOLTAGE TRANSFORMER',D.VT+1.1],['ARR'+i,'SURGE ARRESTER',D.LA+1]]);
  /* 20 kV cable trench from the transformer to the building */
  K.tag(b.hero?'DUCT':'site');for(let z=D.TR+3.7;z<B1.z0;z+=.62)K.box(1.7,z>45&&z<50.4?.03:.07,.58,z>45&&z<50.4?'steel':'conc',b.x,z>45&&z<50.4?.02:.035,z);
  if(b.hero){K.sign('C1','20 kV CABLE','navy',b.x+1.9,1.55,D.TR+3.06,.7)}}
function lineBay(b){const n=b.id[1],lt=!b.hero,q=lt?'_':'',g=t=>b.hero?t:b.id,s=-1;pantoAt(b,0,g('L1Q'),b.on===0,lt);pantoAt(b,1,g('L1Q'),b.on===1,lt);lane(b,10.6,s*(D.CB-.45),'W'+b.id);const F=Math.PI/2;
  K.place('cb'+q,g('L1B'),b.x,s*D.CB,F).place('ct'+q,g('L1C'),b.x,s*D.CT,F).place('liso'+q,g('L1I'),b.x,s*D.LI,F).place('cvt'+q,g('L1V'),b.x,s*D.CVT,F).place('la'+q,g('L1A'),b.x,s*D.LLA,F);
  K.tag('W'+b.id);for(let k=0;k<3;k++){link(b,k,D.CB+.55,4.1,D.CT-.64,5.2,.35);link(b,k,D.CT+.64,5.2,D.LI-1.1,5.26);link(b,k,D.LI+1.1,5.26,D.CVT,5.44);link(b,k,D.CVT,5.44,D.LLA,5.32)}
  K.tag(g('L1G'));for(const e of[-5.5,5.5])if(!(n==='2'&&e<0))tallColumn(b.x+e,s*D.GAN,17.2,1.3,.3);lattice([b.x-5.5,13.7,s*D.GAN],[b.x+5.5,13.7,s*D.GAN],.66,.9,13,.055);
  for(let k=0;k<3;k++){const X=wx(b,k),e=strain([X,13.35,s*(D.GAN+.4)],[X,16,s*70]);const f=strain([X,13.35,s*(D.GAN-.35)],[X,6.5,s*D.LLA],.11);K.curve([e,[X,11.4,s*D.GAN],f],.03,'alu',14,6);sag(f,[X,5.32,s*D.LLA],.1,.03,10);const tx=towerX(b),h=[tx+(b.x<tx?-1:1)*(2.4+1.0*0),0,0];
    const y=[25,29,33][k];sag(e,[h[0]+(b.x<tx?-1:1)*1.6,y,-96],2.6,.03,26)}
  for(const e of[-5.5,5.5])sag([b.x+e,17.2,s*D.GAN],[towerX(b),38,-96],1.6,.018,16);
  for(const e of[0,1])K.sign('LINE '+n,'150 kV','navy',b.x,2.9,s*D.GAN+(e?-.0:.2),2.2,e?Math.PI:0,{big:1,flat:e});K.box(.08,2.6,.08,'galv',b.x-.9,1.3,s*D.GAN+.1);K.box(.08,2.6,.08,'galv',b.x+.9,1.3,s*D.GAN+.1);
  if(b.hero)for(const X of[wx(b,0),wx(b,2)]){K.tag('L1V').cyl(.42,.42,1.3,'grey',X,6.55,s*D.CVT,22);for(let i=0;i<9;i++)K.cyl(.45,.45,.05,'galv',X,6+i*.135,s*D.CVT,22)}
  names(b,[['L'+n+' CB','SF6 CIRCUIT BREAKER',D.CB+1.6],['L'+n+' CT','CURRENT TRANSFORMER',D.CT+1.3],['L'+n+' ISO','LINE ISOLATOR',D.LI+2],['L'+n+' CVT','VOLTAGE TRANSFORMER',D.CVT+1.1]])}
const towerX=b=>b.x<0?-33:27.5;
function coupler(b){pantoAt(b,0,'BC',true,true);pantoAt(b,1,'BC',true,true);K.place('cb_','BC',b.x,-1.7,Y).place('ct_','BC',b.x,2.6,Y);lane(b,-10.6,-2.15,'WBC');lane(b,3.3,10.6,'WBC');K.tag('WBC');for(let k=0;k<3;k++)link({...b,s:1},k,-1.15,4.1,1.96,5.2,.35);K.tag('BC').postSign('BC1','BUS COUPLER','navy',b.x-4,0,.95,0,.75)}

/* ---------- control and switchgear building, open to walk in ---------- */
function wall(x0,z0,x1,z1,h,holes=[],m='plaster'){const al=Math.abs(x1-x0)>Math.abs(z1-z0),a=al?x0:z0,b=al?x1:z1,t=.28,inn=(al?z0:x0)<=(al?B1.z0:B1.x0)+.1?1:-1;const seg=(p,q,y0,y1)=>{if(q-p<.02||y1-y0<.02)return;const c=(p+q)/2;for(const [e,mm] of m==='plaster'?[[-1,m],[1,'wallin']]:[[0,'wallin']]){const w=e?t/2:t,o=e*inn*t/4;al?K.box(q-p,y1-y0,w,mm,c,(y0+y1)/2,z0+o):K.box(w,y1-y0,q-p,mm,x0+o,(y0+y1)/2,c)}if(y0<.6)al?K.solid(p,z0-t/2,q,z0+t/2,h):K.solid(x0-t/2,p,x0+t/2,q,h)};
  let p=a;for(const [c,w,y0,y1,k] of holes){seg(p,c-w/2,0,h);seg(c-w/2,c+w/2,y1,h);if(y0>.01)seg(c-w/2,c+w/2,0,y0);p=c+w/2;
    const f=(u,v,y,yh,mm='steel',d=.34)=>al?K.box(Math.max(.07,v-u),yh,d,mm,(u+v)/2,y,z0):K.box(d,yh,Math.max(.07,v-u),mm,x0,y,(u+v)/2);f(c-w/2-.035,c-w/2+.035,(y0+y1)/2,y1-y0);f(c+w/2-.035,c+w/2+.035,(y0+y1)/2,y1-y0);f(c-w/2,c+w/2,y1,.07);if(y0>.01){f(c-w/2,c+w/2,y0,.08);f(c-.03,c+.03,(y0+y1)/2,y1-y0,'steel',.1);f(c-w/2,c+w/2,(y0+y1)/2,y1-y0,k||'paneL',.03)}}seg(p,b,0,h)}
function building(){const {x0,x1,z0,z1,h}=B1,xm=-5;K.tag('CTRL');K.box(x1-x0+.6,.16,z1-z0+.6,'conc',(x0+x1)/2,.02,(z0+z1)/2);K.box(x1-x0-.3,.02,z1-z0-.3,'tile',(x0+x1)/2,.11,(z0+z1)/2);K.shade((x0+x1)/2,(z0+z1)/2,x1-x0+1,z1-z0+1);
  wall(x0,z0,x1,z0,h,[[-26.5,1.6,2.4,3.4,'pane'],[-22.5,1.6,2.4,3.4,'pane'],[-17.5,2.6,0,3],[-12.5,1.6,2.4,3.4,'pane'],[-8.5,1.6,2.4,3.4,'pane'],[-2.2,2.4,1,2.8],[1.6,1.3,0,2.5],[6.2,3,1,2.8],[11,2.4,1,2.8]]);
  wall(x0,z1,x1,z1,h,[[-24,1.6,2.4,3.4,'pane'],[-10,1.6,2.4,3.4,'pane'],[9,2.4,1,2.8]]);wall(x0,z0,x0,z1,h);wall(x1,z0,x1,z1,h,[[59,2.4,1,2.8]]);wall(xm,z0,xm,z1,h,[[55.2,1.3,0,2.4]],'wallw');
  for(let x=x0;x<=x1+.1;x+=4.4)for(const z of[z0-.18,z1+.18]){if(Math.abs(x+17.5)<1.6||Math.abs(x-1.6)<1)continue;K.box(.36,h,.14,'plaster',x,h/2,z)}
  for(const z of[z0-.16,z1+.16])for(const [a,b] of z<60?[[x0,-18.95],[-16.05,.8],[2.4,x1]]:[[x0,x1]])K.box(b-a,.7,.06,'band',(a+b)/2,.35,z);K.box(.06,.7,z1-z0,'band',x0-.16,.35,(z0+z1)/2);K.box(.06,.7,z1-z0,'band',x1+.16,.35,(z0+z1)/2);
  K.tag('ROOF').box(x1-x0-.3,.04,z1-z0-.3,'ceil',(x0+x1)/2,h-.03,(z0+z1)/2);K.box(x1-x0+1.6,.24,z1-z0+1.6,'roofc',(x0+x1)/2,h+.12,(z0+z1)/2);for(const z of[z0-.75,z1+.75])K.box(x1-x0+1.7,.62,.14,'band',(x0+x1)/2,h+.2,z);for(const x of[x0-.78,x1+.78])K.box(.14,.62,z1-z0+1.6,'band',x,h+.2,(z0+z1)/2);
  for(let i=0;i<6;i++){const x=-27+i*7.4;K.box(1.3,.9,.6,'wallw',x,h+.75,60);K.rod([x-.15,h+.75,60.3],[x-.15,h+.75,60.34],.32,'black',20);K.box(1.4,.08,.7,'galv',x,h+.27,60)}
  K.tag('CTRL');K.sign('CONTROL BUILDING','VOLTWORKS SUBSTATION  150/20 kV','navy',4.2,3.62,z0-.2,4.4,Math.PI,{flat:1,big:1});K.sign('20 kV SWITCHGEAR','AUTHORISED PERSONS ONLY','navy',-17.5,3.58,z0-.2,2.7,Math.PI,{flat:1,big:1});
  for(const s of[-1,1]){K.box(.06,2.85,1.28,'paintD',-17.5+s*1.34,1.5,z0-.75,0)}K.box(.05,2.35,1.2,'pane',2.28,1.25,z0-.72);K.box(3.6,.12,1.7,'conc',-17.5,.0,z0-1);K.box(2.4,.12,1.5,'conc',1.6,.0,z0-.9);K.box(3.6,.1,1.5,'steel',-17.5,3.22,z0-.85);K.box(2.2,.1,1.4,'steel',1.6,2.75,z0-.8);
  /* room lights */
  for(const [a,b] of[[-27,-8],[-2.5,11]])for(let x=a;x<=b;x+=3.6)for(const z of[56,60.5])K.box(1.5,.05,.28,'lamp',x,h-.12,z);
  /* 20 kV switchgear: one lineup of withdrawable panels */
  K.tag('BUSB');const n=16,zc=59.6;K.box(n*1.0+.4,.1,2,'steel',-17.5,.16,zc);K.shade(-17.5,zc,n+.4,2);K.solid(-17.5-n/2-.2,zc-1,-17.5+n/2+.2,zc+1,3);
  for(let i=0;i<n;i++){const x=-17.5-n/2+.5+i,f=zc-.86,inc=i===5||i===11;K.box(.98,2.3,1.7,'cubi',x,1.36,zc);K.box(.9,.72,.03,'cubi',x,2.1,f);K.box(.9,.86,.03,'cubi',x,1.27,f);K.box(.9,.5,.03,'cubi',x,.53,f);K.box(.34,.22,.03,'screen',x-.16,2.2,f-.02);K.box(.12,.16,.04,'black',x+.24,2.2,f-.02);K.box(.26,.3,.02,'pane',x,1.36,f-.02);K.box(.035,.16,.05,'black',x+.36,1.3,f-.04);for(let k=0;k<3;k++)K.cyl(.024,.024,.03,['red','green','yellow'][k],x+.14+k*.09,1.98,f-.02,10,Math.PI/2);
    K.sign(inc?(i===5?'T1 INC':'T2 INC'):i===8?'TIE':'F'+(i+1-(i>5)-(i>8)-(i>11)),'','navy',x,2.52,f-.01,.6,Math.PI,{flat:1})}
  K.box(n,.5,1.1,'cubi',-17.5,2.78,zc+.2);K.box(n+.2,.06,.4,'galv',-17.5,3.5,zc+.3);K.sign('BUS B','20 kV SWITCHBOARD','navy',-17.5,3.2,zc-.36,2.2,Math.PI);
  /* control room: relay panels, desk and screens */
  K.tag('PROT');for(let i=0;i<8;i++){const x=-3.6+i*.86;K.box(.82,2.25,.8,'cubi',x,1.25,63.9);K.box(.7,2.05,.02,'pane',x,1.3,63.49);for(let k=0;k<3;k++){K.box(.44,.17,.02,'black',x,1.95-k*.34,63.475);K.box(.2,.09,.01,'screen',x-.08,1.96-k*.34,63.46);for(let j=0;j<3;j++)K.box(.02,.02,.01,j?'glass':'lamp',x+.1+j*.05,1.97-k*.34,63.46)}K.sign(['L1','L2','L3','L4','T1','T2','T3','BC'][i],'','navy',x,2.27,63.47,.5,Math.PI,{flat:1})}K.solid(-4.1,63.4,2.9,64.4,3).sign('PROTECTION','50/51   87T   21   87B','navy',-.6,2.85,64.8,2.2,Math.PI);
  K.tag('CTRL');K.box(4.6,.05,.95,'wallw',5.6,.85,58.4);for(const x of[3.4,5.6,7.8])K.box(.06,.75,.85,'steel',x,.45,58.4);K.solid(3.2,57.9,8,58.9,1);for(let i=0;i<4;i++){const x=4+i*1.07;mimic(x,1.3,58.55,.92,i);K.box(.06,.24,.06,'black',x,.97,58.6);K.box(.3,.02,.2,'black',x,.885,58.6);K.box(.42,.02,.15,'black',x,.885,58.15)}
  mimic(5.6,2.25,64.78,4.2,9);for(const x of[4.6,6.8]){K.box(.5,.07,.5,'steel',x,.55,57.3);K.box(.48,.62,.06,'steel',x,.95,57.05);K.cyl(.03,.03,.4,'silver',x,.32,57.3,8);K.box(.5,.03,.06,'black',x,.14,57.3);K.box(.06,.03,.5,'black',x,.14,57.3)}
  K.postSign('CONTROL ROOM','','white',3.4,z0-1.7,1.2,Math.PI,1.1)}
/* screens showing the station single line */
function mimic(x,y,z,w,i){const c=K.cell('mimic',1024,512,(g,W,H)=>{g.fillStyle='#061219';g.fillRect(0,0,W,H);g.lineWidth=6;g.font='600 26px "DM Sans",Arial';g.textAlign='center';for(const [Yy,cc] of[[190,'#ff6b5e'],[240,'#ffc45e']]){g.strokeStyle=cc;g.beginPath();g.moveTo(60,Yy);g.lineTo(W-60,Yy);g.stroke()}
    BAYS.forEach((b,j)=>{const X=110+j*115,up=b.s<=0;g.strokeStyle=b.on===1?'#ffc45e':'#ff6b5e';g.beginPath();if(b.s){g.moveTo(X,b.on===1?240:190);g.lineTo(X,up?70:350)}else{g.moveTo(X-18,190);g.lineTo(X-18,215);g.moveTo(X+18,215);g.lineTo(X+18,240)}g.stroke();g.fillStyle=b.s?'#5ff0c0':'#5ff0c0';g.fillRect(X-13,b.s?(up?116:286):202,26,26);if(b.s>0){g.strokeStyle='#8fd6e8';g.beginPath();g.arc(X,364,17,0,7);g.stroke();g.beginPath();g.arc(X,388,17,0,7);g.stroke();g.beginPath();g.moveTo(X,405);g.lineTo(X,440);g.stroke()}g.fillStyle='#cfe4ea';g.fillText(b.id,X,b.s>0?478:52)});g.strokeStyle='#59b7ff';g.beginPath();g.moveTo(200,440);g.lineTo(W-90,440);g.stroke()});
  const q=new T.Matrix4().makeRotationY(Math.PI);K.box(w+.06,w/2+.06,.05,'black',x,y,z+.03);K.quad(c,x,y,z,w,w/2,Math.PI)}

/* ---------- yard: masts, trenches, road furniture, fence ---------- */
function yard(){K.tag('site');const slab=(x,z,w,d)=>K.box(w,.07,d,'conc',x,.035,z);
  for(let x=-43;x<43;x+=.62){for(const z of[13.6,-13.4])slab(x,z,.58,.95)}for(let z=-13;z<53;z+=.62)if(!(z>45&&z<50.4))slab(-11,z,.95,.58);else K.box(.95,.03,.58,'steel',-11,.02,z);
  for(const b of BAYS){if(!b.s)continue;for(let d=14.4;d<(b.s>0?28:31);d+=.62)slab(b.x-b.s*(b.s>0?-3.9:3.9)*1,b.s*d,.62,.58)}
  K.tag('LAMP');const pole=(x,z,a)=>{K.plinth(.8,.4,.8,x,z);K.rod([x,.3,z],[x,11,z],.11,'galv',12,.06);for(const s of[-.5,.5])K.box(.5,.32,.16,'steel',x+Math.cos(a)*s,11,z-Math.sin(a)*s,a);K.box(1.6,.08,.08,'galv',x,10.8,z,a)};
  for(const [x,z,a] of[[-50,-38,.8],[-50,22,1.57],[-27,41.6,0],[-5.5,41.6,0],[16.5,41.6,0],[37.5,41.6,0],[50,-38,-.8],[49.6,24,1.57],[0,-39,0],[18,51.6,0]])pole(x,z,a);
  K.tag('MAST');for(const [x,z] of[[-47.5,-30],[-6,-33],[47.5,-30],[-5.5,32],[40.5,33],[-32,33]]){K.plinth(1.3,.5,1.3,x,z);K.rod([x,.4,z],[x,14,z],.24,'galv',14,.15);K.rod([x,14,z],[x,23,z],.14,'galv',12,.07);K.rod([x,23,z],[x,26,z],.03,'galv',8,.012);K.flange([x,14,z],[0,1,0],.17,'galv',8)}
  /* station service transformer and diesel set */
  K.tag('AUX');K.plinth(3,.3,2.4,21,56);K.box(1.6,1.5,1.1,'paint',21,1.15,56);for(const s of[-1,1])for(let i=0;i<9;i++)K.box(.03,1.1,.4,'paint',20.4+i*.15,1.1,56+s*.75);for(const x of[-.4,0,.4]){K.insul(21+x,1.9,55.8,.42,.08,'brown');K.insul(21+x,1.9,56.3,.24,.06,'brown')}K.solid(19.6,54.8,22.4,57.2,2.4).sign('TPS1','20 kV / 400 V','navy',21,1.25,55.38,.8,Math.PI);K.rail([[19,0,54.3],[23,0,54.3],[23,0,57.8],[19,0,57.8]],'galv',1.5);
  K.tag('GEN');K.plinth(6.2,.25,2.8,31,57);K.box(5.6,2.3,2.2,'band',31,1.4,57);for(let i=0;i<8;i++)K.box(.05,1.4,.03,'steel',29.6+i*.18,1.5,55.88);K.box(1.1,1.8,.03,'paintD',32.6,1.35,55.88);K.rod([28.7,2.5,57],[28.7,3.7,57],.12,'silver');K.sign('DIESEL GENERATOR','500 kVA  400 V','navy',31,2.2,55.86,1.7,Math.PI,{flat:1});
  K.tag('GUARD');K.plinth(4.4,.15,3.6,50.5,54.5);K.box(3.6,2.9,2.9,'plaster',50.5,1.5,54.5);K.box(4.4,.2,3.7,'roofc',50.5,3.05,54.5);K.box(4.5,.4,.1,'band',50.5,3.05,52.62);K.box(1.6,1,.05,'pane',50,1.75,53.03);K.box(.9,2.1,.05,'paintD',51.6,1.15,53.03);K.solid(48.6,53,52.4,56,3);
  /* oil treatment truck on the ring road */
  K.tag('TRUCK').origin(8,0,47.7);K.rod([-3.2,2.15,0],[2,2.15,0],1.02,'white',30);for(const s of[-3.2,2])K.lathe([[1.02,0],[.92,.16],[.5,.28],[0,.32]],'white',s,2.15,0,30,0,s<0?Math.PI/2:-Math.PI/2);for(const s of[-2.4,-.6,1.2])K.rod([s-.05,2.15,0],[s+.05,2.15,0],1.05,'steel',30);K.box(5.4,.1,.5,'band',-.6,2.1,.83);K.box(5.4,.1,.5,'band',-.6,2.1,-.83);
  K.box(8.4,.24,.95,'steel',.4,.98,0);K.box(1.9,1.9,2.2,'white',3.75,1.95,0);K.box(1.5,.8,2.22,'pane',3.9,2.4,0);K.box(.06,.85,1.9,'pane',4.71,2.35,0);K.box(2.1,.5,2.3,'band',3.75,1.05,0);K.box(5.4,.05,1.9,'steel',-.6,1.15,0);
  for(const xx of[-2.7,-1.5,3.6])for(const s of[-1,1]){K.rod([xx,.52,s*.75],[xx,.52,s*1.12],.52,'rubber',26);K.rod([xx,.52,s*1.1],[xx,.52,s*1.14],.26,'galv',18)}for(const s of[-1,1])K.box(.05,.2,.35,'lamp',4.73,1.12,s*.8);K.sign('TRANSFORMER OIL','','navy',-.6,2.15,1.09,2.6,0,{flat:1});K.sign('TRANSFORMER OIL','','navy',-.6,2.15,-1.09,2.6,Math.PI,{flat:1});K.shade(.4,0,8.6,2.4).solid(-4.5,-1.3,4.9,1.3,3.4);K.origin();
  /* road edges and bollards */
  K.tag('site');const kerb=(a,b,c,d)=>K.bar([a,.07,b],[c,.07,d],.14,.14,'conc');kerb(-47.4,-40.4,47.4,-40.4);kerb(-47.4,45,47.4,45);kerb(-47.4,-40.4,-47.4,45);kerb(47.4,-40.4,47.4,45);kerb(-52.6,-45.6,52.6,-45.6);kerb(-52.6,50.4,52.6,50.4);kerb(-52.6,-45.6,-52.6,50.4);kerb(52.6,-45.6,52.6,44.4);
  for(const [x,z] of[[-24.9,44.2],[-8.1,44.2],[-2.9,44.2],[13.9,44.2],[19.1,44.2],[35.9,44.2]]){K.cyl(.09,.09,1,'yellow',x,.5,z,14);K.cyl(.092,.092,.16,'black',x,.7,z,14);K.lathe([[.09,0],[.06,.05],[0,.07]],'yellow',x,1,z,14)}
  K.postSign('VOLTWORKS SUBSTATION','150/20 kV   3 x 60 MVA','navy',44.5,52.2,3,Math.PI,1.7);
  for(const [x,z] of[[-24.2,50.95],[-9,43.8],[13,43.8]]){K.rod([x,0,z],[x,.75,z],.09,'red',14);K.lathe([[.12,0],[.1,.1],[0,.16]],'red',x,.75,z,14);for(const s of[-1,1])K.rod([x,.55,z],[x+s*.2,.55,z],.055,'red',10)}
  /* mesh fence and sliding gate on the east side */
  K.tag('FENCE');const [x0,z0,x1,z1]=PAD.map((v,i)=>v+(i<2?1.5:-1.5));const run=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.round(L/2.9);K.bar([ax,.2,az],[bx,.2,bz],.2,.4,'conc');for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;K.box(.06,2.5,.06,'galv',x,1.5,z)}for(let y=.5;y<2.75;y+=.2)K.bar([ax,y,az],[bx,y,bz],.012,.012,'galv');for(let i=0;i<3;i++)K.bar([ax,2.85+i*.13,az],[bx,2.85+i*.13,bz],.01,.01,'galv')};
  run(x0,z0,x1,z0);run(x1,z0,x1,44);run(x1,51,x1,z1);run(x1,z1,x0,z1);run(x0,z1,x0,z0);for(let i=0;i<=14;i++)K.box(.05,2.2,.05,'steel',x1+.2,1.3,38+i*.5);K.box(.08,.12,7.2,'steel',x1+.2,2.4,41.5);K.box(.08,.12,7.2,'steel',x1+.2,.25,41.5)}

/* double-circuit towers outside the fence */
function towers(){const H=38;K.proto('tower',()=>{const w=y=>y<24?3.3-y*.1:.9-(y-24)*.02,c=[[1,1],[1,-1],[-1,-1],[-1,1]];for(let y=0,i=0;y<H-.1;i++){const st=y<24?4:2.8,y1=Math.min(H,y+st),a=w(y),b=w(y1);c.forEach(([p,q],j)=>{const [e,f]=c[(j+1)%4];K.bar([p*a,y,q*a],[p*b,y1,q*b],.17,.17,'galv');K.bar([p*a,y,q*a],[e*b,y1,f*b],.085,.085,'galv');K.bar([e*a,y,f*a],[p*b,y1,q*b],.085,.085,'galv');K.bar([p*b,y1,q*b],[e*b,y1,f*b],.08,.08,'galv')});y=y1}
    for(const y of[25,29,33])for(const s of[-1,1]){for(const z of[-.8,.8]){K.bar([s*.8,y+1.4,z],[s*4,y+1,0],.09,.09,'galv');K.bar([s*.8,y+2.4,z],[s*4,y+1,0],.07,.07,'galv')}K.insul(s*4,y,0,.95,.14,'glass',{n:7})}},{lite:true});
  for(const x of[-33,27.5]){K.place('tower','TWR',x,-96);K.place('tower','TWR',x-6,-230);K.tag('TWR');for(const s of[-1,1])for(const y of[25,29,33])sag([x+s*4,y,-96],[x-6+s*4,y,-230],5,.04,24)}}

/* ---------- power path, trip and cooling routes ---------- */
const Lb=bay.L1,Tb=bay.T1;
/* [source to BRK1, BRK1 to T1] for one phase; bus 2 is reached through the coupler */
function powerPath(k,b2){const xl=wx(Lb,k),xt=wx(Tb,k),z1=BUSZ[0]+PH[k],z2=BUSZ[1]+PH[k],zb=b2?z2:z1,al=(x0,x1,z)=>Array.from({length:13},(_,i)=>{const x=x0+(x1-x0)*i/12;return [x,busY(x),z]});
  const a=[[xl,11.9,-39],[xl,11.3,-36.8],[xl,8,-35],[xl,5.35,-33.4],[xl,5.42,-30.4],[xl,5.28,-26.6],[xl,5.28,-24.5],[xl,5.2,-21.1],[xl,5.1,-19.9],[xl,4.5,-18.2],[xl,4.08,-16.4],[xl,4.2,-16],[xl,5.4,-15.8],[xl,HB,z1]];
  if(b2){const xc=wx(bay.BC,k);a.push(...al(xl,xc,z1),[xc,HB,z1],[xc,HB,-2.1],[xc,5.3,-1.7],[xc,4.1,-1.6],[xc,4.2,-1],[xc,5.1,1.9],[xc,HB,3.3],[xc,HB,z2],...al(xc,xt,z2))}else a.push(...al(xl,xt,z1));
  a.push([xt,HB,zb],[xt,HB,15.6],[xt,5.3,16]);
  return [a,[[xt,5.3,16],[xt,4.1,16.1],[xt,4.2,16.7],[xt,5.1,19.9],[xt,5.15,21.1],[xt,5.42,24.6],[xt,5.3,28.2],[Tb.x-PH[k]*.85,7.05,35.2],[Tb.x-PH[k]*.85,4,35.3]]]}
const powerLines=b2=>[0,1,2].flatMap(k=>powerPath(k,b2).map((p,i)=>({r:.075,p,after:i}))).concat(lv.map(p=>({r:.12,p,after:1})));
const lv=[-1.1,0,1.1].map(z=>{const x=Tb.x-z;return [[x,4.6,37.1],[x,5.05,37.12],[x,5.05,38.55],[x,3.3,38.6],[x,1.2,38.62],[x,.18,39.6],[x,.18,52.6],[x,.2,58]]});
/* plan of the yard drawn to scale: shown on the ground and as the site map */
function plan(cv,o={}){const [x0,z0,x1,z1]=PAD,W=cv.width,k=W/(x1-x0),x=cv.getContext('2d'),ink=o.ink||'#fff',X=v=>(v-x0)*k,Z=v=>(v-z0)*k;x.fillStyle=o.bg||'#000';x.fillRect(0,0,W,cv.height);x.strokeStyle=x.fillStyle=ink;x.lineJoin='round';x.textAlign='center';x.textBaseline='middle';
  const lw=(w,a=1)=>{x.lineWidth=w*W/2048;x.globalAlpha=a},ln=(...p)=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(X(a),Z(b)):x.moveTo(X(a),Z(b)));x.stroke()},rc=(a,b,w,d)=>x.strokeRect(X(a-w/2),Z(b-d/2),w*k,d*k),ci=(a,b,r)=>{x.beginPath();x.arc(X(a),Z(b),r*k,0,7);x.stroke()},t=(s,a,b,h,rot)=>{x.save();x.translate(X(a),Z(b));if(rot)x.rotate(rot);x.font=`500 ${h*k}px "DM Sans",Arial`;x.fillText(s,0,0);x.restore()};
  lw(5);rc((x0+x1)/2,(z0+z1)/2,x1-x0-3,z1-z0-3);lw(2,.7);rc(0,2.4,94.8,85.4);rc(0,2.4,105.2,96);x.setLineDash([k*1.4,k]);rc(0,2.4,100,90.7);x.setLineDash([]);
  lw(4);BUSZ.forEach((c,i)=>{for(const p of PH)ln([FR[0],c+p],[FR[3],c+p]);t('150 kV BUSBAR '+(i+1),0,c-3.9,1.15)});lw(3);for(const f of FR){ln([f-.35,-13],[f-.35,13]);ln([f+.35,-13],[f+.35,13]);for(const z of[-13,0,13])rc(f,z,1.2,1.2)}
  for(const b of BAYS){const s=b.s||1;lw(2.4);const end=b.s>0?D.LA:b.s<0?D.GAN:0;for(let q=0;q<3;q++){const a=wx(b,q);b.s?ln([a,-s*10.6],[a,s*end]):ln([a,-10.6],[a,10.6]);const on=b.on;[0,1].forEach(i=>{ci(a,BUSZ[i]+PH[q],.42)});
      if(b.s>0){rc(a,D.CB,.9,.9);ci(a,D.CT,.5);rc(a,D.VT,.7,.7);ci(a,D.LA,.4)}else if(b.s<0){rc(a,-D.CB,.9,.9);ci(a,-D.CT,.5);ci(a,-D.LI-1,.3);ci(a,-D.LI+1,.3);rc(a,-D.CVT,.7,.7);ci(a,-D.LLA,.4)}else{rc(a,-1.7,.9,.9);ci(a,2.6,.5)}}
    if(b.s>0){lw(4);rc(b.x,D.TR,6.5,2.7);rc(b.x,D.TR+.3,13,9.4);for(const e of[-1,1])rc(b.x+e*4.4,D.TR,1.6,3);ci(b.x,D.TR,.95);lw(6);for(const e of[-7.6,7.6])ln([b.x+e,D.TR-4.5],[b.x+e,D.TR+5.1]);lw(2,.8);for(const e of[-.8,.8])ln([b.x+e,D.TR+3.7],[b.x+e,B1.z0])}
    if(b.s<0){lw(4);ln([b.x-5.5,-D.GAN],[b.x+5.5,-D.GAN]);for(const e of[-5.5,5.5])rc(b.x+e,-D.GAN,1.3,1.3)}x.globalAlpha=1;t(b.id,b.x+4.1,b.s?b.s*22.4:0,2)}
  lw(5);rc((B1.x0+B1.x1)/2,(B1.z0+B1.z1)/2,B1.x1-B1.x0,B1.z1-B1.z0);ln([-5,B1.z0],[-5,B1.z1]);t('20 kV SWITCHGEAR',-17.5,56,1.3);t('CONTROL ROOM',4.5,56,1.3);lw(3);for(let i=0;i<16;i++)rc(-25+i,59.6,1,1.7);
  if(!o.bare){t('VoltWorks   E102   150/20 kV switchyard, layout plan',28,69.6,1.35);t('LINES',0,-47.9,1.2)}x.globalAlpha=1;return k}
const ROUTES={
  power:{name:'Power path',color:0x8ff6ff,r:.075,lines:powerLines(false),
    tags:['L1G','L1A','L1V','L1I','L1C','L1B','L1Q','WL1','BUS1','WT1','ISO1','BRK1','CT1','VT1','ARR1','T1','DUCT','BUSB'],
    stops:[['Line 1','L1G','Line 1 brings 150 kV into the yard and lands on this gantry.'],['Line bay','L1B','The line breaker connects Line 1 to the station and clears line faults.'],['Busbar','BUS1','Busbar 1 collects the lines and feeds the transformers.'],['Isolator','ISO1','ISO1 joins the T1 bay to busbar 1. Its arm reaches up to the conductor.'],['Breaker','BRK1','BRK1 carries the T1 load and interrupts faults up to 40 kA.'],['Transformer','T1','T1 steps 150 kV down to 20 kV. At 60 MVA that is 231 A in and 1732 A out.'],['20 kV','BUSB','Cables run under the road to the 20 kV board, which feeds the city.']]},
  power2:{color:0x8ff6ff,r:.075,hidden:true,lines:powerLines(true),tags:[],stops:[]},
  trip:{name:'Protection trip',color:0xffd08a,r:.08,lines:[[[Tb.x+1.2,1.6,20.7],[Tb.x+3.9,.18,20.7],[Tb.x+3.9,.18,13.6],[-11,.18,13.6],[-11,.18,52],[-.2,.18,55],[-.2,.18,62.6],[-.2,1.5,63.4]],[[.4,1.5,63.3],[.4,.3,62.4],[.4,.3,55.4],[-10.7,.3,52.2],[-10.7,.3,13.8],[Tb.x+3.6,.3,13.8],[Tb.x+3.6,.3,16.9],[Tb.x-1.3,1.2,17]]],
    tags:['CT1','PROT','BRK1'],stops:[['Measure','CT1','CT1 scales the T1 current down to 1 A for the relays.'],['Decide','PROT','Relay 87T compares both sides of T1. A mismatch means a fault inside it.'],['Trip','BRK1','The relay energises the trip coil and BRK1 opens in about 50 ms.']]},
  oil:{name:'T1 cooling',color:0xffc27a,r:.085,lines:[-1,1].flatMap(s=>[-.78,.78].map(a=>{const X=Tb.x-s*4.43,x0=Tb.x-s*1.6,z=36+a;return [[x0,3.83,z],[X,3.83,z],[X,1.51,z],[x0,1.51,z],[x0,3.83,z]]})),tags:['T1'],stops:[['Tank','T1','The windings heat the oil inside the tank.'],['Coolers','T1','Hot oil rises into the fins and sinks as it cools. The fans raise the rating from 36 to 60 MVA.']]},
};

window.PWSite={plan,PH,HB,PAD,BAYS,bay,D,BUSZ,FR,B1,ROUTES,wx,busY,arms,flags,armM,
  P:{T1:Tb.x},
  build(scene){Tb.hero=Lb.hero=true;Tb.tags={};Lb.tags={};protos(false);protos(true);transformer(false);transformer(true);busbars();let t=0;for(const b of BAYS)b.s>0?txBay(b,++t):b.s<0?lineBay(b):coupler(b);building();yard();towers();return K.build(scene)}};
})();
