(() => {
  const showFirst=!location.hash||location.hash==='#top';
  const metal=true;
  if(metal)root.classList.add('silver');
  const scene=$('#entry'),shell=$('.entry-matter'),surface=$('#metal'),ctx=surface.getContext('2d');
  const button=$('#execute'),skip=$('#skipEntry'),replay=$('#revisit');
  const terminal=$('.entry-body'),caret=terminal.querySelector('.caret');
  // The typed replies, clickable labels and diagram all use the same face.
  const arcade=false;
  if(metal&&arcade)root.classList.add('arcade');
  const style=getComputedStyle(root);
  const face=style.getPropertyValue('--pixel').trim()||'Geist,system-ui,sans-serif';
  const weight=style.getPropertyValue('--pixel-weight').trim()||'400';
  const pixelFont=size=>weight+' '+size+'px '+face;
  if(metal)document.fonts.load(pixelFont(20),'Custom Solutions SaaS Products').catch(()=>{});
  const lines=$$('.entry-body > div > span').map(span=>({span,text:span.textContent}));
  const name=terminal.querySelector('.command-name'),verb=terminal.querySelector('.command-verb');
  const split=name.textContent.length;
  const rate=24,firstAt=.12,secondAt=firstAt+lines[1].text.length/rate+.15;
  const finishAt=secondAt+lines[2].text.length/rate+.53;
  let earlyLetters=0;
  const {sqrt,sin,cos,abs,min,max,floor,PI}=Math;
  const smooth=(x,a,b)=>ease(clamp((x-a)/(b-a)));
  const stage=window.avEntry={metal,pixelFont,arcade,active:false,arrival:1,span:0,center:0,replay};
  const inertTargets=[$('#nav'),$('main'),$('footer'),$('.skip')].filter(Boolean);
  let W,H,slab,mark,blendMap,frame,colors,begin,play,px=0,py=0,x0=0,y0=0,painted=0;
  // A linear strip of the environment seen by the moving metal, with
  // slightly offset reflections across the blue and red channels.
  const ramp=new Uint32Array(4096);
  const stops=[[0,236,241,252],[.076,255,255,255],[.117,248,249,254],[.135,90,111,181],[.143,17,36,155],[.157,8,12,34],[.204,23,29,50],[.237,137,156,193],[.253,233,245,255],[.26,255,255,255],[.294,251,253,255],[.345,166,175,207],[.413,58,66,97],[.457,23,27,45],[.467,35,51,142],[.478,82,141,253],[.483,183,224,255],[.502,255,255,255],[.56,254,254,255],[.657,201,215,245],[.694,123,132,170],[.734,37,41,66],[.757,11,17,52],[.776,18,38,162],[.794,148,188,255],[.808,255,255,255],[.866,239,243,252],[.904,153,158,194],[.938,85,93,129],[1,236,241,252]];
  for(let i=0,k=1;i<4096;i++){
    const v=i/4096;
    while(stops[k][0]<v)k++;
    const lo=stops[k-1],hi=stops[k],t=(v-lo[0])/(hi[0]-lo[0]);
    const b=ch=>mix(lo[ch],hi[ch],t)|0;
    ramp[i]=b(1)|(b(2)<<8)|(b(3)<<16);
  }
  function segment(x,y,a,b,c,d){
    const dx=c-a,dy=d-b,u=x-a,v=y-b;
    const f=clamp((u*dx+v*dy)/(dx*dx+dy*dy));
    return (u-dx*f)**2+(v-dy*f)**2;
  }
  function triangle(x,y,a,b,c,d,e,f){
    const inside=(x-a)*(d-b)-(y-b)*(c-a)<=0&&(x-c)*(f-d)-(y-d)*(e-c)<=0&&(x-e)*(b-f)-(y-f)*(a-e)<=0;
    return (inside?-1:1)*sqrt(min(segment(x,y,a,b,c,d),segment(x,y,c,d,e,f),segment(x,y,e,f,a,b)));
  }
  function markDistance(x,y){
    const a=triangle(x,y,-.13286,-.22442,.1274,-.22442,-.27,.22338);
    const b=triangle(x,y,-.06355,-.00914,.19877,-.00914,.27,.22442);
    return min(a,b);
  }
  // Share the same studio and silhouette from the first frame to the last.
  if(metal)stage.studio={ramp};
  // Soften the internal ridges of the distance map before finding the
  // normals. Reflections can then cross a corner without breaking in two.
  function soften(source,buffer,r){
    const inner=(a,b,span,across,by,row)=>{
      for(let j=0;j<across;j++){
        const at=j*row;
        let sum=a[at]*r;
        for(let k=0;k<=r;k++)sum+=a[at+k*by];
        for(let i=0;i<span;i++){
          b[at+i*by]=sum/(2*r+1);
          sum+=a[at+min(span-1,i+r+1)*by]-a[at+max(0,i-r)*by];
        }
      }
    };
    inner(source,buffer,W,H,1,W);
    inner(buffer,source,H,W,W,1);
  }
  function measure(){
    const closed=scene.hidden;
    if(closed)scene.hidden=false;
    const size=shell.getBoundingClientRect();
    if(closed)scene.hidden=true;
    stage.span=size.width;stage.center=size.top+size.height*.5;
    const next=Math.round(min(1240,size.width*max(devicePixelRatio||1,1.4)));
    if(next===W)return;
    W=surface.width=next;H=surface.height=Math.round(.816*W);
    const N=W*H;
    slab=new Float32Array(N);mark=new Float32Array(N);blendMap=new Float32Array(N);
    frame=ctx.createImageData(W,H);colors=new Uint32Array(frame.data.buffer);
    for(let j=0,n=0;j<H;j++)for(let i=0;i<W;i++,n++){
      const x=(i-W*.5)/W,y=(j-H*.5)/W;
      const dx=abs(x)-.389,dy=abs(y)-.203;
      slab[n]=sqrt(max(dx,0)**2+max(dy,0)**2)+min(max(dx,dy),0)-.081;
      // The two wedges follow the proportions of Aventric's embedded mark.
      mark[n]=markDistance(x,y);
    }
    for(const shape of [slab,mark]){
      const radius=Math.round(W*(shape===mark?.004:.014));
      soften(shape,blendMap,radius);
      soften(shape,blendMap,radius);
    }
  }
  // Use the original vector path once the metal has resolved into the logo.
  const markPath=new Path2D('M1223.75 605.86 888.39 983.95 525.84 1392.33 766.67 605.86ZM1474.16 1394.14 888.39 983.95h460.7Z');
  function paintNavy(dest,x,y,width){
    const scale=.54*width/948.4;
    dest.save();
    dest.translate(x,y);dest.scale(scale,scale);dest.translate(-1000,-1000);
    dest.fillStyle='#19279A';dest.fill(markPath);
    dest.restore();
  }
  function draw(t,m){
    if(m===1){
      ctx.clearRect(0,0,W,H);paintNavy(ctx,W/2,H/2,W);return;
    }
    const navy=smooth(m,.40,.96);
    const sa=.5+.11*sin(t*.91)+.095*px, sb=.18*cos(t*.84)+py*.13;
    const dist=m===0?slab:blendMap;
    if(m!==0){
      const rect=1-m;
      for(let i=0;i<dist.length;i++)dist[i]=slab[i]*rect+m*mark[i];
    }
    const falloff=.031+.048*m, radius=1/falloff, half=1/W;
    const shine=.117*cos(t*.64)+.054*px;
    const bend=.1*sin(.83*t)+.139*py, ripple=.028*sin(t*1.21);
    for(let j=1;j<H-1;j++){
      const y=(j-H*.5)/W;
      const c1=.578+y*sa+.51*y*y+sb+.087*sin(y*8+t*.82);
      const c2=.088*sin(t*.59+y*12);
      const skew=1.36*y+shine;
      let n=j*W+1;
      for(let i=1;i<W-1;i++,n++){
        const d=dist[n];
        if(d>half){colors[n]=0;continue}
        const x=(i-W*.5)/W;
        const v=max(0,1+min(d,0)*radius);
        const nx=(dist[n+1]-dist[n-1])*.5*W,ny=(dist[n+W]-dist[n-W])*.5*W;
        const a=clamp(.5-d*W);
        const k=x*(.34+skew+x*.58)+c1+c2*(x*2.6);
        const s=k+.49*(nx*(.59+bend)+ny*(.7+shine))*v*v+.157*v+.031*m*ny;
        const sample=ramp[(s*4096|0)&4095];
        // A satin reflection in the centre keeps the prompt legible.
        const bezel=clamp((d+.083+ripple*.33)*19);
        const glint=clamp(.67+(x+y)*.68+shine-.45*(y+.11)*(x-.1)*9);
        const brightness=206+glint*42;
        const foil=(1-m)*(.887-.161*glint)*(1-bezel*bezel);
        const metal=1-foil;
        const r=(sample&255)*metal+brightness*foil;
        const g=((sample>>8)&255)*metal+(brightness+4)*foil;
        const b=((sample>>16)&255)*metal+min(255,brightness+15)*foil;
        colors[n]=(a*255<<24)|(mix(b,154,navy)<<16)|(mix(g,39,navy)<<8)|mix(r,25,navy);
      }
    }
    ctx.putImageData(frame,0,0);
  }
  stage.paintMark=paintNavy;
  const prop=(key,value)=>scene.style.setProperty('--'+key,value);
  // Keep a single cursor with the active line. Deriving each slice from
  // elapsed time makes replay and skip safe even on a slow display.
  function typeLines(counts,row){
    for(let i=0;i<lines.length;i++){
      const {span,text}=lines[i];
      const next=text.slice(0,max(0,floor(counts[i])));
      if(next===span.textContent)continue;
      if(i===0){
        name.textContent=next.slice(0,split);
        verb.textContent=next.slice(split);
      }else span.textContent=next;
    }
    const line=lines[row];
    if(caret.parentElement!==line.span.parentElement)line.span.after(caret);
    terminal.classList.toggle('typing',counts[row]<line.text.length);
  }
  function tick(now){
    if(!stage.active)return;
    const commandLength=lines[0].text.length;
    if(still){
      typeLines([commandLength,0,0],0);
      prop('fade',1);prop('alpha',1);prop('shellOpacity',1);
      prop('shadowSize',1);prop('raise',0);
      draw(0,0);
      return;
    }
    const t=(now-begin)/1000,elapsed=play?max(0,(now-play)/1000):0;
    // If Run is pressed early, finish the command before its two results.
    const run=play?max(0,elapsed-(commandLength-earlyLetters)/35):0;
    const startCount=play?earlyLetters+elapsed*35:(t-.25)*18;
    typeLines([startCount,(run-firstAt)*rate,(run-secondAt)*rate],run<firstAt?0:run<secondAt?1:2);

    // While the tablet resolves into the vector mark, start the flight
    // on the same centre point. The page is already moving at handoff.
    const turn=max(0,run-finishAt);
    if(turn>=1.49){end();return}
    stage.landing=turn>.49;
    stage.arrival=smooth(turn,.605,1.49);
    root.style.setProperty('--reveal',smooth(turn,.61,1.37));
    // Reveal the identical blue mark below the tablet first. Fading both
    // layers together would let white bleed through the blue for a frame.
    prop('alpha',1-smooth(turn,.55,.615));
    prop('shellOpacity',1-smooth(turn,.617,.675));
    prop('raise',smooth(run,0,.24));
    prop('fade',smooth(t,.04,.35)*(1-smooth(turn,0,.17)));
    const morph=smooth(turn,.045,.665);
    prop('shadowSize',1-.5*morph);
    if(turn<.675&&(!painted||now-painted>=(morph>0?0:30))){
      px+=.096*(x0-px);py+=.096*(y0-py);
      draw(t,morph);
      painted=now;
    }
  }
  stage.tick=tick;
  // Every homepage load starts at the terminal, including repeat visits.
  // Only a deliberate downward scroll or upward swipe starts the sequence.
  let touchOrigin=null,scrollAmount=0,scrollAt=0;
  function start(){
    if(stage.active)return;
    window.scrollTo({top:0,behavior:'instant'});
    stage.restoration=history.scrollRestoration;
    history.scrollRestoration='manual';
    stage.active=true;stage.landing=false;stage.arrival=0;
    root.classList.add('in-entry');
    scene.hidden=false;scene.classList.remove('started');button.disabled=false;
    for(const el of inertTargets)el.inert=true;
    measure();
    touchOrigin=null;scrollAmount=scrollAt=0;
    begin=performance.now();painted=play=0;
    tick(begin);
    button.focus({preventScroll:true,focusVisible:false});
  }
  function end(){
    if(!stage.active)return;
    stage.active=false;stage.arrival=1;
    history.scrollRestoration=stage.restoration||'auto';
    scene.hidden=true;root.classList.remove('in-entry');root.style.removeProperty('--reveal');
    for(const el of inertTargets)el.inert=false;

    clearTimeout(stage.timeout);
    replay.lastChild.textContent='Replay intro';
    dirty=true;
    // A synthetic resize used to clear the homepage canvas for a frame.
    stage.showHome?.();
    if(scrollY<12)$('#nav .brandname').focus({preventScroll:true,focusVisible:false});
  }
  function execute(){
    if(play||!stage.active)return;
    earlyLetters=lines[0].span.textContent.length;
    play=performance.now();scene.classList.add('started');button.disabled=true;
    if(still){
      typeLines(lines.map(({text})=>text.length),2);
      prop('raise',1);
      stage.timeout=setTimeout(end,1350);
    }
  }
  scene.addEventListener('pointermove',e=>{x0=e.clientX/innerWidth-.5;y0=e.clientY/innerHeight-.5});
  window.addEventListener('keydown',e=>{
    if(!stage.active)return;
    if(e.key==='Escape'){e.preventDefault();end()}
    if((e.key==='Enter'||e.key===' ')&&e.target!==skip){e.preventDefault();execute()}
    if(metal&&(e.key==='ArrowDown'||e.key==='PageDown')){e.preventDefault();execute()}
    if(e.key==='Tab'){e.preventDefault();(document.activeElement===skip&&!button.disabled?button:skip).focus()}
  });
  window.addEventListener('resize',()=>{
    if(!stage.active)return;
    measure();
    if(still)draw(0,0);
  });
  preference.addEventListener('change',()=>{
    if(!stage.active)return;
    if(play){end();return}
    begin=performance.now();painted=0;tick(begin);
  });
  if(metal){
    scene.addEventListener('wheel',e=>{
      if(play||e.ctrlKey||e.deltaY<=0||e.deltaY<=Math.abs(e.deltaX))return;
      if(e.timeStamp-scrollAt>180)scrollAmount=0;
      scrollAt=e.timeStamp;
      scrollAmount+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
      if(scrollAmount>=18)execute();
    },{passive:true});
    scene.addEventListener('touchstart',e=>{
      const finger=e.touches[0];
      touchOrigin=e.touches.length===1&&!skip.contains(e.target)?[finger.clientX,finger.clientY]:null;
    },{passive:true});
    scene.addEventListener('touchmove',e=>{
      if(e.touches.length!==1){touchOrigin=null;return}
      if(!touchOrigin||play)return;
      const finger=e.touches[0],up=touchOrigin[1]-finger.clientY;
      if(up>25&&up>Math.abs(finger.clientX-touchOrigin[0]))execute();
    },{passive:true});
  }
  skip.onclick=end;
  button.onclick=execute;
  shell.onclick=e=>{if(e.target!==button)execute()};
  replay.onclick=start;
  if(showFirst)start();
})();
