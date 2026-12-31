/* node tests/engine.test.js : checks the calculation engine against hand formulas and power balance */
const {VWCalc:C}=require('../assets/calc/engine.js');let n=0,bad=0;
const eq=(name,a,b,tol=1e-6)=>{n++;if(!(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)))){bad++;console.log('FAIL',name,a,'expected',b)}};
const S3=Math.sqrt(3);
// feeder drop: 500 kW, 0.85, 0.4 kV, 45 m, 0.25/0.08 ohm/km (values from the original calculator)
{const r=C.drop({kw:500,pf:.85,kv:.4,len:45,r:.25,x:.08});eq('I',r.I,849.03,1e-4);eq('drop %',r.pct,(S3*r.I*(.01125*.85+.0036*Math.sqrt(1-.7225)))/400*100)}
// 1000 kVA, 5 %, 0.4 kV: 28.87 kA; with c=1.1: 31.75 kA
{const r=C.xfmr({kva:1000,uk:5,kvP:20,kvS:.4,kw:500,pf:.85});eq('Ik',r.ik,28.8675,1e-4);eq('Ik c',r.ikMax,31.754,1e-3);eq('util',r.util,58.8235,1e-4);eq('LV A',r.iS,1443.38,1e-4)}
// 60 MVA 150/20 kV: 231 A and 1732 A
eq('T1 HV',C.flc(60000,150),230.94,1e-3);eq('T1 LV',C.flc(60000,20),1732.05,1e-3);
// motor 75 kW, 400 V, 0.935, 0.86, 6.5x, 25 kA
{const m=C.motor({kw:75,volt:400,eff:.935,pf:.86,lrc:6.5,method:'dol',ikKa:25});const f=75000/(S3*400*.935*.86);eq('FLA',m.fla,f);eq('dip',m.dip,6.5*f/(6.5*f+25000)*100);eq('star-delta',m.all.sd.i,6.5*f/3)}
{const p=C.capacitor({kw:500,pf1:.75,pf2:.95,volt:400});eq('kvar',p.q,276.62,1e-3)}
{const w=C.withstand({ka:25,t:.2,k:143,mm2:95});eq('Smin',w.min,78.184,1e-3);eq('tmax',w.tMax,.29528,1e-3)}
// arc flash, 480 V 45 kA 100 ms in LV switchgear
{const r=C.afRun('VCB',.48,45,100,32,609.6,610,610,254);eq('Iarc',r.full.Iarc>25&&r.full.Iarc<40?1:0,1);if(process.env.V)console.log(r)}
// whole system: power into the board equals loads plus losses, and every auto cable passes its own rules
const base=()=>({grid:{kv:20,sc:350,xr:10},tx:{kva:1000,uk:5,pk:9,kvS:.4},div:100,vd:5,dip:10,pf:.95,arc:{ms:100,equip:'LV Switchgear'},feeders:[
 {id:'a',kind:'load',name:'A',kw:200,pf:.85,len:60,size:'auto',mat:'Cu',ins:'XLPE',der:85,t:.1},
 {id:'m',kind:'motor',name:'M',kw:75,pf:.86,eff:.94,use:80,lrc:6.5,start:'dol',len:80,size:'auto',mat:'Cu',ins:'XLPE',der:85,t:.02},
 {id:'b',kind:'board',name:'B',div:100,len:40,size:'auto',mat:'Al',ins:'XLPE',der:85,t:.2,kids:[{id:'k',kind:'load',name:'K',kw:60,pf:.9,len:30,size:'auto',mat:'Cu',ins:'PVC',der:80,t:.02}]}]});
{const r=C.solve(base()),b=r.board,V=400/S3;eq('converged',r.converged?1:0,1);const src=3*V*b.i[0]/1000;const loads=200+75/.94*.8+60,grid=3*b.amp**2*(.16/350/Math.sqrt(101))/1000;eq('power balance',src,loads+r.total.loss+grid,1e-7);
 for(const id of['a','m','b','k']){const c=r.nodes[id].cable;eq('cable '+id,c.okI&&c.okV&&c.okT?1:0,1);eq('Iz>=In '+id,c.iz>=r.nodes[id].in?1:0,1)}
 eq('voltage falls along the feeder',r.nodes.k.volt<r.nodes.b.volt&&r.nodes.b.volt<b.volt?1:0,1);eq('fault falls along the feeder',r.nodes.k.ik<r.nodes.b.ik&&r.nodes.b.ik<b.ik?1:0,1);eq('drop k',r.nodes.k.vdSum,r.nodes.b.cable.vd+r.nodes.k.cable.vd)}
// infinite grid gives the same fault level as the transformer alone
{const p=base();p.grid.sc=1e9;eq('stiff grid',C.solve(p).board.ik,28.8675,1e-4)}
// fixes really fix
{const p=base();p.tx.kva=250;let r=C.solve(p);const f=r.checks.find(c=>c.id==='tx'&&c.fix);eq('tx fix offered',f?1:0,1);p.tx.kva=f.fix.set['tx.kva'];eq('tx fixed',C.solve(p).total.s/p.tx.kva<=.801?1:0,1)}
{const p=base();const q=C.solve(p).capNeed;p.feeders.push({id:'c',kind:'cap',name:'C',kvar:q,len:5,size:'auto',mat:'Cu',ins:'XLPE',der:85,t:.02});const r=C.solve(p);eq('pf fixed',r.total.pf>=.9495?1:0,1)}
{const p=base();p.feeders=[];const r=C.solve(p);eq('empty board',r.converged&&isFinite(r.board.volt)?1:0,1)}
console.log(bad?bad+' of '+n+' failed':'all '+n+' checks passed');process.exit(bad?1:0);
