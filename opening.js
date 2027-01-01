(() => {
  const canvas = $('#clickView'), c = canvas.getContext('2d');
  const hero = $('.introduction'), go = hero.querySelector('.try');
  const report = $('.report-frame'), story = $('.story-data'), total = $('.sum');
  const content = $('#scope');
  const choices = $$('.choose button');
  const portrait = matchMedia('(max-aspect-ratio:1/1),(max-width:720px) and (min-height:530px)');
  const PI=Math.PI, tau=2*PI, smooth=(a,b,t)=>ease(clamp((t-a)/(b-a)));
  const lerpLog=(a,b,u)=>a*Math.pow(b/a,u);
  const vals=[[100000,82000,4000,6000],[50000,38000,2000,1000]];
  vals.unshift(vals[0].map((v,i)=>v+vals[1][i]));
  const colors=['#b4e6ff','#8799ff','#74ead3','#ffbd89'];
  const labels=['Sales','Product costs','Returns','Delivery costs'];
  const fmt=v=>Math.round(v).toLocaleString('en-US');
  let readings=vals[0].slice(), target=vals[0], needsFrame=true;
  let w,h,dpr,run,small,rx,ry,radius,ep=0,prev=-1;
  const ptr={aim:-1,angle:0,bend:0};
  const setActive=(el,yes)=>{if(el.inert===yes)el.inert=!yes};
  const buttons=$$('.enter'),numberRows=$$('.breakdown dd'),terms=$$('.breakdown dt');
  const titles=['Will a discount<br>pay off?','Does the invoice<br>match?','Which customer<br>contributes more?'];
  const blurbs=[
    'In this Trellis example, a restaurant sells 100 meals a day at SAR 60 each. How many orders would keep its daily contribution steady?',
    'In this example, an AI agent reads a bill for 120 units. Change the quantity received to test the approval rule.',
    'The largest account by sales can earn you less. Compare two sample customers after product costs, returns and delivery.'
  ];
  const scenarios=[['5% off','10% off','20% off'],['100 units','110 units','120 units'],['Both','Account A','Account B']];
  const fields=[['Offer price','Cost per meal','Margin per meal','Daily target'],['Ordered','Billed','Received','Difference'],labels];
  let route=1,selected=[1,1,0],meter=134,goal=134;
  function updateExample(i){
    selected[route]=i;
    choices.forEach((el,j)=>{el.textContent=scenarios[route][j];el.setAttribute('aria-pressed',j===i)});
    let values,summary;
    if(route===0){
      const price=60*(1-[.05,.1,.2][i]),margin=price-36;
      goal=Math.ceil(2400/margin);
      values=[price,36,margin,2400].map(v=>'SAR '+fmt(v));
      summary=['Orders needed',fmt(goal),(goal-100)+' more per day'];
    }else if(route===1){
      goal=100+i*10;
      values=[120,120,goal,120-goal].map(n=>n+' units');
      summary=goal<120?['Invoice status','On hold',(120-goal)+' units short']:['Invoice status','Matched','Ready for approval'];
    }else{
      target=vals[i];
      const net=target.reduce((sum,val)=>sum-val);
      values=target.map((v,j)=>(j?'− ':'')+'SAR '+fmt(v));
      summary=['Contribution','SAR '+fmt(net),(100*net/target[0]).toFixed(1)+'% of sales'];
    }
    const accents=[['#90ffe5','#90cfff','#43dcb2','#c5e6ff'],['#93bbff','#c9c2ff','#49dfd6','#ffb575'],colors][route];
    numberRows.forEach((el,j)=>{
      el.parentElement.style.setProperty('--key',accents[j]);
      terms[j].textContent=fields[route][j];el.textContent=values[j];
    });
    Array.from(total.children).forEach((el,k)=>el.textContent=summary[k]);
    if(still){readings=target.slice();meter=goal}
    needsFrame=dirty=true;
  }
  function applyDiscount(){
    const rate=$('#simulator #rate');
    if(!rate)return;
    rate.value=[5,10,20][selected[0]];
    rate.dispatchEvent(new Event('input',{bubbles:true}));
  }
  choices.forEach((el,i)=>el.onclick=()=>{
    updateExample(i);
    if(route===0)applyDiscount();
  });
  function measure(){
    w=canvas.clientWidth; h=canvas.clientHeight;
    dpr=Math.min(Math.max(devicePixelRatio||1,silver?1.6:1),3,Math.sqrt(8800000/(w*h)));
    const width=Math.round(w*dpr),height=Math.round(h*dpr);
    if(canvas.width!==width)canvas.width=width;
    if(canvas.height!==height)canvas.height=height;
    run=Math.max(1,$('#services').offsetTop);
    small=portrait.matches;
    arrange();
    if(small){
      const begin=story.offsetTop+story.offsetHeight;
      const end=story.offsetTop+$('.breakdown').offsetTop;
      rx=w*.5;ry=(begin+end)/2;
      radius=Math.max(45,Math.min(w*(silver?.403:.435),(end-begin)*(silver?.402:.459)));
    }else{
      rx=w*.728;ry=h*.523;radius=Math.min(w*.229,h*.385);
    }
    total.style.left=rx+'px';total.style.top=ry+'px';
    total.style.setProperty('--r',radius+'px');
    needsFrame=dirty=true;
  }

  function rectangle(x,y,l,b,r,color){
    c.beginPath(); c.roundRect(x,y,l,b,r); c.fillStyle=color;c.fill();
  }
  function grad(x,y,X,Y,colors){
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  }
  function dot(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function arc(r,start,end,weight,color){
    c.beginPath();c.arc(0,0,r,start,end);c.strokeStyle=color;c.lineWidth=weight;c.stroke();
  }
  // Construct continuous side faces from the exposed edges of each keyboard.
  function sculpture(i){
    const points=[],edges=new Map(),mask=new Path2D();
    function edge(x,y,u,v){
      const rev=[u,v,x,y].join();
      if(!edges.delete(rev))edges.set([x,y,u,v].join(),[x,y,u,v]);
    }
    function row(y,a,b){
      mask.rect(a,y,b-a,1);
      for(let x=a;x<b;x++){
        edge(x,y,x+1,y);edge(x+1,y,x+1,y+1);edge(x+1,y+1,x,y+1);edge(x,y+1,x,y);
        if(y>=-3&&y<3&&x>=-7&&x<7)continue;
        points.push({x,y,d:Math.hypot(x,y),noise:Math.sin(132*y+158*x+.25)});
      }
    }
    if(!i){
      for(let j=-12;j<-7;j++)row(j,-4,4);
      for(let j=-7;j<-4;j++)row(j,-1,1);
      for(let j=-4;j<4;j++)row(j,-8,8);
      row(4,-1,1);row(5,-1,1);
      row(6,-9,9);row(7,-9,9);
      for(let j=8;j<10;j++){row(j,-9,-7);row(j,7,9)}
      for(let j=10;j<15;j++){row(j,-11,-5);row(j,5,11)}
    }else{
      for(let j=0;j<21;j++)row(-17+j,-8,-7+j);
      row(4,-8,5);row(5,-8,-2);row(5,0,5);row(6,-8,-3);row(6,0,5);
      row(7,-8,-4);row(7,1,6);row(8,-8,-5);row(8,1,6);
      row(9,-8,-6);row(9,2,7);row(10,-8,-7);row(10,2,7);
      row(11,3,8);row(12,3,8);row(13,4,7);row(14,4,5);
    }
    return {points,mask,edges:[...edges.values()]};
  }
  const assemblies=[sculpture(0),sculpture(1)];
  let body,perimeter,cells;
  function chooseRoute(next){
    if(silver)return setPath(next);
    route=next;
    alt.hidden=next===0;
    alt.textContent=next===1?'Data Intelligence':'Automation';
    $('.onward').textContent=next===0?'Explore SaaS Products':'Solutions';
    $('.onward').href=next===0?'#products':'#services';
    report.dataset.route=String(route);
    $('#compareHeading').innerHTML=titles[route];
    $('.story-data p').textContent=blurbs[route];
    $('.choose').setAttribute('aria-label',['Select a discount','Units received','Select customers'][route]);
    updateExample(selected[route]);meter=goal;readings=target.slice();
    if(w)measure();
  }
  const sky=['#0b1052','#4e66da','#030e51','#122989','#809aff','#111e85','#5377d8','#111955'];
  const steel=['#222f66','#b4cbfb','#566dc5','#e3edff','#8197e9','#bcc9fb','#485484','#9aaefc'];
  function chassis(dx,dy,z1,z2,chrome,base){
    const surface=grad(0,5,16,23,chrome);
    c.save();c.translate(z2*dx,z2*dy);c.fillStyle=base;c.fill(body);
    c.strokeStyle=base;c.lineWidth=.031;c.stroke(body);c.restore();
    for(const [a,b,u,v] of perimeter){
      if((u-a)*dy-(v-b)*dx<=0)continue;
      c.beginPath();
      c.moveTo(a+z1*dx,b+z1*dy);c.lineTo(u+z1*dx,v+z1*dy);
      c.lineTo(u+z2*dx,v+z2*dy);c.lineTo(a+z2*dx,b+z2*dy);c.closePath();
      c.fillStyle=surface;c.fill();c.lineWidth=.025;c.strokeStyle=surface;c.stroke();
      if(v!==b){c.fillStyle='#01074373';c.fill()}
    }
  }
  const letters=['{','/','}','<','>','+','=',';','[',']','_','&','(',')'];
  function caps(t,p,dx,dy,px,fade,mouseX,mouseY,hovered){
    const roll=still?0:((t*.21)%1)*38-18;
    const bevel=grad(1,0,15,26,['#dcecff','#f3fbff','#adc4fa','#dee9ff','#eef4ff','#acbbeb']);
    const rim=grad(0,0,15,27,['#a3c1f2','#4c69b8','#7087ce','#27438a','#5b72bd']);
    const low=grad(0,0,15,27,['#566ed0','#8199d9','#536aae','#2e4595']);
    const face=grad(2,2,15,20,['#fbfdff','#d6e5ff','#eff6ff','#b9cdfd','#f3f8ff','#dde7ff']);
    for(const cell of cells){
      const {x,y,d,noise}=cell;
      if(px>88 && (Math.abs(x)>(w/px*.83+5.2)||Math.abs(y)>(h/px*.83+2.3)))continue;
      const a=roll-y*.86-x*.42;
      const energy=Math.exp(-.66*a*a)*fade;
      const echo=Math.exp(-.79*(d-130*p+5)**2);
      const hover=hovered*Math.exp(-.143*((x-mouseX)**2+(y-mouseY)**2));
      const z=.06*noise-(energy*.33+echo*.72+hover*.6);
      const X=x+dx*z,Y=y+dy*z;
      rectangle(X+dx*.46+.013,Y+dy*.46+.012,.976,.973,.096,low);
      rectangle(X+dx*.25+.013,Y+dy*.25+.012,.976,.973,.096,rim);
      rectangle(X+.008,Y+.01,.984,.973,.107,bevel);
      rectangle(X+.018,Y+.014,.95,.913,.098,'#fbfdff');
      rectangle(X+.032,Y+.058,.928,.896,.092,face);
      const dark=clamp((.055+.049*noise+.026*Math.cos(.4*x+.27*y))*(1-energy));
      if(dark>.02)rectangle(X+.033,Y+.059,.924,.897,.087,'rgba(18,46,140,'+dark+')');
      if(energy+hover>.04)rectangle(X+.026,Y+.047,.934,.899,.086,'rgba(255,255,255,'+clamp(energy*.81+hover*.56)+')');
      if(((x+10)*9+y*7)%29===0&&y>2){
        c.save();c.translate(X+.49,Y+.63);c.scale(.01,.01);
        c.font='500 42px monospace';c.textAlign='center';c.fillStyle='#3d55958f';
        c.fillText(letters[Math.abs(Math.round(x*11+y))%letters.length],0,0);c.restore();
      }
    }
  }
  const legacy=false;
  const paintLiquid=null,light=null;
  const bodies=[];
  function lettering(i,paint,ink){
    const a=i?'SaaS':'Custom',left=i?'Pr':'S',right=i?'ducts':'lutions';
    c.save();
    c.font='500 100px Poppins,sans-serif';c.textBaseline='alphabetic';c.textAlign='center';
    if('letterSpacing' in c)c.letterSpacing='-3.6px';
    c.fillStyle=ink||'#ffffff';
    if(paint)c.fillText(a,0,-66.5);
    const L=c.measureText(left).width,R=c.measureText(right).width;
    const x=(L-R)/2, pupil=17.54;
    if(!paint){c.restore();return [x*.01,pupil*.01]}
    c.textAlign='right';c.fillText(left,x-30.3,27);
    c.textAlign='left';c.fillText(right,x+31.7,27);
    c.beginPath();c.arc(x,0,28,0,tau);c.arc(x,0,pupil,0,tau,true);c.fill();
    c.restore();
    return [x*.01,pupil*.01];
  }
  function board(i,t,p,rot,tilt,k,hover){
    const dx=-.24*tilt,dy=.54*tilt;
    const shape=assemblies[i];
    body=shape.mask;perimeter=shape.edges;cells=shape.points;
    if(p<.404){
      if(tilt>.002){
        c.save();c.translate(-.68,1.83);c.shadowBlur=Math.min(44,k*1.18);c.shadowColor='#01032c';c.shadowOffsetY=k*.6;c.fillStyle='#040f726e';c.fill(body);c.restore();
        chassis(dx,dy,2.17,2.53,steel,'#243584');
        chassis(dx,dy,1.46,2.17,sky,'#081346');
        chassis(dx,dy,1.3,1.46,steel,'#a7bbf3');
        chassis(dx,dy,.46,1.3,sky,'#283a89');
      }
      chassis(dx,dy,0,.46,steel,'#314884');
      caps(t,p,dx,dy,k,tilt,ptr.angle*7,ptr.bend*9,hover);
    }
    const colors=i?['#08259f','#2f70f5','#082ca2','#91c8ff']:['#3821b1','#7362fe','#2b199e','#d2beff'];
    const press=(smooth(.005,.042,p)-smooth(.043,.14,p))*.26;
    const drop=tilt*(press-.29-.15*hover);
    rectangle(-7.05,-3.04,14.1,6.08,.32,'#030b42');
    c.translate(0,drop);
    rectangle(-6.965,-2.80,13.91,5.95,.39,'#081554');
    rectangle(-6.958,-2.984,13.906,5.92,.382,grad(1,-3,4,3,[colors[3],colors[1],colors[0],colors[3]]));
    rectangle(-6.879,-2.925,13.749,5.78,.33,grad(-4,-3,4,3,[colors[1],colors[0],colors[2]]));
    rectangle(-6.784,-2.845,13.557,5.589,.294,grad(-6,-3,6,3,[colors[0],colors[1],colors[2]]));
    const gloss=still?0:Math.sin(.88*t+i)*2.9;
    rectangle(-6.784,-2.845,13.557,5.589,.292,grad(-6+gloss,-2,2+gloss,1,['#ffffff00','#ffffff20','#ffffff00']));
    return drop;
  }
  const hovering=[0,0];
  let layout=[],keyLayout=[],stylePick=0,blend=stylePick;
  const paths=$('.paths'),picker=$('.modebar'),switches=$$('.modebar button'),alt=$('.other-demo');
  const entry=window.avEntry;
  const silver=!!entry?.metal;
  const compare=false;
  const pathNav=$$('#links a[href="#services"],#links a[href="#products"],footer a[href="#services"],footer a[href="#products"]');
  const skipLink=$('.skip');
  const links=$('#links'),menuButton=$('#nav .hamb');
  let deckOpen=false,entryStart=null;
  function setDeckOpen(on){
    if(deckOpen===on)return;
    deckOpen=on;
    root.classList.toggle('deck-open',on);
    run=Math.max(1,$('#services').offsetTop);
    dirty=needsFrame=true;
  }
  const homeHash='#top';
  const productHashes=['#products','#convoy','#product-process','#product-examples'];
  const customDemos=new Map([['#order-desk','orderDesk'],['#stock-planning','stockPlan']]);
  const customHashes=['#services','#scope','#work','#process',...customDemos.keys()];
  if(silver){
    // The two routes share one physical surface, one zoom and one set
    // of controls. Each capability opens directly over its own bubble.
    report.hidden=true;
    $('#inside').hidden=true;
    picker.hidden=true;
  }
  function setPath(next){
    const isProduct=next===0;
    route=next;
    const name=isProduct?'saas':'custom';
    if(name===root.dataset.path)return;
    root.dataset.path=name;
    solutionDeck.choose(isProduct);
    setProcess(isProduct);
    go.href=isProduct?'#products':'#services';
    $('#contact h2').innerHTML=isProduct?'See what Trellis<br>could uncover.':'What would you like<br>to work better?';
    $('#contact p').textContent=isProduct?'Discover how Trellis can help your restaurant group protect and improve profitability.':'Tell us about the process, decision or operational challenge you want to improve.';
    const cta=$('#contact .cta');
    cta.textContent=isProduct?'Discuss Trellis':'Start a conversation';
    if(isProduct)cta.dataset.for='2';else cta.removeAttribute('data-for');
    dirty=needsFrame=true;
    if(w)window.dispatchEvent(new Event('resize'));
  }
  // Each category has a real URL. Back returns to the chooser without
  // replaying the terminal. Section links retain the active category.
  function navigate(hash,remember,keyboard=false){
    cancel();
    // Preserve the previous site's product index and approach bookmarks.
    if(hash==='#systems'||hash==='#approach'){
      hash=hash==='#systems'?'#products':'#process';
      if(!remember)history.replaceState({path:hash==='#products'?0:1},'',hash);
    }
    // Old overview links now lead straight to the capabilities in the bubble.
    if(hash==='#trellis'||hash==='#promotion'){
      hash=hash==='#promotion'?'#trellis-profit':'#products';
      if(!remember)history.replaceState({path:0},'',hash);
    }
    const isTrellis=trellisView.isTrellis(hash);
    if(!isTrellis)trellisView.close();
    const next=isTrellis||productHashes.includes(hash)?0:customHashes.includes(hash)?1:
      remember?route:(history.state?.path??route);
    const home=!hash||hash===homeHash;
    const examples=hash==='#work'||hash==='#product-examples';
    const landing=isTrellis||hash==='#convoy'||examples||customDemos.has(hash)||['#products','#scope','#services','#inside'].includes(hash);
    if(panel.open)panel.close();
    const fromHero=!deckOpen&&scrollY<run*.16&&ep<.18;
    entryStart=null;
    const before=route;
    if(remember&&location.hash!==hash){
      history.replaceState({path:route},'');
      history.pushState({path:next,fromProducts:isTrellis&&location.hash==='#products'},'',hash);
    }
    // Clicks and direct links go straight to the deck. Scrolling from
    // the hero traverses the same zoom using the native scroll range.
    setDeckOpen(!home&&(landing||deckOpen||!remember));
    setPath(next);
    if(landing&&deckOpen){
      if(scrollY!==0)window.scrollTo({top:0,behavior:'instant'});
      const play=fromHero&&remember&&!examples&&!isTrellis&&!still&&!keyboard;
      if(play)entryStart=performance.now();
      ep=play?Math.min(ep,.14):1;
      renderPaper(ep,elapsed,true);
      if(isTrellis){rememberInterest(2);trellisView.show(hash)}
      else if(customDemos.has(hash))solutionDeck.openExample(customDemos.get(hash));
      else if(examples)solutionDeck.showExamples();
      else if(keyboard)$('#serviceTitle').focus({preventScroll:true});
      return;
    }
    if(home){
      window.scrollTo({top:0,behavior:'instant'});
      ep=0;render(ep,elapsed,true);
      if(keyboard)buttons[route===0?1:0].focus({preventScroll:true});
      return;
    }
    const merged=hash==='#product-process'||hash==='#principles';
    const target=document.getElementById(merged?'process':hash.slice(1));
    if(!target)return;
    const smooth=remember&&!still&&(deckOpen||scrollY>=run*.95)&&before===next&&Math.abs(target.getBoundingClientRect().top)<innerHeight*2.6;
    target.scrollIntoView({behavior:smooth?'smooth':'instant'});
    if(!smooth){ep=deckOpen?1:still?0:clamp(scrollY/run);render(ep,elapsed,true)}
    if(keyboard){target.tabIndex=-1;target.focus({preventScroll:true})}
  }
  function connectNav(){
    $('.solution-deck').addEventListener('click',e=>{
      const capability=e.target.closest('[data-trellis]');
      if(!capability)return;
      capability.focus({preventScroll:true});
      if(location.hash!=='#products')history.replaceState({path:0},'','#products');
      navigate('#trellis-'+capability.dataset.trellis,true,e.detail===0);
    });
    for(const a of $$('a[href^="#"]')){
      if(a.closest('.report-frame')||a===go)continue;
      a.addEventListener('click',e=>{
        if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return;
        e.preventDefault();
        navigate(a.hash,true,e.detail===0);
      });
    }
    panel.addEventListener('click',e=>{
      const link=e.target.closest('a[data-story]');
      if(!link||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.button!==0)return;
      e.preventDefault();
      navigate(link.hash,true,e.detail===0);
    });
    panel.addEventListener('close',()=>{
      if(customDemos.has(location.hash)&&!panel.open)history.replaceState({path:1},'','#services');
    });
    history.scrollRestoration='manual';
    entry.restoration='manual';
    let restoredURL='';
    const restore=()=>{
      if(entry.active)return;
      restoredURL=location.href;
      navigate(location.hash,false);
    };
    window.addEventListener('popstate',restore);
    window.addEventListener('hashchange',()=>{
      if(restoredURL!==location.href)restore();
      restoredURL='';
    });
    if(location.hash&&!entry.active){
      restore();
      // Do not reset a card the visitor has already opened while loading.
      if(!deckOpen){
        const initial=location.hash;
        window.addEventListener('load',()=>{
          if(initial===location.hash&&!entry.active&&!deckOpen)restore();
        },{once:true});
      }
    }
  }
  function arrange(){
    const bottom=hero.offsetTop+hero.offsetHeight;
    if(small){
      const room=Math.max(120,h-bottom-88);
      const mid=bottom+room*.5;

      

      const cw=Math.min(.608*w,room*.51);
      const xoff=Math.min((w-cw)*.362,.143*w);
      const gap=Math.min(.234*room,Math.max(.395*cw,.17*room));
      layout=[[w*.5-xoff,mid-gap+12,cw],[w*.5+xoff,mid+gap+6,cw*.948]];
      const keySize=Math.min(w*.497,room*.417);
      const offset=Math.min(room*.244,Math.max(room*.192,keySize*.622));
      const half=Math.min(.205*w,.5*w-.657*keySize);
      keyLayout=[[w*.5-half,mid-offset+6,keySize],[w*.5+half,mid+offset+5,keySize*.928]];
    }else{
      const D=Math.min(w*.322,h*.453,Math.max(90,(h-141)*.582));
      const delta=Math.min(.109*w,.342*D);
      const mid=w*.716;
      const v=Math.min(.161*h,.334*D);
      layout=[[mid-delta,h*.504-v,D],[mid+delta,h*.504+v,D*.966]];
      const kd=Math.min(w*.267,h*.414);
      keyLayout=[[w*.58,h*.594,kd],[w*.84,h*.383,kd*.939]];
    }
    if(silver)placeMetal();
    const prompt=silver?(small?'Scroll to explore':'Choose a service or scroll to explore'):still?(small?'Explore':'Explore the example'):small?(compare||entry?'Tap or scroll':'Tap a service or scroll to explore'):'Choose a service or scroll to explore';
    if($('#way').textContent!==prompt)$('#way').textContent=prompt;
  }
  function object(i,t,p,selected,kind,alpha){
    const isKey=kind===1,hover=hovering[i];
    const [cx,cy,size]=isKey?keyLayout[i]:layout[i];
    const out=smooth(.012,.178,p);
    const near=selected?smooth(.002,.266,p):0;

    const base=still?0:Math.sin(t*.89+i*3.14159);
    const sway=still?0:Math.sin(t*.665+i*1.83);
    const opacity=alpha*(selected?1:1-out);
    if(opacity<.001)return;
    const second=selected?smooth(.261,.59,p):0;
    const focus=smooth(.229,.432,p);
    const closeWidth=Math.min(w*.864,h*1.43);
    const gather=selected?1:1-out*(isKey?.48:.992);
    const firstSize=size*(1+hover*.037)*gather;
    let diameter=lerpLog(firstSize*(.82+.18*alpha),closeWidth*(isKey?1.58:1.35),near);
    const a=selected?smooth(.004,.253,p):0;
    const off=1-smooth(.04,.26,p);
    let ax=mix(cx+(sway*.010+ptr.angle*.015*hover)*size,w*.5,a);
    let ay=mix(cy+(base*.024-.017*hover)*size,h*.5,a);
    if(entry?.active){
      const sign=i?1:-1;
      const start=entry.span;
      const travel=entry.arrival;
      ax=mix(w*.5+sign*start*.114,ax,travel);
      ay=mix(entry.center+sign*start*.088,ay,travel);
      diameter=mix(start*.303,diameter,travel);
    }
    if(!selected){ax+=(i?1:-1)*out*size*.66;ay+=(i?1:-1)*out*size*.42*(isKey&&!small?-1:1)}
    const initialRot=isKey?(i?(small?-.285:-.185):.115):0;
    const r=isKey?(initialRot+.021*sway+hover*ptr.angle*.045)*off:0;
    const scaleX=1;
    const scaleY=isKey?1-.129*off:1;
    const sceneUnit=isKey?22:2.3;
    const sizeText=isKey?2.69:(small?.272:.25);
    const fullZoom=Math.hypot(w,h)*4.07/sizeText;
    const k=lerpLog(diameter/sceneUnit,fullZoom,second);
    const originX=isKey&&i?2.35*off:0;
    const centerY=isKey?(i?-1.13:1.52)*off:0;
    const [letter,pupil]=isKey?lettering(i,false):[serviceWords[i].x,.188];
    const ox=letter*sizeText;
    const oy=isKey?1.235:sizeText*.56;
    const fx=mix(originX,ox,focus),fy=mix(centerY,oy,focus);
    c.save();
    c.globalAlpha=opacity;
    c.translate(ax,ay);c.rotate(r);c.scale(k*scaleX,k*scaleY);c.translate(-fx,-fy);
    let down=0;
    if(isKey){
      down=board(i,t,p,r,off,k,hover);
    }else{
      const centerX=ax-fx*k,centerY=ay-fy*k;
      bodies.push({i,x:centerX,y:centerY,d:k*sceneUnit,hover,opacity,tx:centerX,ty:centerY+oy*k,scale:k*sizeText/1000});
    }
    if(isKey){c.translate(0,oy);c.scale(sizeText/100,sizeText/100);lettering(i,true,'#fff')}
    c.restore();
    if(kind===stylePick&&p<.16){
      const el=buttons[i],sz=size*(isKey?1.08:1),height=sz*(isKey?1.23:.91);
      Object.assign(el.style,{left:(ax-sz*.5)+'px',top:(ay-height*.5)+'px',width:sz+'px',height:height+'px',borderRadius:isKey?'12%':'50%'});
    }
    if(selected){
      const dx=(ox-fx)*k*scaleX,dy=(oy+down-fy)*k*scaleY;
      return [ax+dx*Math.cos(r)-dy*Math.sin(r),ay+dx*Math.sin(r)+dy*Math.cos(r),pupil*k*sizeText+1];
    }
  }
  // Register each callout with its wedge in the original brand artwork.
  let device;
  function placeMetal(){
    letterPositions=[labelMetrics(0),labelMetrics(1)];
    const mid=small?h*.506:h*.514;
    const scale=small?Math.min(.947*w,.548*h):Math.min(w*.535,h*.87);
    const font=(small?Math.min(w*.055,h*.035):Math.min(.0295*w,h*.046))*(entry.arcade?.935:1);
    const nodeWidth=font*4.68,nodeHeight=font*2.4;
    const gap=small?Math.min(w*.273,w*.5-nodeWidth*.5-w*.054):w*.317;
    device={mid,scale,font,nodeWidth,nodeHeight};
    for(const tile of $$('.wedge')){
      Object.assign(tile.style,{left:w*.5-scale*.5+'px',top:mid-scale*.408+'px',width:scale+'px',height:scale*.816+'px'});
    }
    for(let i=0;i<2;i++){
      const side=i?1:-1;
      const x=w*.5+side*gap,y=mid+side*(small?.287*scale+.81*font:.1*scale);
      layout[i]=[x,y,nodeWidth];
      Object.assign(buttons[i].style,{left:(x-nodeWidth*.5)+'px',top:(y-nodeHeight*.5)+'px',width:nodeWidth+'px',height:nodeHeight+'px',borderRadius:'8px'});
    }
  }
  function selectMetal(t,p){
    const state=entry.active?entry.arrival:1;
    const appear=smooth(.11,.94,state);
    const {scale,mid,font,nodeWidth}=device;
    const lift=still?0:Math.sin(t*.94)*scale*.009;
    const x=w*.5;
    const m=hovering[1]-hovering[0];
    const y=mix(entry.center,mid+lift,state);
    const span=mix(entry.span,scale,state);
    const vanish=1-smooth(.003,.17,p);
    const side=route===0?1:0;
    const own=buttons.map((b,i)=>Math.max(hovering[i],b.matches(':focus-visible')?1:0));
    if(p<.17){
      c.save();
      c.translate(x,y);
      c.rotate((still?0:m*.014)*state);
      const ratio=1-.089*(1-vanish)+.018*Math.abs(m);
      c.scale(ratio,ratio);
      c.save();
      c.scale(1,.075);
      const shadow=c.createRadialGradient(0,span*3.993,0,0,span*3.993,span*.25);
      shadow.addColorStop(0,'#26307715');shadow.addColorStop(1,'#19279a00');
      c.fillStyle=shadow;c.fillRect(-span*.31,span*3.71,span*.62,span*.58);
      c.restore();
      entry.mount(c,0,0,span,t,smooth(.01,.91,state),m+(entry.pointer||0)*.72);
      entry.paintMark(c,0,0,span);
      // This is the first artwork on the freshly cleared canvas. Fade the
      // entire mark together before adding type, dots or the aperture.
      if(vanish<1){
        c.globalCompositeOperation='destination-in';
        c.globalAlpha=vanish;
        c.fillStyle='#fff';c.fillRect(-span,-span,2*span,2*span);
      }
      c.restore();
    }
    let hole;
    for(let i=0;i<2;i++){
      const [lx,ly]=layout[i],dir=i?1:-1;
      const hover=own[i],active=i===side;
      const opacity=appear*(active?1:vanish);
      const begin=font*(1+hover*.038);
      const metrics=letterPositions[i];
      const radius=active?mix(begin*.187,Math.min(w,h)*.187,smooth(.006,.476,p)**2):begin*.187;
      const k=radius/.187/100;
      const glide=active?smooth(0,.34,p):0;
      const ox=mix(lx+dir*font*.55*(1-appear)+metrics.x*begin/100,x,glide);
      const oy=mix(ly+metrics.y*begin/100,h*.5,glide);
      // Both digital alphabets have a smaller, squarer o than the text face.
      // Match the silver to that opening only during the crossfade.
      const ring=smooth(.184,.317,p);
      if(active)hole=[ox,oy,radius*mix(entry.arcade?.76:.91,1,ring)];
      if(opacity<.001)continue;
      if(p<.17){
        const tx=x+dir*span*(i?.151:.127),ty=y+dir*span*(i?.071:.142);
        const ex=lx-dir*font*2.69,ey=ly;
        const bend=small?ex-dir*font*.33:tx+(ex-tx)*.51;
        const end=mix(tx,ex,appear);
        const tint=hover>.1?'#19279a':'#78809c';
        c.save();c.globalAlpha=appear*vanish;
        c.beginPath();c.moveTo(tx,ty);
        if(small){
          c.lineTo(ex,ty);c.lineTo(ex,ly);
        }else{
          c.lineTo(bend,ty);c.lineTo(bend+(ex-tx)*.14,ey);c.lineTo(end,ey);
        }
        c.lineWidth=1+hover*.48;c.strokeStyle=tint;c.stroke();
        dot(tx,ty,small?5:6,'#fff');
        dot(tx,ty,(small?3:3.6)+hover*1.2,'#19279a');
        dot(ex,ey,small?2.1:2.4,tint);
        if(!still){
          const u=(.26*t+i*.51)%1;
          const glide=ease(u);
          const dx=small?ex:mix(tx,ex,glide);
          const dy=small?mix(ty,ey,glide):mix(ty,ey,clamp((glide-.51)/.14));
          c.globalAlpha*=Math.sin(PI*u);
          dot(dx,dy,2.65+hover,'#19279a');
          dot(dx-.55,dy-.55,1,'#fff');
        }
        c.restore();
      }
      if(ring<1){
        c.save();
        c.translate(ox,oy);c.scale(k,k);c.translate(-metrics.x,-metrics.y);
        c.globalAlpha=opacity*(1-ring);
        c.font=typeface;c.letterSpacing='0px';c.textAlign='center';
        c.fillStyle=hover>.1||(active&&p>.03)?'#19279a':'#0d0d14';
        if(!entry.arcade){
          c.lineJoin='round';c.lineWidth=1.2;c.strokeStyle=c.fillStyle;
          c.strokeText(metrics.top,0,-20);
          c.strokeText(metrics.word,0,82);
        }
        c.fillText(metrics.top,0,-20);
        c.fillText(metrics.word,0,82);
        c.restore();
      }
    }
    return hole;
  }

  function pointer(t,p){
    if(silver)return selectMetal(t,p);
    const pick=route===0?1:0;
    if(p>.15)blend=stylePick;
    let hole;
    bodies.length=0;
    if(blend<1){
      for(const i of [1-pick,pick]){
        const a=object(i,t,p,i===pick,0,1-blend);
        if(a)hole=a;
      }
      if(p<.268)light(bodies,t,p,w,h,small,still,(1-blend)*(1-smooth(.132,.268,p)));

      c.save();c.globalAlpha=1-blend;
      paintLiquid(c,bodies,t,p,ptr,w,h,still,small);
      c.restore();
      for(const v of bodies){
        c.save();c.globalAlpha=v.opacity*(entry?.active?smooth(.58,.99,entry.arrival):1);
        c.translate(v.tx,v.ty);c.scale(v.scale,v.scale);
        c.fillStyle=c.strokeStyle='#0c1c79';
        const letters=serviceWords[v.i].path;
        c.lineWidth=small?12:7;c.lineJoin='round';
        c.fill(letters);c.stroke(letters);c.restore();
      }
    }
    if(blend>0){
      for(const i of [1-pick,pick]){
        const a=object(i,t,p,i===pick,1,blend);
        if(a)hole=a;
      }
    }
    return hole||[w/2,h/2,0];
  }
  const polar=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
  function typeRing(str,r,angle,sz,col){
    const da=sz*.65/r;
    c.save();c.fillStyle=col;c.font="500 48px monospace";c.textAlign='center';
    c.rotate(angle+PI/2-str.length*da/2);
    for(let i=0;i<str.length;i++){
      if(str[i]!==' '){c.save();c.translate(0,-r);c.scale(sz/48,sz/48);c.fillText(str[i],0,0);c.restore()}
      c.rotate(da);
    }
    c.restore();
  }
  // The type seen through the key is made from the same account rows as the report.
  function ledgers(p,t,r){
    const advance=smooth(.315,.669,p);
    const peak=Math.hypot(w,h)*.68;
    const base=Math.min(r,peak);
    for(let k=10;k>=0;k--){
      const factor=Math.pow(1.326,advance*9.4-k);
      const orbit=.349*base*factor;
      if(orbit>peak*1.2||orbit<9||orbit>r*1.25)continue;
      const j=k%4,clr=colors[j];
      c.save();
      c.globalAlpha*=.96*smooth(9,52,orbit)*(1-smooth(.503,.663,p));
      const anchor=4.32+k*.6+(k%2?1:-1)*(advance*.74+t*.053);
      const depth=orbit*.221;
      const shade=grad(-orbit,orbit*.5,orbit,-orbit,[clr+'44','#01082122',clr+'21','#031160ee',clr+'55']);
      arc(orbit,0,tau,depth,shade);
      arc(orbit-depth*.49,0,tau,Math.max(.6,orbit*.0016),clr+'ac');
      arc(orbit+depth*.49,0,tau,Math.max(.5,orbit*.002),clr+'ac');
      const count=80;
      c.beginPath();
      for(let i=0;i<count;i++){
        const a=anchor+i*tau/count;
        c.moveTo(...polar(orbit*.89,a));c.lineTo(...polar(orbit*(i%5?.919:.95),a));
      }
      c.lineWidth=Math.max(.64,orbit*.002);c.strokeStyle=clr;c.stroke();
      if(orbit>52){
        const str=labels[j].toUpperCase()+'   /   SAR '+fmt(target[j]);
        for(let i=0;i<4;i++)typeRing(str,orbit*1.006,anchor+PI*i/2,orbit*.071,i%2?clr:'#fafbff');
      }
      c.restore();
    }
  }
  function drawGauge(t,p,r){
    if(r<4)return;
    const gross=readings[0],net=readings.reduce((a,v)=>a-v);
    const amounts=[readings[1],readings[2],readings[3],net];
    const keys=[colors[1],colors[2],colors[3],colors[0]];
    const sectionAngle=amounts.map(v=>(v/gross)*tau);
    const start=-PI*.71+smooth(.45,.665,p)*.94+smooth(.797,.985,p)*1.7;
    c.save();
    const rings=[
      [.987,.0027,'#b8d8ff80'],[.963,.0022,'#85b6ff66'],[.875,.0018,'#84b3ff77'],
      [.831,.015,'#7d8fff33'],[.583,.0019,'#bdd6ff99'],[.509,.002,'#86b1ff52'],
      [.487,.006,'#6798ff50'],[.452,.0018,'#99afff44']
    ];
    for(const [size,weight,color] of rings)arc(size*r,0,tau,Math.max(.55,r*weight),color);
    c.beginPath();
    for(let i=0;i<240;i++){
      const a=(i/240)*tau;
      c.moveTo(...polar(r*.959,a));c.lineTo(...polar(r*(i%12?.944:.909),a));
    }
    c.strokeStyle='#bbdaff9e';c.lineWidth=Math.max(.6,.003*r);c.stroke();
    const light=t*.395;
    let a=start;
    for(let i=0;i<4;i++){
      const value=sectionAngle[i],col=keys[i];
      const steps=Math.max(3,Math.round(value*65));
      arc(.861*r,a+.009,a+value-.009,r*.017,col);
      arc(.599*r,a+.01,a+value-.01,r*.011,col+'a2');
      const paint=grad(-r*.66,-r*.68,r*.61,r*.73,[col+'99',col,'#ffffff',col+'94',col]);
      c.beginPath();
      for(let j=0;j<steps;j++){
        const angle=a+.012+(value-.024)*(j+.5)/steps;
        const pulse=.5+.5*Math.sin(light*1.9-angle*3+i);
        const shape=.5+.5*Math.cos(9*angle+light+i);
        const length=(.11+.069*pulse+.056*shape+.019*Math.sin(39*angle+light))*(j%4===0?1:.93);
        c.moveTo(...polar(r*.827,angle));c.lineTo(...polar(r*(.84-length),angle));
      }
      c.strokeStyle=paint;c.lineWidth=r*.0069;c.stroke();
      dot(...polar(r*.987,a),r*.009,col);
      a+=value;
    }
    c.strokeStyle='#bbceffa0';c.lineWidth=Math.max(.6,.003*r);c.beginPath();
    for(let i=0;i<120;i++){
      const angle=i*tau/120;
      c.moveTo(...polar(r*.515,angle));c.lineTo(...polar(r*(i%5===0?.551:.533),angle));
    }
    c.stroke();
    for(let i=0;i<5;i++){
      const a=t*.13+i*tau/5;
      arc(.571*r,a,a+.29,.004*r,'#dbf4ffb3');
    }
    if(r>230&&p<.93){
      c.save();c.globalAlpha*=smooth(230,268,r)*(1-smooth(.814,.922,p));
      typeRing('SALES   /   SAR '+fmt(readings[0]),r*.895,-PI/2,r*.037,colors[0]);
      c.restore();
    }
    c.restore();
  }
  // A section of the Trellis lattice seen along its axis. The four rails surrounding
  // each opening are the four strokes of the product mark at successive depths.
  function weave(p,t,hole){
    const travel=smooth(.305,.671,p),span=Math.hypot(w,h);
    const end=1-smooth(.537,.655,p);
    const scale=Math.min(hole,span*.67);
    const offer=[5,10,20][selected[0]];
    const rails=['100 MEALS','PRICE SAR 60',offer+'% OFF','NOW SAR '+(60-offer*.6),'COST SAR 36','MARGIN SAR '+(24-offer*.6)];
    for(let k=12;k>=0;k--){
      const u=Math.pow(1.43,travel*8.5-k);
      const r=.51*scale*u;
      if(r<4||r>span*.9)continue;
      c.save();
      c.globalAlpha*=end*smooth(4,43,r);
      const turn=-.36+k*.188+travel*.62+t*.042;
      c.rotate(turn);
      const length=Math.min(3.8*r,span);
      const dark=grad(-r*.36,0,0,r*1.15,['#033b50','#087778','#0c3540']);
      const face=grad(-r*1.2,-r,r*1.72,r,['#195878','#39ac9e','#c4ffed','#5ad3d9','#216778']);
      const top=grad(-r,-r,r,r,['#b3fff4','#dafff8','#599ba3','#79ffe0','#c0f3ff']);
      for(let j=0;j<4;j++){
        c.save();c.rotate(j*PI/2);
        const path=new Path2D();
        path.moveTo(-length,-r);
        path.lineTo(-r*1.48,-r);
        path.bezierCurveTo(-r*1.04,-r,-r*1.02,-r*1.075,-r*.75,-r*1.065);
        path.lineTo(length,-r*1.065);
        function stripe(offset,width,color){
          c.save();c.translate(0,r*offset);c.lineWidth=Math.max(.48,width*r);
          c.strokeStyle=color;c.stroke(path);c.restore();
        }
        stripe(.11,.228,dark);stripe(.182,.008,'#48b7b5');
        stripe(.055,.182,'#256878');stripe(.018,.18,face);
        stripe(-.061,.014,top);stripe(.094,.01,'#89ffea');
        for(let j=0;j<4;j++)stripe(-.045+.036*j,.008,'#082e4c4a');
        c.save();c.setLineDash([r*.37,r*2.15]);
        c.lineDashOffset=-r*((t*.7+j*.39+k*.311)%2.52);
        stripe(.015,.025,'#e6fffa');c.restore();
        // Engrave the price calculation into the nearest horizontal rail.
        if(r>91 && Math.cos(turn+j*PI/2)>.70710678){
          c.save();
          c.globalAlpha*=smooth(91,156,r);
          c.translate(0,-r*1.047);
          c.scale(r*.0016,r*.0016);
          c.font='600 54px monospace';c.textAlign='center';c.textBaseline='middle';
          const label=rails[k%rails.length];
          const width=c.measureText(label).width+51;
          rectangle(-width/2,-42,width,84,12,'#043945');
          c.fillStyle='#defff3';c.fillText(label,0,2);c.restore();
        }else if(r>59){
          const pos=(t*.37+k*.713+j*.456)%2-1;
          rectangle((pos-.046)*r,-r*1.139,r*.093,r*.147,r*.022,'#fbffffd6');
        }
        c.restore();
      }
      c.restore();
    }
  }
  // Three live lines carry the order, goods receipt and supplier invoice.
  function circuits(p,t,hole){
    const travel=smooth(.301,.663,p),span=Math.hypot(w,h);
    const base=Math.min(hole,span*.68);
    const names=['ORDER','RECEIPT','INVOICE'];
    const ink=['#9ed0ff','#8fffe6','#efb3ff'];
    for(let k=16;k>=0;k--){
      const r=.46*base*Math.pow(1.31,travel*11.9-k);
      if(r<4||r>span*1.1)continue;
      const j=k%3,glint=ink[j];
      c.save();
      c.globalAlpha*=smooth(5,46,r)*(1-smooth(.539,.659,p));
      c.rotate(-.56+Math.sin(k*.54+t*.14)*.254+travel*1.06);
      const path=new Path2D();
      const side=r*.92;
      path.roundRect(-side,-side,2*side,2*side,r*.34);
      c.strokeStyle='#070b34';c.lineWidth=r*.18;c.stroke(path);
      c.strokeStyle=grad(-side,side,side,-side,['#695fe1','#141c69','#656ed2','#3e307c','#233776']);c.lineWidth=.137*r;c.stroke(path);
      for(let m=0;m<3;m++){
        const v=(.856+m*.063)*r;
        const line=new Path2D();line.roundRect(-v,-v,2*v,2*v,.328*r);
        c.lineWidth=Math.max(.55,r*.008);c.strokeStyle=ink[m]+'9e';c.stroke(line);
        c.save();c.setLineDash([r*.21,r*1.61]);c.lineDashOffset=-((.71*t+.5*m+.211*k)%1.82)*r;
        c.lineWidth=Math.max(1,r*.025);c.strokeStyle=ink[m];c.stroke(line);c.restore();
      }
      for(let m=0;m<4;m++){
        c.rotate(PI/2);
        const x=(m%2?.55:-.55)*r;
        dot(x,-side,.058*r,'#20255e');dot(x,-side,.041*r,glint);dot(x,-side,.018*r,'#fff');
        if(m%2===0&&r>74){
          rectangle(-r*.318,-side-r*.08,r*.636,r*.16,r*.03,'#090e37');
          c.save();c.translate(0,-side);c.scale(r/590,r/590);
          c.font='500 39px monospace';c.textAlign='center';c.textBaseline='middle';c.fillStyle=glint;
          c.fillText(names[j]+'  '+(j===1?goal:120),0,0);c.restore();
        }
      }
      c.restore();
    }
  }
  function orders(t,p,r){
    const turns=smooth(.47,.677,p)+smooth(.79,.995,p);
    c.save();c.rotate(turns*.76-.76);
    arc(.964*r,0,tau,1,'#89e7d869');
    arc(.828*r,0,tau,r*.243,'#12384485');
    arc(.608*r,0,tau,r*.008,'#42abac');
    arc(.491*r,0,tau,1,'#b2f9ed63');
    const start=-PI/2;
    // One spoke per order. The first 100 form the current baseline.
    for(let i=0;i<200;i++){
      const a=start+i*tau/200;
      const active=i<Math.round(meter);
      const col=i<100?'#6ceacd':'#afc4ff';
      const pulse=Math.pow(.5+.5*Math.cos(a-t*.78),10);
      const low=r*(.715-.044*pulse-.019*Math.cos(a*8+t*.92));
      const hi=r*(.925+.015*Math.cos(a*8+t*.92));
      c.beginPath();c.moveTo(...polar(low,a));c.lineTo(...polar(hi,a));
      c.strokeStyle=active?col:'#375b75';c.lineWidth=active?r*.017:r*.008;c.stroke();
      if(active){
        c.beginPath();c.moveTo(...polar(hi-.033*r,a));c.lineTo(...polar(hi,a));
        c.strokeStyle=i<100?'#dbfff1':'#e2efff';c.lineWidth=.011*r;c.stroke();
      }
    }
    arc(.66*r,start,start+PI,.019*r,'#6ceacd');
    arc(.66*r,start+PI,start+tau*meter/200,.019*r,'#afc4ff');
    const a=start+tau*meter/200;
    dot(...polar(.966*r,a),r*.025,'#d4edff');dot(...polar(.966*r,a),r*.012,'#1e3c79');
    if(r>220){
      typeRing('100 ORDERS',.55*r,-.05,.049*r,'#bfffe9');
      typeRing('+'+Math.round(meter-100)+' EXTRA',.55*r,PI,.049*r,'#cbd6ff');
    }
    c.restore();
  }
  function matching(t,p,r){
    const sizes=[1,meter/120,1];
    const hues=['#93bbff','#6cf4cd','#d1b0ff'];
    c.save();c.rotate(-.78*(1-smooth(.5,.68,p))+smooth(.78,.996,p));
    arc(r*.47,0,tau,1,'#c6caff55');
    arc(r*.987,0,tau,1,'#7771cb89');
    for(let k=0;k<3;k++){
      const a=-PI*.5,rr=r*(.91-.151*k),end=a+tau*sizes[k];
      const g=grad(-rr,rr,rr,-rr,[hues[k],'#f2faff',hues[k]+'ae',hues[k]]);
      arc(rr,a,a+tau,.085*r,'#39366a');
      arc(rr,a,end,.083*r,g);
      if(sizes[k]<.999)arc(rr,end,a+tau,.05*r,'#ffad73');
      for(let j=0;j<120;j++){
        const angle=a+j*tau/120;
        c.beginPath();c.moveTo(...polar(rr-.043*r,angle));c.lineTo(...polar(rr+.044*r,angle));
        c.strokeStyle='#161035';c.lineWidth=r*(j%10===0?.014:.006);c.stroke();
      }
      dot(...polar(rr,end),.028*r,'#1a1748');dot(...polar(rr,end),.015*r,'#fff');
      const head=(t*.45+k*1.87)%tau;
      arc(rr+.059*r,head,head+.51,.009*r,hues[k]);
    }
    c.restore();
  }
  // Counter of the embedded Poppins 'o', relative to its optical centre.
  const openingO=new Path2D('M184 -1Q184 -67 158 -113Q132 -159 90 -181.5Q48 -204 -1 -204Q-51 -204 -92.5 -181.5Q-134 -159 -159 -113Q-184 -67 -184 -1Q-184 66 -159.5 112Q-135 158 -94 180.5Q-53 203 -4 203Q45 203 88 180Q131 157 157.5 111Q184 65 184 -1Z');
  function world(p,t,windowCircle,quiet=false){
    const [ix,iy,hole]=windowCircle;
    const drift=smooth(.515,.674,p), leave=smooth(.789,.996,p);
    const x=mix(mix(ix,rx,drift),w*.5,smooth(.787,.948,p));
    const y=mix(mix(iy,ry,drift),h*.5,smooth(.787,.948,p));
    const basicR=lerpLog(radius*.056,radius,smooth(.386,.682,p));
    const r=lerpLog(basicR,Math.hypot(w,h)*1.64,leave);
    c.save();
    if(silver&&(quiet||p>=.54)){
      // Keep the immersive tunnel within the metal bezel as the surrounding
      // page returns to paper. The dial still fills the screen on exit.
      const enter=quiet?1:smooth(.54,.665,p);
      const rad=mix(Math.hypot(w,h)*1.14,r*1.055,enter);
      const edge=grad(-rad,-rad,rad*.82,rad,['#848daf','#fcfdff','#15234a','#b7cbfe','#ffffff','#6a729c','#19279a','#b0bddd','#fafdff','#172043']);
      c.save();c.translate(x,y);
      c.shadowColor='#10234436';c.shadowBlur=Math.min(60,rad*.21);c.shadowOffsetY=rad*.045;
      c.beginPath();c.arc(0,0,rad*1.032,0,tau);c.fillStyle=edge;c.fill();c.restore();
      c.beginPath();c.arc(x,y,rad,0,tau);c.clip();
    }
    if(!quiet&&p<.59){
      if(stylePick===0){
        c.translate(ix,iy);
        c.scale(hole/188,hole/188);
        c.clip(openingO);
        c.setTransform(dpr,0,0,dpr,0,0);
      }else{
        c.beginPath();c.arc(ix,iy,hole,0,tau);c.clip();
      }
    }
    if(!quiet)c.globalAlpha*=smooth(.24,.32,p);
    c.translate(x,y);
    const factor=Math.max(Math.min(hole,Math.hypot(w,h)*.71),8);
    const bg=c.createRadialGradient(0,0,0,0,0,Math.max(factor,r));
    const paints=[['#061e2b','#0f3a4d','#071633','#080d20'],['#18163c','#291951','#110e33','#090b1b'],['#080c1f','#101943','#07102f','#090b1b']][route];
    paints.forEach((v,i)=>bg.addColorStop([0,.21,.59,1][i],v));
    c.fillStyle=bg;c.fillRect(-x-1,-y-1,w+2,h+2);
    if(p<.662)[weave,circuits,ledgers][route](p,t,hole);
    const fade=smooth(.494,.612,p);
    if(fade>0){
      c.globalAlpha=fade;
      const base=c.createRadialGradient(0,0,0,0,0,r*1.24);
      base.addColorStop(0,'#0d0d14');base.addColorStop(.35,'#0d0d14');base.addColorStop(.54,['#137776b0','#3a2b92ba','#253da1b0'][route]);base.addColorStop(.69,'#102368a0');base.addColorStop(1,'#07113400');
      dot(0,0,r*1.24,base);[orders,matching,drawGauge][route](t,p,r);
    }
    c.restore();
    return [x,y,r];
  }
  const reducedCanvas=document.createElement('canvas');
  // In reduced motion the two views sit one after the other in normal flow.
  function arrangeMode(){
    if(silver)return;
    if(still){
      reducedCanvas.setAttribute('aria-hidden','true');
      reducedCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:-1';
      report.prepend(reducedCanvas);
    }else reducedCanvas.remove();
  }
  // The aperture is the first lower-case o in the second line. Its
  // position is measured in the same font used for drawing both labels.
  const typeface=entry?.pixelFont(100)||'470 100px Geist, system-ui, sans-serif';
  function labelMetrics(i){
    const top=i?'SaaS':'Custom',word=i?'Products':'Solutions',prefix=i?'Pr':'S';
    c.save();c.font=typeface;c.letterSpacing='0px';
    c.textAlign='left';
    const o=c.measureText('o'),text=c.measureText(word);
    const x=c.measureText(prefix).width+(o.actualBoundingBoxRight-o.actualBoundingBoxLeft)/2-text.width/2;
    const y=82+(o.actualBoundingBoxDescent-o.actualBoundingBoxAscent)/2;
    c.restore();
    return {top,word,x,y};
  }
  let letterPositions;
  function renderPaper(p,t,force){
    const showing=still||p>.184;
    const active=deckOpen||(still?scrollY>run*.65:p>.74);
    const washout=.32;
    if(force||p!==prev||still){
      const fade=smooth(.005,.15,p);
      hero.style.opacity=1-fade;
      setActive(hero,fade<.85);
      paths.hidden=p>.16;
      setActive(paths,fade<.98);
      entry.replay.hidden=p>.02;
      canvas.style.visibility=p<washout?'visible':'hidden';
      canvas.parentNode.classList.toggle('in-flight',showing&&!still&&p<washout);
      root.classList.toggle('in-path',active);
      // The logo is the chooser until the two bubbles take its place.
      const offerSwitch=active&&(still||p>=.74);
      if(!offerSwitch&&header.classList.contains('expanded'))menu(false);
      setActive(links,offerSwitch);
      setActive(menuButton,offerSwitch);
      const skipTarget=active?(route===0?'#product-examples':'#work'):homeHash;
      if(skipLink.hash!==skipTarget){
        skipLink.href=skipTarget;
        skipLink.textContent=active?'Skip to examples':'Skip to categories';
      }
      if(active&&p>=.9&&!still)ptr.aim=-1;
      for(const link of pathNav){
        if(active&&link.hash===(route===0?'#products':'#services'))link.setAttribute('aria-current','page');
        else link.removeAttribute('aria-current');
      }
      content.style.visibility=showing?'visible':'hidden';
      setActive(content,still||p>=.841);
      if(showing){
        content.style.setProperty('--words',still?1:smooth(.675,.845,p).toFixed(4));
        content.style.setProperty('--cue-in',still?1:smooth(.867,.985,p).toFixed(4));
      }
    }
    if(prev<washout||p<washout||force){
      c.setTransform(dpr,0,0,dpr,0,0);
      c.clearRect(0,0,w,h);
    }
    const hole=p<.477?selectMetal(t,p):null;
    entry.drops=null;
    if(showing){
      const [x,y,r]=hole||[w*.5,h*.5,Math.min(w,h)*.187];
      entry.drops={x,y,r,p:still?1:p,alpha:still?1:smooth(.184,.317,p)};
    }
    prev=p;needsFrame=false;
  }
  function render(p,t,force){
    if(silver)return renderPaper(p,t,force);
    const fade=smooth(.014,.159,p),present=smooth(.566,.677,p)*(1-smooth(.778,.866,p));
    if(entry)entry.replay.hidden=p>.01;
    if(force||p!==prev){
      hero.style.opacity=1-fade;
      hero.style.translate=small?'0 '+(-fade*45)+'px':(-fade*55)+'px 0';
      setActive(hero,fade<.8);
      paths.hidden=p>.16;
      picker.hidden=!compare||p>.16;
      picker.style.opacity=1-fade;
      setActive(picker,fade<.7);
      setActive(paths,fade<.92);
      report.style.opacity=still?1:present;
      report.style.visibility=still||present>.001?'visible':'hidden';
      story.style.translate=still?'none':small?'0 '+(1-present)*16+'px':(-30*(1-present))+'px 0';
      setActive(report,still||present>.33);
      canvas.style.visibility=p<.988?'visible':'hidden';
    }
    if(blend===1||p>=.268)light.hide();
    if(blend===1||p>=.403)paintLiquid.hide();
    c.setTransform(dpr,0,0,dpr,0,0);
    c.clearRect(0,0,w,h);
    const hole=p<.59?pointer(t,p):[w*.5,h*.5,Math.hypot(w,h)*.71];
    if(still){
      total.style.opacity=1;total.style.transform="translate(-50%,-50%)";
      const cut=document.createElement("canvas");cut.width=canvas.width;cut.height=canvas.height;cut.getContext("2d").drawImage(canvas,0,0);
      world(.703,0,[w*.5,h*.5,Math.hypot(w,h)*.71],true);
      reducedCanvas.width=canvas.width;reducedCanvas.height=canvas.height;
      reducedCanvas.getContext('2d').drawImage(canvas,0,0);
      c.clearRect(0,0,w,h);c.drawImage(cut,0,0,w,h);
    }else if(p>.24 && p<.988){
      const [x,y,r]=world(p,t,hole);
      const opacity=smooth(.555,.665,p)*(1-smooth(.778,.85,p));
      total.style.opacity=opacity;
      total.style.transform='translate(-50%,-50%) translate('+(x-rx)+'px,'+(y-ry)+'px) scale('+clamp(r/radius,.15,2)+')';
      if(p>.814){
        const expansion=silver?.88+.12*smooth(.817,.961,p):Math.min(1,.859*r/Math.hypot(w,h));
        content.style.transform='translate3d('+(x-w*expansion*.5)+'px,'+(y-h*expansion*.5)+'px,0) scale('+expansion+')';
        const aperture=silver?Math.hypot(w,h)*.59*smooth(.82,.973,p)**1.6:r*.448/expansion;
        content.style.clipPath='circle('+aperture+'px at 50% '+(h/2)+'px)';
      }
    }else if(still){
      total.style.transform=total.style.opacity='';
    }
    const services=still||p>.817;
    if(still||p>=.983)content.style.transform=content.style.clipPath='';
    content.style.visibility=services?'visible':'hidden';
    content.style.opacity=still?1:smooth(.82,.896,p);
    setActive(content,still||p>.934);
    prev=p;needsFrame=false;
  }
  function mode(){
    if(still){blend=stylePick;meter=goal;readings=target.slice()}
    arrangeMode();measure();
    ep=deckOpen?1:still?0:clamp(scrollY/run);
    ptr.aim=-1;ptr.bend=ptr.angle=0;hovering.fill(0);
    $$('.drag-dot').forEach(el=>el.hidden=still);
    render(ep,0,true);
  }
  let jumpId,lastTime=-9;
  function pickView(n,save){
    ptr.aim=-1;
    stylePick=n;
    if(still)blend=n;
    switches.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
    if(save){
      const u=new URL(location.href);u.searchParams.set('view',switches[n].dataset.view);
      history.replaceState(null,'',u);
    }
    needsFrame=dirty=true;
  }
  switches.forEach((b,i)=>b.onclick=()=>pickView(i,true));
  buttons.forEach((b,i)=>{
    b.onpointerdown=b.onpointermove=e=>{
      if(still)return;
      ptr.aim=i;
      const [x,y,d]=(stylePick?keyLayout:layout)[i];
      ptr.angle=clamp((e.clientX-x)*2/d,-1,1);
      ptr.bend=clamp((e.clientY-y)*2/d,-1,1);
    };
    b.onpointercancel=b.onpointerleave=()=>ptr.aim=-1;
    const aim=()=>{if(ep<.018&&(route===0)!==(i===1))chooseRoute(i===0?1:0)};
    b.addEventListener('touchstart',aim,{passive:true});
    b.addEventListener('wheel',aim,{passive:true});
    b.onclick=e=>{
      if(ep>.15)return;
      if(silver)return navigate(i===0?'#services':'#products',true,e.detail===0);
      blend=stylePick;chooseRoute(i===0?1:0);
      jumpTo(.703,e.detail===0);
    };
  });
  if(silver){
    const wedges=$$('.wedge');
    for(let i=0;i<2;i++){
      const b=buttons[i],tile=wedges[i];
      tile.onpointermove=e=>{ptr.aim=i;ptr.angle=0;ptr.bend=clamp((e.clientY-device.mid)/device.scale,-1,1)};
      tile.onpointerleave=()=>ptr.aim=-1;
      tile.addEventListener('wheel',()=>{if(ep<.018)chooseRoute(i===0?1:0)},{passive:true});
      tile.addEventListener('touchstart',()=>{if(ep<.018)chooseRoute(i===0?1:0)},{passive:true});
      tile.onclick=()=>{if(ep<=.15)navigate(i===0?'#services':'#products',true)};
    }
  }
  $('.return').onclick=e=>jumpTo(0,e.detail===0);
  alt.onclick=e=>{
    const next=route===1?2:1;
    if(still){chooseRoute(next);render(0,0,true);return}
    jumpTo(.308,false,()=>{chooseRoute(next);jumpTo(.703,false)});
  };
  pickView(stylePick,false);
  chooseRoute(silver&&productHashes.includes(location.hash)?0:1);
  applyDiscount();
  function cancel(){cancelAnimationFrame(jumpId)}
  function jumpTo(stop,keyboard,complete){
    cancel();
    const offset=still?(stop===1?run:stop===0?0:h):stop*run;
    function land(){
      window.scrollTo({top:offset,behavior:'instant'});
      ep=still?0:stop;needsFrame=dirty=true;
      render(ep,still?0:elapsed,true);
      if(keyboard)(stop===1?content.querySelector('h2'):stop===0?buttons[route===0?1:0]:$('#compareHeading')).focus({preventScroll:true});
      if(complete)complete();
    }
    if(still)return land();
    const from=scrollY,start=performance.now();
    const duration=(silver?2220:stop===0?1510:stop===.308?1160:stop===.703&&from>run*.22?1650:stop===1?1280:3140)*clamp(Math.abs(offset-from)/(run*.19),.31,1);
    function step(now){
      const n=clamp((now-start)/duration);
      if(n===1){land();return}
      window.scrollTo({top:mix(from,offset,ease(n)),behavior:'instant'});
      jumpId=requestAnimationFrame(step);
    }
    jumpId=requestAnimationFrame(step);
  }
  // A stray tap is not a request to pause between two inert states.
  for(const type of ['wheel','touchmove'])window.addEventListener(type,cancel,{passive:true});
  window.addEventListener('keydown',e=>{
    if(['ArrowDown','ArrowUp','PageDown','PageUp','End','Home'].includes(e.key))cancel();
  });
  go.onclick=e=>{e.preventDefault();if(silver)navigate(go.hash,true,e.detail===0);else jumpTo(.703,e.detail===0)};
  $('.onward').onclick=e=>{if(route===0)return;e.preventDefault();jumpTo(1,e.detail===0)};
  if(!silver)$$('#links a[href="#services"],footer a[href="#services"]').forEach(link=>link.onclick=e=>{e.preventDefault();window.scrollTo({top:run,behavior:'instant'});ep=1;render(1,0,true);$('#serviceTitle').focus({preventScroll:true})});
  const resizer=new ResizeObserver(measure);
  [canvas,hero,story].forEach(el=>resizer.observe(el));
  window.addEventListener('resize',measure);
  document.fonts.ready.then(measure);
  motion.addEventListener('click',mode);
  preference.addEventListener('change',mode);
  mode();
  if(silver)connectNav();
  root.classList.remove('preparing');
  if(entry)entry.showHome=()=>{
    if(canvas.clientWidth!==w||canvas.clientHeight!==h)measure();
    ep=0;
    render(0,elapsed,true);
    lastTime=elapsed;
  };
  window.openingFrame=(t,dt)=>{
    if(deckOpen){
      // The click and scroll paths traverse the same material. Navigation
      // does not depend on scroll completion or a transitionend event.
      if(entryStart!==null){
        const q=still||scrollY>10?1:clamp((performance.now()-entryStart)/1050);
        ep=Math.max(ep,mix(q,ease(q),.22));
        if(q===1)entryStart=null;
        renderPaper(ep,t,needsFrame);
      }else if(needsFrame)renderPaper(1,t,true);
      return;
    }
    const targetP=still?0:clamp(scrollY/run);
    if(silver&&still&&root.classList.contains('in-path')!==(scrollY>run*.65))needsFrame=true;
    if(entry?.active&&entry.arrival===0&&!entry.landing&&t-lastTime<.25&&!needsFrame)return;
    if(!needsFrame&&targetP===1&&ep===1)return;
    const arriving=entry?.active&&entry.landing;
    if(silver&&!arriving&&!needsFrame&&ep===prev&&ep===targetP&&t-lastTime<.030)return;
    if(silver&&still&&!needsFrame&&prev===0)return;
    const far=scrollY>run+h*.05;
    ep=still||far||Math.abs(ep-targetP)<.0001?targetP:mix(ep,targetP,1-Math.exp(-13*dt));
    if(!arriving&&!needsFrame&&ep===prev&&(still||(blend===stylePick&&t-lastTime<(blend?.03:.014))))return;
    if(!still){
      const move=1-Math.exp(-9*Math.min(.08,Math.max(dt,t-lastTime)));
      blend=clamp(blend+dt*(stylePick?3.25:-3.25));
      meter=Math.abs(meter-goal)<.04?goal:mix(meter,goal,move);
      for(let i=0;i<2;i++)hovering[i]=mix(hovering[i],ptr.aim===i?1:0,move);
      readings=readings.map((v,i)=>Math.abs(v-target[i])<.25?target[i]:mix(v,target[i],move));
    }
    render(ep,t,needsFrame);lastTime=t;
  };
})();
