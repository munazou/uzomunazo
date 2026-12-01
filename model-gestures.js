import * as THREE from './vendor/three/three.module.js';

// Direct mouse orbit. Touch uses one finger to scroll the notebook and two to orbit/zoom.
export function directGestures({controls,camera,canvas,draw,scroll=dy=>parent.scrollBy(0,dy),reset,enabled=()=>true}){
 controls.enablePan=false;controls.rotateSpeed=.65;controls.zoomSpeed=.7;
 controls.touches.ONE=-1;controls.touches.TWO=-1;
 canvas.style.touchAction='none';canvas.tabIndex=0;
 canvas.style.cursor='grab';controls.addEventListener('start',()=>canvas.style.cursor='grabbing');controls.addEventListener('end',()=>canvas.style.cursor='grab');
 canvas.setAttribute('aria-label','ドラッグで回転。スマートフォンでは一本指でページ移動、二本指で回転・拡大。矢印キーでも回転できます。');
 const fingers=new Map();let previous=null;
 const sample=()=>{const p=[...fingers.values()];return p.length>=2?{x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}:null;};
 function orbit(dx,dy,ratio=1){
  const v=camera.position.clone().sub(controls.target),s=new THREE.Spherical().setFromVector3(v),h=Math.max(canvas.clientHeight,1);
  s.theta-=dx/h*Math.PI*1.3;s.phi=THREE.MathUtils.clamp(s.phi-dy/h*Math.PI*1.3,.12,controls.maxPolarAngle||Math.PI-.12);
  if(camera.isOrthographicCamera){camera.zoom=THREE.MathUtils.clamp(camera.zoom*ratio,controls.minZoom,controls.maxZoom);camera.updateProjectionMatrix();}
  else s.radius=THREE.MathUtils.clamp(s.radius/ratio,controls.minDistance,controls.maxDistance);
  camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));camera.lookAt(controls.target);controls.update();draw();
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!enabled())return;
  if(e.pointerType!=='touch'){canvas.focus({preventScroll:true});return;}
  e.preventDefault();e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.screenX,y:e.screenY});previous=sample();
 },true);
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerType!=='touch'||!fingers.has(e.pointerId)||!enabled())return;
  e.preventDefault();e.stopImmediatePropagation();const old=fingers.get(e.pointerId);fingers.set(e.pointerId,{x:e.screenX,y:e.screenY});
  if(fingers.size===1){scroll(old.y-e.screenY);return;}
  const next=sample();if(previous)orbit(next.x-previous.x,next.y-previous.y,previous.d>0?next.d/previous.d:1);previous=next;
 },true);
 function end(e){if(e.pointerType!=='touch'||!fingers.has(e.pointerId))return;e.stopImmediatePropagation();fingers.delete(e.pointerId);previous=sample();if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);}
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,end,true);
 // Ordinary wheel scrolling still scrolls the page; Ctrl/Cmd + wheel zooms the model.
 canvas.addEventListener('wheel',e=>{if(!enabled()||e.ctrlKey||e.metaKey)return;e.stopImmediatePropagation();if(scroll!==null){e.preventDefault();scroll(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1));}},{capture:true,passive:false});
 canvas.addEventListener('keydown',e=>{
  if(!enabled())return;const steps={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,-14],ArrowDown:[0,14]};
  if(steps[e.key]){e.preventDefault();orbit(...steps[e.key]);}
  else if(['+','=','-'].includes(e.key)){e.preventDefault();orbit(0,0,e.key==='-'?.88:1.14);}
  else if(e.key.toLowerCase()==='r'){e.preventDefault();reset();}
 });
 return {orbit};
}
