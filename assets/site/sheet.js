/* Sample bay data (same equipment and ratings as Plant Walk 6, drawing E101)
   and the single-line sheet drawn from it. One source for the drawing, the
   3D bay, the connections view and the checked list. */
(()=>{
  const W=1400,H=990,ROW=330,K=.0214,CX=-1.25;
  const sx=x=>700+(x-CX)/K;                       // world x -> sheet x
  const MVA=60,HV=150,LV=20,S3=Math.sqrt(3);
  const flc=kv=>Math.round(MVA*1000/(S3*kv));                 // full-load current, A
  const EQ=[
    {id:'BUS1',tag:'BUS 1',type:'150 kV busbar 1',short:'Busbar',x:-13,specs:[['Voltage','150 kV'],['Rated current','2000 A'],['State','Energised']]},
    {id:'ISO1',tag:'ISO1',type:'Busbar isolator',short:'Isolator',x:-8.6,specs:[['Rated voltage','150 kV'],['Rated current','2000 A'],['Drive','Motor operated'],['State','Closed']]},
    {id:'BRK1',tag:'BRK1',type:'SF6 circuit breaker',short:'Circuit breaker',x:-4.4,specs:[['Rated voltage','150 kV'],['Rated current','3150 A'],['Breaking capacity','40 kA'],['State','Closed']]},
    {id:'CT1',tag:'CT1',type:'Current transformer',short:'Current transformer',x:-.6,specs:[['Ratio','300/1 A'],['Class','5P20'],['Burden','30 VA']]},
    {id:'VT1',tag:'VT1',type:'Voltage transformer',short:'Voltage transformer',x:2.4,specs:[['Ratio','150 kV / 110 V'],['Class','0.5'],['Burden','100 VA']]},
    {id:'ARR1',tag:'ARR1',type:'Surge arrester',short:'Surge arrester',x:5.2,specs:[['Type','ZnO, gapless'],['System voltage','150 kV'],['Discharge current','10 kA, class 3']]},
    {id:'T1',tag:'T1',type:'Power transformer',short:'Power transformer',x:10.5,specs:[['Rating','60 MVA'],['Voltage','150/20 kV, YNyn0'],['Cooling','ONAN/ONAF'],['Full-load current',Math.round(flc(HV))+' A / '+Math.round(flc(LV))+' A']]},
  ];
  const LINKS=[
    {a:'BUS1',b:'ISO1',label:'150 kV busbar'},{a:'ISO1',b:'BRK1',label:'150 kV busbar'},{a:'BRK1',b:'CT1',label:'150 kV busbar'},
    {a:'CT1',b:'VT1',label:'Voltage tap'},{a:'CT1',b:'T1',label:'150 kV busbar'},{a:'ARR1',b:'T1',label:'Surge protection'},
    {a:'CT1',b:'BRK1',label:'Trip signal',dash:true},
  ];
  const byId=Object.fromEntries(EQ.map(e=>[e.id,e]));

  const line=(d,c,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="2.4" ${x}/>`;
  const txt=(x,y,s,size=13,o='')=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" ${o}>${s}</text>`;
  const HVc='#a02323',LVc='#1f5fa8',CTL='#5a55c9',INK='#1b1d21';
  const TX=sx(10.5),CT=sx(-.6);

  // Tags on the sheet: centre of the text, plus what the checked list needs.
  const TAGS=[
    ...EQ.map(e=>({id:e.id,tag:e.tag,kind:'Equipment',eq:true,x:sx(e.x)+(e.id==='T1'?-74:0),y:e.id==='T1'?ROW+32:ROW-68})),
    {id:'R50',tag:'50/51',kind:'Protection',x:CT,y:523},
    {id:'R87',tag:'87T',kind:'Protection',x:CT+190,y:523},
    {id:'R63',tag:'63',kind:'Protection',x:TX-150,y:443},
    {id:'C1',tag:'C1',kind:'Cable',x:TX+36,y:566},
    {id:'BUSB',tag:'BUS B',kind:'Busbar',x:TX-160,y:679},
  ].map(t=>({...t,w:t.tag.length*11.4+16,h:30}));
  const rated={ISO1:2000,BRK1:3150,CT1:300,C1:1250};

  function check(cable=rated.C1){
    const iHV=flc(HV),iLV=flc(LV),r=(tag,rating,need,ok,rule)=>({tag,rating,need,ok,rule});
    return {
      ISO1:r('ISO1','2000 A',iHV,2000>=iHV,'Rated current at or above full load'),
      BRK1:r('BRK1','3150 A',iHV,3150>=iHV,'Rated current at or above full load'),
      CT1:r('CT1','300/1 A',iHV,300>=iHV,'Primary rating at or above full load'),
      C1:r('C1',cable+' A',iLV,cable>=iLV,'Rated current at or above full load'),
    };
  }

  function symbols(){
    const g=(x,y,s)=>`<g transform="translate(${x} ${y})" fill="none" stroke="${INK}" stroke-width="2.6">${s}</g>`;
    let o='';
    const x=Object.fromEntries(EQ.map(e=>[e.id,sx(e.x)]));
    o+=line(`M${x.BUS1} ${ROW}H${x.ISO1-26}M${x.ISO1+26} ${ROW}H${x.BRK1-20}M${x.BRK1+20} ${ROW}H${TX-34}`,HVc);
    o+=g(x.BUS1,ROW,`<path d="M0-52V34" stroke="${HVc}" stroke-width="7"/>`);
    o+=g(x.ISO1,ROW,'<circle cx="-26" r="4.5" fill="#fff"/><circle cx="26" r="4.5" fill="#fff"/><path d="M-22-2 25-3M0-3V-26M-9-26H9"/>');
    o+=g(x.BRK1,ROW,'<rect x="-20" y="-20" width="40" height="40" fill="#fff"/><path d="m-20-20 40 40m0-40-40 40"/>');
    o+=g(x.CT1,ROW,'<circle r="17"/><path d="M0 17V34M-7 26 7 20M-7 33 7 27"/>');
    o+=line(`M${x.VT1} ${ROW}V382`,HVc)+g(x.VT1,397,'<circle r="15" fill="#fff"/><circle cy="20" r="15"/><path d="M0 35V50M-14 50H14M-9 56H9M-4 62H4"/>');
    o+=line(`M${x.ARR1} ${ROW}V376`,HVc)+g(x.ARR1,402,'<rect x="-11" y="-26" width="22" height="52" fill="#fff"/><path d="M0-26V6M-6-2 0 8 6-2M0 26V45M-14 45H14M-9 51H9M-4 57H4"/>');
    o+=[['VT1',0],['ARR1',0]].map(([k])=>`<circle cx="${x[k]}" cy="${ROW}" r="4.6" fill="${HVc}"/>`).join('');
    // Power transformer: HV winding at the row, LV winding below it
    o+=line(`M${TX-34} ${ROW}H${TX}V${ROW+30}`,HVc);
    o+=g(TX,ROW+58,'<circle r="28" fill="#fff"/>')+g(TX,ROW+96,'<circle r="28"/>');
    o+=g(TX,ROW+58,'<path d="M0 0V12M0 0-10-8M0 0 10-8"/>')+g(TX,ROW+100,'<path d="M0 0V12M0 0-10-8M0 0 10-8"/>');
    o+=line(`M${TX} ${ROW+124}V520M${TX} 612V700M${TX-190} 700H${TX+70}`,LVc)+line(`M${TX} 520V612`,LVc,'stroke-dasharray="12 6"');
    o+=g(TX,520,`<path d="M-9 0H9L0 14Z" fill="${LVc}" stroke="${LVc}"/>`)+g(TX,612,`<path d="M-9 0H9L0-14Z" fill="${LVc}" stroke="${LVc}"/>`);
    [-150,-60,30].forEach(d=>{o+=line(`M${TX+d} 700V734`,LVc)+g(TX+d,740,`<path d="M-7-6 0 8 7-6Z" fill="${LVc}" stroke="${LVc}"/>`)});
    // Protection
    const relay=(cx,cy)=>g(cx,cy,'<rect x="-42" y="-22" width="84" height="44" rx="22" fill="#fff"/>');
    o+=line(`M${CT} 364V501M${CT+42} 523H${CT+148}M${CT-42} 523H${x.BRK1}V356M${CT+232} 523H${TX-60}V482H${TX-12}M${TX-108} 443H${TX-26}`,CTL,'stroke-dasharray="7 6" style="stroke-width:1.8"');
    o+=g(x.BRK1,356,`<path d="M-6 8 0-4 6 8Z" fill="${CTL}" stroke="${CTL}"/>`)+relay(CT,523)+relay(CT+190,523)+relay(TX-150,443)+g(TX,482,'<circle r="11" stroke-width="2"/>');
    // Ratings under each symbol
    const small=(x0,y,s)=>txt(x0,y,s,12,'fill="#4b4f57"');
    o+=small(x.BUS1,ROW+54,'150 kV 3PH')+small(x.ISO1,ROW+34,'150 kV')+small(x.ISO1,ROW+50,'2000 A')+small(x.BRK1-52,ROW+44,'3150 A')+small(x.BRK1-52,ROW+60,'40 kA');
    o+=small(x.CT1+48,ROW+34,'300/1 A')+small(x.CT1+48,ROW+50,'5P20')+small(x.VT1+58,403,'150 kV /')+small(x.VT1+58,419,'110 V')+small(x.ARR1+46,403,'ZnO')+small(x.ARR1+46,419,'10 kA');
    o+=small(TX+66,ROW+68,'60 MVA')+small(TX+66,ROW+84,'150/20 kV')+small(TX+66,ROW+100,'YNyn0')+small(TX+44,ROW+268,'1250 A')+small(TX+100,704,'20 kV');
    return o;
  }

  function frame(){
    let o=`<rect width="${W}" height="${H}" fill="#fff"/><g fill="none" stroke="${INK}"><rect x="8" y="8" width="${W-16}" height="${H-16}" stroke-width="1.4"/><rect x="26" y="26" width="${W-52}" height="${H-52}" stroke-width="2.8"/>`;
    for(let i=1;i<8;i++){const x=26+i*(W-52)/8;o+=`<path d="M${x} 8V26M${x} ${H-26}V${H-8}"/>`}
    for(let i=1;i<6;i++){const y=26+i*(H-52)/6;o+=`<path d="M8 ${y}H26M${W-26} ${y}H${W-8}"/>`}
    o+='</g>';
    for(let i=0;i<8;i++){const x=26+(i+.5)*(W-52)/8;o+=txt(x,21,i+1,11)+txt(x,H-13,i+1,11)}
    for(let i=0;i<6;i++){const y=30+(i+.5)*(H-52)/6;o+=txt(17,y,'ABCDEF'[i],11)+txt(W-17,y,'ABCDEF'[i],11)}
    return o;
  }
  function table(x,y,cols,rows){
    const w=cols.reduce((a,b)=>a+b,0),rh=19;let o=`<g><rect x="${x}" y="${y}" width="${w}" height="${rows.length*rh}" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
    rows.forEach((r,i)=>{if(i)o+=`<path d="M${x} ${y+i*rh}h${w}" stroke="${INK}" stroke-width="${i===1?1.8:.7}"/>`;let cx=x;
      r.forEach((c,j)=>{o+=`<text x="${cx+7}" y="${y+i*rh+13.8}" font-size="11.5" ${i?'':'font-weight="600"'}>${c}</text>`;cx+=cols[j];if(j<r.length-1&&!i)o+=`<path d="M${cx} ${y}v${rows.length*rh}" stroke="${INK}" stroke-width=".7"/>`})});
    return o+'</g>';
  }
  function body(){
    let o=frame()+symbols();
    o+=TAGS.map(t=>txt(t.x,t.y+6.5,t.tag,19,'font-weight="500"')).join('');
    o+=table(26,745,[90,190,170,120],[['Tag','Equipment','Rating','State'],['BUS 1','150 kV busbar 1','150 kV, 2000 A','Energised'],['ISO1','Busbar isolator','150 kV, 2000 A','Closed'],['BRK1','SF6 circuit breaker','3150 A, 40 kA','Closed'],['CT1','Current transformer','300/1 A, 5P20','In service'],['VT1','Voltage transformer','150 kV / 110 V','In service'],['ARR1','Surge arrester','10 kA, ZnO','In service'],['T1','Power transformer','60 MVA, 150/20 kV','Energised']]);
    o+=table(26,907,[90,190,170,120],[['Tag','Cable','Rating','Route'],['C1','20 kV, T1 to BUS B','1250 A','Trench'],['BUS B','20 kV switchboard','2500 A','Indoor']]);
    o+=table(610,850,[80,250],[['Relay','Function'],['50/51','Overcurrent, trips BRK1'],['87T','T1 differential'],['63','T1 Buchholz'],['Note','Sample drawing, not for construction'],['State','Simulated']]);
    const x=960,y=812,w=W-26-x,h=H-26-y;
    o+=`<g fill="none" stroke="${INK}" stroke-width="1.8"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/><path d="M${x} ${y+46}h${w}M${x} ${y+106}h${w}M${x+140} ${y+106}v${h-106}M${x+280} ${y+106}v${h-106}"/></g>`;
    o+=`<text x="${x+14}" y="${y+30}" font-size="18" font-weight="600">VoltWorks</text><text x="${x+14}" y="${y+72}" font-size="15" font-weight="500">150 kV transformer bay T1</text><text x="${x+14}" y="${y+93}" font-size="12.5">Single-line diagram</text>`;
    [['Sheet','E101'],['Scale','NTS'],['Rev','C']].forEach(([a,b],i)=>{o+=`<text x="${x+14+140*i}" y="${y+122}" font-size="10.5" fill="#666">${a}</text><text x="${x+14+140*i}" y="${y+143}" font-size="15" font-weight="500">${b}</text>`});
    return o;
  }
  let cache;
  const svg=(attrs='',view=`0 0 ${W} ${H}`)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" ${attrs}><g fill="${INK}" font-family="'DM Sans',Arial,sans-serif">${cache||(cache=body())}</g></svg>`;
  window.VWSheet={W,H,ROW,K,CX,sx,EQ,byId,LINKS,TAGS,check,flc,LVkV:LV,svg};
})();
