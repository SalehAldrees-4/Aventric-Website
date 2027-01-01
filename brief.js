(()=>{
 // The category is what the visitor chooses. A product or example
 // can inform the question, but it never becomes a third category.
 const interests=['Custom Solutions','SaaS Products'];
 const topicsList=[...interests,'General enquiry'];
 const prompts=['What would you like to build or improve?','What would you like to know about our products?','How can we help?'];
 const examplePrompts={
  0:'What would you like to automate?',
  1:'What decision would you like your data to help you make?',
  2:'What would you like to know about Trellis?',
 };
 const chooser=
  '<div id="intentLabel">I’m interested in <span>(optional)</span></div>'+
  '<div id="intent" role="group" aria-labelledby="intentLabel">'+interests.map(t=>'<button type="button" aria-pressed="false">'+t+'</button>').join('')+'</div>';
 window.openBrief=(context,capability='')=>{
  const path=document.documentElement.classList.contains('in-path')?document.documentElement.dataset.path:null;
  const category=context===2?1:context in examplePrompts?0:null;
  const initial=category??(path==='saas'?1:path==='custom'?0:2);
  const data={type:initial,name:'',email:'',org:'',message:''};
  const {live,endpoint,track}=aventricSite;
  const trackingTopic=()=>data.type===category&&context===2?'Trellis':topicsList[data.type];
  track('enquiry_open',trackingTopic());
  const preview=live?(endpoint?'Your message goes directly to Aventric.':'You can review your message before opening it in your email app.'):'Private preview. Nothing is sent to Aventric.';
  const edit=()=>{
   show(meta('Riyadh, Saudi Arabia')+headline('Start a conversation')+
   '<form id="enquiry">'+chooser+
   '<div class="pair"><div><label for="who">Name</label><input id="who" dir="auto" required autocomplete="name" maxlength="100"></div><div><label for="org">Company (optional)</label><input id="org" dir="auto" autocomplete="organization" maxlength="120"></div></div>'+
   '<label for="email">Email</label><input id="email" dir="ltr" type="email" required autocomplete="email" maxlength="220">'+
   '<label for="message"></label><textarea id="message" dir="auto" rows="3" required maxlength="1200"></textarea>'+
   '<button class="pill">'+(endpoint?'Send enquiry':'Prepare enquiry')+'</button><p class="note">'+preview+'</p></form>');
   const intent=$('#intent');
   const question=$('label[for="message"]');
   const select=type=>{
    data.type=type;
    [...intent.children].forEach((button,i)=>button.setAttribute('aria-pressed',i===type));
    question.textContent=type===category?examplePrompts[context]:prompts[type];
    if(type===category&&context===2&&capability)
      question.textContent='What would you like to know about '+capability.toLowerCase()+' with Trellis?';
   };
   [...intent.children].forEach((button,i)=>button.onclick=()=>select(data.type===i?2:i));
   select(data.type);
   $('#who').value=data.name;$('#org').value=data.org;$('#message').value=data.message;$('#email').value=data.email;
   for(const id of ['#who','#message'])$(id).oninput=()=>$(id).setCustomValidity($(id).value.trim()?'':'Please fill in this field.');
   $('#enquiry').onsubmit=e=>{
    e.preventDefault();Object.assign(data,{name:$('#who').value.trim(),org:$('#org').value.trim(),email:$('#email').value.trim(),message:$('#message').value.trim()});
    if(endpoint)send(e.currentTarget);
    else confirmation();
   }
  };
  function topic(){
   if(data.type===category&&context===2)return capability?'Trellis · '+capability:'Trellis';
   return topicsList[data.type];
  }
  async function send(form){
    if(form.getAttribute('aria-busy')==='true')return;
    form.setAttribute('aria-busy','true');
    const note=form.querySelector('.note');
    note.setAttribute('role','status');
    note.textContent='Sending…';
    const controls=Array.from(form.elements);
    controls.forEach(control=>control.disabled=true);
    const active=()=>form.isConnected&&panel.open;
    try{
      const response=await fetch(endpoint,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...data,topic:topic()}),credentials:'omit',
        signal:AbortSignal.timeout(14000)
      });
      if(!response.ok||!(await response.json()).ok)throw Error('Delivery unavailable');
      track('enquiry_sent',trackingTopic());
      if(active())show(meta(topic())+headline('Thank you for reaching out.')+
        '<p>Your enquiry has been sent to Aventric.</p>');
    }catch{
      if(!active())return;
      controls.forEach(control=>control.disabled=false);
      form.removeAttribute('aria-busy');
      note.textContent='We couldn’t confirm delivery. Try again or ';
      const fallback=document.createElement('a');
      fallback.href=draft().href;
      fallback.textContent='open an email draft';
      note.append(fallback,'.');
    }
  }
  function draft(){
   const subject=topic()+ ' — '+(data.org||data.name);
   const body=[data.message,'',data.name,data.org,data.email].filter((v,i)=>i===1||v).join('\n');
   return {body,href:'mailto:hello@aventric.io?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)};
  }
  function confirmation(){
   const {body,href}=draft();
   track('enquiry_prepared',trackingTopic());
   show(meta(topic())+headline('Your enquiry is ready.')+
    '<p>'+(live?'':'This private preview hasn’t sent anything. ')+'To send your enquiry to hello@aventric.io, open the draft in your email app.</p>'+
    '<p id="brief" dir="auto"></p><div class="tools"><a class="pill" id="draft">Open email draft</a><button class="link" id="edit">Edit details</button></div>');
   $('#brief').textContent=body;
   $('#draft').href=href;
   $('#draft').onclick=()=>track('draft_open',trackingTopic());
   $('#edit').onclick=edit;
  }
  edit();
 };
})();
