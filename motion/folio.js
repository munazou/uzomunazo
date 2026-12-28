// A small set of notebook leaves, paired with the original work on the same sheet.
(() => {
 const id = document.body.dataset.project;
 const board = content.querySelector('.spread, .board');
 if (!board) return;
 const photos = [...board.querySelectorAll('.figure.photo')];
 detailLayoutObserver.disconnect();
 board.classList.remove('board');
 board.classList.add('folio');
 board.removeAttribute('style');
 board.setAttribute('aria-label', projects.get(id).title+'の記録と検討ノート');

 const popup = node('dialog','leaf-dialog');
 const close = node('button','','×'), previous=node('button','','←'), next=node('button','','→');
 const zoom=node('button','','原寸'), bar=node('div','leaf-bar'), title=node('span'), frame=node('div','leaf-frame'), picture=new Image();
 close.setAttribute('aria-label','閉じる');
 previous.setAttribute('aria-label','前の図'); next.setAttribute('aria-label','次の図');
 popup.setAttribute('aria-label','写真と図の拡大表示');
 frame.append(picture);
 bar.append(title,previous,next,zoom,close);
 popup.append(bar,frame);
 document.body.append(popup);
 let slides=[], active=0;
 function show(n) {
   active=(n+slides.length)%slides.length;
   const im=slides[active];
   picture.src=im.src; picture.alt=im.alt; title.textContent=im.alt;
   previous.hidden=next.hidden=slides.length<2;
   frame.classList.remove('full'); zoom.textContent='原寸';
   frame.scrollTo(0,0);
 }
 zoom.onclick=()=>{zoom.textContent=frame.classList.toggle('full')?'全体':'原寸'};
 previous.onclick=()=>show(active-1);
 next.onclick=()=>show(active+1);
 popup.onkeydown=e=>{
   if (e.key==='ArrowRight'||e.key==='ArrowLeft') {
     show(active+(e.key==='ArrowRight'?1:-1));e.preventDefault();
   }
 };
 close.onclick=()=>popup.close();
 popup.onclick=e=>{if(e.target===popup) popup.close()};
 function open(images,i){slides=images;show(i);popup.showModal();close.focus()}
 function place(el,row,col,smallRow,smallCol='1/-1'){
   if(typeof el==='string')el=board.querySelector('.'+el);
   for(const [k,v] of Object.entries({row,col,smallRow,smallCol}))el.style.setProperty('--'+k,v);
   board.append(el);
 }
 function photo(i,label){
   const fig=photos[i], im=fig.querySelector('img'), b=node('button','leaf-view');
   fig.removeAttribute('style'); im.removeAttribute('style'); im.alt=label;
   fig.querySelector('figcaption').textContent=label;
   b.setAttribute('aria-label',label+'を拡大'); b.onclick=()=>open([im],0);
   fig.prepend(b); b.append(im);return fig;
 }
 function notes(label,entries,mode='tabs'){
   const fig=node('figure','leaves'),view=node('button','leaf-view'), caption=node('figcaption','leaf-name',label), strip=node('div','leaf-strip');
   const imgs=entries.map(([path,text],i)=>{
     const im=new Image(); im.src='./motion/notes/'+path+'.jpg';im.alt=label+'　'+text;
     if(i===0){
       const ratio={'B4-1':'1132/1600','C1-4':'1132/1600','B1-3':'1600/1112','A6-3':'1600/1201'}[path]||'1600/1132';
       view.style.aspectRatio=ratio;
     }
     im.decoding='async';im.hidden=i!==0;view.append(im);return im;
   });
   let current=0;
   view.setAttribute('aria-label',label+'を拡大');view.onclick=()=>open(imgs,current);
   fig.append(view,caption);
   if(mode==='ink'){
     const range=node('input');
     range.type='range';range.min=0;range.max=100;range.value=65;
     range.setAttribute('aria-label','赤い組み立て図を重ねる');
     imgs[1].hidden=false;imgs[1].className='layer';
     const set=()=>{imgs[1].style.opacity=range.value/100;current=Number(range.value)>=50?1:0};
     range.oninput=set;
     strip.classList.add('ink-slider');
     const stops=entries.map((entry,i)=>{
       const b=node('button','',entry[1]);b.onclick=()=>{range.value=i*100;set()};return b;
     });
     strip.append(stops[0],range,stops[1]);set();
   }else if(entries.length>1){
     const options=entries.map((entry,i)=>{
       const b=node('button','',entry[1]);
       b.onclick=()=>{
         current=i;
         imgs.forEach((im,j)=>{im.hidden=j!==i;options[j].setAttribute('aria-pressed',i===j)});
       };
       strip.append(b);return b;
     });
     options[0].click();
   }
   if(entries.length>1){strip.setAttribute('role','group');strip.setAttribute('aria-label',label);fig.append(strip)}
   return fig;
 }
 switch(id){
 case 'P123':
   place(notes('ベンチをまたぐ',[['A1-6','立体'],['A1-5','足もと']]),1,'1/11',1);
   place('model-live',1,'11/25',2);
   place(notes('三本の支柱が集まる角',[['A1-8','寸法'],['A1-9','組み立て']],'ink'),2,'1/11',3);
   place('b',2,'12/16',4,'1/8');
   board.querySelector('.b figcaption').textContent='留め具を三つ';
   place('c',2,'17/25',4,'9/25');
   board.querySelector('.c figcaption').textContent='ベンチを残す';
   place('door',3,'1/14',5);
   place('water',3,'15/25',6,'14/25');
   place('g',4,'2/12',6,'1/13');
   place('e',4,'13/25',8,'1/11');
   place('d',5,'1/13',7,'1/13');
   place('a',5,'13/25',7,'13/25');
   board.querySelector('.a figcaption').textContent='夜　広瀬川';
   board.querySelector('.d figcaption').textContent='昼　広瀬川';
   place('far',6,'4/22',8,'12/25');
   break;
 case 'P013':
   place(notes('庭の写真に描く',[['A6-3','窓の前'],['A6-5','庭の奥'],['A6-7','水辺']]),1,'1/13',1);
   place(photo(0,'みんなで張る'),1,'14/25',2);
   place(photo(2,'庭へ張り出す'),2,'1/12',4);
   place(notes('池とテラスの配置案',[['A6-4','巡る水路'],['A6-10','右の池'],['A6-12','左の池']]),2,'13/25',3);
   place(photo(1,'横から'),3,'2/11',5,'1/11');
   place(photo(3,'二つの窓と段差'),3,'12/25',5,'12/25');
   break;
 }
})();
