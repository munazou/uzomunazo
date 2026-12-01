import * as THREE from 'three';
import { OrbitControls } from '../vendor/three/OrbitControls.js';
import { directGestures } from '../model-gestures.js?v=20261019-direct2';
let fitPoints=[],fitReady=false;
import {projection,projectionOutline,projectionWallLine,flowRoute,roomCheckpoints,toWorld,glazing} from './light-flow-config.js?v=04';
import {buildFlowSurface,routeLength,inspectFlow} from './flow-surface.js?v=04';

const stage=document.querySelector('#stage');
const loading=document.querySelector('#loading');
const params={light:true,paused:matchMedia('(prefers-reduced-motion: reduce)').matches,time:0,view:'whole'};
let renderer, scene, shadowScene, camera, controls, projector, depthTarget, lightMatrix;
let shaderMaterials=[], shadowDirty=true, tween=null, lastTime=0, testTime=null, lineSection={value:0};
const offset=new THREE.Vector3(7.0,0,8.0);
const lightOrigin=new THREE.Vector3(...toWorld(projection.origin));
const lightTarget=new THREE.Vector3(...toWorld(projection.target));
const glassGLSL=`bool isGlass(vec3 p){return abs(p.x-(${(glazing.x+7).toFixed(5)}))<${glazing.tolerance.toFixed(5)} && p.z>${(8-glazing.yMax).toFixed(5)} && p.z<${(8-glazing.yMin).toFixed(5)} && p.y>${glazing.zMin.toFixed(5)} && p.y<${glazing.zMax.toFixed(5)};}`;
const vertexShader=`
attribute vec3 aFlow;
varying vec3 vFlow;
varying vec3 vWorld;
varying vec3 vNormalW;
void main(){
 vec4 world=modelMatrix*vec4(position,1.0);
 vWorld=world.xyz;
 vFlow=aFlow;
 vNormalW=normalize(mat3(modelMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*world;
}`;
const fragmentShader=`
precision highp float;
uniform sampler2D uDepth;
uniform mat4 uLightMatrix;
uniform vec3 uLightPosition;
uniform float uTime;
uniform float uOn;
uniform float uSection;
uniform float uRouteLength;
varying vec3 vFlow;
varying vec3 vWorld;
varying vec3 vNormalW;
${glassGLSL}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
vec2 undulate(vec2 uv,float t){
 // A changing bend in both axes makes the image deform rather than just slide.
 vec2 bend=vec2(
  sin(uv.y*.95+t*1.15)+.32*sin(uv.x*.64-uv.y*.43-t*.78),
  sin(uv.x*.82-t*.96)+.30*cos(uv.y*.73+uv.x*.38+t*.67)
 );
 return uv+bend*.78;
}
void main(){
 if(uSection>.5 && vWorld.z>1.1 && vWorld.y>.7)discard;
 if(isGlass(vWorld)){gl_FragColor=vec4(.55,.68,.75,.008);return;}
 vec4 lp=uLightMatrix*vec4(vWorld,1.0);
 vec3 p=lp.xyz/lp.w*.5+.5;
 float lit=0.;
 if(lp.w>0. && p.x>0. && p.x<1. && p.y>0. && p.y<1. && p.z>0. && p.z<1.){
  float vis=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
   float d=texture2D(uDepth,p.xy+vec2(float(x),float(y))/1024.).r;
   vis+=step(p.z-.0012,d);
  }
  float edge=smoothstep(0.,.07,p.x)*smoothstep(0.,.07,1.-p.x)*smoothstep(0.,.07,p.y)*smoothstep(0.,.07,1.-p.y);
  float receiver=step(abs(vWorld.z+7.0),.115)*step(-4.56,vWorld.x)*step(vWorld.x,2.03)*step(.62,vWorld.y)*step(vWorld.y,4.76)*step(.95,abs(normalize(vNormalW).z));
  lit=vis/9.*edge*uOn*receiver;
 }
 // A route coordinate is assigned to each surface patch. Adjacent spiral legs cannot exchange their brightness.
 float along=vFlow.x,nearest=vFlow.y,floorLevel=vFlow.z;
 float distanceFraction=clamp(along/uRouteLength,0.,1.);
 float width=mix(1.7,2.15,distanceFraction);
 float band=exp(-pow(nearest/width,2.)*1.8);
 float wallBand=1.-smoothstep(1.2,2.5,abs(vWorld.y-floorLevel-1.55));
 float floorBand=1.-smoothstep(.20,.55,abs(vWorld.y-floorLevel));
 float vertical=mix(wallBand,floorBand,smoothstep(.45,.85,abs(normalize(vNormalW).y)));
 vertical*=smoothstep(-.02,.2,vWorld.y);
 float softness=smoothstep(0.,1.,distanceFraction);
 // The same drifting image loses fine detail and contrast as it travels into the house.
 vec2 flowUV=undulate(vec2(along-uTime*.55,(vWorld.y-floorLevel)*1.7+nearest*.32),uTime*.25);
 float fine=noise(flowUV*vec2(1.35,1.8)+vec2(0.,uTime*.09));
 float broad=noise(flowUV*vec2(.19,.38)+vec2(0.,uTime*.055));
 float flowPattern=mix(fine,broad,softness);
 // The envelope is static and strictly decreases in route order; only the video pattern moves.
 float strength=.68*exp(-2.7*distanceFraction)+.035;
 float contrast=mix(.16,.025,softness);
 float propagated=band*vertical*strength*(1.-contrast+flowPattern*contrast)*uOn;
 float t=uTime*.25;
 vec2 uv=undulate(p.xy*5.2,t);
 vec2 warp=vec2(noise(uv*.65+vec2(t*.7,-t*.3)),noise(uv*.65+vec2(-t*.4,t*.6)+5.));
 vec2 q=uv+warp*2.1+vec2(t*.28,-t*.38);
 float n=noise(q*1.7);
 float strands=pow(1.-abs(sin(q.x*3.8+sin(q.y*2.8-t*1.25)*1.6+noise(q*.9)*2.2)),3.0);
 float pattern=clamp(.24+smoothstep(.26,.81,n)*.50+strands*.45,0.,1.);
 float inkShade=abs(dot(normalize(vNormalW),normalize(vec3(.5,.8,.4))));
 vec3 base=vec3(.40,.51,.60);
 vec3 directCyan=mix(vec3(.08,.45,.77),vec3(.42,.82,.98),pattern);
 vec3 softCyan=mix(vec3(.17,.60,.84),vec3(.55,.81,.91),softness);
 float baseAlpha=.008+inkShade*.006;
 float direct=lit*(.76+.12*pattern);
 float a=max(direct,propagated);
 vec3 cyan=mix(softCyan,directCyan,smoothstep(0.,.12,direct));
 gl_FragColor=vec4(mix(base,cyan,step(.003,a)),max(baseAlpha,a));
}`;

