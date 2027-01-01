'use strict';
const marks=["<svg class=\"plogo__i\" viewBox=\"0 0 28 28\" aria-hidden=\"true\"><path d=\"M10 4v20M18 4.5v19.5M4 10h20M4 18h20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" /><rect x=\"20.8\" y=\"2\" width=\"5.4\" height=\"5.4\" rx=\"1.4\" fill=\"#2FA97C\" /></svg>","<svg class=\"plogo__i plogo__i--c\" viewBox=\"0 0 46 32\" aria-hidden=\"true\"><g fill=\"none\" stroke-width=\"4.6\" stroke-linecap=\"round\"><path d=\"M3 14h12c8 0 8-9 16-9h12\" stroke=\"currentColor\" /><path class=\"plogo__c2\" d=\"M3 27h12c8 0 8-9 16-9h12\" /></g></svg>"];
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const brand=i=>'<span class="brand '+(i?'cv':'')+'">'+marks[i]+(i?'convoy':'trellis')+'</span>';
const meta=(label)=>'<div class="meta">'+label+'</div>';
const headline=title=>'<h2 id="heading">'+title+'</h2>';
function show(content){
 const article=panel.querySelector('article');
 article.innerHTML=content;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
 $('.close').focus({preventScroll:true});
}
function positionThumb(slider){
 const low=Number(slider.min),high=Number(slider.max);
 const pos=(slider.valueAsNumber-low)/(high-low);
 slider.style.setProperty('--level',(pos*100)+'%');
}
const panel=$('#panel');
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
const mix=(a,b,p)=>a+(b-a)*p;
const ease=p=>p*p*(3-2*p);
const cases=[
 {name:'Intelligent order processing',id:'orderDesk',service:'automation'},
 {name:'Inventory transfer optimization',id:'stockPlan',service:'data'},
];
// Explicit actions determine the enquiry topic. Keep the two paths
// independent and never infer buyer intent from the button's wording.
const topicByAction={orderDesk:0,stockPlan:1};
const interests={custom:4,saas:2};
function rememberInterest(id){
  const path=id===2?'saas':'custom';
  interests[path]=id;
}
function contact(trigger){
  if(trigger.hasAttribute('data-for'))return window.openBrief(Number(trigger.dataset.for));
  const path=root.dataset.path;
  if(!path||!root.classList.contains('in-path'))return window.openBrief(4);
  window.openBrief(interests[path]);
}
const actions={
 contact,close:()=>panel.close(),
 orderDesk:()=>customExamples.open('orderDesk'),
 stockPlan:()=>customExamples.open('stockPlan')
};
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-action]');
 if(trigger){
   const id=trigger.dataset.action;
   if(id!=='close')delete panel.dataset.lab;
   if(Object.hasOwn(topicByAction,id))rememberInterest(topicByAction[id]);
   actions[id](trigger);
 }
 if(!e.target.closest('.hamb'))menu(false);
});
panel.onclick=e=>{if(e.target===panel){let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};
function menu(on){$('#nav').classList.toggle('expanded',on);$('.hamb').setAttribute('aria-expanded',on)}
$('.hamb').onclick=e=>{
 const opening=!$('#nav').classList.contains('expanded');
 menu(opening);
 if(opening&&e.detail===0)$('#links a').focus();
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#nav').classList.contains('expanded')){
   menu(false);$('.hamb').focus();
 }
});
$('#nav').addEventListener('focusout',e=>{
 if(e.relatedTarget&&!$('#nav').contains(e.relatedTarget))menu(false);
});
const timeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',hour:'2-digit',minute:'2-digit'});
function clock(){$('time').textContent=timeFormat.format(new Date())}
clock();setInterval(clock,20000);

