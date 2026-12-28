(()=>{
const w=projects.get(document.body.dataset.project),id=w?.id;
const map={P035:['pulse',2,46],P012:['stack',3,12],P123:['riverside',1,34],P131:[null,0],P027:['window',4,0]};
if(!map[id])return;
const [name,icon,duration]=map[id],intro=content.querySelector('.spread-head'),board=content.querySelector('.board');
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
if(!name)return;
detailLayoutObserver.disconnect();
board.className='spread';
board.setAttribute('aria-label','映像・写真・図面・立体');
const original=Array.from(board.querySelectorAll('.figure:not(.interactive)')),media=board.querySelector('.interactive'),paperMode=location.protocol==='file:';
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
function zoom(img){picture.src=img.src;picture.alt=img.alt;pop.showModal()}
function film(key,slot,label,seconds,source){
 const fig=node('figure'),stage=node('div','reel'),m=source||node('video');
 if(!source){
 m.src=motionFolder+key+'.mp4';m.poster=motionFolder+(key==='row'?'m010.webp':key+'.jpg');
 }
 m.playsInline=true;m.preload=slot==='first'?'metadata':'none';m.controls=false;m.setAttribute('aria-label',label);
 const play=node('button','start','▶');
 play.setAttribute('aria-label',label+'を再生');
 stage.append(m,play);fig.append(stage);
 play.onclick=()=>{m.controls=true;m.play().catch(()=>{m.controls=true;play.hidden=true})};
 m.onplay=()=>{play.hidden=true;m.controls=true;for(let other of board.querySelectorAll('video'))if(m!==other)other.pause()};
 m.onended=()=>{m.controls=false;play.hidden=false;m.currentTime=0};
 mount(fig,slot,label);
 if(seconds)fig.lastChild.append(node('span','seconds','0′'+('0'+seconds).slice(-2)+'″'));
 if(slot==='first'){
  const frames=node('div','frames'),cues={pulse:[0,13,24.7,38],riverside:[0,6,14.6,23],evening:[0,8,14,30.3],stack:[0,3.2,7.15,10],spiral:[0,8,14,21.4],river:[0,12,18.3,22.5]}[key];
  cues.forEach((sec,i)=>{
   const btn=node('button'),stamp=node('span','',String(Math.floor(sec)).padStart(2,'0')+'″'),still=new Image();
   still.alt='';still.src=motionFolder+key+'-'+i+'.jpg';
   btn.setAttribute('aria-label',sec+'秒から再生');btn.append(still,stamp);
   btn.onclick=()=>{m.currentTime=sec;play.onclick()};
   frames.append(btn);
  });
  m.addEventListener('timeupdate',()=>{
   const idx=cues.filter(sec=>sec<=m.currentTime+.01).length-1;
   [...frames.children].forEach((b,i)=>b.classList.toggle('now',idx===i&&!m.ended));
  });
  fig.append(frames);
 }
 return fig
}
function model(){
 const fig=node('figure');
 if(!paperMode&&media?.querySelector('iframe')){
 const fr=media.querySelector('iframe');fr.style.cssText='';fr.loading='lazy';fig.append(fr);
 }else{
 const cv=node('canvas','spin');cv.width=840;cv.height=660;fig.append(cv);
 const g=cv.getContext('2d');let yaw=id==='P035'?-.54:.62,tilt=.42,down=null;
 function draw(){
 g.clearRect(0,0,840,660);g.save();g.translate(420,330);g.lineJoin='round';
 if(id==='P035'){g.scale(1.23,1.23);Forms.house(g,yaw,tilt)}
 if(id==='P123'){g.scale(1.23,1.23);Forms.blind(g,yaw,tilt,cv.dataset.frameOnly==='true')}
 if(id==='P012')Forms.chair(g,0,yaw,tilt);
 g.restore()
 }
 if(id==='P123')cv.addEventListener('framechange',draw);
 cv.tabIndex=0;cv.setAttribute('aria-label',w.title+'の立体。左右にドラッグ、または矢印キーで回転');
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,yaw,tilt]};
 cv.onpointermove=e=>{if(!down||!cv.hasPointerCapture(e.pointerId))return;yaw=down[2]+(e.clientX-down[0])*.012;tilt=Math.max(.02,Math.min(1.4,down[3]+(e.clientY-down[1])*.007));draw()};
 cv.onlostpointercapture=()=>down=null;
 cv.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();yaw+=e.key==='ArrowLeft'?-.2:.2;draw()};draw();
 }
 return mount(fig,'model-live',id==='P123'?'回して見る　／　すだれとベンチの略図':'回して見る　／　3D')
}
board.replaceChildren();
if(name!=='window'&&id!=='P123')film(name,'first',({pulse:'ひとつの映像、三つの居場所',riverside:'広瀬川で、仕事の手を止める',evening:'映像を見る。ページをめくる。眠る。',spiral:'模型実験から、渦巻きの奥へ',river:'広瀬川の昼と夜',stack:'並べた M を、重ねてみる'})[name],duration);
if(id==='P012'){
 still(0,'a','川沿いで',1.2);
 still(2,'b','正面',-2);
 model();still(1,'c','M と M',-.7);
 film('row','lined','家の前で　／　制作中の映像',15);
 still('row.jpg','rowshot','並べたところ');
 still('m011.webp','stacked','重ねたところ');
 still('edge.jpg','edge','座面の谷');
 still('side.jpg','side','真横の断面');
 still('m001.webp','idea','M の検討');
 film('chair','previous','一枚ずつ、立体になる',10);
}
if(paperMode)installPen();
function installPen(){
 const panel=node('div','pen-tools'),toggle=node('button','','書き込む'),undo=node('button','','戻す'),tone=node('button','','紺'),tray=node('div','ink-actions'),status=node('small','');
 tray.hidden=true;tray.append(tone,undo,status);panel.append(tray,toggle);intro.append(panel);
 let editing=false,marker=false,stroke=null;
 const key='paper-ink-v1-'+id;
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
