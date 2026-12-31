/* Light/dark switch shared by the home page and the calculators (key: vw-theme). */
(()=>{
  const root=document.documentElement,KEY='vw-theme';
  const read=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}};
  const apply=(t,save)=>{
    root.dataset.theme=t;
    if(save)try{localStorage.setItem(KEY,t)}catch(e){}
    document.querySelectorAll('.theme-switch input').forEach(i=>{i.checked=i.value===t});
    document.dispatchEvent(new CustomEvent('vw-theme',{detail:t}));
  };
  apply(read()==='dark'?'dark':'light');
  document.addEventListener('DOMContentLoaded',()=>{
    apply(root.dataset.theme==='dark'?'dark':'light');
    document.addEventListener('change',e=>{if(e.target.closest&&e.target.closest('.theme-switch'))apply(e.target.value,true)});
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)apply(read()==='dark'?'dark':'light')});
})();
