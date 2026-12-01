// Original short-arm cels and the approved hand-drawn door renderer.
window.createMenmenActor=(ctx,atlas,shortAtlas)=>{
  const sprite=160,dpr=1;
  const shortCells={5:0,6:3,7:1,8:2,9:3,10:2,11:0};
  const makeCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  function cel(context,index,x,y,size,flip=false){
    const compact=Object.prototype.hasOwnProperty.call(shortCells,index);
    const source=compact?shortAtlas:atlas,columns=compact?2:4,rows=compact?2:3;
    const frame=compact?shortCells[index]:index,cw=source.naturalWidth/columns,ch=source.naturalHeight/rows;
    const mirror=compact?false:(index<=3?true:flip);
    context.save();
    if(mirror){context.translate(x+size,y);context.scale(-1,1);context.drawImage(source,frame%columns*cw,Math.floor(frame/columns)*ch,cw,ch,0,0,size,size);}
    else context.drawImage(source,frame%columns*cw,Math.floor(frame/columns)*ch,cw,ch,x,y,size,size);
    context.restore();
  }
  function roughDoorPath(points, amplitude=.55) {
    const path=[];
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const n=Math.max(1,Math.ceil(length/10));
      if(i===1)path.push(a);
      for(let j=1;j<=n;j++){
        const t=j/n,edge=Math.sin(t*Math.PI);
        path.push([a[0]+(b[0]-a[0])*t+Math.sin(j*1.91+i*2.4)*amplitude*edge,a[1]+(b[1]-a[1])*t+Math.sin(j*2.41+i)*amplitude*edge]);
      }
    }
    return path;
  }
  function doorStroke(c,points,length){
    if(length<=0)return;
    c.beginPath();c.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(length>=d){c.lineTo(b[0],b[1]);length-=d;}
      else{const t=d?length/d:0;c.lineTo(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);break;}
    }
    c.stroke();
  }
  function door(s){
    const reveal=s.doorDraw??1,erase=s.doorErase??0;
    if(reveal<=0||erase>=1)return;
    const x=s.doorX,y=s.doorTop,w=sprite*.82,h=sprite*.96,pad=8;
    const layer=makeCanvas(Math.ceil((w+pad*2)*dpr),Math.ceil((h+pad*2)*dpr));
    const c=layer.getContext('2d');c.scale(dpr,dpr);c.translate(pad,pad);
    c.strokeStyle='#182947';c.lineWidth=1.9;c.lineJoin='round';c.lineCap='round';
    const leaf=w*(1-s.door*.88);
    // Keep the closed door as ink on paper; no opaque rectangle appears first.
    if(s.door>0&&reveal>=1){
      c.fillStyle='rgba(24,41,71,.055)';c.fillRect(2,2,w-3,h-3);
      c.fillStyle='#fff';c.beginPath();c.moveTo(0,0);c.lineTo(leaf,s.door*8);c.lineTo(leaf,h-s.door*6);c.lineTo(0,h);c.closePath();c.fill();
    }
    const knobX=leaf*.80,knobY=h*.56;
    const ring=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI*2;ring.push([knobX+Math.cos(a)*2.4,knobY+Math.sin(a)*2.1]);}
    const strokes=[
      roughDoorPath([[-2,h+1],[.4,h*.68],[-.3,h*.32],[1,-1]]),
      roughDoorPath([[1,-1],[w*.45,.2],[w,1]]),
      roughDoorPath([[w,1],[w+1,h*.49],[w+2,h]]),
      roughDoorPath([[0,0],[leaf,s.door*8],[leaf,h-s.door*6],[0,h],[0,0]],.38),
      ring
    ];
    const lengths=strokes.map(p=>p.reduce((sum,b,i)=>i?sum+Math.hypot(b[0]-p[i-1][0],b[1]-p[i-1][1]):0,0));
    let available=lengths.reduce((a,b)=>a+b,0)*reveal;
    strokes.forEach((path,i)=>{c.lineWidth=i===4?1.65:1.85+(i%2)*.24;doorStroke(c,path,Math.min(available,lengths[i]));available=Math.max(0,available-lengths[i]);});
    if(erase>0){
      // Rub holes in the door layer alone, exposing the graph paper underneath.
      const rows=26,order=Array.from({length:rows},(_,i)=>i);let seed=1937;
      for(let i=rows-1;i>0;i--){seed=(seed*1664525+1013904223)>>>0;const j=seed%(i+1);[order[i],order[j]]=[order[j],order[i]];}
      c.save();c.globalCompositeOperation='destination-out';c.lineCap='round';c.lineJoin='round';c.lineWidth=(h+pad*2)/rows*1.65;
      const count=Math.floor(erase*rows);
      for(let i=0;i<count;i++){
        const sy=-pad+(order[i]+.5)*(h+pad*2)/rows;
        c.beginPath();c.moveTo(-pad-4,sy+Math.sin(i)*1.4);c.lineTo(w*.34,sy-1.6);c.lineTo(w*.69,sy+1.1);c.lineTo(w+pad+4,sy-.7);c.stroke();
      }
      c.restore();
    }
    ctx.drawImage(layer,x-pad,y-pad,w+pad*2,h+pad*2);
  }


  return {render(s){
    door(s);
    if(s.visible){ctx.save();if(s.clip){ctx.beginPath();ctx.rect(s.doorX,s.doorTop,sprite*.83,sprite*.99);ctx.clip();}cel(ctx,s.cel,s.x,s.y,sprite,true);ctx.restore();}
  }};
};
