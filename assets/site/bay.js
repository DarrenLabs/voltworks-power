/* 3D model of the sample bay. Original procedural geometry, three.js r134.
   VWBay.build() returns the scene parts; home.js owns camera and interaction. */
(()=>{
  const PH=[-1.3,0,1.3],BUS=4.35;                    // phase offsets, conductor height
  const T=window.THREE;if(!T)return;
  const PAL={body:0xa6abb3,ins:0xc2c6cc,dark:0x3f4753,slab:0xc2bcb0,line:0x4a5361,lime:0x94d411,limeIns:0xa9e234};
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
    const stand=(x,z,h,w=.42)=>{[-1,1].forEach(a=>[-1,1].forEach(b=>box(.07,h,.07,'dark',x+a*w/2,.22+h/2,z+b*w/2)));box(w+.16,.08,w+.16,'dark',x,.22+h,z);
      bar([x-w/2,.3,z+w/2],[x+w/2,.15+h,z+w/2],.018,'dark');bar([x+w/2,.3,z+w/2],[x-w/2,.15+h,z+w/2],.018,'dark')};
    return {g,mats,add,box,cyl,ins,flange,bar,slab,stand};
  }

  const make={
    GRID1(){
      const k=kit(),h=6.3,w=2.9;
      [-w,w].forEach(z=>{k.slab(1.5,1.5,0,z);const q=.46,t=.2;
        [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>k.bar([a*q,.2,z+b*q],[a*t,h,z+b*t],.055,'body'));
        const n=7,at=(i,a,b)=>{const y=.2+(h-.2)*i/n,s=q+(t-q)*i/n;return [a*s,y,z+b*s]};
        for(let i=0;i<n;i++)[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]].forEach(([a,b,c,d])=>{k.bar(at(i,a,b),at(i+1,c,d),.026,'body');k.bar(at(i+1,a,b),at(i+1,c,d),.024,'body')});
        k.cyl(.018,.7,'dark',0,h+.33,z)});
      const s=.22;[[-s,h],[s,h],[-s,h-.5],[s,h-.5]].forEach(([x,y])=>k.bar([x,y,-w-.4],[x,y,w+.4],.045,'body'));
      for(let i=0;i<12;i++){const z=-w+i*2*w/12,z2=z+2*w/12;k.bar([-s,h-.5,z],[-s,h,z2],.024,'body');k.bar([s,h,z],[s,h-.5,z2],.024,'body');k.bar([-s,h,z],[s,h,z2],.02,'body')}
      PH.forEach(p=>{const z=p*1.45;const o=k.ins(1.15,.17,.25,h-.45,z);o.rotation.z=-Math.PI/2-.35;k.cyl(.05,.16,'dark',1.4,h-.87,z,'x',10);const u=k.ins(1.0,.17,-.25,h-.4,z);u.rotation.z=Math.PI/2+.12;k.bar([-1.2,h-.54,z],[0,h-1.25,z],.022,'dark');k.bar([0,h-1.25,z],[1.4,h-.9,z],.022,'dark')});
      k.out=PH.map(p=>[1.42,h-.88,p*1.45]);k.top=h;return k;
    },
    ISO1(){
      const k=kit();k.slab(2.9,4);
      PH.forEach(z=>{[-.85,.85].forEach(x=>{k.stand(x,z,1.35,.34);k.ins(2.35,.22,x,1.62,z);k.cyl(.13,.16,'body',x,4.03,z)});
        k.box(1.75,.09,.12,'body',0,4.16,z);k.box(.34,.2,.2,'body',-.02,4.16,z);k.cyl(.05,.36,'dark',-.85,4.2,z);k.cyl(.05,.36,'dark',.85,4.2,z)});
      [-.85,.85].forEach(x=>k.box(.12,.12,3.2,'dark',x,1.5,0));k.box(.1,.1,3.5,'dark',0,1.35,0);
      k.box(.5,.75,.42,'body',0,1.02,1.86);k.cyl(.035,1.1,'dark',0,.8,1.86);k.inp=PH.map(z=>[-.85,BUS,z]);k.out=PH.map(z=>[.85,BUS,z]);k.top=4.4;return k;
    },
    BRK1(){
      const k=kit();k.slab(2.7,4.3);
      PH.forEach(z=>{k.stand(0,z,1.05,.5);k.cyl(.34,.5,'body',0,1.56,z);k.flange(.4,0,1.34,z);k.ins(1.15,.25,0,1.8,z);k.cyl(.3,.32,'body',0,3.1,z);k.flange(.33,0,2.97,z);
        k.ins(1.0,.3,0,3.25,z);k.cyl(.22,.14,'body',0,4.3,z);k.cyl(.045,.4,'dark',-.32,3.16,z,'x');});
      k.box(.16,.16,3.3,'body',0,1.42,0);k.box(1.0,1.35,.62,'body',0,.98,2.0-.02);k.box(.82,1.1,.04,'ins',0,1.0,2.31);k.cyl(.02,.2,'dark',.32,1.0,2.36,'x',8);
      for(let i=0;i<5;i++)k.box(.5,.025,.03,'dark',-.08,1.28+i*.06,2.34);
      k.inp=PH.map(z=>[0,BUS,z]);k.out=PH.map(z=>[0,BUS,z]);k.mid=true;k.top=4.4;return k;
    },
    CT1(){return post(.27,true)},
    VT1(){return post(.24,false)},
    ARR1(){
      const k=kit();k.slab(1.5,4);
      PH.forEach(z=>{k.stand(0,z,1.1,.36);k.cyl(.16,.1,'dark',0,1.42,z);k.ins(1.2,.2,0,1.47,z);k.cyl(.17,.1,'body',0,2.72,z);k.ins(1.2,.2,0,2.77,z);k.cyl(.15,.14,'body',0,4.05,z);
        const r=k.add(new T.TorusGeometry(.42,.035,10,40),'body',0,3.72,z);r.rotation.x=Math.PI/2;[0,1,2].forEach(i=>{const a=i*2.094;k.bar([Math.cos(a)*.42,3.72,z+Math.sin(a)*.42],[0,4.08,z],.016,'body')});
        k.cyl(.04,.3,'dark',0,4.22,z);k.box(.16,.2,.12,'body',.26,1.05,z)});
      k.inp=PH.map(z=>[0,BUS,z]);k.out=k.inp;k.mid=true;k.top=4.4;return k;
    },
    T1(){
      const k=kit();k.box(6.6,.3,5.6,'slab',0,.15,0);
      const L=3.7,D=1.95,Hh=2.7,y0=.62;[-.72,.72].forEach(z=>k.box(4.3,.2,.24,'dark',0,.42,z));
      k.box(L,Hh,D,'body',0,y0+Hh/2,0);k.box(L+.2,.12,D+.2,'body',0,y0+Hh,0);k.box(L+.2,.1,D+.2,'body',0,y0+.1,0);
      for(let i=0;i<7;i++)[-1,1].forEach(s=>k.box(.07,Hh-.2,.1,'body',-L/2+.35+i*(L-.7)/6,y0+Hh/2,s*(D/2+.04)));
      for(let i=0;i<15;i++)[-1,1].forEach(s=>k.cyl(.03,.18,'dark',-L/2+i*L/14,y0+Hh+.02,s*(D/2+.05),null,6));
      // Radiator banks front and back with fans
      [-1,1].forEach(s=>{[-1,1].forEach(b=>{const x=b*.94;for(let i=0;i<9;i++)k.box(.055,2.05,.82,'body',x-.68+i*.17,1.85,s*(D/2+.72));
          k.cyl(.075,1.6,'body',x,2.86,s*(D/2+.5),'x',12);k.cyl(.075,1.6,'body',x,.86,s*(D/2+.5),'x',12);[.86,2.86].forEach(y=>k.cyl(.075,.55,'body',x,y,s*(D/2+.25),'z',12));
          const f=k.add(new T.TorusGeometry(.36,.035,8,30),'dark',x,1.75,s*(D/2+1.18));for(let i=0;i<4;i++){const a=i*Math.PI/4;const q=k.box(.66,.035,.02,'dark',x,1.75,s*(D/2+1.18));q.rotation.z=a}k.cyl(.09,.08,'dark',x,1.75,s*(D/2+1.18),'z',14)})});
      // Conservator, Buchholz pipe
      k.cyl(.44,2.5,'body',.35,4.75,-1.12,'x',30);[-.9,1.6].forEach(x=>k.flange(.48,x,4.75,-1.12,'x'));[-.45,1.15].forEach(x=>{k.box(.1,.95,.1,'dark',x,3.85,-1.12);k.box(.14,.08,.62,'dark',x,4.3,-1.0)});
      k.bar([1.1,4.4,-1.05],[.7,3.4,-.4],.06,'dark');k.box(.26,.24,.24,'dark',.9,3.9,-.73);
      // HV bushings (line side) and LV bushings (load side)
      PH.forEach(p=>{const z=p*.62;const x=-1.15;k.cyl(.23,.3,'body',x,3.55,z);k.flange(.27,x,3.72,z);const b=k.ins(1.45,.24,x,3.76,z);b.rotation.z=.16;k.cyl(.07,.26,'dark',x-.25,5.28,z);
        k.cyl(.14,.2,'body',1.35,3.46,p*.42);k.ins(.62,.14,1.35,3.56,p*.42);k.cyl(.04,.2,'dark',1.35,4.24,p*.42)});
      k.box(.6,1.5,.95,'body',L/2+.36,1.75,0);k.box(.04,1.25,.75,'ins',L/2+.68,1.78,0);k.box(.5,.8,.35,'body',-L/2-.3,1.4,.4);
      // Guard rail on the lid
      const gy=y0+Hh+.06,X=[.35,1.78],Z=.92;[[X[0],Z],[X[1],Z],[(X[0]+X[1])/2,Z],[X[1],0]].forEach(([x,z])=>k.bar([x,gy,z],[x,gy+.62,z],.02,'dark'));
      const rail=[k.bar([X[0],gy+.62,Z],[X[1],gy+.62,Z],.028,'rail'),k.bar([X[1],gy+.62,Z],[X[1],gy+.62,0],.028,'rail')];k.rail=rail;
      for(let i=0;i<9;i++)k.bar([-L/2-.12,.5+i*.32,-.55],[-L/2-.12,.5+i*.32,-.2],.016,'dark');[-.55,-.2].forEach(z=>k.bar([-L/2-.12,.4,z],[-L/2-.12,3.4,z],.022,'dark'));
      k.inp=PH.map(p=>[-1.4,5.4,p*.62]);k.lv=PH.map(p=>[1.35,4.32,p*.42]);k.top=5.4;return k;
    },
  };
  function post(r,ct){
    const k=kit();k.slab(1.6,4);
    PH.forEach(z=>{k.stand(0,z,1.15,.42);k.box(.62,.42,.62,'body',0,1.62,z);k.flange(.3,0,1.86,z);k.ins(ct?1.75:1.95,r,0,1.9,z);
      if(ct){k.cyl(.34,.42,'body',0,3.86,z,null,28,.3);k.cyl(.3,.1,'body',0,4.12,z);k.cyl(.05,1.0,'dark',0,3.95,z,'x',12)}
      else{k.cyl(.2,.26,'body',0,3.96,z,null,24,.14);k.cyl(.05,.3,'dark',0,4.22,z)}
      k.box(.24,.26,.1,'dark',0,1.6,z+.35)});
    k.inp=PH.map(z=>[0,BUS,z]);k.out=k.inp;k.mid=true;k.top=4.4;return k;
  }
  shared.rail=mat(PAL.lime,.5,.05);

  function build(EQ){
    const root=new T.Group(),items={},conductors=new T.Group();
    EQ.forEach(e=>{const k=make[e.id]();k.g.position.x=e.x;k.g.traverse(o=>{if(o.isMesh)o.userData.id=e.id});root.add(k.g);items[e.id]=k});
    const world=(id,p)=>[p[0]+items[id].g.position.x,p[1],p[2]];
    const wire=(a,b,sag,r=.04)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),M=A.clone().add(B).multiplyScalar(.5);M.y-=sag*2;
      const o=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(A,M,B),24,r,8),shared.line);o.castShadow=true;conductors.add(o)};
    const ids=EQ.map(e=>e.id);
    for(let i=0;i<ids.length-1;i++){const a=items[ids[i]],b=items[ids[i+1]];PH.forEach((_,p)=>wire(world(ids[i],a.out[p]),world(ids[i+1],b.inp[p]),i===0?.35:ids[i+1]==='T1'?.16:0,i===0||ids[i+1]==='T1'?.035:.055))}
    // Incoming span behind the gantry and the 11 kV cable leaving T1
    PH.forEach((p,i)=>{const s=items.GRID1.out[i];wire(world('GRID1',[-1.22,s[1]+.35,s[2]]),world('GRID1',[-2.6,s[1]+.5,s[2]]),.02,.03);
      const l=world('T1',items.T1.lv[i]);const c=new T.CatmullRomCurve3([new T.Vector3(...l),new T.Vector3(l[0]+.9,l[1]+.05,l[2]),new T.Vector3(l[0]+1.75,l[1]-1.2,l[2]*1.3),new T.Vector3(l[0]+1.9,.75,l[2]*1.5),new T.Vector3(l[0]+2.5,.36,l[2]*1.5),new T.Vector3(l[0]+4.2,.34,l[2]*1.5)]);
      const o=new T.Mesh(new T.TubeGeometry(c,50,.062,10),shared.line);o.castShadow=true;conductors.add(o)});
    root.add(conductors);
    return {root,items,conductors,shared,
      paint(id,on,hover){const m=items[id].mats;m.body.color.copy(lin(on?PAL.lime:hover?0xc9e295:PAL.body));m.ins.color.copy(lin(on?PAL.limeIns:hover?0xdcefb8:PAL.ins))},
      anchor(id){const k=items[id];return new T.Vector3(k.g.position.x+(id==='T1'?-.3:0),id==='GRID1'?4.4:id==='T1'?2.6:3,id==='T1'?1:1.3)}};
  }
  window.VWBay={build};
})();
