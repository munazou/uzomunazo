(()=>{
const area=document.querySelector('#content'),board=area.querySelector('.board'),head=area.querySelector('.spread-head');
if(!board||board.dataset.work!=='P011')return;
detailLayoutObserver.disconnect();
head.querySelector('.meta').append(node('span','ec-award','ベンテナ賞 受賞'));
const notes=node('details','ec-notes');
notes.append(node('summary','','制作ノート'),head.querySelector('p'),area.querySelector('.details-copy'));
const edit=node('p','','このページでは二つの映像を各15秒に編集し、歩く向きに合わせてA面・B面と呼んでいます。「人を消して聴く」では同じ映像の無人の一コマを表示します。音は撮影時のままです。');
notes.append(node('p','','「まちなかの日常の音をカセットに収め、このトンネルで再生します。」（会場の案内板より）'),edit);
const radio=node('button','ec-radio');radio.innerHTML="<svg aria-hidden=\"true\" viewBox=\"0 0 160 82\" xmlns=\"http://www.w3.org/2000/svg\">\n<path d=\"M3 22H17V32H29V42H41V52H53V62H107V52H119V42H131V32H143V22H157M49 22H111\" stroke=\"currentColor\" fill=\"none\" stroke-width=\"4\"/>\n<g class=\"ec-dot\" transform=\"translate(80 41)\">\n<path d=\"M-12 13L6 11\" stroke=\"#e6f851\" stroke-width=\"6\"/>\n<path d=\"M0 3V-15H4C5-9 16-9 10 2C10-4 6-4 4-5V7C4 15-10 18-10 10C-10 6-5 3 0 3Z\" fill=\"currentColor\" stroke=\"#fbfbf6\" stroke-width=\"2.6\" paint-order=\"stroke\"/>\n</g></svg>\n";head.append(radio);
board.className='ec-board';board.removeAttribute('style');board.setAttribute('aria-label','地下道で音を聴く');
board.innerHTML="<div class=\"ec-layout\">\n <section class=\"ec-cinema\" aria-label=\"地下道の記録\">\n<figure class=\"ec-cut\">\n<figcaption>川の音や商店街のざわめきを、赤いラジカセで鳴らしながら地下道を渡る。<br>音は壁や天井に跳ね返り、通り過ぎたあとも、しばらくそこに残る。</figcaption>\n<svg viewBox=\"0 0 720 232\" role=\"img\" aria-label=\"地下道の模式断面。階段を降り、ラジカセを鳴らしながら反対側の階段へ。音が壁や天井で反射する。\">\n<defs>\n <pattern id=\"tile11\" width=\"20\" height=\"10\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 0H20M0 5H20M0 0V5M10 5V10\" stroke=\"#243954\" stroke-opacity=\".14\" fill=\"none\"/></pattern>\n <pattern id=\"soil11\" width=\"8\" height=\"8\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 8L8 0\" stroke=\"#243954\" opacity=\".3\"/></pattern>\n <clipPath id=\"hall11\"><path d=\"M166 113H554V207H166Z\"/></clipPath>\n <g id=\"stair11\"><path d=\"M4 84H45v10h10v10h10v10h10v10h10v10h10v10h10v10h10v10h10v10h10v10h10v10h10v10h10v3h12\" stroke-width=\"4\"/>\n <path d=\"M40 83V54l122 123v26M82 97v27m40 13v27\" stroke-width=\"2\"/></g>\n <g id=\"deck11\"><path d=\"M0 0V-24H56V0M8 0V-24m10 0V0m10 0V-24m10 0V0m10 0V-24\"/></g>\n</defs>\n<g stroke=\"#182d49\" fill=\"none\" stroke-linejoin=\"round\">\n <g stroke-width=\"1.6\" opacity=\".68\"><path d=\"M172 84V40h38V22h71v62m9 0V51l44-30 44 30v33m10 0V36h91v48m-78 0V55h65v29M210 40v44m7-53h54m-54 12h54m-54 12h54m-54 12h54M305 83V57h20v26m12-25h26v13h-26zM388 49h91M530 84V42m-17 13 17 13 14-21\"/>\n <path d=\"M501 65Q481 58 498 38Q488 23 509 18Q534 -4 545 24Q569 21 561 48Q560 66 532 61Q515 74 501 65Z\"/>\n <use href=\"#deck11\" x=\"166\" y=\"84\"/><use href=\"#deck11\" x=\"498\" y=\"84\"/></g>\n <path fill=\"url(#soil11)\" d=\"M166 84H554V110H166ZM165 207H555V220H165Z\" stroke=\"none\"/>\n <path fill=\"url(#tile11)\" stroke=\"none\" d=\"M166 112H554V207H166Z\"/>\n <path stroke-width=\"4\" d=\"M166 112V84H554V112ZM165 207H555\"/>\n <path stroke-width=\"3\" d=\"M201 115h41m96 0h44m96 0h41\"/>\n <use href=\"#stair11\"/><use href=\"#stair11\" transform=\"translate(720 0) scale(-1 1)\"/>\n <g clip-path=\"url(#hall11)\">\n  <g class=\"ec-rings\" stroke=\"#243954\" stroke-width=\"2.2\">\n   <circle r=\"77\" opacity=\".21\"/><circle r=\"57\" opacity=\".4\"/><circle r=\"38\" opacity=\".66\"/><circle r=\"22\"/>\n   <path d=\"M-116 -51Q-94 -14 -52 0M116 -51Q94 -14 52 0\" stroke-dasharray=\"5 5\"/>\n  </g>\n  <g class=\"ec-carrier\" stroke-linecap=\"round\">\n   <circle cy=\"-62\" r=\"7\" fill=\"#182d49\"/>\n   <path d=\"M0 -49L1 -28\" stroke-width=\"13\"/><path d=\"M1 -27L-12 -4M1 -27L14 -4M0 -48L-15 -32M1 -46L13 -29\" stroke-width=\"6\"/>\n   <rect x=\"1\" y=\"-29\" width=\"26\" height=\"16\" fill=\"#db392b\" stroke=\"#fff\" stroke-width=\"1.5\"/><path d=\"M8 -30v-4h11v4\" stroke-width=\"2\"/>\n   <circle cx=\"7\" cy=\"-21\" r=\"3\" fill=\"#182d49\"/><circle cx=\"21\" cy=\"-21\" r=\"3\" fill=\"#182d49\"/>\n  </g>\n </g>\n</g>\n<g fill=\"#182d49\" font-size=\"24\" text-anchor=\"middle\"><text x=\"72\" y=\"35\">出入口</text><text x=\"648\" y=\"35\">出入口</text></g>\n<path class=\"ec-arrow\" d=\"M-36 0H36L22 -10\" fill=\"none\" stroke=\"#182d49\" stroke-width=\"3.5\"/>\n</svg><small>地下道の模式図　矢印は歩く向き</small>\n</figure>\n  <div class=\"ec-stage\">\n   <video playsinline preload=\"metadata\" poster=\"./motion/echo/cover.jpg\" aria-label=\"ラジカセを手に、地下道を行き来する人\" src=\"./motion/echo/walk.mp4\"></video>\n   <img class=\"ec-empty\" alt=\"\" src=\"./motion/echo/wall-a.jpg\">\n   <img class=\"ec-empty ec-b\" alt=\"\" src=\"./motion/echo/wall-b.jpg\">\n   <button class=\"ec-watch\" aria-label=\"音声付きで再生\"><span>音を聴く</span></button>\n  </div>\n  <div class=\"ec-bar\">\n   <button class=\"ec-toggle\" aria-label=\"再生\"></button>\n   <output>0:00 / 0:30</output>\n   <button class=\"ec-hide\" aria-pressed=\"false\"><svg viewBox=\"0 0 24 18\" aria-hidden=\"true\"><path d=\"M1 9Q12 -5 23 9Q12 23 1 9Z\"/><circle cx=\"12\" cy=\"9\" r=\"3\"/><path d=\"M4 1L20 17\"/></svg><span>人を消して聴く</span></button>\n  </div>\n  <div class=\"ec-tape\">\n   <div class=\"ec-waves\" aria-hidden=\"true\"><svg viewBox=\"0 0 720 48\" preserveAspectRatio=\"none\"><path class=\"ec-signal\"/><path class=\"ec-played\"/></svg><i></i></div>\n   <input type=\"range\" min=\"0\" max=\"30\" step=\".05\" value=\"0\" aria-label=\"動画の再生位置\">\n  </div>\n  <div class=\"ec-sides\"><button aria-pressed=\"true\"><b>A面</b>　右から左へ</button><button aria-pressed=\"false\"><b>B面</b>　左から右へ</button></div>\n  <div class=\"ec-fault\" hidden>動画を読み込めませんでした。<a href=\"./motion/echo/walk.mp4\">映像を直接開く</a></div>\n </section>\n <aside class=\"ec-side\">\n  <div class=\"ec-photos\">\n   <button data-full=\"steps\" aria-label=\"地下道の入口の写真を拡大\"><img src=\"./motion/echo/steps.jpg\" alt=\"広瀬川沿いから地下道へ降りる階段\"></button>\n   <button data-full=\"radio\" aria-label=\"設置したラジカセの写真を拡大\"><img src=\"./motion/echo/radio.jpg\" alt=\"柵に取り付けた屋根と赤いラジカセ\"></button>\n  </div>\n  <div class=\"ec-text\"><p>川のせせらぎ、スーパーやアーケードのざわめき、子どもたちの遊ぶ声を、カセットに録音した。</p><p>入口の柵に、赤いラジカセを置いた。通りかかった人がそれを手に取り、反対側まで運ぶ。</p><p>ふだんは通り過ぎるだけの地下道が、街の音を聴く装置になる。</p></div>\n </aside>\n</div>\n<dialog class=\"ec-pop\"><img alt=\"\"><button aria-label=\"閉じる\">×</button></dialog>\n\n\n\n";board.after(notes);
const $=s=>board.querySelector(s),all=s=>[...board.querySelectorAll(s)],v=$('video'),stage=$('.ec-stage'),switcher=$('.ec-hide'),slider=$('input'),watch=$('.ec-watch'),toggle=$('.ec-toggle'),sides=all('.ec-sides button'),time=$('output');
const dot=radio.querySelector('.ec-dot');
const samples=[[51, 61, 61, 60, 52, 50, 53, 54, 55, 61, 62, 58, 59, 57, 61, 58, 65, 60, 64, 60, 58, 53, 67, 52, 63, 67, 60, 57, 52, 57, 57, 56, 55, 58, 60, 55, 57, 63, 58, 61, 61, 59, 66, 60, 58, 62, 50, 49, 52, 50, 55, 64, 66, 71, 68, 59, 54, 60, 61, 68, 71, 68, 67, 83, 63, 63, 60, 62, 61, 59, 50, 56, 57, 50, 45, 59, 55, 56, 61, 51, 52, 54, 50, 52, 54, 47, 58, 53, 48, 48, 50, 49, 46, 43, 50, 54, 55, 54, 50, 45, 49, 45, 48, 52, 54, 52, 47, 53, 53, 59, 52, 52, 52, 48, 53, 50, 47, 47, 46, 46, 47, 46, 46, 49, 57, 51, 56, 57, 55, 59, 51, 52, 49, 45, 49, 53, 60, 56, 46, 45, 46, 45, 48, 53, 51, 50, 51, 50, 48, 55, 50, 50, 51, 45, 48, 51, 47, 47, 47, 49, 50, 52, 49, 48, 47, 46, 43, 50, 48, 51, 50, 50, 50, 53, 51, 45, 47, 47, 46, 39], [59, 53, 65, 87, 75, 59, 59, 49, 46, 48, 48, 50, 45, 51, 53, 50, 51, 57, 48, 47, 48, 51, 49, 48, 52, 47, 46, 51, 52, 47, 57, 51, 58, 53, 51, 46, 45, 49, 50, 53, 49, 56, 51, 55, 47, 49, 49, 56, 61, 60, 54, 51, 53, 46, 56, 57, 56, 59, 55, 55, 56, 59, 58, 56, 56, 59, 56, 56, 59, 63, 62, 57, 56, 54, 54, 52, 61, 55, 49, 53, 49, 44, 51, 53, 48, 51, 48, 49, 45, 46, 44, 52, 51, 62, 53, 53, 52, 46, 40, 44, 49, 51, 44, 43, 47, 51, 47, 50, 57, 55, 47, 43, 47, 54, 46, 50, 45, 44, 45, 53, 53, 51, 51, 44, 43, 45, 41, 45, 44, 47, 47, 38, 43, 45, 44, 44, 46, 36, 47, 45, 40, 38, 38, 44, 42, 43, 43, 39, 42, 41, 49, 48, 63, 58, 52, 81, 71, 63, 67, 68, 61, 61, 53, 47, 48, 50, 43, 44, 42, 37, 36, 37, 49, 50, 44, 34, 38, 40, 37, 17]].flat().map(v=>Math.max(4,Math.min(100,(v-35)*2.42)));
const lines=samples.map((a,i)=>'M'+(i*2+1)+' '+(24-a*.22)+'v'+a*.44).join('');
all('.ec-waves path').forEach(p=>p.setAttribute('d',lines));
let raf=0;
const still=matchMedia('(prefers-reduced-motion:reduce)');
function paint(){
 const t=Math.min(30,v.currentTime||0),k=t>=15?1:0,now='0:'+String(Math.floor(t)).padStart(2,'0');
 if(!slider.matches(':active'))slider.value=t;
 slider.setAttribute('aria-valuetext',(k?'B面 ':'A面 ')+Math.floor(t)+'秒');
 $('.ec-tape').style.setProperty('--played',(100*t/30)+'%');
 if(time.textContent!==now+' / 0:30')time.textContent=now+' / 0:30';
 stage.classList.toggle('ec-second',!!k);
 sides.forEach((b,i)=>b.setAttribute('aria-pressed',String(k===i)));
 const x=t-15*k;
 const a=k?2:0.55,b=k?9.25:7.4;
 const progress=x<a ? .27*x/a : x<b ? .27+.46*(x-a)/(b-a):.73+.27*(x-b)/(15-b);
 const dx=still.matches||!t?0:(k?1:-1)*(progress-.5)*124;
 const pos=still.matches||!t?360:360+(k?1:-1)*(progress-.5)*330;
 const dir=k?1:-1;
 $('.ec-carrier').setAttribute('transform','translate('+pos+' 206) scale('+dir+' 1)');
 $('.ec-rings').setAttribute('transform','translate('+(pos+dir*14)+' 185) scale('+(still.matches?1:.93+.10*Math.sin(t*4))+')');
 $('.ec-arrow').setAttribute('transform','translate(360 101) scale('+dir+' 1)');
 const dy=Math.max(0,Math.abs(dx)-22)*.88;
 const volume=still.matches||v.paused?1:.94+.002*(samples[Math.min(359,Math.floor(t*12))]||0);
 dot.setAttribute('transform','translate('+(80+dx)+' '+(41-dy)+') scale('+volume+')')
}
function loop(){paint();if(!v.paused)raf=requestAnimationFrame(loop)}
function status(){
 const playing=!v.paused;
 board.classList.toggle('ec-on',playing);radio.classList.toggle('on',playing);
 const label=playing?'一時停止':v.ended?'もう一度聴く':'音声付きで再生';
 for(const b of [toggle,watch,radio]){b.setAttribute('aria-label',label);b.title=label}
 watch.querySelector('span').textContent=v.ended?'もう一度聴く':'音を聴く';
 stage.classList.toggle('ec-started',!v.ended&&(playing||v.currentTime>0));
 cancelAnimationFrame(raf);loop()
}
function fail(){ $('.ec-fault').hidden=false;v.controls=true;watch.hidden=true;watch.style.display='none'}
function play(){if(v.ended||v.currentTime>=29.99)v.currentTime=0;v.play().catch(e=>{if(e.name!=='AbortError')fail()})}
function start(){if(v.paused)play();else v.pause()}
v.onplay=v.onpause=v.onended=status;v.onseeked=status;v.ontimeupdate=paint;
v.onerror=fail;
watch.onclick=radio.onclick=toggle.onclick=start;
switcher.onclick=()=>{
 const hide=stage.classList.toggle('ec-hidden');
 switcher.setAttribute('aria-pressed',String(hide));
 switcher.querySelector('span').textContent=hide?'映像に戻す':'人を消して聴く';
 if(hide&&v.paused)play()
};
slider.oninput=()=>{v.currentTime=Number(slider.value);paint()};
sides.forEach((b,i)=>b.onclick=()=>{v.currentTime=15*i;play();paint()});
const pop=$('.ec-pop'),img=pop.querySelector('img');
all('.ec-photos button').forEach(b=>b.onclick=()=>{
 v.pause();img.src=b.firstElementChild.src;img.alt=b.firstElementChild.alt;pop.showModal()
});
pop.onclick=e=>{if(e.target!==img)pop.close()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause()});
status();
})();



