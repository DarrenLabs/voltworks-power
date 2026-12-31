/* 3D model of the sample bay. Original procedural geometry, three.js r134.
   VWBay.build() returns the scene parts; home.js owns camera and interaction. */
(()=>{
  const PH=[-1.35,0,1.35],BUS=4.35;                  // phase offsets, conductor height
  // Positions in the 3D view: tighter than the drawing, so the bay reads as one object
  const HX={GRID1:-11.6,ISO1:-7.1,BRK1:-2.7,CT1:1,VT1:3.35,ARR1:5.55,T1:11.1};
  const T=window.THREE;if(!T)return;
  const PAL={body:0x969ca6,ins:0xbcc1c8,dark:0x3f4753,slab:0xc2bcb0,line:0x4a5361,lime:0x94d411,limeIns:0xa9e234};
  const lin=c=>new T.Color(c).convertSRGBToLinear();
  const mat=(c,r=.62,m=.08)=>new T.MeshStandardMaterial({color:lin(c),roughness:r,metalness:m});
  const shared={dark:mat(PAL.dark,.5,.25),slab:mat(PAL.slab,.95,0),line:mat(PAL.line,.45,.35)};

  // Ribbed insulator: one lathe profile per (height, radius) pair, reused.
  const lathes={};
  function insGeo(h,r){
    const k=h+'|'+r;if(lathes[k])return lathes[k];
    const n=Math.max(5,Math.round(h/.2)),p=[new T.Vector2(0,0),new T.Vector2(r*.62,0)];
    for(let i=0;i<n;i++){const y=(i+.15)*h/n,s=h/n;p.push(new T.Vector2(r*.6,y),new T.Vector2(r*(i%2?.88:1),y+s*.28),new T.Vector2(r*(i%2?.88:1),y+s*.4),new T.Vector2(r*.6,y+s*.72))}
    p.push(new T.Vector2(r*.6,h),new T.Vector2(0,h));
    return lathes[k]=new T.LatheGeometry(p,22);
  }

  function kit(){
    const g=new T.Group(),mats={body:mat(PAL.body),ins:mat(PAL.ins,.4,.02)};
    const add=(geo,m,x,y,z,par=g)=>{const o=new T.Mesh(geo,mats[m]||shared[m]);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);return o};
    const box=(w,h,d,m,x,y,z)=>add(new T.BoxGeometry(w,h,d),m,x,y,z);
    const cyl=(r,h,m,x,y,z,ax,seg=22,r2)=>{const o=add(new T.CylinderGeometry(r2||r,r,h,seg),m,x,y,z);if(ax==='x')o.rotation.z=Math.PI/2;if(ax==='z')o.rotation.x=Math.PI/2;return o};
    const ins=(h,r,x,y,z,tilt)=>{const o=add(insGeo(h,r),'ins',x,y,z);if(tilt)o.rotation.x=tilt;return o};
    const flange=(r,x,y,z,ax)=>{cyl(r,.07,'body',x,y,z,ax);for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a)*r*.82,s=Math.sin(a)*r*.82;
      ax==='x'?cyl(.022,.12,'dark',x,y+c,z+s,'x',6):cyl(.022,.12,'dark',x+c,y,z+s,null,6)}};
    const bar=(a,b,r,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),o=add(new T.CylinderGeometry(r,r,A.distanceTo(B),8),m,0,0,0);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o};
    const slab=(w,d,x=0,z=0,h=.22)=>box(w,h,d,'slab',x,h/2,z);
    const stand=(x,z,h,w=.42)=>{const c=Math.max(.3,w*.8);box(c+.22,.07,c+.22,'dark',x,.255,z);[-1,1].forEach(a=>box(.09,h,c,'body',x+a*c/2,.22+h/2,z));box(c,h,.08,'body',x,.22+h/2,z);box(c+.24,.1,c+.2,'dark',x,.22+h,z);
      [-1,1].forEach(a=>[-1,1].forEach(b=>cyl(.03,.1,'dark',x+a*(c/2+.06),.32,z+b*(c/2+.04),null,6)))};
    return {g,mats,add,box,cyl,ins,flange,bar,slab,stand};
  }

  const make={
    GRID1(){
      const k=kit(),h=5.7,w=2.75;
      [-w,w].forEach(z=>{k.slab(1.5,1.5,0,z,.34);const q=.48,t=.27;
        [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>k.bar([a*q,.2,z+b*q],[a*t,h,z+b*t],.085,'body'));
        const n=6,at=(i,a,b)=>{const y=.2+(h-.2)*i/n,s=q+(t-q)*i/n;return [a*s,y,z+b*s]};
        for(let i=0;i<n;i++)[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]].forEach(([a,b,c,d])=>{k.bar(at(i,a,b),at(i+1,c,d),.042,'body');k.bar(at(i+1,a,b),at(i+1,c,d),.038,'body')});
        k.cyl(.018,.7,'dark',0,h+.33,z)});
      const s=.27;[[-s,h],[s,h],[-s,h-.5],[s,h-.5]].forEach(([x,y])=>k.bar([x,y,-w-.4],[x,y,w+.4],.08,'body'));
      for(let i=0;i<12;i++){const z=-w+i*2*w/12,z2=z+2*w/12;k.bar([-s,h-.5,z],[-s,h,z2],.024,'body');k.bar([s,h,z],[s,h-.5,z2],.024,'body');k.bar([-s,h,z],[s,h,z2],.02,'body')}
      PH.forEach(p=>{const z=p*1.45;const o=k.ins(1.15,.24,.25,h-.45,z);o.rotation.z=-Math.PI/2-.35;k.cyl(.05,.16,'dark',1.4,h-.87,z,'x',10);const u=k.ins(1.0,.24,-.25,h-.4,z);u.rotation.z=Math.PI/2+.12;k.bar([-1.2,h-.54,z],[0,h-1.25,z],.022,'dark');k.bar([0,h-1.25,z],[1.4,h-.9,z],.022,'dark')});
      k.out=PH.map(p=>[1.42,h-.88,p*1.45]);k.top=h;return k;
    },
    ISO1(){
      const k=kit();k.slab(3.1,4.3,0,0,.3);
      PH.forEach(z=>{[-.95,.95].forEach(x=>{k.cyl(.3,.12,'dark',x,1.86,z);k.ins(2.1,.31,x,1.92,z);k.cyl(.2,.2,'body',x,4.08,z)});
        k.box(1.9,.15,.18,'body',0,4.26,z);k.box(.42,.28,.3,'body',-.02,4.26,z)});
      [-.95,.95].forEach(x=>k.box(.32,.26,3.5,'body',x,1.67,0));[-1.45,0,1.45].forEach(z=>k.box(2.3,.18,.24,'body',0,1.63,z));[-1.35,1.35].forEach(z=>[-.95,.95].forEach(x=>k.stand(x,z,1.25,.4)));
      k.box(.72,1,.5,'body',0,1.02,1.98);k.box(.56,.8,.04,'ins',0,1.02,2.24);k.inp=PH.map(z=>[-1,BUS,z]);k.out=PH.map(z=>[1,BUS,z]);k.top=4.4;return k;
    },
    BRK1(){
      const k=kit();k.slab(2.9,4.9,0,.2,.34);[-1.35,1.35].forEach(z=>{k.box(.62,1.2,.34,'body',0,.94,z);k.box(.9,.1,.6,'dark',0,.39,z)});
      k.box(.86,.42,3.9,'body',0,1.72,0);k.box(.98,.07,4.0,'body',0,1.95,0);k.box(.98,.07,4.0,'body',0,1.5,0);for(let i=0;i<7;i++)k.box(.92,.34,.06,'body',0,1.72,-1.65+i*.55);
      PH.forEach(z=>{k.cyl(.44,.34,'body',0,2.15,z);k.flange(.5,0,2.3,z);k.ins(.98,.36,0,2.33,z);k.cyl(.36,.42,'body',0,3.46,z,null,26,.3);k.flange(.42,0,3.3,z);
        [-1,1].forEach(a=>{const o=k.ins(1.12,.32,a*.16,3.55,z);o.rotation.z=-a*1.02;const t=k.cyl(.2,.26,'body',a*1.18,4.19,z);t.rotation.z=-a*1.02})});
      k.box(1.25,1.75,.95,'body',0,1.22,2.12);k.box(1.35,.09,1.06,'body',0,2.13,2.12);k.box(1.02,1.42,.04,'ins',0,1.22,2.61);k.cyl(.03,.3,'dark',.38,1.22,2.65,null,8);
      for(let i=0;i<5;i++)k.box(.56,.035,.03,'dark',-.1,1.5+i*.075,2.64);
      k.inp=PH.map(z=>[-1.25,BUS,z]);k.out=PH.map(z=>[1.25,BUS,z]);k.top=4.5;return k;
    },
    CT1(){return post(.34,true)},
    VT1(){return post(.32,false)},
    ARR1(){
      const k=kit();k.slab(1.5,4.2,0,0,.3);
      PH.forEach(z=>{k.stand(0,z,1.1,.36);k.cyl(.16,.1,'dark',0,1.42,z);k.ins(1.2,.27,0,1.47,z);k.cyl(.24,.12,'body',0,2.72,z);k.ins(1.2,.27,0,2.77,z);k.cyl(.2,.14,'body',0,4.05,z);
        const r=k.add(new T.TorusGeometry(.5,.055,12,40),'body',0,3.72,z);r.rotation.x=Math.PI/2;[0,1,2].forEach(i=>{const a=i*2.094;k.bar([Math.cos(a)*.5,3.72,z+Math.sin(a)*.5],[0,4.08,z],.026,'body')});
        k.cyl(.04,.3,'dark',0,4.22,z);k.box(.16,.2,.12,'body',.26,1.05,z)});
      k.inp=PH.map(z=>[0,BUS,z]);k.out=k.inp;k.mid=true;k.top=4.4;return k;
    },
    T1(){
      const k=kit();k.box(5.9,.3,4.7,'slab',0,.15,0);
      const L=3.7,D=1.95,Hh=2.7,y0=.62;[-.72,.72].forEach(z=>k.box(4.3,.2,.24,'dark',0,.42,z));
      k.box(L,Hh,D,'body',0,y0+Hh/2,0);k.box(L+.2,.12,D+.2,'body',0,y0+Hh,0);k.box(L+.2,.1,D+.2,'body',0,y0+.1,0);
      for(let i=0;i<7;i++)[-1,1].forEach(s=>k.box(.07,Hh-.2,.1,'body',-L/2+.35+i*(L-.7)/6,y0+Hh/2,s*(D/2+.04)));
      for(let i=0;i<15;i++)[-1,1].forEach(s=>k.cyl(.03,.18,'dark',-L/2+i*L/14,y0+Hh+.02,s*(D/2+.05),null,6));
      // Radiator banks front and back with fans
      [-1,1].forEach(s=>{[-1,1].forEach(b=>{const x=b*.94;for(let i=0;i<9;i++)k.box(.055,2.05,.82,'body',x-.68+i*.17,1.85,s*(D/2+.72));
          k.cyl(.075,1.6,'body',x,2.86,s*(D/2+.5),'x',12);k.cyl(.075,1.6,'body',x,.86,s*(D/2+.5),'x',12);[.86,2.86].forEach(y=>k.cyl(.075,.55,'body',x,y,s*(D/2+.25),'z',12));
          const f=k.add(new T.TorusGeometry(.36,.035,8,30),'dark',x,1.75,s*(D/2+1.18));for(let i=0;i<4;i++){const a=i*Math.PI/4;const q=k.box(.66,.035,.02,'dark',x,1.75,s*(D/2+1.18));q.rotation.z=a}k.cyl(.09,.08,'dark',x,1.75,s*(D/2+1.18),'z',14)})});
      // Conservator, Buchholz pipe
      k.cyl(.56,2.9,'body',.35,4.75,-1.12,'x',34);[-1.1,1.8].forEach(x=>k.flange(.61,x,4.75,-1.12,'x'));[-.45,1.15].forEach(x=>{k.box(.1,.95,.1,'dark',x,3.85,-1.12);k.box(.14,.08,.62,'dark',x,4.3,-1.0)});
      k.bar([1.1,4.4,-1.05],[.7,3.4,-.4],.06,'dark');k.box(.26,.24,.24,'dark',.9,3.9,-.73);
      // HV bushings (line side) and LV bushings (load side)
      PH.forEach(p=>{const z=p*.62;const x=-1.15;k.cyl(.23,.3,'body',x,3.55,z);k.flange(.27,x,3.72,z);const b=k.ins(1.45,.3,x,3.76,z);b.rotation.z=.16;k.cyl(.07,.26,'dark',x-.25,5.28,z);
        k.cyl(.14,.2,'body',1.35,3.46,p*.42);k.ins(.62,.18,1.35,3.56,p*.42);k.cyl(.04,.2,'dark',1.35,4.24,p*.42)});
      k.box(.6,1.5,.95,'body',L/2+.36,1.75,0);k.box(.04,1.25,.75,'ins',L/2+.68,1.78,0);k.box(.5,.8,.35,'body',-L/2-.3,1.4,.4);
      // Guard rail on the lid
      const gy=y0+Hh+.06,X=[.35,1.78],Z=.92;[[X[0],Z],[X[1],Z],[(X[0]+X[1])/2,Z],[X[1],0]].forEach(([x,z])=>k.bar([x,gy,z],[x,gy+.62,z],.02,'dark'));
      const rail=[k.bar([X[0],gy+.62,Z],[X[1],gy+.62,Z],.028,'rail'),k.bar([X[1],gy+.62,Z],[X[1],gy+.62,0],.028,'rail')];k.rail=rail;
      for(let i=0;i<9;i++)k.bar([-L/2-.12,.5+i*.32,-.55],[-L/2-.12,.5+i*.32,-.2],.016,'dark');[-.55,-.2].forEach(z=>k.bar([-L/2-.12,.4,z],[-L/2-.12,3.4,z],.022,'dark'));
      k.inp=PH.map(p=>[-1.4,5.4,p*.62]);k.lv=PH.map(p=>[1.35,4.32,p*.42]);const G=1.27;k.g.children.forEach(o=>{o.position.multiplyScalar(G);o.scale.multiplyScalar(G)});k.inp=k.inp.map(v=>v.map(n=>n*G));k.lv=k.lv.map(v=>v.map(n=>n*G));k.top=6.9;return k;
    },
  };
  function post(r,ct){
    const k=kit();k.slab(1.7,4.3,0,0,.3);
    PH.forEach(z=>{
      if(ct){k.stand(0,z,1.3,.5);k.box(.74,.5,.74,'body',0,1.86,z);k.flange(.4,0,2.14,z);k.ins(1.15,r,0,2.18,z);k.flange(.4,0,3.36,z);k.cyl(.5,.62,'body',0,3.7,z,null,30,.5);k.cyl(.5,.3,'body',0,4.16,z,null,30,.26);k.cyl(.1,1.3,'dark',0,3.98,z,'x',14)}
      else{k.stand(0,z,.95,.5);k.cyl(.5,.92,'body',0,1.73,z,null,30);k.flange(.56,0,2.2,z);k.flange(.56,0,1.32,z);k.ins(1.7,r,0,2.24,z);k.cyl(.26,.28,'body',0,4.06,z,null,24,.18)}
      k.box(.28,.32,.12,'dark',0,ct?1.86:1.7,z+(ct?.42:.52))});
    k.inp=PH.map(z=>[0,BUS,z]);k.out=k.inp;k.mid=true;k.top=4.5;return k;
  }
  shared.rail=mat(PAL.lime,.5,.05);

  function build(EQ){
    const root=new T.Group(),items={},conductors=new T.Group();
    EQ.forEach(e=>{const k=make[e.id]();k.g.position.x=HX[e.id];k.dx=e.x;k.hx=HX[e.id];k.g.traverse(o=>{if(o.isMesh)o.userData.id=e.id});root.add(k.g);items[e.id]=k});
    const world=(id,p)=>[p[0]+items[id].g.position.x,p[1],p[2]];
    const wire=(a,b,sag,r=.04)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),M=A.clone().add(B).multiplyScalar(.5);M.y-=sag*2;
      const o=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(A,M,B),24,r,8),shared.line);o.castShadow=true;conductors.add(o)};
    const ids=EQ.map(e=>e.id);
    for(let i=0;i<ids.length-1;i++){const a=items[ids[i]],b=items[ids[i+1]];PH.forEach((_,p)=>wire(world(ids[i],a.out[p]),world(ids[i+1],b.inp[p]),i===0?.28:0,i===0?.06:ids[i+1]==='T1'?.075:.1))}
    // Incoming span behind the gantry and the 11 kV cable leaving T1
    PH.forEach((p,i)=>{const s=items.GRID1.out[i];wire(world('GRID1',[-1.22,s[1]+.35,s[2]]),world('GRID1',[-2.4,s[1]+.5,s[2]]),.02,.06);
      const l=world('T1',items.T1.lv[i]);const z=l[2]*2.1;const c=new T.CatmullRomCurve3([[l[0],l[1],l[2]],[l[0]+1.1,l[1]+.1,z*.8],[l[0]+2.0,l[1]-1.2,z],[l[0]+2.15,1.3,z],[l[0]+2.5,.5,z],[l[0]+4.2,.45,z]].map(p=>new T.Vector3(...p)));const o=new T.Mesh(new T.TubeGeometry(c,60,.12,14),shared.line);o.castShadow=true;conductors.add(o)});
    root.add(conductors);
    return {root,items,conductors,shared,
      paint(id,on,hover){const m=items[id].mats;m.body.color.copy(lin(on?PAL.lime:hover?0xc9e295:PAL.body));m.ins.color.copy(lin(on?PAL.limeIns:hover?0xdcefb8:PAL.ins))},
anchor(id){const k=items[id];return new T.Vector3(k.g.position.x+(id==='T1'?-.6:0),id==='GRID1'?4.2:id==='T1'?3.2:id==='CT1'?3.7:3,id==='T1'?2:id==='BRK1'?1.6:1.6)}};
  }
  window.VWBay={build};
})();
