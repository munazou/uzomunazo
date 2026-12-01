window.mountPortfolioLogo = (figure, logoUrl) => {
  const width = 560;
  const height = 270;
  const yellow = '#e6f851';
  const navy = '#182947';
  const glyphPaths = [
    'M6 2V44H40 M27 29L41 44',
    'M1 15H45 M29 2V46',
    'M1 15H43V46 M19 3V46',
    'M6 44V3H41V45 M10 23H41',
    'M3 3H42V43 M27 28L42 43',
    'M1 18H45 M12 3V35 M30 3V46',
    'M5 3V44H42 M5 24H40',
    'M4 8H40V43H4',
  ];
  const starts = [29, 91, 153, 215, 289, 351, 413, 475];
  const mu = 0;
  const ma = 4;
  const logoTop = 68;
  const logoSize = 104;
  const logoRest = 36;
  const nibX = logoRest + logoSize;
  const nibY = logoTop + logoSize - 2.2;
  const inkLength = 383;
  const duration = 7.65;
  const actorScale = .53;
  const rubs = [
    {x:315, width:40}, {x:354, width:29}, {x:386, width:43}, {x:430, width:26},
  ];

  function svg(tag, attributes = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name,value] of Object.entries(attributes)) el.setAttribute(name,String(value));
    return el;
  }
  const stage = document.createElement('div');
  stage.className = 'logo-story-stage';
  stage.setAttribute('role','img');
  stage.setAttribute('aria-label','ムナカタ マサヒコのムとマが合体してロゴになる。ロゴで黄色い線を引くと、メンメンマンが一部を拭く。');
  const artwork = svg('svg',{viewBox:`0 0 ${width} ${height}`,'aria-hidden':'true'});
  const mask = svg('mask',{id:'logo-story-ink-mask',maskUnits:'userSpaceOnUse',x:0,y:0,width,height});
  mask.append(svg('rect',{x:0,y:0,width,height,fill:'white'}));
  const removals = rubs.map(({x,width}) => svg('ellipse',{cx:x,cy:nibY+.5,rx:width/2,ry:8,fill:'black',opacity:0}));
  mask.append(...removals);
  const defs = svg('defs');
  defs.append(mask);
  artwork.append(defs);
  const name = svg('g',{fill:'none',stroke:navy,'stroke-width':4.8,'stroke-linecap':'square','stroke-linejoin':'miter'});
  const letters = glyphPaths.map(d => svg('path',{d}));
  name.append(...letters);
  const logo = svg('image',{href:logoUrl,y:logoTop,width:logoSize,height:logoSize});
  const ink = svg('path',{
    d:`M${nibX-1} ${nibY} C${nibX+53} ${nibY-1} ${nibX+80} ${nibY+1} ${nibX+130} ${nibY+.7} S${nibX+250} ${nibY-1} ${nibX+296} ${nibY} S${nibX+347} ${nibY+1.5} ${nibX+inkLength} ${nibY+.2}`,
    fill:'none',stroke:yellow,'stroke-width':5.2,'stroke-linecap':'round',
    pathLength:1,'stroke-dasharray':1,mask:'url(#logo-story-ink-mask)',
  });
  artwork.append(name,ink,logo);
  const canvas = document.createElement('canvas');
  canvas.width = width*2;
  canvas.height = height*2;
  canvas.setAttribute('aria-hidden','true');
  stage.append(artwork,canvas);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'logo-story-play';
  button.textContent = 'アニメーションを見る';
  figure.prepend(stage,button);
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let actor;
  let frame = null;
  let pending = false;
  let requestId = 0;
  let didPlay = false;
  let inView = false;

  function loadImage(src) {
    const image = new Image();
    image.src = src;
    return image.decode().then(() => image);
  }
  function loadActorScript() {
    if (window.createMenmenActor) return Promise.resolve();
    return new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = './menmenman/notebook-actor.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }
  let art;
  function prepareActor() {
    if (!ctx) return Promise.resolve();
    if (!art) art = Promise.all([
      loadActorScript(), loadImage('./menmenman/frames-v1.png'), loadImage('./menmenman/short-arms-v1.png'),
    ]).then(([,atlas,shortAtlas]) => {
      actor = window.createMenmenActor(ctx,atlas,shortAtlas);
    }).catch(() => {});
    return art;
  }
  const progress = (time,start,end) => Math.max(0,Math.min(1,(time-start)/(end-start)));
  const ease = p => p*p*(3-2*p);
  const mix = (a,b,p) => a+(b-a)*p;
  const fade = (el,value) => el.setAttribute('opacity',value);

  function drawActor(time) {
    if (!ctx) return;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (!actor || time<3.6 || time>=duration) return;

    // Place the hand over the line using the contact point from the original cels.
    const beat = Math.floor((time-3.6)*11);
    const doorX = 192;
    const doorTop = nibY-160*.82254*actorScale;
    let x = doorX+4;
    let cel = 0;
    let visible = false;
    let clip = false;
    let doorDraw = Math.min(1,(beat+1)/5);
    let door = Math.min(1,Math.max(0,(beat-5)/3));
    let doorErase = 0;
    const body = center => center-160*.65607*actorScale;
    const walk = [1,2,3,2];
    if (beat>=8 && beat<10) {
      visible = clip = true;
    } else if (beat>=10 && beat<16) {
      x = mix(x,body(rubs[0].x),(beat-9)/6);
      cel = walk[(beat-10)%4];
      visible = true;
    } else if (beat>=16 && beat<30) {
      const contact = Math.min(3,Math.max(0,Math.floor((beat-17)/3)));
      x = body(rubs[contact].x);
      cel = beat===16 ? 5 : [7,8,9][(beat-17)%3];
      visible = true;
    } else if (beat>=30 && beat<36) {
      x = mix(body(rubs.at(-1).x),x,(beat-29)/6);
      cel = walk[(beat-30)%4];
      visible = true;
      clip = beat>=35;
    } else if (beat>=36) {
      door = Math.max(0,1-(beat-35)/3);
      doorErase = Math.min(1,Math.max(0,(beat-39)/5));
    }
    ctx.setTransform(2*actorScale,0,0,2*actorScale,0,0);
    actor.render({x:x/actorScale,y:doorTop/actorScale,cel,visible,clip,door,
      doorDraw,doorErase,doorX:doorX/actorScale,doorTop:doorTop/actorScale});
  }

  function render(time) {
    const approach = ease(progress(time,.6,1.65));
    const form = ease(progress(time,1.54,1.88));
    const depart = ease(progress(time,1.94,2.63));
    letters.forEach((letter,i) => {
      const x = i===mu ? mix(starts[mu],starts[ma],approach) : starts[i];
      letter.setAttribute('transform',`translate(${x} 103)`);
      fade(letter,i===mu || i===ma ? 1-form : 1-ease(progress(time,.72,1.42)));
    });
    logo.setAttribute('x',mix(starts[ma]-28,logoRest,depart));
    fade(logo,form);
    const draw = ease(progress(time,2.63,3.42));
    ink.setAttribute('stroke-dashoffset',1-draw);
    fade(ink,draw===0 ? 0 : 1);
    const beat = Math.floor((time-3.6)*11);
    removals.forEach((mark,i) => fade(mark,actor && beat>=18+i*3 ? 1 : 0));
    drawActor(time);
  }

  function stop() {
    requestId++;
    if (frame!==null) cancelAnimationFrame(frame);
    frame=null;
    pending=false;
    render(duration);
    stage.dataset.state='still';
    button.textContent='もう一度見る';
  }

  async function start(manual=false) {
    if (pending || frame!==null || (!manual && didPlay)) return;
    pending=true;
    const currentRequest=++requestId;
    didPlay=true;
    button.textContent='再生を準備中';
    let timer;
    await Promise.race([prepareActor(),new Promise(resolve => { timer=setTimeout(resolve,3500); })]);
    clearTimeout(timer);
    if (currentRequest!==requestId) return;
    if (!manual && (!inView || reduce.matches)) {
      stop();
      return;
    }
    pending=false;
    stage.dataset.state='playing';
    button.textContent='停止';
    let started;
    const tick = now => {
      started ??= now;
      const time = (now-started)/1000;
      if (time>=duration) {
        stop();
        return;
      }
      render(time);
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
  }

  button.addEventListener('click',() => {
    if (pending || frame!==null) stop();
    else void start(true);
  });
  reduce.addEventListener('change',event => { if (event.matches && (pending || frame!==null)) stop(); });
  render(duration);
  stage.dataset.state='still';
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView=entry.intersectionRatio>=.45;
      if (inView && !reduce.matches && !didPlay) void start();
      if (!entry.isIntersecting && frame!==null) stop();
    },{threshold:.45});
    observer.observe(stage);
  }
};
