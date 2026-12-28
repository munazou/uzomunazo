window.Forms=(()=>{
const ink='#182947',yellow='#e6f851',paper='#fbfbf6',mix=(a,b,v)=>a+(b-a)*v;
const ease=(a,b,t)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
function line(c,pts,fill=null,width=1.5,color=ink){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
}
function project(yaw,pitch){return ([x,y,z])=>[x*Math.cos(yaw)+z*Math.sin(yaw),(z*Math.cos(yaw)-x*Math.sin(yaw))*Math.sin(pitch)-y*Math.cos(pitch)]}
// Perimeter in mm from the original chair GLB. The face is repeated every 18 mm.
const M=[[0,0],[60,300],[140,300],[200,150],[260,300],[340,300],[400,0],[320,0],[284,180],[240,70],[160,70],[116,180],[80,0]];
function chair(c,t,rot,pit,small=false){
 const manual=rot!==undefined;
 const turn=ease(1,3.6,t)-ease(7.4,10,t),sweep=ease(3.6,7.4,t)-ease(7.4,10,t);
 const yaw=manual?rot:.82*turn+.33*sweep,pitch=manual?pit:.43*turn;
 const P=project(yaw,pitch);
 const zmax=manual?21:21*(ease(1.5,5.8,t)-ease(7.8,9.9,t));
 const gap=manual?0:(ease(1.4,3.4,t)-ease(5.45,6.9,t))*8;
 const scale=manual?1:1.23-.23*turn-.18*gap/8;
 c.save();c.scale(scale,scale);c.lineJoin='round';
 const sheet=(z)=>M.map(([x,y])=>P([x-200,y-150,z]));
 const far=Math.cos(yaw)>=0;
 for(let k=0;k<=Math.ceil(zmax);k++){
 const i=far?k:Math.ceil(zmax)-k;
 const depth=18+gap,z=i*depth-depth*zmax/2;
 if(i>zmax&&i)c.globalAlpha=Math.max(.001,zmax-i+1);
 const face=sheet(z+(far?9:-9)),other=sheet(z-(far?9:-9));
 line(c,other,paper,small?3:1);
 for(let j=0;j<face.length;j++){
 const l=(j+1)%face.length;
 const dx=face[l][0]-face[j][0],dy=face[l][1]-face[j][1];
 if(dx*(other[j][1]-face[j][1])-dy*(other[j][0]-face[j][0])<0)
 line(c,[face[j],face[l],other[l],other[j]],i%2?'#c5cbce':paper,small?2.6:1.3);
 }
 const hi=!small&&!manual&&i===Math.ceil(zmax)&&t<7.2;
 line(c,face,hi?yellow:paper,small?5:2.4);
 c.globalAlpha=1;
 }
 c.restore();
}
function house(c,yaw,pitch){
 const P=project(yaw,pitch);
 const xy=(a,i)=>P([(a[i]+8.5)*30,(a[i+1]-2.7)*30,(a[i+2]+8)*30]);
 window.houseEdges.forEach((edges,k)=>{
  c.beginPath();for(let i=0;i<edges.length;i+=6){c.moveTo(...xy(edges,i));c.lineTo(...xy(edges,i+3))}
  c.strokeStyle=k<3?ink:'#18294785';c.lineWidth=k<3?1.4:1;c.stroke();
 });
 const beam=[[-214,27,-40],[-90,60,-207],[103,60,-207],[103,-57,-207],[-90,-57,-207]];
 c.globalAlpha=.63;line(c,[0,1,2,3,0,4,1].map(i=>P(beam[i])),yellow,1);c.globalAlpha=1;
}
function blind(c,yaw,pitch,frameOnly=false){
 const P=project(yaw,pitch),face=(a,b,h=178)=>[P([a[0],h,a[1]]),P([b[0],h,b[1]])];
 const v=[[-160,-160],[160,-160],[160,160],[-160,160]];
 const cross=(a,b)=>line(c,[...face(a,b,-105),...face(a,b,-126).reverse()],yellow,2);
 cross([-245,-70],[108,-70]);cross([-245,12],[108,12]);line(c,[P([-245,-105,-70]),P([-245,-105,12]),P([108,-105,12]),P([108,-105,-70])],yellow);
 for(let i=0;i<4;i++){
 const a=v[i],b=v[(i+1)%4],base=face(a,b,-178),top=face(a,b);
 line(c,[...base,...top.reverse(),base[0]],null,2.5);
 if(i!==2){line(c,[base[0],top[0]],null,1.3);line(c,[base[1],top[1]],null,1.3)}
 }
 if(frameOnly){
   // Diagram of the three rods at a single corner, with the existing bench in place.
   const corner=[160,178,160];
   for(const end of [[104,178,160],[160,122,160],[160,178,104]]){
     line(c,[P(corner),P(end)],null,12);
     line(c,[P(corner),P(end)],null,7,yellow)
   }
   return
 }
 for(let i=0;i<4;i++){
 const a=v[i],b=v[(i+1)%4],base=face(a,b,-178),top=face(a,b);
 if(top[0][0]<top[1][0])continue;
 c.globalAlpha=.81;line(c,[...base,top[1],top[0]],paper,2);
 for(let j=1;j<34;j++){let pos=a.map((x,k)=>mix(x,b[k],j/34));line(c,face(pos,pos).slice(0,1).concat([P([pos[0],-178,pos[1]])]),null,1.45)}
 for(let j=1;j<8;j++)line(c,face(a,b,178-j*44.5),null,1.4);
 c.globalAlpha=1;
 }
 line(c,v.map(([x,z])=>P([x,178,z])),paper,2);
 for(let x=-150;x<160;x+=10)line(c,face([x,-160],[x,160]),null,1)
}
function movie(c,t){
 c.fillStyle=paper;c.fillRect(0,0,1200,900);
 for(let x=0;x<1200;x+=20)line(c,[[x+.5,0],[x+.5,900]],null,1,'#1829471c');
 for(let y=0;y<900;y+=20)line(c,[[0,y+.5],[1200,y+.5]],null,1,'#1829471c');
 c.save();c.translate(600,455);c.scale(1.34,1.34);chair(c,t);c.restore();
 line(c,[[58,79],[407,79]],null,14,yellow);
 c.fillStyle=ink;c.font='bold 38px "Yu Gothic",sans-serif';c.fillText('アルファベットチェア',55,84);
 c.font='24px Consolas,monospace';c.textAlign='right';c.fillText('2025.09',1140,78);
 const n=1+Math.ceil(21*(ease(1.5,5.8,t)-ease(7.8,9.9,t)));
 c.fillText('18 mm  ×  '+String(n).padStart(2,'0'),1140,840);
 c.textAlign='left';c.font='bold 25px "Yu Gothic",sans-serif';c.fillText('正面から見ると、M。',60,840);
}

function lineup(c,t){
 const gather=ease(2.35,4.55,t),turn=ease(4.15,7.5,t);
 const angle=turn*1.255,cam=project(angle,turn*.425);
 c.save();c.scale(1-.15*turn,1-.15*turn);
 c.lineJoin='round';
 for(let i=0;i<22;i++){
 const xoff=(i-10.5)*235*(1-gather),z=(i-10.5)*(18+ease(4.2,5.55,t)*(1-ease(5.55,7,t))*11);
 const plate=(d)=>M.map(([x,y])=>cam([(x-200)*(.51+.49*gather)+xoff,(y-150)*(.51+.49*gather),z+d]));
 const front=plate(9),back=plate(-9);
 line(c,back,paper,1.7);
 for(let j=0;j<M.length;j++){
  const k=(j+1)%M.length;
  if((front[k][0]-front[j][0])*(back[j][1]-front[j][1])-(front[k][1]-front[j][1])*(back[j][0]-front[j][0])<0)
   line(c,[front[j],front[k],back[k],back[j]],i%2?'#cdd2d3':paper,1.4);
 }
 line(c,front,paper,5-2*gather)
 }
 c.restore();
}
return {chair,house,blind,movie,lineup}
})();