const root=document.documentElement, motion=$('#motion'), preference=matchMedia('(prefers-reduced-motion:reduce)');
let still=preference.matches;
function setMotion(on){
 still=!on;root.classList.toggle('still',still);motion.textContent=still?'Resume motion':'Pause motion';
}
setMotion(!still);
// A visitor's explicit pause freezes both the page and the step sequence.
// A system preference for less motion only removes the animated transitions.
motion.onclick=()=>{setMotion(still);holdSteps(still)};
preference.onchange=e=>setMotion(!e.matches);
root.classList.add('js');
const appear=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in');appear.unobserve(entry.target)}}),{threshold:.1});
$$('.reveal').forEach(el=>appear.observe(el));
const phases=$$('.phases button'),processSection=$('#process'),header=$('#nav');
// Both journeys use one compact section. Only the step copy and
// the captions on the moving threads change when the visitor switches.
const customProcess={
  eyebrow:processSection.querySelector('.eyebrow').textContent,
  steps:phases.map(button=>[button.querySelector('strong').textContent,button.querySelector('i').textContent]),
  labels:[['Task','Tools','Gaps'],['Rules','Access','Design'],
    ['Pilot','Test','Results'],['Baseline','Launch','Review']]
};
const productProcess={
  eyebrow:'Product adoption',
  steps:[
    ['Understand your business','We learn how your branches operate and agree on the first decision Trellis should help you make.'],
    ['Connect your data','We connect your sales, stock and cost data and check the figures against your records.'],
    ['Validate the insights','We test Trellis on past decisions and show what its recommendations could have meant for profit.'],
    ['Launch and measure','We bring your team on board and track which recommendations improve results across your branches.']
  ],
  labels:[['Branches','Needs','Goal'],['Sales','Costs','Checks'],['History','Test','Impact'],['Launch','Results','Review']]
};
let currentProcess=customProcess;
function setProcess(isProduct){
  const selected=isProduct?productProcess:customProcess;
  if(selected===currentProcess)return;
  currentProcess=selected;
  processSection.querySelector('.eyebrow').textContent=selected.eyebrow;
  phases.forEach((button,i)=>{
    button.querySelector('strong').textContent=selected.steps[i][0];
    button.querySelector('i').textContent=selected.steps[i][1];
  });
  resetPhases();
}

const phasePlayback=$('#phase-playback'),phaseRing=phasePlayback.querySelector('.phase-time');
const stepGrid=processSection.querySelector('.process-grid'),phaseList=$('#phase-list');
const trellisHost=$('#trellis-host'),phaseDuration=4200,transitionDuration=680;
let active=0,dirty=true,held=false,threadTime=0,stepsInView=false;
let stepTimer=null,stepStart=0,stepLength=phaseDuration,diagramFrame=null,lastPaint=0;
const diagram={el:$('#diagram'),w:0,h:0};
diagram.ctx=diagram.el.getContext('2d');
const weights=phases.map((_,i)=>Number(i===0));
let origin=weights.slice(),transitionStart=null;

