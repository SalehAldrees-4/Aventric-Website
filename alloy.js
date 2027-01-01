// The metal of the opening terminal reappears around the original mark,
// in the aperture, and in the working examples. No video or 3D runtime.
(()=>{
  const entry=window.avEntry;
  if(!entry?.metal)return;
  const {ramp}=entry.studio;
  const {min,max,abs,sin,cos,PI,sqrt,ceil,floor}=Math;
  const tau=2*PI;
  const smooth=(a,b,v)=>ease(clamp((v-a)/(b-a)));
  // Draw the silver directly on each destination, in the same coordinates
  // as the blue artwork. The corners meet at the original vector vertices.
  const hub=[888.39,983.95];
  const wings=[
    [[766.67,605.86],[1223.75,605.86],hub,[525.84,1392.33]],
    [hub,[1349.09,983.95],[1474.16,1394.14]]
  ];
  const sides=wings.map(points=>points.map(([x,y],i)=>{
    const [X,Y]=points[(i+1)%points.length],a=X-x,b=Y-y,L=Math.hypot(a,b);
    return {x,y,X,Y,a,b,u:b/L,v:-a/L,angle:Math.atan2(b,a)};
  }));
  // Two tangent-continuous Beziers per edge. The liquid can move sideways
  // without moving the blue face or pulling the tips out of registration.
  function outline(time,focus,growth){
    const rim=new Path2D();
    for(const edges of sides){
      rim.moveTo(edges[0].x,edges[0].y);
      for(const {x,y,X,Y,a,b,u,v,angle} of edges){
        const phase=x*.019+y*.012+angle;
        const crest=growth*(7.1*sin(phase+time*.91+focus*.59)+2.6*cos(phase*1.52-time*.68));
        const tilt=growth*(6.4*cos(phase-time*.94)+focus*1.5);
        const midX=x+a*.5+u*crest,midY=y+b*.5+v*crest;
        rim.bezierCurveTo(x+a*.18,y+b*.18,
          midX-a*.165-u*tilt,midY-b*.165-v*tilt,midX,midY);
        rim.bezierCurveTo(midX+a*.165+u*tilt,midY+b*.165+v*tilt,
          X-a*.18,Y-b*.18,X,Y);
      }
      rim.closePath();
    }
    return rim;
  }
  // A smoothly varying reflection across the curved width of the bezel.
  // Broad light sources keep fine highlights stable through a diagonal pan.
  const silverStops=[
    [0,103,119,159],[.054,207,218,239],[.119,254,255,255],
    [.23,248,251,255],[.329,177,196,226],[.407,55,71,118],
    [.465,15,23,53],[.548,29,42,79],[.593,93,132,207],
    [.631,202,228,255],[.686,255,255,255],[.77,238,243,253],
    [.855,146,162,197],[.925,71,84,121],[1,103,119,159]
  ];
  function silverTone(phase,edge){
    const q=phase-floor(phase);
    let k=1;
    while(silverStops[k][0]<q)k++;
    const lo=silverStops[k-1],hi=silverStops[k],u=(q-lo[0])/(hi[0]-lo[0]);
    const channel=(i,base)=>Math.round(mix(mix(lo[i],hi[i],u),base,edge));
    return 'rgb('+channel(1,61)+','+channel(2,78)+','+channel(3,124)+')';
  }
  function mount(ctx,x,y,size,t,opacity,focus=0){
    if(opacity<=0)return;
    ctx.save();ctx.translate(x,y);
    const unit=.54*size/948.4;
    ctx.scale(unit,unit);ctx.translate(-1000,-1000);
    const time=t*.83, contour=outline(time,focus,opacity);
    const transform=ctx.getTransform();
    const radius=31.4*opacity,px=Math.hypot(transform.a,transform.b);
    const steps=min(56,max(14,ceil(radius*px*1.16)));
    ctx.lineJoin='round';ctx.lineCap='round';
    const bands=36,sweep=[],lean=-.59+.15*cos(.56*time+.65*focus);
    // Reflect two moving softboxes. A common linear axis keeps their scale
    // constant where the two wings meet, even on very narrow screens.
    const ax=cos(lean)*650,ay=sin(lean)*650;
    for(let i=0;i<=bands;i++){
      const a=tau*i/bands;
      const beam=.198*sin(1.38*a+.75*time+.66*focus)+.119*cos(3*a-.69*time)
        +.066*sin(5*a+.56*time);
      const bend=.31*cos(1.75*a-.71*time)+.125*sin(3*a+time);
      sweep.push([beam,bend]);
    }
    for(let i=0;i<steps;i++){
      const d=i/steps;
      const gradient=ctx.createLinearGradient(1000-ax,1000-ay,1000+ax,1000+ay);
      const shade=.913-.719*d+.081*sin(time*.54+focus)-.061*sin(d*6.3-time*.61);
      const depth=.48+.54*sin(PI*d);
      const edge=.6*(1-smooth(0,.108,d))+.24*smooth(.85,1,d);
      for(let j=0;j<=bands;j++){
        const [beam,bend]=sweep[j];
        gradient.addColorStop(j/bands,silverTone(shade+depth*beam+bend*(d-.5),edge));
      }
      ctx.lineWidth=2*radius*(1-d);
      ctx.strokeStyle=gradient;ctx.stroke(contour);
    }
    ctx.restore();
  }

  entry.mount=mount;

  // Only visible surfaces receive frames. A single clock also controls
  // reduced motion, entering a dialog, and the footer motion preference.
  const painters=new Map();
  const observe=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      const item=painters.get(target);
      item.visible=isIntersecting;item.refresh=true;
    }
    dirty=true;
  });
  const sizes=new ResizeObserver(entries=>{
    for(const {target} of entries)painters.get(target).refresh=true;
    dirty=true;
  });
  function visibleCanvas(el,draw){
    const item={el,ctx:el.getContext('2d'),visible:false,refresh:true,draw,last:-1};
    painters.set(el,item);sizes.observe(el);observe.observe(el);
    return item;
  }
  let handX=0,handY=0,pointerX=0,pointerY=0;
  document.addEventListener('pointermove',e=>{
    if(still||e.pointerType==='touch')return;
    handX=2*e.clientX/innerWidth-1;handY=2*e.clientY/innerHeight-1;
  },{passive:true});
  document.addEventListener('pointerleave',()=>{handX=handY=0});

  const footerMark=$('#closingMetal');
  const closing=visibleCanvas(footerMark,(c,w,h,t)=>{
    const px=still?0:pointerX,py=still?0:pointerY;
    const lift=still?0:h*.012*sin(t+1);
    // Apply the arrival in drawing space. Scaling the finished canvas
    // with a CSS scroll animation resamples every silver highlight.
    const progress=still?1:clamp((innerHeight-footerMark.getBoundingClientRect().top)/(.87*min(h,innerHeight)));
    const scale=.9+.1*progress;
    c.save();c.translate(w*.5,h*.5+lift);
    c.rotate(px*.034-(1-progress)*PI/60);c.scale(scale,scale);
    mount(c,0,0,w,t,1,px+py*.5);
    entry.paintMark(c,0,0,w);c.restore();
  });
  entry.tickMetal=(t,dt)=>{
    if(document.hidden||entry.active||$('#panel').open)return;
    pointerX=still?0:mix(pointerX,handX,1-Math.exp(-6*dt));
    pointerY=still?0:mix(pointerY,handY,1-Math.exp(-6*dt));
    entry.pointer=pointerX;
    entry.mercury?.(t,dt);
    for(const item of painters.values()){
      if(!item.visible||(!still&&!item.refresh&&t-item.last<.030))continue;
      const {el,ctx:c}=item;
      if(item.refresh){
        item.w=el.clientWidth;item.h=el.clientHeight;
        const k=min(3,max(1.8,devicePixelRatio||1),Math.sqrt(6300000/max(1,item.w*item.h)));
        el.width=ceil(item.w*k);el.height=ceil(item.h*k);
        c.setTransform(el.width/max(1,item.w),0,0,el.height/max(1,item.h),0,0);
        item.refresh=false;
      }
      if(!item.w||!item.h)continue;
      c.clearRect(0,0,item.w,item.h);
      item.draw(c,item.w,item.h,still?1.8:t,min(.067,max(0,t-item.last)));
      item.last=t;
    }
  };

  // In the process diagram the silver follows the one workflow selected
  // among the alternatives. Keep the neighbouring linework and labels intact.
  entry.trace=(ctx,w,h,pos,t)=>{
    const line=new Path2D();
    for(let k=0;k<=145;k++){
      const pt=pos(k/145,8);
      if(k)line.lineTo(...pt);else line.moveTo(...pt);
    }
    const stroke=max(3.5,min(8,w*.011));
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    const l=ctx.createLinearGradient(0,0,w,h*.32);
    const flow=t*.058;
    for(let i=0;i<=160;i++){
      const u=i/160,col=ramp[4095*((u*1.65+flow)%1)|0];
      l.addColorStop(u,'rgb('+(col&255)+','+(col>>8&255)+','+(col>>16&255)+')');
    }
    ctx.strokeStyle='#23377965';ctx.lineWidth=stroke+1;ctx.stroke(line);
    ctx.strokeStyle=l;ctx.lineWidth=stroke;ctx.stroke(line);
    ctx.translate(0,-stroke*.24);
    ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=stroke*.15;ctx.stroke(line);
    ctx.restore();
  };
})();
