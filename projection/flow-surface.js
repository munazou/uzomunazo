import {flowRoute,toWorld,attenuation} from './light-flow-config.js?v=04';
let length=0;
const route=flowRoute.map((p,i)=>{if(i)length+=Math.hypot(p[0]-flowRoute[i-1][0],p[1]-flowRoute[i-1][1]);const w=toWorld(p);return{x:w[0],z:w[2],s:length,floor:p[2]};});
export const routeLength=length;
function project(p,i){
 const a=route[i],b=route[i+1],dx=b.x-a.x,dz=b.z-a.z;
 const f=Math.max(0,Math.min(1,((p[0]-a.x)*dx+(p[2]-a.z)*dz)/(dx*dx+dz*dz)));
 return{s:a.s+(b.s-a.s)*f,d:Math.hypot(p[0]-a.x-dx*f,p[2]-a.z-dz*f),floor:a.floor+(b.floor-a.floor)*f};
}
function chooseSegment(p,n,layer){
 const nativeX=p[0]-7,nativeY=8-p[2],horizontal=Math.abs(n[1])>.7;
 let first=0,last=route.length-2;
 // Use the owner's 1 > 2 > 3 > 4 > 5 room order, not distance to the projector.
 // Constrain neighbouring spiral legs so the inner room never borrows the bright top/right leg.
 if(nativeY>=11.03){first=0;last=2;}
 else if(nativeY<=3.90){first=3;last=6;}
 else if(nativeX>=-5.0){first=2;last=4;}
 else if(nativeX<=-12.45){first=6;last=9;}
 else {first=9;last=10;}
 if(horizontal&&layer.includes('室４')){first=8;last=10;}
 if(horizontal&&layer.includes('室２')){first=0;last=1;}
 if(horizontal&&layer.includes('室３')){first=4;last=5;}
 let best=first,score=Infinity;
 for(let i=first;i<=last;i++){
  const q=project(p,i),a=route[i],b=route[i+1],dx=b.x-a.x,dz=b.z-a.z,mag=Math.hypot(dx,dz);
  const crossing=horizontal?0:((n[0]*dx+n[2]*dz)/mag)**2;
  const height=horizontal?((p[1]-q.floor)*2)**2:0;
  const value=q.d*q.d+crossing*8+height;
  if(value<score){score=value;best=i;}
 }
 return best;
}
export function inspectFlow(nativePoint,normal=[0,1,0],layer=''){
 const p=toWorld(nativePoint),segment=chooseSegment(p,normal,layer),q=project(p,segment);
 return{segment,...q,fraction:q.s/length,strength:attenuation(q.s/length)};
}
function dist2(a,b){return(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;}
export function buildFlowSurface(object){
 const positions=[],fields=[],source=object.positions,indices=object.indices;
 let triangles=0;
 function emit(a,b,c,depth){
  const distances=[dist2(a,b),dist2(b,c),dist2(c,a)],longest=Math.max(...distances);
  if(longest>1.3**2&&depth<7){
   const k=distances.indexOf(longest),ring=[a,b,c],u=ring[k],v=ring[(k+1)%3],w=ring[(k+2)%3],m=u.map((x,i)=>(x+v[i])/2);
   emit(u,m,w,depth+1);emit(m,v,w,depth+1);return;
  }
  const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],mag=Math.hypot(...n);n=n.map(x=>x/(mag||1));
  const center=a.map((x,i)=>(x+b[i]+c[i])/3),segment=chooseSegment(center,n,object.layer);
  for(const p of [a,b,c]){const q=project(p,segment);positions.push(...p);fields.push(q.s,q.d,q.floor);}
  triangles++;
 }
 for(let i=0;i<indices.length;i+=3){
  const p=[0,1,2].map(k=>{const j=indices[i+k]*3;return[source[j]+7,source[j+1],source[j+2]+8];});emit(...p,0);
 }
 return{positions:new Float32Array(positions),fields:new Float32Array(fields),triangles};
}
