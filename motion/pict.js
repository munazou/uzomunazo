(()=>{
const $=id=>document.getElementById(id),ink='#182947',yellow='#e6f851',paper='#fbfbf5',blue='#4483a3';
const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,t)=>a+(b-a)*t;
function step(a,b,x){let v=clamp((x-a)/(b-a));return v*v*(3-2*v)}
const at=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
function path(c,pts,stroke=ink,width=1,fill=null,opacity=1,close=false){
 if(opacity<=0)return;
 c.save();c.globalAlpha*=clamp(opacity);c.beginPath();c.moveTo(...pts[0]);for(let p of pts.slice(1))c.lineTo(...p);
 if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}c.restore();
}
function dot(c,p,r,color){c.beginPath();c.fillStyle=color;c.arc(...p,r,0,Math.PI*2);c.fill()}
window.pictogram=function(d,t,i){
 d.clearRect(0,0,440,440);d.lineCap='round';d.lineJoin='round';
 const line=(a,b,f=1,w=4,color=ink)=>{if(f>0)path(d,[a,at(a,b,clamp(f))],color,w)};
 {
 d.save();d.translate(220,238);
 let u=t;
 const phase=(a,b)=>step(a,b,u)*(1-step(6.1,7.35,u));
 if(i===4){
  drawPane(d,phase(.4,4),true)
 }else if(i===3){d.scale(.63,.63);Forms.chair(d,t*1.37,undefined,undefined,true)}else if(i===0){
 const corners=[[-110,-110],[110,-110],[110,110],[-110,110],[-110,-110]];
 for(let j=0;j<4;j++)line(corners[j],corners[j+1],phase(.4*j,.4*j+.55),11);
 line([0,0],[106,106],phase(1.7,2.54),30);
 line([0,0],[106,106],phase(2.1,2.85),10,yellow);
 d.globalAlpha=phase(2.65,2.95);if(d.globalAlpha>.001){d.fillStyle=paper;d.clearRect(-136,-136,272,272);d.drawImage($('logo'),-115,-115,230,230)}
 }else if(i===1){
 const H=183*phase(.7,1.8),V=[[0,-6],[135,52],[0,115],[-135,52]],U=V.map(([x,y])=>[x,y-H]);
 for(let j=0;j<4;j++){
 line(V[j],V[(j+1)%4],phase(.16*j,.16*j+.42),3);line(V[j],U[j],phase(.7,1.8),3);line(U[j],U[(j+1)%4],phase(1.65,2.25),3)
 }
 const bench=phase(.1,.9);
 if(bench>0){d.save();d.globalAlpha=bench;path(d,[[-158,63],[38,-26],[81,-7],[-115,83]],ink,4,paper,1,true);line([-138,73],[-138,102]);line([-18,19],[-18,49]);d.restore()}
 for(let j of [2,1]){
 const k=phase(j===2?2.16:2.83,j===2?3.16:4.12),l=U[j],r=U[j+1];
 if(k>0){
 path(d,[l,r,at(r,V[j+1],k),at(l,V[j],k)],ink,3,paper,.97,true);
 for(let z=0;z<=16;z++){const h=at(l,r,z/16);line(h,[h[0],h[1]+183*k],1,1.8)}
 for(let y=1;y<6*k;y++)line([l[0],l[1]+30*y],[r[0],r[1]+30*y],1,1.6)
 }}
 }else{
 let k=phase(.25,1.45),q=phase(1.45,2.62);
 const v1=[[-106,58],[25,-5],[150,52],[20,116]],u1=v1.map(([x,y])=>[x,y-147*k]);
 for(let j=0;j<4;j++)line(v1[j],v1[(j+1)%4],phase(0,.67),3);
 if(k>0)for(let j of [0,1])path(d,[v1[j],u1[j],u1[j+1],v1[j+1]],ink,4,paper,1,true);
 if(q>0){
 let A=[-165,46],pane=[[42,-125],[132,-84],[132,1],[42,-39]].map(p=>at(A,p,q));
 path(d,[A,pane[0],pane[1],pane[2]],null,0,yellow,.85,true);path(d,pane,ink,3,ink,q,true);
 d.save();d.clip();for(let j=0;j<5;j++)path(d,[[0,-25-j*25+13*Math.sin(u*3+j)],[150,45-j*25]],'#fbfbf6',7);d.restore();dot(d,A,9,ink)
 }
 line([20,116],[20,116-68*k],k);line([20,116-68*k],[87,83-68*k],k);line([87,83-68*k],[87,83],k)
 }
 d.restore()
 }
}
function drawPane(c,k,tiny){
 c.save();c.translate(-161,-100);c.lineWidth=tiny?6:2;c.strokeStyle=ink;c.lineJoin='round';
 c.strokeRect(0,0,322,169);
 c.beginPath();c.moveTo(0,44);c.lineTo(322,44);
 for(let i=1;i<5;i++){c.moveTo(i*64.4,0);c.lineTo(i*64.4,169)}
 c.stroke();
 for(let i=0;i<5;i++){
  const x=i*64.4+(1-k)*(i-2)*26,y=(1-k)*(18+i*5);
  c.fillStyle='rgba(225,230,225,'+(.3+.62*k)+')';c.fillRect(x,y,64.4,169);
  c.fillStyle='#18294726';
  for(let u=2;u<64;u+=tiny?8:3)c.fillRect(x+u,y,.65,169);
  c.strokeStyle='rgba(24,41,71,'+(1-k*.9)+')';c.strokeRect(x,y,64.4,169);
 }
 c.strokeStyle=ink;c.strokeRect(0,0,322,169);c.restore()
}
window.drawPane=drawPane;
})();
