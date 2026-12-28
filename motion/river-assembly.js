// Orthographic sketch. All the strokes are projected from the same bench and frame.
window.riverAssembly=function(fig){
 const cv=node('canvas','spin'), g=cv.getContext('2d');
 cv.width=1440;cv.height=1056;cv.tabIndex=0;
 cv.setAttribute('aria-label','広瀬川のベンチを囲う支柱とすだれ。横にドラッグ、または左右キーで回転');
 const navy='#192f50', light='#627689', yellow='#e6f851';
 let angle=.64,tilt=.39,phase=1,down=null,raf=0,started=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const bar=node('div','assembly-bar'), play=node('button','again','↻'), range=node('input');
 range.type='range';range.min=0;range.max=1000;range.value=1000;
 range.setAttribute('aria-label','ベンチからすだれまでの組み立て');
 const steps=[['ベンチ',0],['骨組み',.5],['すだれ',1]];
 const tabs=steps.map(([name,k])=>{const b=node('button','',name);b.onclick=()=>{stop();phase=k;draw()};return b});
 bar.append(play,tabs[0],range,tabs[1],tabs[2]);
 fig.append(cv,bar);
 const smooth=(u)=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
 const part=(a,b)=>smooth((phase-a)/(b-a));
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 function draw(){
   g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1440,1056);
   g.setTransform(2.04,0,0,2.04,758,534);
   g.lineCap='round';g.lineJoin='round';
   const c=Math.cos(angle),s=Math.sin(angle),st=Math.sin(tilt),ct=Math.cos(tilt);
   const P=([x,y,z])=>[x*c+z*s,(z*c-x*s)*st-y*ct];
   const depth=([x,y,z])=>(z*c-x*s)*ct+y*st;
   function path(v,w=1.6,color=navy,fill=null){
     g.beginPath();g.moveTo(...P(v[0]));for(const p of v.slice(1))g.lineTo(...P(p));
     if(fill){g.closePath();g.fillStyle=fill;g.fill()}
     if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke()}
   }
   function line(a,b,f=1,w=1.6,color=navy){if(f>0)path([a,mix(a,b,f)],w,color)}
   function box(x,X,y,Y,z,Z,top){
     const a=[[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],base=a.map(([x,_,z])=>[x,y,z]);
     for(let i=0;i<4;i++){const j=(i+1)%4;if(depth(a[i])+depth(a[j])>2*depth([(x+X)/2,Y,(z+Z)/2]))path([a[i],a[j],base[j],base[i]],1.4,navy,'#e3e7e1')}
     path(a,1.5,navy,top);
   }
   const corners=[[-153,-150],[153,-150],[153,150],[-153,150]];
   const feet=corners.map(([x,z])=>[x,-148,z]),head=corners.map(([x,z])=>[x,151,z]);
   const sides=[0,1,2,3].sort((a,b)=>depth(mix(feet[a],feet[(a+1)%4],.5))-depth(mix(feet[b],feet[(b+1)%4],.5)));
   function face(i){
     const j=(i+1)%4,a=head[i],b=head[j],A=feet[i],B=feet[j];
     if(i!==2){
       line(A,b,part(.34,.46),1.1,light);line(B,a,part(.38,.49),1.1,light);
     }
     const drop=part(.54+.05*i,.77+.05*i);
     function panel(lo,hi,f,h=1,door=false){
       if(!f)return;
       const l=mix(a,b,lo),r=mix(a,b,hi),L=mix(l,mix(A,B,lo),f*h),R=mix(r,mix(A,B,hi),f*h);
       path([l,r,R,L],1.15,navy,door?'#f5f3e2ec':'#fbfbf3ec');
       const count=Math.max(2,Math.round(48*(hi-lo)));
       for(let n=1;n<count;n++){
         const t=n/count;
         if(!door)line(mix(l,r,t),mix(L,R,t),1,.86);
       }
       for(let n=1;n<(door?54:8)*f*h;n++){
         const t=n/((door?54:8)*f*h);
         line(mix(l,L,t),mix(r,R,t),1,door?.85:1.15);
       }
       if(door)for(let n=1;n<6;n++)line(mix(l,r,n/6),mix(L,R,n/6),1,1.1);
     }
     if(i===2){panel(0,.22,drop);panel(.78,1,drop);panel(.22,.78,part(.8,1),1,true)}
     else if(i===3){panel(0,.45,drop);panel(.45,.74,drop,.765);panel(.74,1,drop)}
     else panel(0,1,drop);
     line(a,b,part(.21+i*.025,.335+i*.025),2.5);
     line(A,a,part(.035+i*.035,.205+i*.035),2.6);
   }
   sides.slice(0,2).forEach(face);
   box(-289,103,-148,-96,-66,6,'#fbfbf6');
   box(-294,108,-96,-80,-72,12,'#fafaf3');
   for(let i=1;i<24;i++)line([-294+i*16.75,-80,-72],[-294+i*16.75,-80,12],1,.83,light);
   sides.slice(2).forEach(face);
   const roof=part(.5,.7);
   if(roof){
     const a=head[0],b=head[1],d=mix(a,head[3],roof),e=mix(b,head[2],roof);
     path([a,b,e,d],1.6,navy,'#fbfbf6fa');
     for(let i=1;i<48;i++)line(mix(a,b,i/48),mix(d,e,i/48),1,.9);
     for(let i=1;i<roof*8;i++)line(mix(a,d,i/(roof*8)),mix(b,e,i/(roof*8)),1,1.15);
   }
   const t=part(.4,.49);
   if(t)for(const p of [head[1],head[3],feet[2]]){
     for(const [w,color] of [[8,navy],[5,yellow]])line(head[2],p,t*.084,w,color);
   }
   range.value=Math.round(phase*1000);
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===(phase<.04?0:phase<=.54?1:2)));
 }
 function state(on){
   play.textContent=on?'Ⅱ':'↻';play.setAttribute('aria-label',on?'組み立てを止める':'もう一度組み立てる');
 }
 function stop(){cancelAnimationFrame(raf);raf=0;state(false)}
 function tick(t){if(!started)started=t;phase=Math.min(1,(t-started)/6900);draw();if(phase<1)raf=requestAnimationFrame(tick);else stop()}
 function start(){stop();started=0;state(true);raf=requestAnimationFrame(tick)}
 play.onclick=()=>raf?stop():start();range.oninput=()=>{stop();phase=+range.value/1000;draw()};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);down=[e.clientX,e.clientY,angle,tilt]};
 cv.onpointermove=e=>{if(!down||!cv.hasPointerCapture(e.pointerId))return;angle=down[2]+(e.clientX-down[0])*.012;tilt=Math.max(.1,Math.min(.85,down[3]+(e.clientY-down[1])*.006));draw()};
 cv.onlostpointercapture=()=>down=null;
 cv.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();angle+=e.key==='ArrowLeft'?-.18:.18;draw()};
 state(false);
 if(reduced.matches)draw();else{
   phase=0;draw();
   const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();if(!phase)start()}},{threshold:.3});
   obs.observe(cv);
 }
};
