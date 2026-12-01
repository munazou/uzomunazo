import * as THREE from './vendor/three/three.module.js';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { directGestures } from './model-gestures.js?v=20261019-direct2';
const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);mount(e.target);}},{rootMargin:'200px'});
document.querySelectorAll('.work-model').forEach(e=>observer.observe(e));
async function mount(panel){
 const surface=panel.querySelector('.model-surface'),reset=panel.querySelector('[data-model=reset]'),status=panel.querySelector('.model-status');
 try{
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setClearColor(0,0);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;surface.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.01,1000),controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;
  scene.add(new THREE.HemisphereLight(0xffffff,0x718097,2.4));const light=new THREE.DirectionalLight(0xffffff,2.1);light.position.set(-3,7,5);scene.add(light);
  const gltf=await new GLTFLoader().loadAsync(panel.dataset.model);scene.add(gltf.scene);gltf.scene.traverse(o=>{if(o.isMesh&&panel.dataset.modelEdges!=='false')o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry,28),new THREE.LineBasicMaterial({color:0x182541,transparent:true,opacity:.45})));});
  const sphere=new THREE.Box3().setFromObject(gltf.scene).getBoundingSphere(new THREE.Sphere());controls.target.copy(sphere.center);camera.position.copy(sphere.center).add(new THREE.Vector3(.55,.53,1.45).normalize().multiplyScalar(sphere.radius*3.7));controls.minDistance=sphere.radius*1.1;controls.maxDistance=sphere.radius*9;controls.update();controls.saveState();
  const projected = new THREE.Box3();
  const vertex = new THREE.Vector3();
  camera.updateMatrixWorld();
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(mesh=>{
    if(!mesh.isMesh) return;
    const positions=mesh.geometry.attributes.position;
    for(let i=0;i<positions.count;i++){
      vertex.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld).project(camera);
      projected.expandByPoint(vertex);
    }
  });
  const middle=projected.getCenter(new THREE.Vector3());
  const halfHeight=camera.position.distanceTo(controls.target)*Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  const offset=new THREE.Vector3(middle.x*halfHeight,middle.y*halfHeight,0).applyQuaternion(camera.quaternion);
  camera.position.add(offset);
  controls.target.add(offset);
  controls.update();
  controls.saveState();
  const draw=()=>renderer.render(scene,camera),resize=()=>{const w=surface.clientWidth,h=surface.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);draw();};
  new ResizeObserver(resize).observe(surface);controls.addEventListener('change',draw);panel.addEventListener('model:visible',resize);
  const editable=()=>!(document.documentElement.classList.contains('layout-stage')&&!document.documentElement.classList.contains('layout-preview'));
  directGestures({controls,camera,canvas:renderer.domElement,draw,reset:()=>{controls.reset();draw();},enabled:editable});
  reset.hidden=false;reset.onclick=()=>{controls.reset();draw();};panel.classList.add('model-active');surface.tabIndex=-1;
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();controls.enabled=false;panel.dataset.modelReady='error';panel.dispatchEvent(new Event('model:error'));if(status)status.textContent='3Dを再表示するにはページを開き直してください。';});
  panel.dataset.modelReady='true';if(status)status.textContent=matchMedia('(pointer:coarse)').matches?'二本指で回転・拡大':'ドラッグで回転';resize();panel.dispatchEvent(new Event('model:ready'));parent.postMessage({source:'portfolio-chair',type:'ready'},location.origin);
  panel.modelSnapshot=()=>({position:camera.position.toArray(),target:controls.target.toArray(),enabled:controls.enabled,transparent:renderer.getContext().getContextAttributes().alpha});
 }catch(e){panel.dataset.modelReady='error';panel.dispatchEvent(new Event('model:error'));surface.replaceChildren();if(status)status.textContent='3Dを読み込めませんでした。写真をご覧ください。';console.warn('3D viewer:',e.message);}
}
