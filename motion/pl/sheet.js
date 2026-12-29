(()=>{
const w=projects.get(document.body.dataset.project),id=w?.id;
if(id!=='P035')return;
const icon=2,intro=content.querySelector('.spread-head'),board=content.querySelector('.board');
const notes=content.querySelector('.details-copy'),lead=intro.querySelector('p');
const summary=node('details','reading'),title=node('summary','','制作ノート');
summary.append(title,lead,notes);content.querySelector('.related-works').before(summary);
const replay=node('button','little'),pic=node('canvas');
pic.width=pic.height=440;replay.title='ピクトを動かす';replay.setAttribute('aria-label',w.title+'のピクトをもう一度再生');
replay.append(pic);intro.append(replay);
const ctx=pic.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let raf;
function animate(){
 cancelAnimationFrame(raf);
 const start=performance.now();
 function run(ts){let t=Math.min(5.2,.32+(ts-start)/1000);pictogram(ctx,t,icon);if(t<5.2)raf=requestAnimationFrame(run)}
 raf=requestAnimationFrame(run)
}
replay.onclick=animate;
function init(){if(reduce.matches)pictogram(ctx,5.2,icon);else animate()}
if(document.getElementById('logo').complete)init();else document.getElementById('logo').addEventListener('load',init,{once:true});

detailLayoutObserver.disconnect();
board.className='pl-sheet';
board.setAttribute('aria-label','映像・写真・図面・立体');
const original=Array.from(board.querySelectorAll('.figure:not(.interactive)')),paperMode=location.protocol==='file:';
const annotation=board.querySelector('.mark');
if(annotation)summary.insertBefore(annotation,notes);
const motionFolder='./motion/';
const sheets=[];
function mount(fig,slot,label){
 fig.className='piece '+slot;
 if(label)fig.append(node('figcaption','',label));
 board.append(fig);return fig
}
function still(item,slot,label,tilt=0,kind=''){
 const img=typeof item==='number'?original[item].querySelector('img'):new Image();
 if(typeof item==='string')img.src=motionFolder+item;
 img.alt=label;img.style.cssText='';img.decoding='async';
 const fig=node('figure'),btn=node('button','enlarge');
 btn.setAttribute('aria-label',label+'を拡大');btn.append(img);btn.onclick=()=>zoom(img);fig.append(btn);
 fig.style.setProperty('--turn',tilt+'deg');sheets.push(fig);
 return mount(fig,slot+' still '+kind,label)
}
const pop=node('dialog','detail-photo'),dismiss=node('button','exit','×'),picture=new Image();
dismiss.setAttribute('aria-label','閉じる');pop.append(picture,dismiss);document.body.append(pop);
pop.onclick=e=>{if(e.target!==picture)pop.close()};
function zoom(img){picture.src=img.src;picture.alt=img.alt;pop.showModal();update()}
board.replaceChildren();
const base='./motion/pl/';
function group(cls,index,label){
 const g=node('section','pl-group '+cls),h=node('h2');
 h.append(node('span','',index),document.createTextNode(label));g.append(h);
 board.append(g);return g
}
function photo(g,num,cls,label){
 const f=still('pl/'+num+'.jpg',cls,label);
 f.querySelector('figcaption').remove();g.append(f)
}
function jump(g,label,url){
 const a=link(label+' ↗',url);a.className='pl-jump';g.append(a)
}
const movies=[];
const modal=node('dialog','pl-screen'),big=node('video'),closeMovie=node('button','exit','×');
closeMovie.setAttribute('aria-label','映像を閉じる');big.playsInline=true;big.controls=true;big.muted=true;
modal.append(big,closeMovie);document.body.append(modal);
closeMovie.onclick=()=>modal.close();modal.onclick=e=>{if(e.target===modal)modal.close()};
let active;
function update(){
 for(const v of movies){
  const wanted=v.inView && v.running && !document.hidden && !modal.open && !pop.open;
  if(wanted&&v.paused)v.play().catch(e=>{if(e.name!=='AbortError'){v.running=false;v.sync()}});
  if(!wanted&&!v.paused)v.pause();
 }
}
const io=new IntersectionObserver(entries=>{
 for(const e of entries)e.target.inView=e.isIntersecting;
 update()
});
document.addEventListener('visibilitychange',update);
pop.addEventListener('close',update);
modal.onclose=()=>{
 big.pause();if(active&&Number.isFinite(big.duration))active.currentTime=big.currentTime;
 big.removeAttribute('src');big.load();update()
};
function motion(g,key,label){
 const fig=node('figure','piece pl-motion '+key),v=node('video'),open=node('button','pl-open'),btn=node('button','pl-play');
 v.poster=base+key+'.jpg';v.src=base+key+'.mp4';v.defaultMuted=v.muted=true;v.loop=true;
 v.preload='none';v.playsInline=true;v.setAttribute('aria-hidden','true');
 v.running=!reduce.matches;
 v.sync=()=>{
  btn.classList.toggle('stopped',!v.running);btn.setAttribute('aria-label',label+(v.running?'を一時停止':'を再生'));
  btn.title=btn.getAttribute('aria-label')
 };
 v.sync();btn.onclick=()=>{v.running=!v.running;v.inView=true;v.sync();update()};
 open.setAttribute('aria-label',label+'を拡大再生');
 open.onclick=()=>{
  active=v;big.src=v.src;big.poster=v.poster;big.setAttribute('aria-label',label);
  big.currentTime=v.currentTime;big.loop=true;modal.showModal();update();big.play().catch(()=>{})
 };
 open.append(v);fig.append(open,btn);g.append(fig);movies.push(v);io.observe(v)
}
reduce.addEventListener('change',()=>{for(const v of movies){v.running=!reduce.matches;v.sync()}update()});
const study=group('pl-study','01','机の上の投影実験');
photo(study,39,'desk','プロジェクターと模型を置いた机');
photo(study,124,'cage','投影前の柱と梁の模型');
photo(study,32,'blue-room','青い光が当たる柱の間から');
photo(study,496,'matrix','五つの模型に映像を当てた記録');
jump(study,'模型を選んで見る',base+'atelier.html#table');
const spiral=group('pl-spiral','02','光をめぐらせる平面');
motion(spiral,'fold','平面から立体へ');
photo(spiral,154,'spiral-photo','渦巻きの模型を上から見る');
photo(spiral,302,'cut plan','投影面と光の断面');
jump(spiral,'立体を回して見る',base+'model.html');
const rooms=group('pl-rooms','03','同じ瞬間、三つの部屋');
motion(rooms,'three','手前から奥までの光の変化');
jump(rooms,'映像を入れ替える',base+'atelier.html#rooms');
const tail=node('div','pl-tail');
tail.append(node('p','','角を曲がると、映像の色だけが届く。'));
jump(tail,'30秒の映像を見る',base+'film.mp4');board.after(tail);
const archive=node('div','pl-archive');
for(const [file,caption] of [['pl/501.jpg','当時の平面図・断面図'],['pl/evening-plan.jpg','家具のある平面図'],['pl/atelier.html#rooms','三室の光を比べる']])jump(archive,caption,motionFolder+file);
summary.append(archive);

const more=node('div','pl-photos');
for(const [src,label] of [['pl/166.jpg','同じ模型に、赤い光'],['pl/169.jpg','同じ模型に、青い光'],['pl/study0019.jpg','板に投影する'],['pl/study0020.jpg','板の間で細くなる光'],['pl/study0028.jpg','柱の模型'],['pl/blue.jpg','模型実験'],...original.map((f,i)=>[i,w.items[i].label])]){
 const image=typeof src==='number'?original[src].querySelector('img'):new Image();
 if(typeof src==='string'){image.loading='lazy';image.src=motionFolder+src}
 image.alt=label;image.style.cssText='';
 const btn=node('button','enlarge');btn.append(image);btn.onclick=()=>zoom(image);btn.setAttribute('aria-label',label+'を拡大');more.append(btn)
}
summary.append(more);

if(paperMode)installPen();
function installPen(){
 const panel=node('div','pen-tools'),toggle=node('button','','書き込む'),undo=node('button','','戻す'),tone=node('button','','紺'),tray=node('div','ink-actions'),status=node('small','');
 tray.hidden=true;tray.append(tone,undo,status);panel.append(tray,toggle);intro.append(panel);
 let editing=false,marker=false,stroke=null;
 const key='paper-ink-pl2-'+id;
 let list=[];try{list=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
 const pads=sheets.map((fig,k)=>{
  const area=fig.querySelector('button'),pad=node('canvas','pen');
  area.after(pad);
  pad.onpointerdown=e=>{
   if(stroke||!editing)return;
   e.preventDefault();pad.setPointerCapture(e.pointerId);
   stroke={k,marker,points:[]};list.push(stroke);add(e)
  };
  function add(e){
   const r=pad.getBoundingClientRect();stroke.points.push([(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]);paint()
  }
  pad.onpointermove=e=>{if(stroke&&pad.hasPointerCapture(e.pointerId))add(e)};
  pad.onlostpointercapture=()=>{stroke=null;save()};return pad
 });
 function save(){try{localStorage.setItem(key,JSON.stringify(list));status.textContent='このブラウザに保存'}catch{status.textContent='一時表示のみ'}}
 function paint(){
  pads.forEach((pad,i)=>{
   const area=pad.previousElementSibling;pad.style.height=area.offsetHeight+'px';
   pad.width=Math.round(area.offsetWidth*2);pad.height=Math.round(area.offsetHeight*2);
   const g=pad.getContext('2d');g.lineJoin=g.lineCap='round';
   for(let s of list)if(s.k===i){
    g.strokeStyle=s.marker?'#e6f851aa':'#182947';g.lineWidth=s.marker?24:4;g.beginPath();
    s.points.forEach(([x,y])=>g.lineTo(x*pad.width,y*pad.height));g.stroke()
   }
  });undo.disabled=!list.length
 }
 toggle.onclick=()=>{editing=!editing;toggle.textContent=editing?'完了':'書き込む';tray.hidden=!editing;board.classList.toggle('writing',editing);if(editing){status.textContent='写真・図面の上に描けます';paint()}};
 tone.onclick=()=>{marker=!marker;tone.textContent=marker?'黄':'紺';tone.classList.toggle('marker',marker)};
 undo.onclick=()=>{list.pop();paint();save()};
 const obs=new ResizeObserver(paint);pads.forEach(p=>obs.observe(p.previousElementSibling));paint()
}
})();