function scrollFrame(){
 dirty=false;
 header.classList.toggle('compact',scrollY>72);
}
function viewIsClear(){
 return !document.hidden&&!panel.open&&!trellisHost.hasAttribute('data-open')&&
   !header.classList.contains('expanded')&&!window.avEntry?.active;
}
function stepsVisible(){
 const r=stepGrid.getBoundingClientRect();
 return r.height>0&&r.bottom>62&&r.top<innerHeight-32;
}
function cancelStepClock(){
 clearTimeout(stepTimer);
 stepTimer=null;
}
function startStepClock(delay=phaseDuration){
 if(!stepsInView||held||stepTimer!==null)return;
 stepStart=performance.now();
 stepLength=delay;
 stepTimer=setTimeout(()=>{
   stepTimer=null;
   if(!stepsVisible()||!viewIsClear()){syncStepVisibility();return}
   if(!held)selectPhase((active+1)%phases.length);
 },delay);
}
function selectPhase(i,immediate=false){
 cancelStepClock();
 const now=performance.now();
 if(i!==active||immediate){
   origin=weights.slice();
   active=i;
   phaseList.style.setProperty('--stage',i);
   phases.forEach((p,j)=>p.setAttribute('aria-pressed',String(i===j)));
   transitionStart=immediate||still||now-lastPaint>250?null:now;
 }
 phaseRing.style.strokeDashoffset='1';
 startStepClock();
 if(stepsInView)paintStep();
}
function holdSteps(on){
 held=on;
 const action=held?'Play steps':'Pause steps';
 phasePlayback.classList.toggle('held',held);
 phasePlayback.setAttribute('aria-label',action);
 phasePlayback.title=action;
 if(held)cancelStepClock();
 else startStepClock();
 if(stepsInView)paintStep();
}
function resetPhases(){
 selectPhase(0,true);
 syncStepVisibility();
}
// The text and chart share one step index and deadline. Only interpolation
// and the decorative line movement depend on animation frames.
function paintStep(){
 const now=performance.now();
 const t=still||transitionStart===null?1:clamp((now-transitionStart)/transitionDuration);
 if(t>=1)transitionStart=null;
 const amount=ease(t);
 weights.forEach((_,i)=>weights[i]=mix(origin[i],Number(i===active),amount));
 if(!still&&!held){
   threadTime+=Math.min(.08,(now-lastPaint)/1000);
   phaseRing.style.strokeDashoffset=String(1-clamp((now-stepStart)/stepLength));
 }
 lastPaint=now;
 if(diagram.w&&diagram.h)drawDiagram(threadTime);
 if(stepsInView&&!still&&(!held||transitionStart!==null)&&diagramFrame===null){
   diagramFrame=requestAnimationFrame(()=>{diagramFrame=null;if(stepsInView)paintStep()});
 }
}
function syncStepVisibility(){
 const visible=stepsVisible(),showing=visible&&viewIsClear();
 if(!showing){
   stepsInView=false;
   cancelStepClock();
   if(!visible&&!held&&active!==0)selectPhase(0,true);
   return;
 }
 if(!stepsInView){
   stepsInView=true;
   startStepClock(active===0?3000:phaseDuration);
   paintStep();
 }
}
function resizeDiagram(){
 const {el,ctx}=diagram,scale=Math.min(devicePixelRatio,2);
 diagram.w=el.clientWidth;diagram.h=el.clientHeight;
 el.width=Math.round(diagram.w*scale);el.height=Math.round(diagram.h*scale);
 ctx.setTransform(scale,0,0,scale,0,0);
 syncStepVisibility();
 if(stepsInView)paintStep();
}
phasePlayback.onclick=()=>holdSteps(!held);
phases.forEach((el,i)=>el.addEventListener('click',()=>selectPhase(i)));
window.addEventListener('scroll',()=>{dirty=true;syncStepVisibility()},{passive:true});
window.addEventListener('resize',syncStepVisibility);
window.addEventListener('pageshow',syncStepVisibility);
document.addEventListener('visibilitychange',syncStepVisibility);
preference.addEventListener('change',()=>{if(stepsInView)paintStep()});
const stepOverlayObserver=new MutationObserver(syncStepVisibility);
for(const el of [header,panel,trellisHost,$('#entry')]){
 stepOverlayObserver.observe(el,{attributes:true,attributeFilter:['open','data-open','class','hidden']});
}
new ResizeObserver(resizeDiagram).observe(diagram.el);
new IntersectionObserver(syncStepVisibility).observe(stepGrid);
let seed=738;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const strings=Array.from({length:32},()=>Array.from({length:15},rand));
 function projectCurve(p,u,i,now,n=17){
  const f=i/(n-1),k=f-.5,ramp=v=>ease(clamp(v)),t=now*.53+i*2.7;
  if(p===0){
   const a=Math.sin(Math.PI*u);
   return [u+.12*a*Math.sin(i+u*13+t*.5),.5+.7*k+a*(.215*Math.sin(t+u*(12+i*.26))+.087*Math.cos(17*u+i))];
  }else if(p===1){
   const pocket=Math.round(f*2)/2;
   return [u,.5+.94*k+.84*(pocket-f)*(ramp((u-.13)*5)-ramp((u-.66)*5))-.74*k*(ramp((u-.32)*9)-ramp((u-.55)*9))];
  }else if(p===2){
   const b=.5+.05*Math.cos(7*u+now*.4);
   return [u,b+k*(.065+.46*Math.sin(Math.PI*clamp((u-.18)/.31))**2+.92*Math.sin(Math.PI*clamp((u-.49)/.31))**2)];
  }else{
   const z=ramp((u-.47)*1.88);
   return [u,.66+.54*k-.47*z+Math.sin(9*u+t)*.015+.24*z*k];
  }
 }

