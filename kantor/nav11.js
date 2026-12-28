'use strict';
(()=>{
 const get=id=>document.getElementById(id),home=get('portal'),stage=get('sim'),enter=get('enter'),back=get('back'),video=home.querySelector('video'),guide=video.closest('details');
 let frame,ready=false,scroll=0,timeout;
 const pause=()=>video.pause();
 guide.addEventListener('toggle',()=>{if(!guide.open)pause()});
 function go(hash){
  if(location.hash!==hash)history.pushState(null,'',location.pathname+location.search+hash);
  show();
 }
 function start(){
  if(frame)return;
  frame=document.createElement('iframe');
  frame.title='Simulator mandiri MAZAYA';
  frame.addEventListener('load',()=>{
   clearTimeout(timeout);
   let child;
   try{child=frame.contentDocument}catch{}
   if(!child?.getElementById('layar')){get('delayed').hidden=false;return}
   ready=true;
   get('waiting').hidden=true;
   get('delayed').hidden=true;
   child.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(a&&a.origin===location.origin&&a.pathname==='/portal-pure-broker/kantor/'){
     e.preventDefault();go('')
    }
   },true)
  });
  frame.src=enter.href;
  timeout=setTimeout(()=>{if(!ready)get('delayed').hidden=false},12000);
  stage.append(frame);
  enter.textContent='Lanjutkan latihan →';
  get('teamNote').hidden=false;
 }
 function show(){
  const active=location.hash==='#mandiri';
  if(active){
   if(!home.hidden)scroll=window.scrollY;
   pause();home.hidden=true;stage.hidden=false;start();back.focus({preventScroll:true});
  }else{
   const was=!stage.hidden;
   stage.hidden=true;home.hidden=false;
   if(was){
    if(location.hash==='#panduan'){
     guide.open=true;guide.querySelector('summary').focus();guide.scrollIntoView()
    }else{enter.focus({preventScroll:true});window.scrollTo(0,scroll)}
   }
  }
 }
 const alur=get('alur');
 if(alur)alur.ontoggle=async()=>{
  if(!alur.open||alur.dataset.loaded)return;
  alur.dataset.loaded='1';pause();
  try{(await import('./alur11.js')).demo(get('contoh'))}
  catch{delete alur.dataset.loaded;get('contoh').textContent='Tutup dan buka lagi saat terhubung.'}
 };
 enter.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();go('#mandiri')};
 back.onclick=()=>go('');
 get('watch').onclick=()=>go('#panduan');
 get('team').onclick=e=>{if(frame&&!confirm('Beralih ke latihan tim akan meninggalkan simulasi mandiri. Isian bisa hilang. Lanjutkan?'))e.preventDefault()};
 addEventListener('popstate',show);
 addEventListener('hashchange',show);
 addEventListener('pagehide',pause);
 show()
})();
