/* The substation. World x follows sheet E101: every device stands on its own
   symbol, so the drawing on the floor and the plant share one layout. */
(()=>{
const K=PWKit,{T,V,U,M,lin}=K,SX=1.5,OX=-6;
const X=id=>VWSheet.byId[id].x*SX+OX;                              // device -> world x
const sheet2x=px=>((px-700)*VWSheet.K+VWSheet.CX)*SX+OX,sheet2z=py=>(py-VWSheet.ROW)*VWSheet.K*SX;
const PH=[-2,0,2],HB=4.85;                                          // phase spacing, bus height
const P={GRID1:X('GRID1'),ISO1:X('ISO1'),BRK1:X('BRK1'),CT1:X('CT1'),VT1:X('VT1'),ARR1:X('ARR1'),T1:X('T1'),BUSB:sheet2x(1240)};

const plate=(tag,x,z)=>K.postSign(tag,'','navy',x,z,.72,0,.62);
function support(x,z,h,w=.46){K.plinth(.95,.42,.95,x,z);K.box(.4,.05,.4,'galv',x,.445,z);K.bar([x-.13,.42,z],[x-.13,h,z],.05,.2,'galv');K.bar([x+.13,.42,z],[x+.13,h,z],.05,.2,'galv');
  for(let y=.75;y<h-.2;y+=.42)K.bar([x-.13,y,z],[x+.13,y+.36,z],.03,.05,'galv');K.box(w,.06,w,'galv',x,h,z);
  for(const a of[-1,1])for(const b of[-1,1])K.cyl(.02,.02,.1,'galv',x+a*.15,.49,z+b*.15,6)}

function gantry(){const x=P.GRID1,h=10.6,s=5.2;K.tag('GRID1');
  for(const z of[-s,s]){K.plinth(1.5,.55,1.5,x,z);const c=[[-.42,-.42],[.42,-.42],[.42,.42],[-.42,.42]];
    for(const [a,b] of c)K.bar([x+a,.5,z+b],[x+a*.62,h,z+b*.62],.1,.1,'galv');
    for(let i=0,y=.6;y<h-.6;i++,y+=.95){const k=1-.38*y/h,k2=1-.38*(y+.95)/h;c.forEach(([a,b],j)=>{const [e,f]=c[(j+1)%4];K.bar([x+a*k,y,z+b*k],[x+e*k2,y+.95,z+f*k2],.045,.045,'galv');K.bar([x+a*k,y,z+b*k],[x+e*k,y,z+f*k],.04,.04,'galv')})}}
  const y=h;for(const a of[-.34,.34])for(const b of[0,.7])K.bar([x+a,y+b,-s],[x+a,y+b,s],.09,.09,'galv');
  for(let z=-s;z<s-.1;z+=.8){for(const a of[-.34,.34])K.bar([x+a,y,z],[x+a,y+.7,z+.8],.045,.045,'galv');K.bar([x-.34,y,z],[x+.34,y,z+.8],.04,.04,'galv')}
  for(const z of PH){K.rod([x,y,z*1.35],[x,y-.4,z*1.35],.03,'galv');K.insul(x,y-1.7,z*1.35,1.3,.14,'glass',{alt:1});K.rod([x,y-1.95,z*1.35],[x,y-1.7,z*1.35],.05,'alu');
    K.curve([[x,y-1.95,z*1.35],[x+2.6,6.2,z*1.15],[P.ISO1-1.15,HB+.12,z]],.028,'alu',26,7)}
  K.rod([x,y+.7,-s],[x,y+3,-s],.03,'galv');K.rod([x,y+.7,s],[x,y+3,s],.03,'galv');
  K.sign('GRID 1','66 kV INCOMING LINE','navy',x+.5,2.3,s-.02,1.5,Math.PI/2);K.warn(x+.49,1.45,s,.34,Math.PI/2);plate('GRID 1',x+1.4,s+.9)}

function isolator(){const x=P.ISO1;K.tag('ISO1');const y=2.75;
  for(const z of[-2.9,2.9])support(x,z,y-.1,.6);
  for(const a of[-.95,.95])K.bar([x+a,y,-3.2],[x+a,y,3.2],.14,.2,'galv');for(const z of[-3,-2,0,2,3])K.bar([x-.95,y,z],[x+.95,y,z],.1,.14,'galv');
  for(const z of PH){for(const a of[-.95,.95]){K.cyl(.16,.16,.08,'galv',x+a,y+.14,z,16);K.insul(x+a,y+.18,z,1.72,.165,'brown');K.cyl(.11,.13,.12,'alu',x+a,y+1.96,z,16);K.box(.2,.1,.16,'alu',x+a,HB-.02,z)}
    K.rod([x-1.05,HB+.06,z],[x+1.05,HB+.06,z],.05,'copper',12);K.box(.34,.17,.2,'alu',x,HB+.06,z);K.rod([x-.95,y+.1,z],[x-.95,y+1.9,z+.26],.02,'yellow')}
  K.rod([x-1.02,1.1,2.9],[x-1.02,y,2.9],.035,'galv');K.box(.62,.85,.45,'green',x-.05,1.3,3.42);K.box(.5,.7,.02,'navy',x-.05,1.3,3.655);K.wheel(x-.05,1.32,3.72,.15);K.sign('ISO1','LINE ISOLATOR','navy',x-.05,1.9,3.66,.62);
  K.bar([x-.95,y+.16,-2.6],[x-.95,y+.16,2.6],.04,.04,'yellow');plate('ISO1',x+1.3,4.1)}

function breaker(){const x=P.BRK1;K.tag('BRK1');const y=2.2;
  K.plinth(1.7,.35,6.4,x,0);for(const z of[-2.5,2.5])for(const a of[-.45,.45])K.box(.18,y-.35,.18,'steel',x+a,(y+.35)/2,z);
  K.box(1.15,.3,5.7,'blue',x,y+.05,0);for(let z=-2.6;z<=2.6;z+=.65)K.box(1.2,.32,.04,'navy',x,y+.05,z);
  for(const z of PH){K.cyl(.3,.34,.42,'blue',x,y+.4,z,22);K.flange([x,y+.62,z],[0,1,0],.23,'silver',10);
    K.insul(x,y+.7,z,1.35,.2,'grey');K.cyl(.24,.24,.26,'silver',x,y+2.16,z,20);
    for(const s of[-1,1]){K.rod([x+s*.1,y+2.2,z],[x+s*.32,y+2.33,z],.15,'silver',16);K.lathe((()=>{const p=[[.1,0]];for(let i=0;i<9;i++){const a=i*.115;p.push([.105,a+.015],[.19,a+.045],[.185,a+.06],[.11,a+.1])}p.push([.1,1.05]);return p})(),'grey',x+s*.3,y+2.32,z,16,0,-s*1.12);
      K.rod([x+s*1.22,y+2.76,z],[x+s*1.42,y+2.86,z],.1,'silver',14);K.curve([[x+s*1.4,y+2.85,z],[x+s*1.75,HB+.35,z],[x+s*2.15,HB+.06,z]],.035,'alu',14)}}
  K.box(1.05,1.55,.85,'green',x,1.35,3.55);K.box(.92,1.4,.03,'green',x,1.37,3.99);K.box(1.15,.06,.95,'steel',x,2.16,3.55);K.plinth(1.1,.55,.9,x,3.55);K.box(.05,.2,.05,'black',x+.36,1.3,4.03);
  K.gauge(x-.2,1.72,4.03,.12);K.box(.16,.1,.02,'black',x+.2,1.72,4.01);for(const a of[0,.13,.26])K.cyl(.03,.03,.03,a?'green':'red',x+.08+a,1.5,4.02,12,Math.PI/2);
  K.sign('BRK1','SF6 CIRCUIT BREAKER','navy',x,1.12,4.03,.8);K.warn(x-.28,.86,4.012,.2);
  K.pipe([[x+.7,1.9,2.6],[x+.7,1.9,3.3],[x+.45,1.9,3.3]],.03,'copper',{flange:0,seg:8});plate('BRK1',x+1.5,4.6)}

function ct(){const x=P.CT1;K.tag('CT1');for(const z of PH){support(x,z,2.35);K.box(.62,.5,.62,'blue',x,2.66,z);K.box(.26,.3,.14,'green',x,2.62,z+.37);K.flange([x,2.94,z],[0,1,0],.2,'silver');K.insul(x,3,z,1.3,.2,'brown');
    K.cyl(.36,.3,.16,'silver',x,4.36,z,22);K.cyl(.36,.36,.5,'blue',x,4.66,z,22);K.lathe([[0,.22],[.2,.18],[.32,.08],[.36,0]],'blue',x,4.9,z,22);for(const s of[-1,1]){K.rod([x+s*.34,4.72,z],[x+s*.62,4.72,z],.06,'alu',12);K.box(.1,.22,.18,'alu',x+s*.62,HB-.02,z)}
    K.pipe([[x+.12,2.5,z+.42],[x+.12,.5,z+.42]],.03,'galv',{seg:8})}
  K.sign('CT1','600/1 A  5P20','navy',x,1.62,2.27,.62);plate('CT1',x+1.1,3.9)}

function vt(){const x=P.VT1;K.tag('VT1');for(const z of PH){support(x,z,2.35);K.cyl(.38,.38,.72,'green',x,2.76,z,24);K.lathe([[.38,0],[.32,.08],[.2,.12]],'green',x,3.12,z,24);K.box(.24,.26,.16,'navy',x,2.7,z+.42);K.flange([x,3.24,z],[0,1,0],.17,'silver');K.insul(x,3.3,z,1.35,.17,'brown');K.cyl(.14,.17,.14,'silver',x,4.72,z,18);K.rod([x,4.75,z],[x,HB+.06,z],.04,'alu')}
  K.sign('VT1','66 kV / 110 V','navy',x,1.62,2.27,.62);plate('VT1',x+1.1,3.9)}

function arrester(){const x=P.ARR1;K.tag('ARR1');for(const z of PH){support(x,z,2.35);for(const a of[0,2.1,4.2])K.cyl(.05,.05,.14,'brown',x+Math.cos(a)*.13,2.45,z+Math.sin(a)*.13,10);K.cyl(.2,.2,.06,'silver',x,2.55,z,18);K.insul(x,2.58,z,.98,.155,'black');K.cyl(.13,.13,.1,'silver',x,3.6,z,16);K.insul(x,3.64,z,.98,.155,'black');K.cyl(.13,.13,.1,'silver',x,4.66,z,16);
    K.put(new T.TorusGeometry(.33,.028,8,30),'alu',new T.Matrix4().makeRotationX(Math.PI/2).setPosition(x,4.52,z));for(const a of[0,2.1,4.2])K.rod([x,4.66,z],[x+Math.cos(a)*.33,4.52,z+Math.sin(a)*.33],.012,'alu',6);K.rod([x,4.66,z],[x,HB+.06,z],.03,'alu');
    K.box(.2,.26,.14,'green',x+.02,1.75,z+.2);K.gauge(x+.02,1.8,z+.28,.07);K.rod([x+.12,2.5,z],[x+.1,1.86,z+.18],.016,'copper',6);K.rod([x+.1,1.62,z+.2],[x+.1,.42,z+.2],.016,'copper',6)}
  K.sign('ARR1','ZnO  10 kA','navy',x,1.28,2.24,.62);plate('ARR1',x+1.1,3.9)}

/* T1, the hero. Long axis along z so its bushings meet the bay's phases. */
function transformer(x,z0,tag,hero){K.tag(tag).origin(0,0,z0);const b='blue',base=.75,H=2.75,w=2.3,L=5.2,top=base+H;
  K.plinth(5.6,.45,7.4,x,0);K.box(6.4,.24,.3,'block',x,.12,4.4);for(const s of[-1,1])K.box(.3,.24,9,'block',x+s*3.3,.12,0);K.box(6.4,.24,.3,'block',x,.12,-4.4);
  for(const a of[-.75,.75]){K.bar([x+a,.52,-2.9],[x+a,.52,2.9],.12,.14,'steel');for(const z of[-1.8,1.8])K.cyl(.17,.17,.1,'steel',x+a,.62,z,18,0,Math.PI/2)}
  K.box(w,H,L,b,x,base+H/2,0);K.box(w+.26,.1,L+.26,b,x,base+.05,0);K.box(w+.3,.07,L+.3,b,x,top-.02,0);K.box(w+.3,.07,L+.3,b,x,top+.06,0);
  for(let z=-L/2;z<=L/2+.01;z+=.37)for(const s of[-1,1])K.cyl(.026,.026,.2,'silver',x+s*(w/2+.1),top+.02,z,6);
  for(let a=-1;a<=1.01;a+=.4)for(const s of[-1,1])K.cyl(.026,.026,.2,'silver',x+a,top+.02,s*(L/2+.1),6);
  for(const s of[-1,1]){for(let z=-2.2;z<=2.21;z+=.88)K.box(.09,H-.16,.1,b,x+s*(w/2+.045),base+H/2,z);for(const a of[-.8,0,.8])K.box(.1,H-.16,.09,b,x+a,base+H/2,s*(L/2+.045));K.box(w+.16,.1,L+.16,b,x,base+H*.62,0)}
  /* radiators with headers, valves and fans on the bay side */
  for(const s of[-1,1])for(let k=0;k<4;k++){const z=-1.92+k*1.28,xx=x+s*(w/2+.62);for(let i=0;i<9;i++)K.box(.62,1.95,.028,b,xx+s*.12,base+1.42,z-.42+i*.105);
    for(const y of[base+.5,base+2.36]){K.rod([xx+s*.12,y,z-.46],[xx+s*.12,y,z+.46],.075,b,14);K.rod([x+s*w/2,y,z],[xx,y,z],.075,'silver',14);K.flange([x+s*(w/2+.17),y,z],[1,0,0],.075,'silver',6)}
    K.rod([xx+s*.12,base+.13,z],[xx+s*.12,base+.32,z],.4,'black',22);K.wheel(xx+s*.12,base+.12,z,.4,'steel',Math.PI/2)}
  /* conservator */
  const cy=top+1.55,cx=x+.62;K.rod([cx,cy,-1.75],[cx,cy,1.75],.46,b,28);for(const s of[-1,1])K.lathe([[.46,0],[.42,.1],[.26,.17],[0,.2]],b,cx,cy,s*1.75,28,s*Math.PI/2);
  for(const z of[-1.75,1.75])K.flange([cx,cy,z*.97],[0,0,1],.42,b,14);for(const z of[-1.15,1.15]){K.bar([cx-.25,top+.1,z],[cx-.25,cy-.3,z],.09,.12,b);K.bar([cx+.3,top+.1,z],[cx+.3,cy-.3,z],.09,.12,b)}
  K.gauge(cx,cy,1.985,.17);K.pipe([[cx-.1,cy-.4,.4],[cx-.1,top+.62,.4],[cx-.1,top+.62,-.4],[cx-.1,top+.1,-.4]],.055,'silver',{seg:12});K.box(.26,.24,.34,'green',cx-.1,top+.64,.02);K.box(.12,.1,.2,'black',cx-.1,top+.8,.02);
  K.pipe([[cx+.2,cy+.2,1.6],[cx+.72,cy+.2,1.6],[cx+.72,base+1.35,1.6]],.028,'silver',{seg:8,flange:0});K.cyl(.085,.085,.36,'white',cx+.72,base+1.2,1.6,14);
  /* HV bushings */
  for(const z of PH){const X0=x-.62,Z=z*.82;K.cyl(.25,.27,.34,b,X0,top+.26,Z,22);K.flange([X0,top+.48,Z],[0,1,0],.2,'silver',10);K.insul(X0,top+.54,Z,1.42,.21,'brown',{alt:1});K.cyl(.1,.13,.16,'silver',X0,top+2.02,Z,16);K.cyl(.13,.13,.05,'silver',X0,top+2.12,Z,16);K.rod([X0,top+2.1,Z],[X0,top+2.28,Z],.035,'copper');
    if(hero){K.tag('HVBUS').curve([[P.ARR1,HB+.06,z],[x-3.4,HB+.35,z*.95],[X0,top+2.24,Z]],.035,'alu',24);K.tag(tag)}}
  K.insul(x-.62,top+.1,2.35,.55,.11,'brown');K.rod([x-.62,top+.65,2.35],[x-.62,top+.75,2.35],.03,'copper');
  /* marshalling kiosk, gauges and plate on the walkway end */
  const f=L/2+.1;K.box(.85,1.5,.5,'green',x-.62,1.65,f+.3);K.box(.74,1.36,.03,'green',x-.62,1.66,f+.56);K.box(.95,.06,.6,'steel',x-.62,2.43,f+.3);K.box(.05,.2,.05,'black',x-.32,1.6,f+.59);for(const a of[-.18,.18])K.pipe([[x-.62+a,.92,f+.3],[x-.62+a,.3,f+.3]],.04,'galv',{seg:8});
  K.gauge(x-.8,2.1,f+.58,.13);K.gauge(x-.46,2.1,f+.58,.13);K.sign(tag,'15 MVA  66/11 kV','navy',x-.62,1.42,f+.6,.7);K.warn(x-.8,1.12,f+.585,.18);
  K.rod([x-.1,1,f],[x-.1,1,f+.42],.07,'silver',14);K.flange([x-.1,1,f+.2],[0,0,1],.07,'silver',6);K.wheel(x-.1,1.0,f+.46,.13);
  K.tag(tag).origin()}

/* 11 kV bus ducts from T1 to the board: three flanged aluminium pipes */
function ducts(){const x=P.T1;K.tag('DUCT').solid(x+.05,2.6,x+2.75,13,3);const z1=12.6;PH.forEach((_,i)=>{const X0=x+.42+i*.98,yb=2.65-i*0,r=.235;
    K.rod([X0,yb,2.62],[X0,yb,2.95],.36,'blue',24);K.flange([X0,yb,2.98],[0,0,1],.27,'silver',12);
    for(let k=0;k<4;k++)K.rod([X0,yb,3.05+k*.085],[X0,yb,3.09+k*.085],.3-(k%2)*.04,'rubber',22);K.flange([X0,yb,3.44],[0,0,1],r,'silver',12);
    K.pipe([[X0,yb,3.45],[X0,yb,4.95],[X0,1.12,4.95],[X0,1.12,9.9],[X0,2.35,9.9],[X0,2.35,z1+.4]],r,'silver',{seg:22,flange:2,bend:.52});
    K.rod([X0,1.12,6.55],[X0,1.12,7.15],r*1.32,'blue',24);K.flange([X0,1.12,6.5],[0,0,1],r*1.05,'silver',12);K.flange([X0,1.12,7.2],[0,0,1],r*1.05,'silver',12);
    K.sign('PHASE '+(i+1),'','navy',X0,1.44,6.85,.4,-.0,{rx:-1.1});
    for(let k=0;k<3;k++)K.rod([X0,1.12,7.95+k*.09],[X0,1.12,8+k*.09],r*1.26,'rubber',20)});
  for(const z of[5.6,8.75]){K.plinth(3.1,.42,.6,x+1.4,z);for(let i=0;i<4;i++)K.box(.12,.42,.12,'steel',x-.07+i*.98,.63,z);K.box(3.1,.1,.2,'steel',x+1.4,.84,z)}
  K.gauge(x+.42,1.62,5.75,.15);K.box(.1,.24,.1,'silver',x+.42,1.44,5.7);
  K.box(.3,.24,.2,'green',x+2.38,1.5,7.6);K.sign('C1  11 kV','','green',x+.42,3.0,4.1,.7,0,{flat:1,rx:-.35})}

function board(){const x0=4.2,n=8,z=13.55;K.tag('BUSB');K.plinth(9.2,.3,2.2,x0+4.1,z+.1);for(let i=0;i<n;i++){const x=x0+.55+i*1.02,m=i===5?'blue':'green';K.box(.98,2.1,1.35,m,x,1.36,z);K.box(.88,.62,.03,m,x,2.02,z-.69);K.box(.88,1.2,.03,m,x,1.02,z-.69);K.box(.88,.62,.03,m,x,2.02,z+.69);K.box(.88,1.2,.03,m,x,1.02,z+.69);
    for(const s of[-1,1]){K.box(.05,.18,.05,'black',x+.34,1.1,z+s*.72);K.gauge(x-.18,2.1,z+s*.73,.1,s>0?0:Math.PI);for(let k=0;k<3;k++)K.cyl(.028,.028,.03,['red','green','yellow'][k],x+.08+k*.1,2.12,z+s*.71,10,Math.PI/2);K.sign('F'+(i+1),'','navy',x,1.52,z+s*.715,.4,s>0?0:Math.PI,{flat:1})}
    for(let k=0;k<5;k++)for(const s of[-1,1])K.box(.55,.025,.02,'black',x,.62+k*.07,z+s*.71)}
  K.box(8.4,.3,.9,'steel',x0+4.1,2.55,z);K.sign('BUS B','11 kV SWITCHBOARD','navy',x0+1.6,3.12,z-.42,2.2,Math.PI);K.sign('BUS B','11 kV SWITCHBOARD','navy',x0+1.6,3.12,z+.46,2.2);
  K.tag('site').canopy(2.6,11.5,14.8,16.4,4.0,.75)}

/* control building behind the bay with roof deck, stairs and canopy */
function building(){K.tag('BLDG');const x0=-3.4,x1=17.4,z1=-7.4,z0=-16.4,h=4.3;K.box(x1-x0,h,z1-z0,'block',(x0+x1)/2,h/2,(z0+z1)/2);K.solid(x0,z0,x1,z1,h).shade((x0+x1)/2,(z0+z1)/2,x1-x0+.6,z1-z0+.6);
  for(let x=x0;x<=x1+.01;x+=2.6)for(const z of[z1,z0])K.box(.34,h,.3,'block',Math.min(x1-.17,Math.max(x0+.17,x)),h/2,z);
  for(const y of[1.42,2.84])for(const z of[z1+.005,z0-.005])K.box(x1-x0,.035,.02,'steel',(x0+x1)/2,y,z);K.box(x1-x0+.4,.26,z1-z0+.4,'steel',(x0+x1)/2,h+.05,(z0+z1)/2);K.box(x1-x0+.1,.06,z1-z0+.1,'conc',(x0+x1)/2,h+.2,(z0+z1)/2);
  for(const x of[1.2,13.8]){K.box(1.5,2.5,.1,'navy',x,1.25,z1+.06);K.box(1.36,2.36,.06,'green',x,1.2,z1+.1);K.box(.05,.3,.08,'silver',x+.5,1.15,z1+.16);K.box(1.9,.08,.9,'steel',x,2.75,z1+.4)}
  const d=h+.23;K.rail([[x0+.1,d,z1],[x1-.1,d,z1],[x1-.1,d,z0+.1],[x0+.1,d,z0+.1],[x0+.1,d,z1-1.5]]);
  K.stairs([x0-7.6,0,z1+.0-.75],[x0-.95,d,z1-.75],1.15);K.box(1.2,.1,1.4,'steel',x0-.45,h+.16,z1-.75);K.rail([[x0-.95,d,z1-.17],[x0+.1,d,z1-.17]]);K.solid(x0-3.4,z1-1.4,x0,z1-.1,9);for(const x of[x0-.8,x0-3.4])for(const s of[-1.32,-.18]){K.box(.16,x>-5?h:2.6,.16,'steel',x,(x>-5?h:2.6)/2,z1+s);K.plinth(.5,.25,.5,x,z1+s)}
  K.origin(0,d-.0,0);K.canopy(3.4,-15.6,12.6,-9.6,3.1,.7);
  for(let i=0;i<4;i++){const x=-1.9+i*.0,z=-15+i*1.55;K.box(1.5,1.05,1.1,'white',x,.6,z);K.rod([x,1.12,z],[x,1.2,z],.42,'black',22);K.wheel(x,1.19,z,.4,'steel',Math.PI/2)}
  for(let i=0;i<3;i++){K.box(1.5,1.7,1,'white',5.2+i*2.2,.86,-13);K.box(1.36,1.5,.03,'white',5.2+i*2.2,.86,-12.48);for(let k=0;k<6;k++)K.box(1,.04,.02,'black',5.2+i*2.2,.5+k*.1,-12.46)}
  K.pipe([[14.6,-.1,-9],[14.6,1.9,-9],[14.6,1.9,-12],[12.2,1.9,-12]],.14,'silver');K.pipe([[15.3,-.1,-9.2],[15.3,1.4,-9.2],[15.3,1.4,-14]],.1,'green');K.origin();
  K.sign('BAY 1','66 kV LINE BAY','navy',-.9,3.42,z1+.18,3.1);K.sign('T1 / 15 MVA','','navy',5.0,3.5,z1+.18,4.0);K.sign('CONTROL ROOM','','navy',13.8,3.35,z1+.18,1.7);
  /* services along the wall */
  for(const [y,r,m] of[[1.05,.06,'silver'],[1.3,.06,'silver'],[1.55,.045,'copper'],[2.2,.11,'silver']])K.pipe([[2.6,y,z1+.45],[12.4,y,z1+.45]],r,m,{flange:0,seg:12});
  for(let x=3;x<12.6;x+=2.35){K.box(.08,2.4,.08,'steel',x,1.2,z1+.36);K.box(.08,.06,.4,'steel',x,2.05,z1+.42);K.plinth(.4,.18,.4,x,z1+.4)}
  for(const x of[4.4,8.2])K.flange([x,2.2,z1+.45],[1,0,0],.11,'silver');K.wheel(5.6,2.52,z1+.45,.16,'red',Math.PI/2);K.rod([5.6,2.2,z1+.45],[5.6,2.52,z1+.45],.03,'silver');K.rod([5.42,2.2,z1+.45],[5.78,2.2,z1+.45],.17,'blue',18);
  /* protection kiosk */
  K.tag('PROT');const px=-1.0,pz=z1+.55;K.plinth(2.3,.25,.95,px,pz);for(const a of[-.58,.58]){K.box(1.08,2,.75,'white',px+a,1.25,pz);K.box(.96,1.86,.03,'white',px+a,1.26,pz+.38);for(let k=0;k<2;k++){K.box(.6,.26,.03,'black',px+a,1.85-k*.4,pz+.4);K.box(.34,.13,.01,'lamp',px+a-.08,1.87-k*.4,pz+.42)}K.box(.05,.2,.05,'black',px+a+.36,1.15,pz+.42)}K.sign('50/51  87T  63','PROTECTION PANEL','navy',px,2.52,pz+.38,1.5)}

function tankYard(){const x=26,z=-5.5,r=4.6,h=8.2;K.tag('FWT');K.cyl(r+.35,r+.35,.4,'conc',x,.2,z,48);K.shade(x,z,r*2+1,r*2+1);K.solid(x-r,z-r,x+r,z+r);K.cyl(r,r,h,'tank',x,h/2+.4,z,64);K.lathe([[0,.55],[r*.5,.36],[r+.1,0]],'iron',x,h+.4,z,64);
  for(let i=0;i<7;i++)K.cyl(r+.035,r+.035,.07,'steel',x,.9+i*1.22,z,64);
  for(let i=0;i<28;i++){const a=i/28*6.283;K.rod([x+Math.cos(a)*r,h+.4,z+Math.sin(a)*r],[x+Math.cos(a)*r,h+1.45,z+Math.sin(a)*r],.028,'yellow',6)}for(const y of[h+.95,h+1.45])K.put(new T.TorusGeometry(r,.03,6,64),'yellow',new T.Matrix4().makeRotationX(Math.PI/2).setPosition(x,y,z));
  const a=2.3,lx=x+Math.cos(a)*(r+.25),lz=z+Math.sin(a)*(r+.25);for(const s of[-.22,.22])K.rod([lx-Math.sin(a)*s,.4,lz+Math.cos(a)*s],[lx-Math.sin(a)*s,h+1.4,lz+Math.cos(a)*s],.025,'steel',6);for(let y=.7;y<h+1;y+=.3)K.rod([lx+Math.sin(a)*.22,y,lz-Math.cos(a)*.22],[lx-Math.sin(a)*.22,y,lz+Math.cos(a)*.22],.014,'steel',5);
  K.sign('FIRE WATER','180 m³','navy',x-3.42,2.6,z+3.6,2.4,-.76);
  K.pipe([[x-r-.1,1.1,z+1.2],[18.6,1.1,z+1.2],[18.6,1.1,4.6]],.17,'red');for(const [a,b] of[[20.4,z+1.2],[18.6,-1.2],[18.6,2.6]]){K.plinth(.5,.5,.5,a,b);K.box(.2,.5,.2,'steel',a,.7,b)}
  K.rod([19.4,1.1,z+1.2],[19.9,1.1,z+1.2],.25,'blue',20);K.wheel(19.65,1.72,z+1.2,.2,'red',Math.PI/2);K.rod([19.65,1.1,z+1.2],[19.65,1.72,z+1.2],.03,'silver');
  /* deluge ring around T1 */
  const c=P.T1,y=4.0;K.tag('FIRE');K.pipe([[18.6,1.1,3.4],[14.6,1.1,3.4],[14.6,y,3.4],[14.6,y,-3.7],[c-3.1,y,-3.7]],.055,'red',{flange:0,seg:10});for(const [a,b] of[[14.6,0],[c-3.1,-3.7],[14.6,-3.7]]){K.rod([a,.25,b],[a,y,b],.05,'red',10);K.plinth(.4,.25,.4,a,b,'conc',false)}
  for(const z2 of[-3.7])for(let q2=c-2;q2<14;q2+=1.6){K.rod([q2,y,z2],[q2,y-.16,z2*.97],.03,'silver',8)}}

function yard(){K.tag('site');
  /* cable trench covers along the bay and out to the board */
  for(let x=-24;x<1.6;x+=.52)K.box(.48,.03,.85,(Math.round(x*2)%9)?'galv':'steel',x,.02,5.05);for(let z=4.4;z<13;z+=.52)K.box(.85,.03,.48,'galv',3.1,.021,z);
  /* capacitor bank and its canopy, front left */
  K.tag('CAP');const cx=-11.2,cz=14;K.canopy(cx-6.2,cz-3.2,cx+5.2,cz+3,4.3,.9);for(let i=0;i<4;i++){const x=cx-4.3+i*2.35;K.plinth(1.8,.35,2.6,x,cz);for(const [a,b] of[[-.75,-1.1],[.75,-1.1],[.75,1.1],[-.75,1.1]])K.box(.08,2.4,.08,'galv',x+a,1.5,cz+b);for(let k=0;k<2;k++){K.box(1.6,.08,2.3,'galv',x,.75+k*1.05,cz);for(let j=0;j<5;j++)for(const s of[-.42,.42]){K.box(.6,.62,.2,k?'green':'white',x+s,1.12+k*1.05,cz-.92+j*.46);for(const e of[-.14,.14])K.insul(x+s+e,1.43+k*1.05,cz-.92+j*.46,.16,.045,'brown',{n:3,seg:10})}}
    for(let y=0;y<5;y++)K.put(new T.TorusGeometry(.34,.045,8,24),'copper',new T.Matrix4().makeRotationX(Math.PI/2).setPosition(x,2.95+y*.1,cz))}
  K.rail([[cx-5.6,0,cz-2.4],[cx+4.6,0,cz-2.4]]);K.rail([[cx+4.6,0,cz-2.4],[cx+4.6,0,cz+2.4]]);K.solid(cx-5.8,cz-2.5,cx+4.8,cz+2.6);K.sign('CAPACITOR BANK','11 kV  4 Mvar','navy',cx-1,3.1,cz-2.9,2.6,Math.PI);K.postSign('CAP1','','navy',cx+5.6,cz-2.6,.8,Math.PI,.8);
  /* stores and long sheds on the edges */
  K.tag('SHED');for(const [x,z,w,d,h] of[[-37.5,-3,7,30,5.4],[38.5,5,7.5,30,6]]){K.box(w,h,d,'ironD',x,h/2,z);K.box(w+.9,.08,d+1,'iron',x,h+.55,z,0,0,x<0?-.12:.12);K.shade(x,z,w,d);K.solid(x-w/2,z-d/2,x+w/2,z+d/2);const f=x<0?1:-1;for(let k=-1;k<=1;k++)K.box(.08,3.6,3.4,'steel',x+f*w/2,1.8,z+k*8.5)}
  /* oil service truck */
  K.tag('TRUCK').origin(26.5,0,8.5);K.rod([-3.2,2.15,0],[2,2.15,0],1.02,'white',30);for(const s of[-3.2,2])K.lathe([[1.02,0],[.92,.16],[.5,.28],[0,.32]],'white',s,2.15,0,30,0,s<0?Math.PI/2:-Math.PI/2);for(const s of[-2.4,-.6,1.2])K.rod([s-.05,2.15,0],[s+.05,2.15,0],1.05,'steel',30);K.box(5.4,.1,.5,'green',-.6,2.1,.83);K.box(5.4,.1,.5,'green',-.6,2.1,-.83);
  K.box(8.4,.24,.95,'steel',.4,.98,0);K.box(1.9,1.9,2.2,'white',3.75,1.95,0);K.box(1.5,.8,2.22,'black',3.9,2.4,0);K.box(.06,.85,1.9,'black',4.71,2.35,0);K.box(2.1,.5,2.3,'green',3.75,1.05,0);K.box(5.4,.05,1.9,'steel',-.6,1.15,0);
  for(const xx of[-2.7,-1.5,3.6])for(const s of[-1,1]){K.rod([xx,.52,s*.75],[xx,.52,s*1.12],.52,'rubber',26);K.rod([xx,.52,s*1.1],[xx,.52,s*1.14],.26,'galv',18)}for(const s of[-1,1])K.box(.05,.2,.35,'lamp',4.73,1.12,s*.8);K.sign('TRANSFORMER OIL','','green',-.6,2.15,1.09,2.6,0,{flat:1});K.shade(.4,0,8.6,2.4).solid(-4.5,-1.3,4.9,1.3,3.4);K.origin();
  /* lighting */
  K.tag('LAMP');for(const [x,z,r] of[[-30,8.5,0],[-6,20.5,3.14],[19.5,17.5,3.14],[-22,-9,0],[21.5,-14,0],[-1.6,9.2,0]]){const h=9;if(x===-1.6)continue;K.plinth(.7,.4,.7,x,z);K.rod([x,.3,z],[x,h,z],.1,'galv',12,.06);K.bar([x,h-.1,z],[x+Math.sin(r)*0+1.4,h+.25,z],.06,.06,'galv');K.box(.75,.1,.32,'steel',x+1.6,h+.24,z);K.box(.6,.02,.24,'lamp',x+1.6,h+.18,z)}
  /* perimeter fence */
  K.tag('FENCE');const x0=-45,x1=46,z0=-25,z1=26;const run=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.round(L/3);for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;K.rod([x,0,z],[x,2.6,z],.035,'galv',6)}for(const y of[.1,.6,1.1,1.6,2.1,2.5])K.bar([ax,y,az],[bx,y,bz],.014,.014,'galv')};
  run(x0,z0,x1,z0);run(x1,z0,x1,z1);run(x1,z1,8,z1);run(-2,z1,x0,z1);run(x0,z1,x0,z0);
  /* safety line, bollards, extinguisher cart, drums */
  K.tag('site');for(let x=-22;x<2.2;x+=1.2)K.box(.62,.006,.1,'yellow',x,.008,7.0);K.box(26,.005,.045,'yellow',-9,.007,6.88);K.box(26,.005,.045,'yellow',-9,.007,7.12);
  for(const [x,z] of[[13.9,5.6],[6.9,9.9],[13.9,9.6]]){K.cyl(.09,.09,1,'yellow',x,.5,z,14);K.cyl(.092,.092,.16,'black',x,.7,z,14);K.lathe([[.09,0],[.06,.05],[0,.07]],'yellow',x,1,z,14)}
  for(const [x,z] of[[16.4,-5.2],[17.1,-5.0],[16.8,-5.9]]){K.cyl(.3,.3,.88,'blue',x,.44,z,22);for(const y of[.2,.6])K.cyl(.312,.312,.03,'navy',x,y+.05,z,22);K.shade(x,z,.7,.7)}
  K.postSign('BAY 1  /  T1','AUTHORISED PERSONS ONLY','navy',0.4,22.6,2.6,0,1.75)}