function drawDiagram(now){
 const {ctx:c,w,h}=diagram;
 c.clearRect(0,0,w,h);
 const n=17,phase=weights.indexOf(Math.max(...weights)),labels=currentProcess.labels[phase];
 const captionOpacity=clamp(2*weights[phase]-1);
 const points=[[.12,.49,.855],[.13,.48,.85],[.18,.49,.8],[.1,.47,.87]][phase];
 // Reserve a clear band for the three captions, even at the highest
 // point of the rollout curve and during the morph between stages.
 const x=u=>(.04+.92*u)*w;
 const y=(v,p)=>{
   if(p===0)return h*(.56+.59*(v-.5));
   if(p===3)return h*(.31+.65*v);
   return h*(.18+.75*v);
 };
 const pos=(u,i)=>{
  let px=0,py=0;
  for(let p=0;p<weights.length;p++){
   if(!weights[p])continue;
   const pt=projectCurve(p,u,i,now);
   px+=pt[0]*weights[p];py+=y(pt[1],p)*weights[p];
  }
  return [x(px),py];
 };
 const labelSize=clamp(w*.029,13,17);
 c.font=window.avEntry?.pixelFont(labelSize)||labelSize+'px Geist, sans-serif';
 c.textAlign='center';
 points.forEach((u,i)=>{
  c.globalAlpha=captionOpacity;
  c.fillStyle='#19279a';c.fillText(labels[i],x(u),Math.max(labelSize,h*.07));
  c.strokeStyle='#19279a66';c.setLineDash([2,5]);c.lineWidth=1;c.beginPath();c.moveTo(x(u),h*.11);c.lineTo(x(u),h*.94);c.stroke();
 });
 c.setLineDash([]);c.globalAlpha=1;
 for(let j=0;j<n;j++){
  let i=(j+9)%n,highlight=i===8;
  c.strokeStyle=highlight?'#19279a':'rgba(25,39,154,'+(.22+.36*strings[i][4])+')';c.lineWidth=highlight?2.4:1;
  c.beginPath();
  for(let k=0;k<=145;k++){let point=pos(k/145,i);if(!k)c.moveTo(...point);else c.lineTo(...point)}
  if(highlight&&window.avEntry?.trace)window.avEntry.trace(c,w,h,pos,now);
  else c.stroke();
  if(highlight||i%5===0){
   const u=(now*.084+i*.14)%1;c.beginPath();c.arc(...pos(u,i),highlight?4:2.5,0,2*Math.PI);c.fillStyle='#19279a';c.fill();
  }
 }
 if(phase>=2)points.forEach(u=>{
  c.globalAlpha=captionOpacity;c.beginPath();c.arc(...pos(u,8),6,0,Math.PI*2);c.fillStyle='#f3f4f9';c.fill();c.strokeStyle='#19279a';c.stroke()
 });
 c.globalAlpha=1;
}
let last=performance.now(),elapsed=still?3:0;
motion.addEventListener('click',()=>{dirty=true;elapsed=Math.max(elapsed,3)});
preference.addEventListener('change',()=>dirty=true);
function animate(timestamp){
 requestAnimationFrame(animate);
 const dt=Math.min(.08,Math.max(0,(timestamp-last)/1000));last=timestamp;
 // Update the terminal and the homepage using the same frame timestamp.
 if(window.avEntry?.active&&!still)window.avEntry.tick(timestamp);
 if(!dirty&&still)return;
 if(dirty)scrollFrame();
 if(!still)elapsed+=dt;

 if(window.openingFrame)window.openingFrame(elapsed,dt);
 window.avEntry?.tickMetal?.(elapsed,dt);


}
resizeDiagram();scrollFrame();requestAnimationFrame(animate);
