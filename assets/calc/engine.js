/* VoltWorks calculation engine. Pure functions, no page access, so it can be tested in Node.
   Single-phase equivalents, volts per phase, ohms, amps. */
(root=>{
"use strict";
const S3=Math.sqrt(3);
/* ---------- tables ---------- */
/* copper XLPE multicore, 3 loaded cores: mm2, amps at 30 C, ohm/km at 20 C */
const CU=[[1.5,18,12.1],[2.5,24,7.41],[4,32,4.61],[6,42,3.08],[10,57,1.83],[16,76,1.15],[25,101,.727],[35,125,.524],[50,151,.387],[70,192,.268],[95,232,.193],[120,269,.153],[150,309,.124],[185,353,.101],[240,415,.0775],[300,461,.062]];
const XKM=.08;                                             // ohm/km, multicore LV cable
const MAT={Cu:{r:1,a:1},Al:{r:1.64,a:.78}},INS={XLPE:{a:1,hot:1.275},PVC:{a:.82,hot:1.197}};
const KF={CuXLPE:143,AlXLPE:94,CuPVC:115,AlPVC:76};        // IEC 60364-4-43
const KVA=[50,100,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3150,4000,5000,6300,8000,10000,16000,20000,25000,31500,40000,60000,80000,100000];
const BRK=[6,10,16,20,25,32,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3200,4000,5000,6300];
const ICU=[10,16,25,36,50,70,100,150];
const START={dol:{n:'Direct on line',k:1},sd:{n:'Star-delta',k:1/3},soft:{n:'Soft starter',k:0,fla:3},vfd:{n:'Variable speed drive',k:0,fla:1.1}};
const up=(list,v)=>list.find(x=>x>=v-1e-9)||list[list.length-1];

/* ---------- complex ---------- */
const c=(r,i=0)=>[r,i],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],conj=a=>[a[0],-a[1]],abs=a=>Math.hypot(a[0],a[1]),div=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return[(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]};

/* ---------- single calculations ---------- */
const flc=(kva,kv)=>kva/(S3*kv);
/* drop along a feeder: sqrt3 I (R cos + X sin) */
function drop({kw,pf,kv,len,r,x}){const I=kw/(S3*kv*pf),R=r*len/1000,X=x*len/1000,s=Math.sqrt(Math.max(0,1-pf*pf)),v=S3*I*(R*pf+X*s);return{I,v,pct:v/(kv*1000)*100,kvLoad:kv-v/1000,lossKw:3*I*I*R/1000}}
function xfmr({kva,uk,kvP,kvS,kw,pf,scMva=0}){const load=kw/pf,util=load/kva*100,Zt=uk/100*kvS*kvS/(kva/1000),Zq=scMva?kvS*kvS/scMva:0,ik=kvS/(S3*(Zt+Zq));return{load,util,iP:flc(kva,kvP),iS:flc(kva,kvS),ik,ikMax:ik*1.1,rec:up(KVA,load/.8),min:up(KVA,load)}}
function motor({kw,volt,eff,pf,lrc,method,ikKa}){const fla=kw*1000/(S3*volt*eff*pf),ssc=S3*volt*ikKa*1000,out={};for(const k in START){const m=START[k],i=m.fla?fla*m.fla:fla*lrc*m.k,s=S3*volt*i;out[k]={n:m.n,i,dip:s/(s+ssc)*100}}return{fla,ssc:ssc/1e6,all:out,...out[method]}}
function capacitor({kw,pf1,pf2,volt}){const t=p=>Math.tan(Math.acos(Math.min(1,p))),q=kw*(t(pf1)-t(pf2));return{q,i:q*1000/(S3*volt),uF:q*1000/(2*Math.PI*50*volt*volt)*1e6,s1:kw/pf1,s2:kw/pf2,i1:kw*1000/(S3*volt*pf1),i2:kw*1000/(S3*volt*pf2)}}
const withstand=({ka,t,k,mm2})=>({min:ka*1000*Math.sqrt(t)/k,tMax:Math.pow(k*mm2/(ka*1000),2),ok:mm2>=ka*1000*Math.sqrt(t)/k});

/* ---------- cable ---------- */
const amps=(row,mat,ins,der)=>row[1]*MAT[mat].a*INS[ins].a*der;
const rkm=(row,mat,ins,hot=true)=>row[2]*MAT[mat].r*(hot?INS[ins].hot:1);
/* one candidate checked three ways */
function tryCable(row,n,q){const iz=amps(row,q.mat,q.ins,q.der)*n,r=rkm(row,q.mat,q.ins)/n,x=XKM/n,s=Math.sqrt(Math.max(0,1-q.pf*q.pf)),v=S3*q.ib*(r*q.pf+x*s)*q.len/1000,vd=v/q.volt*100,smin=q.ika*1000*Math.sqrt(q.t)/KF[q.mat+q.ins];return{mm2:row[0],n,iz,vd,smin,okI:iz>=q.in-1e-6,okV:vd<=q.vd+1e-9,okT:row[0]*n>=smin-1e-6}}
/* smallest cable that passes (one run if any single run does), and which rule decided it */
function sizeCable(q){let best=null;for(let n=1;n<=8;n++){const g=CU.filter(r=>!(q.mat==='Al'&&r[0]<16)&&!(n>1&&r[0]<50)).map(r=>tryCable(r,n,q)).find(t=>t.okI&&t.okV&&t.okT);if(g&&n===1){best=g;break}if(g&&(!best||g.mm2*g.n<best.mm2*best.n*.88))best=g}
  if(!best)return{...tryCable(CU[CU.length-1],8,q),none:true,why:'none'};
  const i=CU.findIndex(r=>r[0]===best.mm2),low=i>0?tryCable(CU[i-1],best.n,q):null;best.why=!low?'min':!low.okI?'current':!low.okT?'fault':!low.okV?'drop':'min';return best}

/* ---------- arc flash, IEEE 1584-2018 ---------- */
const AF_T1={ // arcing current intermediate coeffs [EC][Voc_kV] -> k1..k10
 VCB:{"0.6":[-0.04287,1.035,-0.083,0,0,-4.783e-9,1.962e-6,-0.000229,0.003141,1.092],
      "2.7":[0.0065,1.001,-0.024,-1.557e-12,4.556e-10,-4.186e-8,8.346e-7,5.482e-5,-0.003191,0.9729],
      "14.3":[0.005795,1.015,-0.011,-1.557e-12,4.556e-10,-4.186e-8,8.346e-7,5.482e-5,-0.003191,0.9729]},
 VCBB:{"0.6":[-0.017432,0.98,-0.05,0,0,-5.767e-9,2.524e-6,-0.00034,0.01187,1.013],
      "2.7":[0.002823,0.995,-0.0125,0,-9.204e-11,2.901e-8,-3.262e-6,0.0001569,-0.004003,0.9825],
      "14.3":[0.014827,1.01,-0.01,0,-9.204e-11,2.901e-8,-3.262e-6,0.0001569,-0.004003,0.9825]},
 HCB:{"0.6":[0.054922,0.988,-0.11,0,0,-5.382e-9,2.316e-6,-0.000302,0.0091,0.9725],
      "2.7":[0.001011,1.003,-0.0249,0,0,4.859e-10,-1.814e-7,-9.128e-6,-0.0007,0.9881],
      "14.3":[0.008693,0.999,-0.02,0,-5.043e-11,2.233e-8,-3.046e-6,0.000116,-0.001145,0.9839]},
 VOA:{"0.6":[0.043785,1.04,-0.18,0,0,-4.783e-9,1.962e-6,-0.000229,0.003141,1.092],
      "2.7":[-0.02395,1.006,-0.0188,-1.557e-12,4.556e-10,-4.186e-8,8.346e-7,5.482e-5,-0.003191,0.9729],
      "14.3":[0.005371,1.0102,-0.029,-1.557e-12,4.556e-10,-4.186e-8,8.346e-7,5.482e-5,-0.003191,0.9729]},
 HOA:{"0.6":[0.111147,1.008,-0.24,0,0,-3.895e-9,1.641e-6,-0.000197,0.002615,1.1],
      "2.7":[0.000435,1.006,-0.038,0,0,7.859e-10,-1.914e-7,-9.128e-6,-0.0007,0.9981],
      "14.3":[0.000904,0.999,-0.02,0,0,7.859e-10,-1.914e-7,-9.128e-6,-0.0007,0.9981]}};
const AF_T2={ // arcing current variation correction factor [EC] -> k1..k7
 VCB:[0,-1.4269e-6,0.000083137,-0.0019382,0.022366,-0.12645,0.30226],
 VCBB:[1.138e-6,-6.0287e-5,0.0012758,-0.013778,0.080217,-0.24066,0.33524],
 HCB:[0,-3.097e-6,0.00016405,-0.0033609,0.033308,-0.16182,0.34627],
 VOA:[9.5606e-7,-5.1543e-5,0.0011161,-0.01242,0.075125,-0.23584,0.33696],
 HOA:[0,-3.1555e-6,0.0001682,-0.0034607,0.034124,-0.1599,0.34629]};
const AF_T3={ // incident energy coeffs at 600 V [EC] -> k1..k13
 VCB:[0.753364,0.566,1.752636,0,0,-4.783e-9,0.000001962,-0.000229,0.003141,1.092,0,-1.598,0.957],
 VCBB:[3.068459,0.26,-0.098107,0,0,-5.767e-9,0.000002524,-0.00034,0.01187,1.013,-0.06,-1.809,1.19],
 HCB:[4.073745,0.344,-0.370259,0,0,-5.382e-9,0.000002316,-0.000302,0.0091,0.9725,0,-2.03,1.036],
 VOA:[0.679294,0.746,1.222636,0,0,-4.783e-9,0.000001962,-0.000229,0.003141,1.092,0,-1.598,0.997],
 HOA:[3.470417,0.465,-0.261863,0,0,-3.895e-9,0.000001641,-0.000197,0.002615,1.1,0,-1.99,1.04]};
const AF_T4={ // 2700 V
 VCB:[2.40021,0.165,0.354202,-1.557e-12,4.556e-10,-4.186e-8,8.346e-7,5.482e-5,-0.003191,0.9729,0,-1.569,0.9778],
 VCBB:[3.870592,0.185,-0.736618,0,-9.204e-11,2.901e-8,-3.262e-6,0.0001569,-0.004003,0.9825,0,-1.742,1.09],
 HCB:[3.486391,0.177,-0.193101,0,0,4.859e-10,-1.814e-7,-9.128e-6,-0.0007,0.9881,0.027,-1.723,1.055],
 VOA:[3.880724,0.105,-1.906033,-1.557e-12,4.556e-10,-4.186e-8,8.346e-7,5.482e-5,-0.003191,0.9729,0,-1.515,1.115],
 HOA:[3.616266,0.149,-0.761561,0,0,7.859e-10,-1.914e-7,-9.128e-6,-0.0007,0.9981,0,-1.639,1.078]};
const AF_T5={ // 14300 V
 VCB:[3.825917,0.11,-0.999749,-1.557e-12,4.556e-10,-4.186e-8,8.346e-7,5.482e-5,-0.003191,0.9729,0,-1.568,0.99],
 VCBB:[3.644309,0.215,-0.585522,0,-9.204e-11,2.901e-8,-3.262e-6,0.0001569,-0.004003,0.9825,0,-1.677,1.06],
 HCB:[3.044516,0.125,0.245106,0,-5.043e-11,2.233e-8,-3.046e-6,0.000116,-0.001145,0.9839,0,-1.655,1.084],
 VOA:[3.405454,0.12,-0.93245,-1.557e-12,4.556e-10,-4.186e-8,8.346e-7,5.482e-5,-0.003191,0.9729,0,-1.534,0.979],
 HOA:[2.04049,0.177,1.005092,0,0,7.859e-10,-1.914e-7,-9.128e-6,-0.0007,0.9981,-0.05,-1.633,1.151]};
const AF_T7={ // box correction [boxType][EC] -> b1,b2,b3
 Typical:{VCB:[-0.000302,0.03441,0.4325],VCBB:[-0.0002976,0.032,0.479],HCB:[-0.0001923,0.01935,0.6899]},
 Shallow:{VCB:[0.002222,-0.02556,0.6222],VCBB:[-0.002778,0.1194,-0.2778],HCB:[-0.0005556,0.03722,0.4778]}};
const AF_EQUIP={ // equipment class -> [G_mm, H_mm, W_mm, D_mm(working), workingDist]
 'LV Switchgear':[32,508,508,508,609.6],'LV MCC':[25,355.6,304.8,250,457.2],
 'LV Panelboard':[25,355.6,304.8,250,457.2],'5kV Switchgear':[104,914.4,914.4,914.4,914.4],
 '15kV Switchgear':[152,1143,762,762,914.4],'LV MCC HCB':[13,355.6,304.8,250,457.2]};
function afVarCF(EC,Voc){const k=AF_T2[EC],v=Voc;return k[0]*v**6+k[1]*v**5+k[2]*v**4+k[3]*v**3+k[4]*v**2+k[5]*v+k[6];}
function afCF(EC,Voc,h,w,d){
  if(EC==='HOA'||EC==='VOA')return {CF:1,type:'Open air',EES:null};
  const type=((Voc<0.6)&&(h<508)&&(w<508)&&(d<=203.2))?'Shallow':'Typical';
  const AB={VCB:[4,20],VCBB:[10,24],HCB:[10,22]}[EC];const A=AB[0],B=AB[1];
  const eq=(dim)=>{const y1=dim-660.4,y2=(Voc+A)/B;return (660.4+y1*y2)/25.4;};
  const mmi=0.03937;
  let w1;
  if(w<508) w1=(type==='Typical')?20:mmi*w;
  else if(w<=660.4) w1=mmi*w;
  else if(w<=1244.6) w1=eq(w);
  else w1=eq(1244.6);
  let h1;
  if(h<508) h1=(type==='Typical')?20:mmi*h;
  else if(h<=660.4) h1=mmi*h;
  else if(h<=1244.6) h1=(EC==='VCB')?mmi*h:eq(h);
  else h1=(EC==='VCB')?49:eq(1244.6);
  const EES=(h1+w1)/2;
  const b=AF_T7[type][EC];const x1=b[0]*EES*EES+b[1]*EES+b[2];
  const CF=(type==='Typical')?x1:1/x1;
  return {CF,type,EES};
}
function afIarcInt(EC,Voc_kV,Ibf,G){
  const k=AF_T1[EC][String(Voc_kV)];
  const x1=k[0]+k[1]*Math.log10(Ibf)+k[2]*Math.log10(G);
  const x2=k[3]*Ibf**6+k[4]*Ibf**5+k[5]*Ibf**4+k[6]*Ibf**3+k[7]*Ibf**2+k[8]*Ibf+k[9];
  return Math.pow(10,x1)*x2;
}
function afIarcFinalLV(Voc_kV,Iarc600,Ibf){
  const x1=(0.6/Voc_kV)**2,x2=1/(Iarc600**2),x3=(0.36-Voc_kV**2)/(0.36*Ibf**2);
  return 1/Math.sqrt(x1*(x2-x3));
}
function afInterp(Voc_kV,x600,x2700,x14300){
  const x1=((x2700-x600)/2.1)*(Voc_kV-2.7)+x2700;
  const x2=((x14300-x2700)/11.6)*(Voc_kV-14.3)+x14300;
  const x3=(x1*(2.7-Voc_kV))/2.1+(x2*(Voc_kV-0.6))/2.1;
  return (Voc_kV>0.6&&Voc_kV<=2.7)?x3:x2;
}
function afE(EC,Voc_kV,Iarc,Ibf,Tms,CF,G,D,Iarc600){
  const k=(Voc_kV<=0.6)?AF_T3[EC]:(Voc_kV===2.7?AF_T4[EC]:(Voc_kV===14.3?AF_T5[EC]:null));
  const x1=12.552/50*Tms;
  const x2=k[0]+k[1]*Math.log10(G);
  const x3num=k[2]*(Iarc600!=null?Iarc600:Iarc);
  const x3den=k[3]*Ibf**7+k[4]*Ibf**6+k[5]*Ibf**5+k[6]*Ibf**4+k[7]*Ibf**3+k[8]*Ibf**2+k[9]*Ibf;
  const x3=x3num/x3den;
  const x4=k[10]*Math.log10(Ibf)+k[12]*Math.log10(Iarc)+Math.log10(1/CF);
  const x5=k[11]*Math.log10(D);
  return x1*Math.pow(10,x2+x3+x4+x5);
}
function afAFB(EC,Voc_kV,E,D){
  const k=(Voc_kV<=0.6)?AF_T3[EC]:(Voc_kV===2.7?AF_T4[EC]:AF_T5[EC]);
  const k12=k[11];
  const F=E/Math.pow(D,k12);
  return Math.pow(5.0208/F,1/k12);
}
function afRun(EC,Voc_kV,Ibf,Tms,G,D,H,W,Dep){
  const cf=afCF(EC,Voc_kV,H,W,Dep);
  const VarCF=afVarCF(EC,Voc_kV);
  const out={CF:cf.CF,encType:cf.type,VarCF};
  if(Voc_kV<=0.6){
    const i600=afIarcInt(EC,0.6,Ibf,G);
    const ifull=afIarcFinalLV(Voc_kV,i600,Ibf);
    const imin=ifull*(1-0.5*VarCF);
    const Efull=afE(EC,Voc_kV,ifull,Ibf,Tms,cf.CF,G,D,i600);
    const Emin=afE(EC,Voc_kV,imin,Ibf,Tms,cf.CF,G,D,i600);
    out.full={Iarc:ifull,E:Efull,AFB:afAFB(EC,Voc_kV,Efull,D),cal:Efull/4.184};
    out.reduced={Iarc:imin,E:Emin,AFB:afAFB(EC,Voc_kV,Emin,D),cal:Emin/4.184};
  }else{
    const i600f=afIarcInt(EC,0.6,Ibf,G),i2700f=afIarcInt(EC,2.7,Ibf,G),i14300f=afIarcInt(EC,14.3,Ibf,G);
    const i600= i600f,i2700=i2700f,i14300=i14300f;
    const i600m=i600f*(1-0.5*VarCF),i2700m=i2700f*(1-0.5*VarCF),i14300m=i14300f*(1-0.5*VarCF);
    const IarcF=afInterp(Voc_kV,i600,i2700,i14300);
    const IarcM=afInterp(Voc_kV,i600m,i2700m,i14300m);
    const E600=afE(EC,0.6,i600,Ibf,Tms,cf.CF,G,D);
    const E2700=afE(EC,2.7,i2700,Ibf,Tms,cf.CF,G,D);
    const E14300=afE(EC,14.3,i14300,Ibf,Tms,cf.CF,G,D);
    const Efull=afInterp(Voc_kV,E600,E2700,E14300);
    const E600m=afE(EC,0.6,i600m,Ibf,Tms,cf.CF,G,D);
    const E2700m=afE(EC,2.7,i2700m,Ibf,Tms,cf.CF,G,D);
    const E14300m=afE(EC,14.3,i14300m,Ibf,Tms,cf.CF,G,D);
    const Emin=afInterp(Voc_kV,E600m,E2700m,E14300m);
    const AFBf=afInterp(Voc_kV,afAFB(EC,0.6,E600,D),afAFB(EC,2.7,E2700,D),afAFB(EC,14.3,E14300,D));
    const AFBm=afInterp(Voc_kV,afAFB(EC,0.6,E600m,D),afAFB(EC,2.7,E2700m,D),afAFB(EC,14.3,E14300m,D));
    out.full={Iarc:IarcF,E:Efull,AFB:AFBf,cal:Efull/4.184};
    out.reduced={Iarc:IarcM,E:Emin,AFB:AFBm,cal:Emin/4.184};
  }
  return out;
}
function afPPE(cal){if(cal<=1.2)return '0';if(cal<=4)return '1';if(cal<=8)return '2';if(cal<=25)return '3';if(cal<=40)return '4';return 'DANGER >40';}

const arcAt=({volt,ka,ms,equip,ec})=>{const e=AF_EQUIP[equip],V=volt/1000,EC=ec||(equip.includes('HCB')?'HCB':'VCB');if(!(V>=.208&&V<=15))return null;const r=afRun(EC,V,ka,ms,e[0],e[4],e[1],e[2],e[3]),w=r.reduced.cal>=r.full.cal?r.reduced:r.full;return{cal:w.cal,afb:w.AFB,iarc:r.full.Iarc,ppe:afPPE(w.cal),dist:e[4],full:r.full,reduced:r.reduced}};

/* ---------- the whole system: grid, transformer, boards and feeders ---------- */
const phi=pf=>Math.sqrt(Math.max(0,1-pf*pf));
function solve(P){
  const kv=P.tx.kvS,V0=kv*1000/S3,out={nodes:{},checks:[]};
  const zq=(()=>{const z=kv*kv/P.grid.sc,x=z/Math.sqrt(1+1/(P.grid.xr*P.grid.xr));return c(x/P.grid.xr,x)})();
  const zt=(()=>{const base=kv*kv/(P.tx.kva/1000),z=P.tx.uk/100*base,r=Math.min(z*.95,(P.tx.pk/P.tx.kva)*base);return c(r,Math.sqrt(z*z-r*r))})();
  const zs=add(zq,zt),ikAt=(z,f=1)=>f*V0/abs(z)/1000,peak=z=>{const k=1.02+.98*Math.exp(-3*z[0]/z[1]);return k*Math.SQRT2*ikAt(z,1.1)};
  const board=out.board={ik:ikAt(zs),ikMax:ikAt(zs,1.1),ip:peak(zs),ssc:S3*kv*ikAt(zs)};
  /* 1. demand, from the ends back to the source */
  const demand=n=>{let p,q;if(n.kind==='motor'){p=n.kw/n.eff*n.use/100;q=p*phi(n.pf)/n.pf}else if(n.kind==='load'){p=n.kw;q=p*phi(n.pf)/n.pf}else if(n.kind==='cap'){p=0;q=-n.kvar}else{p=q=0;for(const k of n.kids){const d=demand(k);p+=d[0];q+=d[1]}p*=n.div/100;q*=n.div/100}
    const d=out.nodes[n.id]={p,q,s:Math.hypot(p,q),pf:p?p/Math.hypot(p,q):0};return[p,q]};
  let tp=0,tq=0;for(const f of P.feeders){const d=demand(f);tp+=d[0];tq+=d[1]}tp*=P.div/100;tq*=P.div/100;
  /* 2. protection and cable for each feeder, walking out from the board */
  const walk=(n,z,used)=>{const d=out.nodes[n.id],full=n.kind==='motor'?n.kw/n.eff/n.pf:n.kind==='cap'?n.kvar*1.35:d.s;d.ib=full/(S3*kv);d.in=up(BRK,Math.max(d.ib,1));d.ikIn=ikAt(z,1.1);d.icu=up(ICU,d.ikIn);
    const q={ib:Math.max(d.ib,.1),in:d.in,pf:n.kind==='cap'?0:Math.max(.05,Math.abs(d.pf)||1),len:n.len,volt:kv*1000,mat:n.mat,ins:n.ins,der:n.der/100,vd:Math.max(.3,P.vd-used),ika:d.ikIn,t:n.t};
    d.best=sizeCable(q);const cab=n.size==='auto'?d.best:tryCable(CU.find(r=>r[0]===+n.size),+n.runs||1,q);d.cable=cab;d.auto=n.size==='auto';const row=CU.find(r=>r[0]===cab.mm2);
    d.z=c(rkm(row,n.mat,n.ins)*n.len/1000/cab.n,XKM*n.len/1000/cab.n);const z2=add(z,c(rkm(row,n.mat,n.ins,false)*n.len/1000/cab.n,d.z[1]));d.ik=ikAt(z2);d.ikMin=ikAt(add(z,d.z),.95);d.vdSum=used+cab.vd;
    if(n.kind==='motor'){const at=motor({kw:n.kw,volt:kv*1000,eff:n.eff,pf:n.pf,lrc:n.lrc,method:n.start,ikKa:board.ik}),term=motor({kw:n.kw,volt:kv*1000,eff:n.eff,pf:n.pf,lrc:n.lrc,method:n.start,ikKa:d.ik});d.motor={...at,term:term.dip}}
    if(n.kids)for(const k of n.kids)walk(k,z2,d.vdSum)};
  for(const f of P.feeders)walk(f,zs,0);
  /* 3. voltages with every load on, by repeated sweeps */
  const all=[],flat=(n,p)=>{all.push([n,p]);(n.kids||[]).forEach(k=>flat(k,n))};P.feeders.forEach(f=>flat(f,null));for(const [n] of all)out.nodes[n.id].v=c(V0);let vb=c(V0),it=0;
  for(;it<60;it++){const cur=n=>{const d=out.nodes[n.id];if(!n.kids)return d.i=conj(div(c(d.p*1000/3,d.q*1000/3),d.v));let s=c(0);for(const k of n.kids)s=add(s,cur(k));return d.i=mul(s,c(n.div/100))};let s=c(0);for(const f of P.feeders)s=add(s,cur(f));s=mul(s,c(P.div/100));board.i=s;const nv=sub(c(V0),mul(s,zs));let err=abs(sub(nv,vb));vb=nv;
    for(const [n,p] of all){const d=out.nodes[n.id],v=sub(p?out.nodes[p.id].v:vb,mul(d.i,d.z));err=Math.max(err,abs(sub(v,d.v)));d.v=v}if(err<1e-7||!isFinite(err))break}
  out.converged=isFinite(vb[0])&&it<60&&abs(vb)>V0*.5;let loss=3*abs(board.i)**2*zt[0]/1000;for(const [n] of all){const d=out.nodes[n.id];d.volt=abs(d.v)*S3;d.vpu=abs(d.v)/V0*100;d.amp=abs(d.i);d.loss=3*d.amp*d.amp*d.z[0]/1000;loss+=d.loss}
  board.volt=abs(vb)*S3;board.vpu=abs(vb)/V0*100;board.amp=abs(board.i);
  /* 4. totals */
  const st=Math.hypot(tp,tq);out.total={p:tp,q:tq,s:st,pf:st?tp/st:1,loss};const T=out.tx=xfmr({...P.tx,kvP:P.grid.kv,kw:tp||1e-6,pf:st?Math.max(tp/st,.01):1});T.load=st;T.util=st/P.tx.kva*100;T.rec=up(KVA,st/.8);
  const want=P.pf,q2=tp*Math.tan(Math.acos(want));out.capNeed=Math.max(0,Math.ceil((tq-q2)/(P.div/100)/5)*5);
  out.arc=arcAt({volt:kv*1000,ka:board.ik,ms:P.arc.ms,equip:P.arc.equip});out.mainBrk=up(BRK,T.iS);out.icu=up(ICU,board.ikMax);
  /* 5. checks: what is wrong, why, and what would fix it */
  const ck=(id,level,title,text,fix)=>out.checks.push({id,level,title,text,fix}),f1=x=>x.toFixed(1),lvl=(v,w,b)=>v>b?'bad':v>w?'warn':'ok';
  ck('tx',lvl(T.util,80,100),'Transformer loading',`${Math.round(st)} kVA on a ${P.tx.kva} kVA unit is ${Math.round(T.util)}%.`+(T.util>100?' It will overheat.':T.util>80?' There is little room to grow.':''),T.util>80&&T.rec>P.tx.kva?{label:`Use ${T.rec} kVA`,set:{'tx.kva':T.rec}}:null);
  if(tp)ck('board',out.total.pf>=want-.005?'ok':'warn','Power factor',`The board runs at ${out.total.pf.toFixed(2)}. The target is ${want.toFixed(2)}.`,out.total.pf<want-.005&&out.capNeed?{label:`Add ${out.capNeed} kvar`,cap:out.capNeed}:null);
  ck('board',board.ikMax>50?'bad':'ok','Fault level at the board',`${f1(board.ikMax)} kA. Every device here needs a breaking capacity of ${out.icu} kA or more.`,null);
  if(tp)ck('board',lvl(100-board.vpu,5,10),'Voltage at the board',`${Math.round(board.volt)} V under load, ${f1(100-board.vpu)}% below nominal.`+(100-board.vpu>5?' Raise the transformer tap or choose a larger unit.':''),null);
  if(out.arc)ck('board',lvl(out.arc.cal,8,40),'Arc flash at the board',`${f1(out.arc.cal)} cal/cm² at ${Math.round(out.arc.dist)} mm. `+(out.arc.cal>40?'Too high for any protective suit: work only when dead, or clear faults faster.':out.arc.cal<=1.2?'Below the level that needs arc-rated clothing.':`PPE category ${out.arc.ppe}, keep others ${(out.arc.afb/1000).toFixed(1)} m away.`),P.arc.ms>100&&out.arc.cal>8?{label:'Trip in 100 ms',set:{'arc.ms':100}}:null);
  for(const [n] of all){const d=out.nodes[n.id],cb=d.cable,bad=!cb.okI||!cb.okV||!cb.okT,nm=`${cb.n>1?cb.n+' × ':''}${cb.mm2} mm² ${n.mat}`;d.level='ok';
    const why=!cb.okI?`It carries ${Math.round(cb.iz)} A, but the ${d.in} A breaker needs more.`:!cb.okT?`A fault would overheat it: ${Math.ceil(cb.smin)} mm² is the least that survives ${f1(d.ikIn)} kA for ${n.t} s.`:!cb.okV?`Voltage drop reaches ${f1(d.vdSum)}%, above ${P.vd}%.`:`Carries ${Math.round(cb.iz)} A, drops ${f1(d.vdSum)}% in total.`;
    ck(n.id,bad?'bad':'ok',`Cable to ${n.name}`,`${nm}, ${n.len} m. ${cb.none?'No single size passes. Shorten the run or split the load.':why}`,bad&&!cb.none&&!d.auto?{label:`Use ${d.best.n>1?d.best.n+' × ':''}${d.best.mm2} mm²`,node:{size:'auto'}}:null);if(bad)d.level='bad';
    if(d.motor){const m=d.motor,b=m.dip>P.dip||m.term>P.dip+5;ck(n.id,b?'bad':'ok',`Starting ${n.name}`,`${START[n.start].n} draws ${Math.round(m.i)} A. The board dips ${f1(m.dip)}%, the motor sees ${f1(m.term)}%.`+(b?` The limit is ${P.dip}% at the board.`:''),b&&n.start!=='vfd'?{label:m.all.soft.dip<=P.dip&&n.start!=='soft'?'Use a soft starter':'Use a speed drive',node:{start:m.all.soft.dip<=P.dip&&n.start!=='soft'?'soft':'vfd'}}:null);if(b)d.level='bad'}}
  if(!out.converged)ck('tx','bad','Voltage collapse','The load is more than this supply can carry. Use a larger transformer or less load.',{label:`Use ${T.rec} kVA`,set:{'tx.kva':T.rec}});
  out.level={tx:'ok',board:'ok'};for(const k of out.checks)if(k.id in out.level&&(k.level==='bad'||k.level==='warn'&&out.level[k.id]==='ok'))out.level[k.id]=k.level;
  return out}
root.VWCalc={S3,CU,MAT,INS,KF,KVA,BRK,ICU,START,AF_EQUIP,XKM,up,flc,drop,xfmr,motor,capacitor,withstand,sizeCable,tryCable,arcAt,afRun,afPPE,solve};
})(typeof window==='undefined'?module.exports:window);