/* Bay 2: the same devices again behind the building, seen from the overview */
function bay2(){K.origin(0,0,-20.5);const keep={};for(const k of['GRID1','ISO1','BRK1','CT1'])keep[k]=P[k];
  const t=K.tag;K.tag=()=>{t('BAY2');return K};P.ARR1=99;gantrySmall();for(const f of[breaker,ct])f();K.tag=t;K.origin();P.ARR1=X('ARR1')}
function gantrySmall(){const x=P.GRID1;for(const z of[-3.4,3.4]){K.plinth(1,.4,1,x,z);K.box(.34,8,.34,'galv',x,4.2,z)}K.box(.36,.4,7.4,'galv',x,8.2,0);for(const z of PH){K.insul(x,6.7,z,1.3,.14,'glass',{alt:1});K.rod([x,6.7,z],[P.BRK1-2.1,HB+.05,z],.028,'alu')}}

function bus(){K.tag('HVBUS');for(const z of PH){const seg=[[P.ISO1+1,P.BRK1-2.1],[P.BRK1+2.1,P.CT1-.6],[P.CT1+.6,P.ARR1+.25]];for(const [a,b] of seg)K.rod([a,HB+.06,z],[b,HB+.06,z],.045,'alu',12)}}

/* flow routes: polylines for X-Ray and Follow flow */
const L=(a,b,z,y=HB+.06)=>[[a,y,z],[b,y,z]];
const ROUTES={
  power:{name:'66 kV power path',note:'E101',color:0x8ff6ff,r:.06,
    lines:PH.flatMap((z,i)=>{const x=P.T1+.42+i*.98;return [[[P.GRID1,8.65,z*1.35],[P.GRID1+2.6,6.9,z*1.2],[P.ISO1-1.15,HB+.12,z],[P.ISO1+1,HB+.06,z],[P.BRK1-2.1,HB+.06,z],[P.BRK1-1.3,5.05,z],[P.BRK1,4.45,z],[P.BRK1+1.3,5.05,z],[P.BRK1+2.1,HB+.06,z],[P.CT1,4.75,z],[P.CT1+.7,HB+.06,z],[P.ARR1,HB+.06,z],[P.T1-3.4,HB+.24,z*.95],[P.T1-.62,5.75,z*.82],[P.T1-.62,3.5,z*.82]],{r:.25,p:[[x,2.65,2.6],[x,2.65,4.95],[x,1.12,4.95],[x,1.12,9.9],[x,2.35,9.9],[x,2.35,13]]}]}),
    tags:['GRID1','ISO1','BRK1','CT1','T1','DUCT','BUSB'],
    stops:[['Grid','GRID1','The 66 kV line lands on the gantry and enters the bay.'],['Isolator','ISO1','ISO1 gives a visible open point before anyone works on the bay.'],['Breaker','BRK1','BRK1 carries the load and interrupts faults up to 25 kA.'],['CT','CT1','CT1 scales the current to 1 A for the protection relays.'],['Transformer','T1','T1 steps 66 kV down to 11 kV. At 15 MVA that is 131 A in and 787 A out.'],['11 kV','BUSB','Three ducts carry the 11 kV output to BUS B.']]},
  trip:{name:'T1 protection trip',note:'E101',color:0xffd08a,r:.07,
    lines:[[[P.CT1+.12,2.5,2.42],[P.CT1+.12,.12,2.42],[P.CT1+.12,.12,5.05],[-3.9,.12,5.05],[-3.9,.12,-4.6],[-1.6,.12,-4.6],[-1.6,.12,-6.8],[-1.6,1.4,-6.8]],[[-.4,1.4,-6.5],[-.4,.14,-6.2],[-.4,.14,-3.8],[P.BRK1+1.2,.14,-3.8],[P.BRK1+1.2,.14,5.05],[P.BRK1,.14,5.05],[P.BRK1,1.2,4.05]]],
    tags:['CT1','PROT','BRK1'],
    stops:[['Measure','CT1','CT1 measures the current on every phase.'],['Decide','PROT','Relay 87T compares both sides of T1. A mismatch means an internal fault.'],['Trip','BRK1','The relay energises the trip coil and BRK1 opens.']]},
  oil:{name:'T1 cooling oil',note:'T1',color:0xffc27a,r:.085,
    lines:[-1,1].flatMap(s=>[0,1,2,3].map(k=>{const z=-1.92+k*1.28,x=P.T1+s*(1.15+.74);return [[P.T1,3.0,z],[x,3.11,z],[x,1.25,z],[P.T1,1.3,z],[P.T1,3,z]]})),
    tags:['T1'],stops:[['Tank','T1','The windings heat the oil inside the tank.'],['Radiators','T1','Warm oil rises, crosses the fins and sinks as it cools. Fans raise the rating from ONAN to ONAF.']]},
};
ROUTES.power.lines=(()=>{const o=[];for(const z of PH){const i=PH.indexOf(z),l=[[P.GRID1,8.65,z*1.35],[P.GRID1+2.6,6.9,z*1.2],[P.ISO1-1.15,HB+.12,z],[P.ISO1+1,HB+.06,z],[P.BRK1-2.1,HB+.06,z],[P.BRK1-1.3,5.05,z],[P.BRK1,4.45,z],[P.BRK1+1.3,5.05,z],[P.BRK1+2.1,HB+.06,z],[P.CT1-.6,4.8,z],[P.CT1+.7,HB+.06,z],[P.ARR1,HB+.06,z],[P.T1-3.4,HB+.24,z*.95],[P.T1-.62,5.75,z*.82],[P.T1-.62,3.5,z*.82]],x=P.T1+.42+i*.98;
  o.push({r:.06,p:l},{r:.25,p:[[x,2.65,2.6],[x,2.65,4.95],[x,1.12,4.95],[x,1.12,9.9],[x,2.35,9.9],[x,2.35,13]]})}return o})();

window.PWSite={P,X,PH,HB,ROUTES,sheet2x,sheet2z,
  build(scene){gantry();isolator();breaker();ct();vt();arrester();bus();transformer(P.T1,0,'T1',true);ducts();board();building();tankYard();yard();bay2();transformer(P.T1+22,-19,'T2',false);return K.build(scene)}};
})();
