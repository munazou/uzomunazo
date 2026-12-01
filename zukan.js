(() => {
  'use strict';
  const $=id=>document.getElementById(id);let manifest,index=0,touch=null;
  function show(next,update=true){
    if(!manifest)return;index=Math.max(0,Math.min(manifest.pages.length-1,next));
    const page=manifest.pages[index],img=$('book-page');$('book-loading').hidden=false;img.hidden=true;
    img.alt='超能力環境トマソン図鑑 '+page.label;img.src=page.image;
    $('book-caption').textContent=page.label;
    for(const id of ['book-counter','book-counter-bottom'])$(id).textContent=(index+1)+' / '+manifest.pages.length;
    for(const id of ['book-prev','book-prev-bottom'])$(id).disabled=index===0;
    for(const id of ['book-next','book-next-bottom'])$(id).disabled=index===manifest.pages.length-1;
    $('book-jump').value=index+1;
    document.querySelectorAll('.book-thumbs button').forEach((b,i)=>b.setAttribute('aria-current',String(i===index)));
    if(update)history.replaceState(null,'','#page='+page.number);
    const upcoming=manifest.pages[index+1];if(upcoming){const preload=new Image();preload.src=upcoming.image;}
  }
  $('book-page').addEventListener('load',()=>{$('book-loading').hidden=true;$('book-page').hidden=false;});
  $('book-page').addEventListener('error',()=>{$('book-loading').hidden=false;$('book-loading').textContent='ページを読み込めませんでした。前後のページを開くか、再読み込みしてください。';});
  for(const id of ['book-prev','book-prev-bottom'])$(id).addEventListener('click',()=>show(index-1));
  for(const id of ['book-next','book-next-bottom'])$(id).addEventListener('click',()=>show(index+1));
  $('book-jump').addEventListener('change',()=>show((parseInt($('book-jump').value,10)||1)-1));
  $('book-index').addEventListener('click',()=>{const open=$('book-thumbs').hidden;$('book-thumbs').hidden=!open;$('book-index').setAttribute('aria-expanded',String(open));});
  window.addEventListener('hashchange',()=>{
    if(!manifest)return;
    const number=Number(new URLSearchParams(location.hash.slice(1)).get('page'));
    const next=manifest.pages.findIndex(page=>page.number===number);
    show(next<0?0:next,false);
  });
  document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();show(index+1);}if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);}});
  const stage=document.querySelector('.book-stage');
  stage.addEventListener('touchstart',e=>{touch=e.touches.length===1&&(!window.visualViewport||visualViewport.scale<=1.01)?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
  stage.addEventListener('touchend',e=>{if(!touch)return;const p=e.changedTouches[0],dx=p.clientX-touch.x,dy=p.clientY-touch.y;touch=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6)show(index+(dx<0?1:-1));},{passive:true});
  async function load(){
    try{
      const response=await fetch('./zukan/manifest.json',{cache:'no-cache'});if(!response.ok)throw Error();manifest=await response.json();if(!manifest.pages?.length)throw Error();
      $('book-edition').textContent=manifest.note;$('book-jump').max=manifest.pages.length;
      manifest.pages.forEach((page,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',page.label+'を開く');const img=new Image();img.src=page.thumb||page.image;img.alt='';img.loading='lazy';b.append(img,document.createTextNode(page.label));b.addEventListener('click',()=>{show(i);$('book-thumbs').hidden=true;$('book-index').setAttribute('aria-expanded','false');$('book-index').focus();});$('book-thumbs').append(b);});
      const hash=Number(new URLSearchParams(location.hash.slice(1)).get('page'));const first=manifest.pages.findIndex(p=>p.number===hash);show(first<0?0:first,false);
    }catch{$('book-edition').textContent='図鑑の読み込みに失敗しました。';$('book-loading').textContent='再読み込みするか、大学の研究紹介をご覧ください。';}
  }
  void load();
})();