async function init(){
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
 renderer.setClearColor(0x000000,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.NoToneMapping;
 stage.prepend(renderer.domElement);
 scene=new THREE.Scene(); shadowScene=new THREE.Scene();
 camera=new THREE.OrthographicCamera();
 camera.position.set(-23,18,-20);
 camera.near=.1; camera.far=120;
 controls=new OrbitControls(camera,renderer.domElement);
 controls.target.set(-1.8,1.9,0);
 controls.enableDamping=true;controls.dampingFactor=.07;controls.enabled=true;
 controls.minZoom=.35;controls.maxZoom=5;controls.enablePan=false;
 controls.maxPolarAngle=Math.PI*.49;
 controls.addEventListener('start',()=>{tween=null;});
 controls.addEventListener('change',()=>{shadowDirty=true;});

 projector=new THREE.PerspectiveCamera(projection.fov,projection.aspect,.14,22);
 projector.position.copy(lightOrigin);projector.lookAt(lightTarget);projector.updateMatrixWorld(true);
 lightMatrix=new THREE.Matrix4().multiplyMatrices(projector.projectionMatrix,projector.matrixWorldInverse);
 depthTarget=new THREE.WebGLRenderTarget(1024,1024,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
 depthTarget.depthTexture=new THREE.DepthTexture(1024,1024,THREE.UnsignedIntType);
 depthTarget.depthTexture.format=THREE.DepthFormat;

 const modelResponse=await fetch('./model.json.gz');if(!modelResponse.ok)throw Error('Model unavailable');const data=await new Response(modelResponse.body.pipeThrough(new DecompressionStream('gzip'))).json();
 const depthMaterial=new THREE.ShaderMaterial({side:THREE.DoubleSide,
  vertexShader:'varying vec3 vWorld;void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'varying vec3 vWorld;'+glassGLSL+'void main(){if(isGlass(vWorld))discard;gl_FragColor=vec4(1.);}'});
 const wallEdges=[],otherEdges=[];
 const uniforms={uDepth:{value:depthTarget.depthTexture},uLightMatrix:{value:lightMatrix},uLightPosition:{value:lightOrigin},uTime:{value:0},uOn:{value:1},uSection:{value:0},uRouteLength:{value:routeLength}};
 const surfaceMat=new THREE.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:THREE.DoubleSide,transparent:true,depthWrite:false,depthTest:true});
 shaderMaterials.push(surfaceMat);
 for(const o of data.objects){
  const g=new THREE.BufferGeometry();
  const surface=buildFlowSurface(o);
  g.setAttribute('position',new THREE.BufferAttribute(surface.positions,3));
  g.setAttribute('aFlow',new THREE.BufferAttribute(surface.fields,3));g.computeVertexNormals();
  const visible=new THREE.Mesh(g,surfaceMat);visible.renderOrder=1;scene.add(visible);
  const hidden=new THREE.Mesh(g,depthMaterial);shadowScene.add(hidden);
  const edgePositions=o.layer.includes('壁')?wallEdges:otherEdges;
  for(let i=0;i<o.edges.length;i+=3)edgePositions.push(o.edges[i]+offset.x,o.edges[i+1],o.edges[i+2]+offset.z);
 }
 for(const [edgePositions,ink,order] of [[otherEdges,[175/255,189/255,200/255],3],[wallEdges,[45/255,73/255,100/255],4]]){
 const edges=new THREE.BufferGeometry();edges.setAttribute('position',new THREE.Float32BufferAttribute(edgePositions,3));
 const lineMat=new THREE.ShaderMaterial({uniforms:{uSection:lineSection,uInk:{value:new THREE.Vector3(...ink)}},transparent:true,depthWrite:false,depthTest:false,
  vertexShader:'varying vec3 vWorld; void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'uniform float uSection; uniform vec3 uInk; varying vec3 vWorld; void main(){if(uSection>.5 && vWorld.z>1.1 && vWorld.y>.7)discard;gl_FragColor=vec4(uInk,1.);}'});
 const lines=new THREE.LineSegments(edges,lineMat);lines.renderOrder=order;scene.add(lines);
 }
 fitPoints=[...wallEdges,...otherEdges];
 directGestures({controls,camera,canvas:renderer.domElement,draw:()=>{tween=null;shadowDirty=true;},reset:()=>setView('whole'),enabled:()=>controls.enabled,scroll:dy=>{parent.scrollBy(0,dy);}});
 addProjector();
 addLightBoundary();
 resize();
 controls.update();
 loading.classList.add('hidden');
 document.querySelector('#snapshot').disabled=false;
 window.__study={ready:true,source:data.source_name,objects:data.objects.length,triangles:data.objects.reduce((n,o)=>n+o.indices.length/3,0),setTime(v){testTime=v;},state:params,
  cameraState:()=>({position:camera.position.toArray(),target:controls.target.toArray(),zoom:camera.zoom,enabled:controls.enabled}),silhouettes:0,sourceHash:data.source_sha256,flow:{source:projection,glazing,route:flowRoute,roomCheckpoints,length:routeLength,projectionOutline,projectionWallLine},inspectFlow,project(p){const v=new THREE.Vector3(...p).project(camera);return{x:(v.x*.5+.5)*stage.clientWidth,y:(-.5*v.y+.5)*stage.clientHeight};}};
 animate(performance.now());stage.classList.add('painted');renderer.setAnimationLoop(animate);parent.postMessage({source:'projection-living',type:'ready'},location.origin);
}

function addProjector(){
 const g=new THREE.Group();g.position.copy(lightOrigin);g.lookAt(lightTarget);
 const body=new THREE.Mesh(new THREE.BoxGeometry(.23,.12,.19),new THREE.MeshBasicMaterial({color:0x19334e,transparent:true,opacity:.65}));
 g.add(body);
 const lens=new THREE.Mesh(new THREE.CircleGeometry(.036,16),new THREE.MeshBasicMaterial({color:0x46bfd7}));lens.position.z=.10;g.add(lens);scene.add(g);
}
function addLightBoundary(){
 const positions=[];
 // Wall-aligned graphic guides. Every ray terminates on the chosen projection face.
 for(const corner of projectionOutline){
  positions.push(...lightOrigin.toArray(),...toWorld(corner));
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 const mat=new THREE.LineDashedMaterial({color:0x50bdd0,transparent:true,opacity:.32,dashSize:.14,gapSize:.13,depthTest:false});
 const guides=new THREE.LineSegments(g,mat);guides.name='light-guides';guides.computeLineDistances();guides.renderOrder=2;scene.add(guides);
}
function resize(){
 if(!renderer)return;
 const w=stage.clientWidth,h=stage.clientHeight;
 renderer.setSize(w,h,false);
 const span=Math.max(21,20/(w/h));
 camera.left=-span*w/h/2;camera.right=span*w/h/2;camera.top=span/2;camera.bottom=-span/2;camera.updateProjectionMatrix();
 if(fitPoints.length){
  camera.zoom=1;camera.updateProjectionMatrix();camera.lookAt(controls.target);camera.updateMatrixWorld(true);
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(let i=0;i<fitPoints.length;i+=3){const p=new THREE.Vector3(fitPoints[i],fitPoints[i+1],fitPoints[i+2]).project(camera);minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);}
  if(!fitReady){const e=camera.matrixWorld.elements,shift=new THREE.Vector3(e[0],e[1],e[2]).multiplyScalar((maxX+minX)/2*span*w/h/2).add(new THREE.Vector3(e[4],e[5],e[6]).multiplyScalar((maxY+minY)/2*span/2));camera.position.add(shift);controls.target.add(shift);}
  camera.zoom=.91/Math.max((maxX-minX)/2,(maxY-minY)/2);camera.updateProjectionMatrix();
  if(!fitReady){views.whole={position:camera.position.toArray(),target:controls.target.toArray(),zoom:camera.zoom};fitReady=true;}
 }
}
function animate(ms){
 const dt=Math.min((ms-lastTime)/1000,.05);lastTime=ms;
 if(!params.paused)params.time+=dt;
 if(tween){
  let t=Math.min((ms-tween.start)/850,1);t=t*t*(3-2*t);
  camera.position.lerpVectors(tween.from,tween.to,t);controls.target.lerpVectors(tween.targetFrom,tween.targetTo,t);
  camera.zoom=THREE.MathUtils.lerp(tween.zoomFrom,tween.zoomTo,t);camera.updateProjectionMatrix();
  shadowDirty=true;if(t>=1)tween=null;
 }
 controls.update();
 if(shadowDirty){
  renderer.setRenderTarget(depthTarget);renderer.setClearColor(0xffffff,1);renderer.clear();renderer.render(shadowScene,projector);
  renderer.setRenderTarget(null);renderer.setClearColor(0x000000,0);shadowDirty=false;
 }
 for(const mat of shaderMaterials){mat.uniforms.uTime.value=testTime??params.time;mat.uniforms.uOn.value=params.light?1:0;}
 const guides=scene.getObjectByName('light-guides');if(guides)guides.visible=params.light;
 renderer.render(scene,camera);
}
const views={whole:{position:[-23,18,-20],target:[-1.8,1.9,0],zoom:1},top:{position:[-1.8,40,.001],target:[-1.8,1.9,0],zoom:1},inside:{position:[-13,12,-13],target:[-3.5,2,-1],zoom:1.5},section:{position:[-20,14,-21],target:[-2,2,0],zoom:1.15}};
function setView(name){
 if(!camera)return;
 const v=views[name];params.view=name;
 tween={start:performance.now(),from:camera.position.clone(),to:new THREE.Vector3(...v.position),targetFrom:controls.target.clone(),targetTo:new THREE.Vector3(...v.target),zoomFrom:camera.zoom,zoomTo:v.zoom};
 for(const m of shaderMaterials)m.uniforms.uSection.value=name==='section'?1:0;
 lineSection.value=name==='section'?1:0;
 for(const b of document.querySelectorAll('[data-view]')){const on=b.dataset.view===name;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}
}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
document.querySelector('#reset-view').addEventListener('click',()=>setView('whole'));
document.querySelector('#snapshot').addEventListener('click',()=>{
 if(!renderer||!window.__study?.ready)return;
 // Capture exactly this angle and light frame. The saved image stays still while the live view continues.
 tween=null;animate(performance.now());
 const w=stage.clientWidth,h=stage.clientHeight,fullHeight=h+112;
 const scale=Math.min(2,2400/Math.max(w,fullHeight));
 const canvas=document.createElement('canvas');canvas.width=Math.round(w*scale);canvas.height=Math.round(fullHeight*scale);
 const ctx=canvas.getContext('2d');ctx.scale(scale,scale);
 ctx.fillStyle='#f9faf8';ctx.fillRect(0,0,w,fullHeight);ctx.strokeStyle='rgba(33,61,91,.065)';ctx.lineWidth=.6;
 const step=4.55*96/25.4;
 for(let x=0;x<w;x+=step){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,fullHeight);ctx.stroke();}
 for(let y=0;y<fullHeight;y+=step){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
 ctx.drawImage(renderer.domElement,0,64,w,h);
 ctx.fillStyle='#19334e';ctx.font='14px sans-serif';ctx.fillText('Projection Living / 光の位置の確認',18,26);
 ctx.fillStyle='#6d8192';ctx.font='11px sans-serif';ctx.fillText('光の回遊05 ／ 建物：修正版03',18,45);
 ctx.fillText('赤：光を入れたい面・範囲　／　矢印：光の向き',18,h+94);
 const url=canvas.toDataURL('image/png');
 document.querySelector('#snapshot-image').src=url;document.querySelector('#download-snapshot').href=url;
 document.querySelector('#snapshot-dialog').showModal();
});
document.querySelector('#close-snapshot').addEventListener('click',()=>document.querySelector('#snapshot-dialog').close());
function updatePauseButton(){const b=document.querySelector('#motion-toggle');b.classList.toggle('paused',params.paused);b.setAttribute('aria-pressed',String(params.paused));b.querySelector('span:last-child').textContent=params.paused?'動きを再生':'動きを止める';}
document.querySelector('#motion-toggle').addEventListener('click',()=>{params.paused=!params.paused;updatePauseButton();});
updatePauseButton();
addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)lastTime=performance.now();});
init().catch(error=>{console.error(error);loading.innerHTML='<span>3Dを読み込めませんでした。ページを再読み込みしてください。</span>';window.__studyError=String(error);});

let embeddedActive=true;
window.addEventListener('message',event=>{
 if(event.source!==parent||event.origin!==location.origin||event.data?.source!=='projection-parent')return;
 const m=event.data;
 if(m.type==='interaction'&&controls){controls.enabled=!!m.enabled;renderer.domElement.style.touchAction='none';}
 if(m.type==='reset')setView('whole');
 if(m.type==='motion'){params.paused=!m.enabled;updatePauseButton();}
 if(m.type==='visibility'&&renderer){embeddedActive=!!m.visible;lastTime=performance.now();renderer.setAnimationLoop(embeddedActive?animate:null);}
});
new ResizeObserver(()=>resize()).observe(stage);
