(()=>{
const w=projects.get(document.body.dataset.project),id=w?.id;
const map={P123:['riverside',1,34]};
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
board.replaceChildren();
if(id==='P123'){
 still(2,'a','広瀬川',1.5);
 still('103.webp','b','支柱の角',-3);
 const assembly=mount(node('figure'),'model-live river-model');
 window.riverAssembly(assembly);
 still('112.webp','c','ベンチをまたぐ',-.8);
 still(1,'d','昼');
 still(3,'e','対岸から',1.3);
 const line=node('p','river-films');

 if(w.video)line.append(link('川辺の記録 ↗',w.video));
 summary.append(line);
 still(0,'g','川沿いの道',-1.2);
 still('river-door.webp','door','入口を下ろす');
 still('river-day.webp','water','柳と水面');
 still('river-far.webp','far','水に映る灯り');
 board.querySelector('.d img').src='./motion/river-day.webp';
 board.querySelector('.a img').src='./motion/river-night.webp';
}
})();
