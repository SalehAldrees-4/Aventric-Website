// Fictional cases. The language interpretations are authored examples.
// Availability, dispatch plans and the inventory model run locally.
const customExamples=(()=>{
  const el=id=>panel.querySelector('#'+id);
  const fmt=n=>n.toLocaleString('en-US');
  const cash=n=>(n<0?'−':'')+'SAR '+fmt(Math.abs(n));
  const toggle=(parent,i)=>Array.from(parent.children).forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
  const segment=(id,label,options,selected=0)=>`<div class="ex-select" id="${id}" role="group" aria-label="${label}">
    ${options.map((o,i)=>`<button type="button" aria-pressed="${i===selected}">${o}</button>`).join('')}</div>`;
  function listen(id,fn){
    const group=el(id);
    Array.from(group.children).forEach((b,i)=>b.onclick=()=>{toggle(group,i);fn(i)});
  }
  let stopDemo=()=>{};
  panel.addEventListener('close',()=>{if(!panel.open)stopDemo()});
  function open(kind){
    stopDemo();
    const ai=kind==='orderDesk';
    panel.dataset.lab=kind;
    show(`<div class="ex-top"><span>${ai?'AI-Powered Automation':'Data Intelligence'}</span>
        <span>${ai?'Simulated AI':'Sample data'}</span>
        ${ai?'<button type="button" id="odWatch" aria-controls="odStage"></button>':''}</div>
      ${ai?orderShell():profitShell()}
      <p class="ex-beyond" id="exBeyond" hidden>${ai?
        'The same approach can automate purchase requests, document reviews, approvals and other workflows unique to your business.':
        'Similar models can guide pricing, resource allocation, purchasing and other decisions where multiple variables affect profitability.'}</p>
      <div class="ex-foot">
        <button type="button" id="exReset"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 10a7 7 0 1 1 2.1 5M3 4v6h6"/></svg>Reset</button>
        <button type="button" data-action="contact" data-for="${ai?0:1}">${ai?'Discuss your workflow':'Discuss your data'}</button>
      </div>`);
    if(ai)orderDesk();else stockPlan();
  }

  // Each span of the original buyer request has a corresponding interpretation.
  // The final document is generated from structured edits and warehouse policy.
  const original=[
    ['Can we get ','ممكن ترسلون لنا '],
    ['eight cases','ثمانية كراتين','qty','The initial order is eight cases. One case holds six bags.'],
    [' of ',' من '],['our usual coffee','قهوتنا المعتادة','sku','The buyer’s last three orders all specify House Blend, six bags per case.'],
    [' for ',' لفرع '],['Olaya this Thursday','العليا يوم الخميس','when','The account has two delivery addresses. This message selects Olaya for Thursday.'],['?','؟']
  ];
  const messages=[
    [
      ['Actually, make that ','عدّلوا الطلب، خلّوها '],['a dozen in total','درزن بالمجموع','replace','The buyer changed the total from 8 to 12 cases. That adds 4 cases, or 24 bags.'],
      ['. We need them ','، ونحتاجها '],['a day earlier','قبلها بيوم','earlier','A day before the original Thursday delivery is Wednesday. The destination stays Olaya.'],['.','.']
    ],[
      ['Keep ','خلّوا '],['three here','ثلاثة عندنا','local','“Here” refers to the Olaya branch in the first message. Three cases still go there on Thursday.'],
      ['. Send ','، وأرسلوا '],['the rest to Malqa','الباقي للملقا','rest','Three cases stay in Olaya. Subtracting 3 from 8 leaves 5 for Malqa.'],
      [' ',' '],['the next day','اليوم اللي بعده','later','The day after Thursday is Friday. Only the Malqa delivery moves.'],['.','.']
    ],[
      ['Could you add ','ممكن تضيفون '],['six decaf','ستة ديكاف','unit','The buyer left out the unit. Six cases contain 36 bags. Guessing could change the order by 30 bags.'],
      [' to ',' مع '],['the same delivery','نفس التوصيلة','same','The extra item inherits Olaya and Thursday from the original order. The House Blend quantity stays at eight cases.'],['?','؟']
    ]
  ];
  const defaultFocus=['replace','rest','unit'];
  // Each view is a projection of one order. A stock change cannot change
  // what the buyer asked for, and a proposal never creates a ticket.
  const icons={
    bars:'M3 4v16h18M7 16v-4m5 4V8m5 8V4',
    profit:'M3 16l6-6 4 4 8-9m-7 0h7v7M3 20h18',
    chat:'M4 4h16v12H9l-5 4V4Zm4 4h8M8 12h5',
    stock:'m3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5m-9 5v10M7.5 4.5l9 5',
    truck:'M2 17V5h12v12H8m6-9h4l4 5v4h-2m-6 0h2M4 17H2m6 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    done:'m5 12 5 5L20 7',
    doc:'M5 3h10l4 4v14H5ZM9 9h3m-3 4h6m-6 4h6'
  };
  const icon=name=>`<svg width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65"><path d="${icons[name]}"/></svg>`;
  function orderShell(){
    const steps=['AI review','Stock & approval','Dispatch'];
    return `<div class="od-rail" id="odRail" role="group" aria-label="Order workflow">
       ${steps.map((name,i)=>`${i?'<i aria-hidden="true"></i>':''}<button type="button" data-stage="${i}"><span></span>${name}</button>`).join('')}
      </div><div class="ex-grid" id="odStage">
        <section class="ex-source" id="odStory"></section>
        <section class="ex-paper" id="exPaper"></section>
      </div>`;
  }
  const title=label=>`<h2 tabindex="-1" id="heading">${label}</h2>`;
  const paperHeader=label=>`<div class="ex-row ex-print"><span class="ex-tag">${label} · 0428</span><i class="ex-code" aria-hidden="true"></i></div>`;
  const nextButton=(id,label,disabled=false)=>`<button type="button" class="ex-primary" id="${id}" ${disabled?'disabled':''}>${label}</button>`;
  const langButton=ar=>`<button id="exLang" type="button" lang="${ar?'en':'ar'}">${ar?'English':'العربية'}</button>`;
  const casesText=n=>n+(n===1?' case':' cases');

  function dispatch(state){
    const {scenario,ready,hold,unit}=state;
    const q=scenario===0?12:8;
    const extra=scenario===2;
    const split=scenario===1;
    const pending=extra&&!unit;
    const late=Math.max(0,q-ready);
    const orders=[];
    function line(place,day,count,decaf=0){
      orders.push({place,day,count,decaf});
    }
    if(split){
      line('Olaya','Thu',3);line('Malqa','Fri',q-3);
    }else if(late){
      if(!hold)line('Olaya','Wed',ready);
      line('Olaya','Fri',hold?q:late);
    }else line('Olaya',extra?'Thu':'Wed',q,extra?(unit==='cases'?36:unit==='bags'?6:0):0);
    const bags=q*6+orders.reduce((n,o)=>n+o.decaf,0);
    return {q,orders,bags,pending,late};
  }
  function orderDesk(){
    const initial=()=>({scenario:0,arabic:false,ready:10,hold:false,unit:'',stage:0,focus:'replace'});
    let state=initial();
    const weekdays={Wed:'Wednesday',Thu:'Thursday',Fri:'Friday'};
    function confirmation(orders){
      if(!state.arabic){
        if(orders.length===2&&orders[0].place===orders[1].place)
          return `“We’ll deliver ${casesText(orders[0].count)} to Olaya on Wednesday and the remaining ${orders[1].count} on Friday.”`;
        const pieces=orders.map(o=>`${casesText(o.count)}${o.decaf?' of House Blend and 6 '+state.unit+' of decaf':''} to ${o.place} on ${weekdays[o.day]}`);
        return '“We’ll deliver '+pieces.join(' and ')+ '.”';
      }
      const arDays={Wed:'الأربعاء',Thu:'الخميس',Fri:'الجمعة'};
      const pieces=orders.map(o=>{
        const cartons=o.count===1?'كرتون واحد':o.count===2?'كرتونين':o.count+(o.count>10?' كرتونًا':' كراتين');
        const decaf=o.decaf?' من الخلطة المعتادة و٦ '+(state.unit==='cases'?'كراتين':'أكياس')+' ديكاف':'';
        return cartons+decaf+' لفرع '+(o.place==='Olaya'?'العليا':'الملقا')+' يوم '+arDays[o.day];
      });
      return '«بنوصل لكم '+pieces.join('، و')+'.»';
    }

    const story=el('odStory'),paper=el('exPaper'),steps=el('odRail');
    const watch=el('odWatch'),stageHost=el('odStage');
    let mode='manual',timer=0,highlight=0;
    const session=new AbortController(),signal=session.signal;
    function clearTimers(){
      clearTimeout(timer);
      clearTimeout(highlight);
    }
    stopDemo=()=>{clearTimers();session.abort();stopDemo=()=>{}};
    function playback(next){
      clearTimers();
      mode=next;
      const playing=mode==='playing';
      const label=playing?'Pause demo':mode==='paused'?'Resume':mode==='finished'?'Replay':'Watch order';
      const glyph=playing?'M7 5H10V19H7ZM14 5H17V19H14Z':'M6 4L20 12L6 20Z';
      watch.innerHTML=`<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="${glyph}"/></svg>${label}`;
      watch.dataset.mode=mode;
      stageHost.classList.toggle('guided',playing||mode==='paused');
      if(!playing)return;
      const active=()=>panel.open&&el('odRail')===steps&&mode==='playing';
      if(state.stage===0&&state.focus==='replace')highlight=setTimeout(()=>{
        if(!active())return;
        state.focus='earlier';
        story.querySelectorAll('.ex-chat button').forEach(b=>b.setAttribute('aria-pressed',b.id==='word-earlier'));
        explain();
      },3900);
      timer=setTimeout(()=>{
        if(!active())return;
        if(state.stage===0){go(1,false,true);playback('playing')}
        else{
          // Only the untouched, scripted order includes a sample manager sign-off.
          playback('finished');go(2,true,true);
        }
      },state.stage===0?8200:7400);
    }
    watch.onclick=()=>{
      if(mode==='playing')return playback('paused');
      if(mode==='paused')return playback('playing');
      state={...initial(),arabic:state.arabic};
      playback('playing');go(0,false,true);
    };
    function takeOver(e){
      if(e.target.closest('#odWatch'))return;
      if(e.target.closest('[data-action]'))return stopDemo();
      if(e.target.closest('button')&&mode!=='manual')playback('manual');
    }
    panel.addEventListener('click',takeOver,{capture:true,signal});
    // Tab focus and direct actions always take priority over playback.
    panel.addEventListener('focusin',e=>{
      if(mode==='playing'&&e.target.matches(':focus-visible')&&e.target.closest('#odStage,#odRail,.ex-foot'))playback('paused');
    },{signal});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden&&mode==='playing')playback('paused');
    },{signal});
    function track(){
      const locked=dispatch(state).pending;
      steps.querySelectorAll('button').forEach((b,i)=>{
        b.disabled=(i===2&&state.stage!==2)||(i===1&&locked);
        if(i===state.stage)b.setAttribute('aria-current','step');
        else b.removeAttribute('aria-current');
        b.classList.toggle('od-past',i<state.stage);
        b.firstElementChild.innerHTML=icon(i<state.stage?'done':['chat','stock','truck'][i]);
      });
    }
    function message(parts,id){
      const lang=Number(state.arabic);
      const markup=parts.map(piece=>piece[2]?
        `<button type="button" id="word-${piece[2]}" aria-pressed="${piece[2]===state.focus}">${piece[lang]}</button>`:
        piece[lang]).join('').replace(/(<button[^>]*>[^<]+<\/button>)([?.؟،])/g,'<span class="ex-together">$1$2</span>');
      return `<div id="${id}" class="ex-chat" lang="${lang?'ar':'en'}" dir="${lang?'rtl':'ltr'}">${markup}</div>`;
    }
    function chat(){
      const {scenario,arabic}=state;
      story.innerHTML=title('A café changes its order')+`<p><span class="od-manual">You supply coffee to cafés. See how AI reads a buyer’s follow-up and flags what needs your attention.</span><span class="od-auto">AI updates Olaya’s order from eight cases on Thursday to twelve on Wednesday.</span></p>
        <div class="ex-row ex-byline"><span>Buyer · 9:02 AM</span>${langButton(arabic)}</div>
        ${message(original,'exStart')}
        <div class="ex-prompt"><span class="od-manual">Choose a follow-up</span><span class="od-auto">Buyer’s update</span> · 9:04 AM</div>
        ${segment('exFollow','Buyer follow-up',['Change the order','Split across branches','Ambiguous request'],scenario)}
        ${message(messages[scenario],'exReply')}
        ${scenario===2?`<div class="od-ask"><div class="ex-row"><b id="odSpeaker" class="ex-tag"></b><span class="ex-hint">Simulate the buyer’s reply</span></div>
          <p id="odQuestion" dir="auto" lang="${arabic?'ar':'en'}" aria-live="polite"></p>
          ${segment('exUnit','Simulate the buyer’s reply',['Six bags','Six cases'],state.unit==='bags'?0:state.unit==='cases'?1:-1)}</div>`:
          '<div class="od-tip">Tap an underlined phrase to see how the AI read it.</div>'}`;
      listen('exFollow',i=>{
        if(i===state.scenario)return;
        state={...initial(),scenario:i,arabic,focus:defaultFocus[i]};
        draw();
        el('exFollow').children[i].focus({preventScroll:true});
      });
      story.querySelectorAll('.ex-chat button').forEach(b=>{
        b.onclick=()=>{
          state.focus=b.id.slice(5);
          story.querySelectorAll('.ex-chat button').forEach(btn=>btn.setAttribute('aria-pressed',btn===b));
          explain();
          const note=el('odInsight');
          if(note.getBoundingClientRect().bottom>panel.getBoundingClientRect().bottom){
            note.scrollIntoView({block:'nearest',behavior:still?'instant':'smooth'});
          }
        };
      });
    }
    function explain(){
      const part=original.concat(messages[state.scenario]).find(p=>p[2]===state.focus);
      const point=part[state.arabic?1:0];
      const confirmed=state.focus==='unit'&&state.unit;
      el('exReason').textContent=confirmed?
        state.unit==='cases'?'The buyer confirmed six cases. That adds 36 bags to the original 48, bringing the total to 84.':
          'The buyer confirmed six individual bags. That brings the total to 54 bags and avoids shipping 30 extra.':
        part[3];
      el('odQuote').textContent='“'+point+'”';
      paper.querySelectorAll('[data-fields]').forEach(tr=>{
        tr.classList.toggle('od-hit',tr.dataset.fields.split(' ').includes(state.focus));
      });
    }
    function reading(){
      const {scenario,unit}=state;
      const {pending,bags}=dispatch(state);
      const row=(field,a,b,key)=>`<tr data-fields="${key}"><th scope="row">${field}</th><td>${a}</td><td>${b}</td></tr>`;
      const table=`<table class="od-table"><thead><tr><th scope="col">Order</th><th scope="col">Original</th><th scope="col">Revised</th></tr></thead>
        <tbody>${row('Coffee','“Our usual”','House Blend','sku')}
        ${scenario===0?
          row('Quantity','8 cases','12 cases','qty replace')+row('Delivery','Thursday','Wednesday','when earlier')+row('Branch','Olaya','Olaya','when'):
          scenario===1?
          row('Olaya','8 cases · Thu','3 cases · Thu','qty when local')+row('Malqa','None','5 cases · Fri','rest later'):
          row('House Blend','8 cases','8 cases','qty')+row('Decaf','None',pending?'Unit missing':'6 '+unit,'unit')+row('Delivery','Olaya · Thu','Olaya · Thu','when same')}
        ${row('Total','48 bags',pending?'On hold':bags+' bags','')}</tbody></table>`;
      paper.innerHTML=paperHeader('AI interpretation')+`
        <div class="od-understood">
          <h3>What the buyer meant</h3>
          <p>The buyer’s last three orders were for House Blend. Each case holds six bags.</p>
          ${table}
        </div>
        <div class="od-quote" id="odInsight" aria-live="polite"><strong id="odQuote" dir="auto"></strong><p id="exReason"></p></div>
        ${nextButton('odCheck',pending?'Clarify with the buyer':'Check warehouse stock')}`;
      explain();
      if(scenario===2){
        const ar=state.arabic;
        const ask=ar?'«تقصدون ستة أكياس أو ستة كراتين ديكاف؟»':'“Six bags or six cases of decaf?”';
        const reply=ar?(unit==='cases'?'«ستة كراتين، لو سمحتوا.»':'«ستة أكياس، لو سمحتوا.»'):`“Six ${unit}, please.”`;
        el('odSpeaker').textContent=pending?'AI asks':'Buyer confirms';
        el('odQuestion').textContent=pending?ask:reply;
      }
      if(scenario===2)listen('exUnit',i=>{
        state.unit=i?'cases':'bags';state.focus='unit';
        story.querySelectorAll('.ex-chat button').forEach(b=>b.setAttribute('aria-pressed',b.id==='word-unit'));
        reading();track();el('exUnit').children[i].focus({preventScroll:true});
      });
      el('odCheck').onclick=()=>{
        if(!pending)return go(1);
        const group=el('exUnit');
        group.scrollIntoView({block:'center',behavior:still?'instant':'smooth'});
        group.children[0].focus({preventScroll:true});
        if(!still)group.animate([{background:'#ffc388'},{background:'#72300d12'}],{duration:900});
      };
    }
    // Each carton is one required case. Incoming stock uses an open outline.
    function cartons(q,ready){
      return `<div class="od-cartons" aria-hidden="true">${Array.from({length:q},(_,i)=>`
        <svg viewBox="0 0 60 55" class="${i>=ready?'od-late':''}">
          <path class="boxTop" d="M4 14 30 2l26 12-26 13Z"/>
          <path class="boxLeft" d="M4 14v26l26 13V27Z"/>
          <path class="boxRight" d="M56 14v26L30 53V27Z"/>
          <path class="od-tape" d="m15 9 25 13v8l5-2v-9L21 6Z"/>
          <path class="od-label" d="m9 26 11 5v8L9 34Z"/>
        </svg>`).join('')}</div>`;
    }
    function warehouse(){
      const {q,late,orders,bags}=dispatch(state);
      const {ready,scenario}=state;
      const headline=late?`${casesText(late)} short`:'Enough stock to deliver';
      const detail=scenario===0?
        (late?`The buyer wants 12 cases on Wednesday. Only ${ready} are available. The next delivery arrives Friday.`:
        'All 12 cases can go to Olaya on Wednesday, as requested.'):
        scenario===1?'The warehouse has all eight cases. The buyer wants three in Olaya and five in Malqa.':
        `The warehouse has all eight cases of House Blend and ${orders[0].decaf} bags of decaf.`;
      const change=`<div class="ex-step">
        <button id="exLess" type="button" aria-label="Reduce available stock" ${ready===8?'disabled':''}>−</button>
        <span>${casesText(ready)}</span>
        <button id="exMore" type="button" aria-label="Increase available stock" ${ready===12?'disabled':''}>+</button>
      </div>`;
      story.innerHTML=title(headline)+`<p>${detail}</p>
        <div class="od-stock"><div class="ex-row"><b class="ex-tag">${scenario===0?'Stock on Wednesday':'House Blend'}</b>${scenario===0?change:'<b>8 of 8 cases</b>'}</div>
        ${cartons(q,ready)}
        <div class="od-legend"><span>${Math.min(ready,q)} ready</span>${late?`<span>${late} due Friday</span>`:scenario===2?`<span>Plus ${orders[0].decaf} decaf bags</span>`:''}</div>
        </div>
        <p class="od-detail">${scenario===0?'<span class="od-manual">Change the available stock to see how the delivery options change.</span><span class="od-auto">The buyer accepts ten cases on Wednesday and two on Friday. The plan goes to the manager for approval.</span>':scenario===1?'Both addresses match the buyer’s account. Each branch needs its own dispatch ticket.':`The buyer confirmed six ${state.unit}. The full order comes to ${bags} bags in one delivery.`}</p>`;
      if(scenario===0)for(const id of ['exLess','exMore'])el(id).onclick=()=>{
        state.ready+=id==='exLess'?-1:1;
        if(state.ready===12)state.hold=false;
        warehouse();decision();
        const fallback=id==='exLess'?'exMore':'exLess';
        (el(id).disabled?el(fallback):el(id)).focus({preventScroll:true});
      };
    }
    function tickets(orders,final){
      return orders.map((o,i)=>`<div class="od-ticket">
        ${final?`<span class="ex-tag">Ticket 0428-${i+1}</span>`:''}
        <div class="ex-row"><strong>${o.place} · ${weekdays[o.day]}</strong><b>${o.count*6+o.decaf} bags</b></div>
        <div>${casesText(o.count)} of House Blend${o.decaf?` and 6 ${state.unit} of decaf`:''}</div>
      </div>`).join('');
    }
    function decision(){
      const {late,orders,bags}=dispatch(state);
      const {hold,ready}=state;
      const option=(name,description,index)=>`<button type="button" aria-pressed="${index===Number(hold)}"><b>${name}</b><span>${description}</span></button>`;
      paper.innerHTML=paperHeader('<span class="od-manual">Your decision</span><span class="od-auto">Manager review</span>')+`<div class="od-decision">
        <h3>${late?'<span class="od-manual">How should we deliver?</span><span class="od-auto">Split delivery proposed</span>':'Review the delivery plan'}</h3>
        <p>${late?'<span class="od-manual">The system found two options. Choose the one you would offer the buyer.</span><span class="od-auto">The system offers two options. You can change the plan at any time.</span>':'The system matched the request to available stock. Check the details before you approve.'}</p>
        ${late?`<div id="exStrategy" role="group" aria-label="Delivery options">
          ${option('Split shipment',`${casesText(ready)} on Wednesday and ${casesText(late)} on Friday.`,0)}
          ${option('Wait until Friday','All 12 cases together on Friday.',1)}
        </div>`:tickets(orders,false)}
        </div>
        <div class="ex-row ex-total" aria-live="polite"><span id="odDeliveryCount">${orders.length===1?'One delivery':'Two deliveries'}</span><b>${bags} bags</b></div>
        <p class="od-detail" id="odAuthority">${late?'<span class="od-manual">For this demo, assume the buyer agrees to your proposed dates.</span><span class="od-auto">The manager’s approval is simulated in this example.</span>':'Your approval releases the order for packing.'}</p>
        <div class="od-actions"><button id="odBack" type="button">Back</button>${nextButton('exApprove','<span class="od-manual">Approve plan</span><span class="od-auto">Skip to dispatch</span>')}</div>`;
      if(late)listen('exStrategy',i=>{
        state.hold=!!i;
        el('odDeliveryCount').textContent=i?'One delivery':'Two deliveries';
      });
      el('odBack').onclick=()=>go(0);
      el('exApprove').onclick=()=>go(2,true);
    }

    function result(){
      const {orders,bags,late}=dispatch(state);
      const {hold,ready,arabic}=state;
      const reserved=late?(hold?`${ready} cases reserved now. Add ${casesText(late)} on Friday and ship all 12 together.`:`${ready} cases reserved now. ${casesText(late)} allocated from Friday’s restock.`):`All ${bags} bags reserved for packing.`;
      const event=(glyph,headline,copy)=>`<li><span>${icon(glyph)}</span><div><b>${headline}</b><p>${copy}</p></div></li>`;
      story.innerHTML=title('Order approved')+`<p>${mode==='finished'?'With the manager’s approval, the system creates one order and two dispatch tickets.':'Sales, inventory and dispatch now share the same order details. No one has to enter them again.'}</p>
        <ol class="od-events">
          ${event('doc','Sales order created',`The sales team sees ${bags} bags confirmed on order 0428.`)}
          ${event('stock','Stock reserved',reserved)}
          ${event('truck',orders.length===1?'One dispatch ticket created':'Two dispatch tickets created',orders.length===1?'The warehouse gets a packing list with the delivery date and branch.':'The warehouse gets a separate packing list, date and destination for each delivery.')}
        </ol><p class="od-detail">This is a simulation. No order or message has been sent.</p>`;
      const other=(state.scenario+2)%3;
      paper.innerHTML=paperHeader('Dispatch')+`<div>${tickets(orders,true)}</div>
        <div class="od-reply"><div class="ex-row ex-byline"><span>Draft reply to buyer</span>${langButton(arabic)}</div>
        <p dir="auto" lang="${arabic?'ar':'en'}">${confirmation(orders)}</p></div>
        <div class="od-actions"><button type="button" id="exEdit">Revise plan</button>
        ${nextButton('odMore',['Try an order change','Try a split order','Try an ambiguous request'][other])}</div>`;
      el('exEdit').onclick=()=>go(1);
      el('odMore').onclick=()=>{
        state={...initial(),scenario:other,focus:defaultFocus[other],arabic};go(0);
      };
    }
    function draw(){
      el('exBeyond').hidden=state.stage!==2;
      track();
      if(state.stage===0){chat();reading()}
      else if(state.stage===1){warehouse();decision()}
      else result();
      if(el('exLang'))el('exLang').onclick=()=>{
        state.arabic=!state.arabic;
        draw();el('exLang').focus({preventScroll:true});
      };
    }
    function go(stage,approved=false,automated=false){
      if(stage>0&&dispatch(state).pending)return;
      if(stage===2&&(!approved||state.stage!==1))return;
      state.stage=stage;draw();
      panel.scrollTop=0;panel.querySelector('article').scrollTop=0;
      if(!automated)el('heading').focus({preventScroll:true});
      if(!still)el('odStage').animate([{opacity:.48,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:270,easing:'ease-out'});
    }
    steps.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(i!==state.stage)go(i)});
    el('exReset').onclick=()=>{state=initial();go(0)};
    draw();
    playback(still||document.hidden?'manual':'playing');
  }

  // Four weeks of fictional sales, Sunday through Saturday (bags).
  // The point forecast is each weekday's mean, with an optional event lift.
  const stores=[
    {name:'Olaya',stock:120,sales:[
      [14,13,17,18,16,32,26],[12,19,14,13,19,27,32],
      [17,16,13,16,18,28,30],[13,16,16,21,19,33,32]]},
    {name:'Malqa',stock:135,fixed:80,unit:2,sales:[
      [9,10,13,15,16,20,18],[12,13,12,12,16,20,19],
      [12,13,15,12,12,18,14],[11,12,12,13,12,18,21]]},
    {name:'Yasmin',stock:140,fixed:120,unit:4,sales:[
      [12,14,10,15,18,17,25],[14,14,13,12,15,19,18],
      [10,16,14,11,17,21,20],[12,12,15,18,14,23,21]]}
  ];
  const sum=values=>values.reduce((a,b)=>a+b,0);
  const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const defaultMargin=32;
  const capacity=50;
  function demand(lift){
    return stores.map(({sales},i)=>{
      const typical=weekdays.map((_,d)=>sum(sales.map(week=>week[d]))/sales.length);
      const days=typical.slice();
      if(i===0){
        const extra=Math.round((days[5]+days[6])*lift/100);
        days[5]+=Math.round(extra/2);
        days[6]+=Math.floor(extra/2);
      }
      return {typical,days,total:sum(days)};
    });
  }
  function calculate(forecast,m,y,margin=defaultMargin){
    const moved=[m+y,-m,-y];
    const storesAfter=stores.map(({stock},i)=>{
      const net=stock-forecast[i].total;
      return {net,after:net+moved[i],start:stock+moved[i]};
    });
    const short=key=>sum(storesAfter.map(s=>Math.max(0,-s[key])));
    const lost=short('after');
    const saved=short('net')-lost;
    const cost=sum([m,y].map((qty,i)=>routeCost(stores[i+1],qty)));
    return {m,y,storesAfter,lost,saved,cost,profit:saved*margin-cost};
  }
  function bestPlan(forecast,margin=defaultMargin){
    let best=null;
    for(let m=0;m<=capacity;m++)for(let y=0;y<=capacity;y++){
      const candidate=calculate(forecast,m,y,margin);
      if(!best||candidate.profit>best.profit||
          (candidate.profit===best.profit&&candidate.saved>best.saved))best=candidate;
    }
    return best;
  }
  function outlook(){
    return `<p id="exStory"></p><div id="exStores" role="group" aria-label="Inspect a branch">
        ${stores.map(s=>`<button type="button"><span>${s.name}</span><b></b></button>`).join('')}
      </div>
      <div class="ex-row ex-caption"><b class="ex-tag" id="exChartTitle"></b><button id="exMath" type="button" aria-expanded="false" aria-controls="exFigure">See the math</button></div>
      <div id="exFigure"></div>`;
  }
  function slider(id,label,max,step,value){
    return `<div class="ex-slider"><label for="${id}">${label}<output id="${id}Out" for="${id}"></output></label>
      <input type="range" min="0" max="${max}" step="${step}" value="${value}" id="${id}"></div>`;
  }
  function profitShell(){
    const steps=['Profit at risk','Your plan','Best plan'];
    return `<div class="od-rail" id="profitRail" role="group" aria-label="Inventory transfer optimization">
        ${steps.map((step,i)=>`${i?'<i aria-hidden="true"></i>':''}<button type="button"><span></span>${step}</button>`).join('')}
      </div><div class="ex-grid" id="profitStage">
        <section class="ex-source" id="profitStory">
          <div id="profitCase"></div>
          <div id="profitTrend" hidden>${outlook()}</div>
          <button type="button" id="showTrend" class="p-link" aria-expanded="false" aria-controls="profitTrend"></button>
        </section>
        <section class="ex-paper" id="exPaper"></section>
      </div>`;
  }
  const lots=(n,noun='bag')=>fmt(n)+' '+noun+(Math.abs(n)===1?'':'s');
  const routes=stores.slice(1);
  const routeCost=(branch,count)=>count===0?0:branch.fixed+branch.unit*count;
  const stockTotal=sum(stores.map(s=>s.stock));
  const transferCount=(capacity+1)**2;
  const pct=n=>'+'+n+'%';
  const routeLabel=(m,y)=>{
    const parts=[m&&lots(m)+' from Malqa',y&&lots(y)+' from Yasmin'].filter(Boolean);
    return parts.length?'Move '+parts.join(' and ')+' to Olaya.':'Leave stock where it is.';
  };
  function planInsight(current,optimal,rate){
    const delta=optimal.profit-current.profit;
    const more=optimal.saved-current.saved;
    const fees=optimal.cost-current.cost;
    if(!delta)return 'No other split earns more after transport costs.';
    if(!more)return `You keep the same sales and spend ${cash(-fees)} less on transport.`;
    if(more<0)return `Filling the last ${lots(-more,'order')} would earn ${cash(-more*rate)} but cost ${cash(-fees)} more in transport.`;
    const recovered=`You gain ${lots(more,'sale')} worth ${cash(more*rate)}`;
    return recovered+(fees>0?' and pay '+cash(fees)+' more for transport.':fees<0?' and save '+cash(-fees)+' on transport.':' at the same transport cost.');
  }
  function stockPlan(){
    const rail=el('profitRail'),paper=el('exPaper'),story=el('profitCase');
    const defaults=()=>({lift:50,m:50,y:0,manual:false,rate:defaultMargin,stage:0,experiment:false,testRate:defaultMargin});
    let state=defaults(),selected=0,details=false,trend=false;
    let forecast,best,plan,margin,quick=false;
    const display=n=>n<0?(-n)+' short':n+' left';
    const set=(id,str)=>{el(id).textContent=str};
    function controls(id,text){
      const input=el(id);
      positionThumb(input);
      set(id+'Out',text);
      input.setAttribute('aria-valuetext',text);
    }
    function refreshModel(){
      // The alternate weekend is a separate sandbox. Returning to the
      // comparison restores the visitor's own transfers and assumptions.
      margin=state.experiment?state.testRate:state.rate;
      forecast=demand(state.experiment?30:state.lift);
      if(!state.experiment&&!state.manual){state.m=Math.min(capacity,forecast[0].total-stores[0].stock);state.y=0}
      best=bestPlan(forecast,margin);
    }
    function inspection(){
      story.hidden=trend;
      el('profitTrend').hidden=!trend;
      const trigger=el('showTrend');
      trigger.setAttribute('aria-expanded',trend);
      trigger.innerHTML=trend?'Back to '+['the opportunity','your transfers','the comparison'][state.stage]:
        icon('bars')+(state.stage===0?'Inspect branch forecasts':'See projected stock by branch');
      if(!trend)return;
      set('exStory',state.stage===0?'Projected stock before transfers':state.stage===1?'With your transfers':'With the best plan');
      Array.from(el('exStores').children).forEach((button,i)=>{
        const n=plan.storesAfter[i].after;
        button.querySelector('b').textContent=display(n);
        button.classList.toggle('ex-short',n<0);
      });
      toggle(el('exStores'),selected);
      chart();
    }

    function chart(){
      const branch=stores[selected],stats=plan.storesAfter[selected],data=forecast[selected];
      const name=branch.name;
      el('exChartTitle').textContent=name+(details?' · Forecast inputs':' · Bag balance');
      el('exMath').textContent=details?'Show chart':'See the math';
      el('exMath').setAttribute('aria-expanded',details);
      if(details){
        const totals=branch.sales.map(sum);
        el('exFigure').innerHTML=`<section class="ex-math">
          <div class="ex-weeklist">${totals.map((n,k)=>`<div><small>Week ${k+1}</small><b>${n}</b></div>`).join('')}</div>
          <p>Sales over four weeks average <b>${sum(data.typical)} bags</b>. ${selected===0?`The event adds ${data.total-sum(data.typical)} to the usual 60 weekend sales.`:'The event only affects Olaya.'} Each day uses its four-week average.</p>
          <p>${stats.start} starting bags − ${data.total} expected sales = <b>${display(stats.after)}</b>.</p>
          <p>Transfers arrive before Sunday, up to ${capacity} bags per route. Malqa costs SAR 80 plus 2 per bag. Yasmin costs SAR 120 plus 4 per bag. Each extra sale earns SAR ${margin}.</p>
          <p><b>${plan.saved} × ${margin} − ${plan.cost} = ${cash(plan.profit)}</b> across all branches.</p>
        </section>`;
        return;
      }
      const diff=stats.start-branch.stock;
      const curve=stock=>data.days.reduce((out,n)=>{out.push(out.at(-1)-n);return out},[stock]);
      const baseline=curve(branch.stock),current=curve(stats.start);
      const first=current.findIndex(n=>n<0);
      const yMax=selected===0?220:160,yMin=selected===0?-80:-40;
      const x=d=>40+d*49.4,y=v=>18+178*(yMax-v)/(yMax-yMin);
      const path=values=>values.map((v,j)=>(j?'L':'M')+x(j)+' '+y(v)).join(' ');
      const zero=y(0);
      const labels=['Start',...weekdays];
      const balance=first>0?'Unmet demand starts '+weekdays[first-1]+'.':stats.after>0?'Enough stock all week.':'Last bag sold Saturday.';
      const alt=`${name} starts with ${stats.start} bags. ${data.total} expected sales. ${balance} End of week, ${display(stats.after)}.`;
      const figure=el('exFigure');
      const ticks=[yMax,yMax/2,0,yMin];
      const stroke=path(current);
      figure.innerHTML=`<div class="ex-chart">
        <svg viewBox="0 0 411 227" role="img" aria-label="${alt}">
          <defs>
            <linearGradient id="exArea" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="12" y2="${zero}">
              <stop stop-color="#168998" stop-opacity=".32"/><stop offset="1" stop-color="#12a4b1" stop-opacity=".035"/>
            </linearGradient>
            <clipPath id="exBelow"><rect x="0" y="${zero}" width="411" height="228"/></clipPath>
          </defs>
          <path d="M40 ${zero}H386V196H40Z" fill="#d84132" opacity=".073"/>
          ${ticks.map(n=>`<path d="M40 ${y(n)}H386" stroke="currentColor" opacity="${n===0?.48:.16}" stroke-dasharray="${n===0?'4 3':'1 3'}"/>
            <text x="31" y="${y(n)+5}" text-anchor="end">${n}</text>`).join('')}
          <path d="${stroke}L${x(7)} ${zero}H40Z" fill="url(#exArea)"/>
          <path d="${stroke}L${x(7)} ${zero}H40Z" fill="#e35628" opacity=".22" clip-path="url(#exBelow)"/>
          ${diff?`<path d="${path(baseline)}" fill="none" stroke="#567587" stroke-dasharray="4 5" stroke-width="2"/>`:''}
          <path d="${stroke}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
          <path d="${stroke}" fill="none" stroke="#ae4427" stroke-width="3" stroke-linejoin="round" clip-path="url(#exBelow)"/>
          ${current.map((value,i)=>`<text x="${x(i)}" y="219" text-anchor="middle">${labels[i]}</text>
            <circle cx="${x(i)}" cy="${y(value)}" r="${i===7?6:4}" stroke="white" stroke-width="1.5" fill="${value<0?'#ae4427':'currentColor'}"/>`).join('')}
        </svg></div>
        <div class="ex-row ex-legend"><span>${diff?'With moves':'No transfers'}</span>${diff?'<span>No transfers</span>':''}<span>Unmet demand</span></div>
        <div class="ex-inspect" id="exReadout">${stats.start} in stock · ${data.total} forecast. ${balance}</div>`;
      const graph=figure.querySelector('svg');
      const readout=el('exReadout'),text=readout.textContent;
      graph.onpointermove=e=>{
        const rect=graph.getBoundingClientRect();
        const day=clamp(Math.round(((e.clientX-rect.left)*411/rect.width-40)/49.4),0,7);
        readout.textContent=labels[day]+' · '+display(current[day])+(day?' · '+data.days[day-1].toFixed(1).replace(/\.0$/,'')+' expected sales':'')+(diff?' · '+display(baseline[day])+' without moves':'');
        graph.querySelectorAll('circle').forEach((c,i)=>c.setAttribute('r',i===day?7:4));
      };
      graph.onpointerleave=()=>{
        readout.textContent=text;
        graph.querySelectorAll('circle').forEach((c,i)=>c.setAttribute('r',i===7?6:4));
      };
    }

    function row(label,a,b,cls=''){
      return `<tr class="${cls}"><th scope="row">${label}</th><td>${a}</td><td>${b}</td></tr>`;
    }
    // Keep the same actions within reach while scrolling through a phone forecast.
    const compact=matchMedia('(max-width:780px)');
    function placeActions(){
      const actions=el('pStartActions');
      if(actions)(compact.matches?el('profitStage'):paper).append(actions);
    }
    compact.addEventListener('change',placeActions);
    stopDemo=()=>{compact.removeEventListener('change',placeActions);stopDemo=()=>{}};
    function layout(left,right){
      el('pStartActions')?.remove();
      story.innerHTML=left;paper.innerHTML=right;
      const back=el('profitBack');
      if(back)back.onclick=()=>go(state.stage-1);
    }
    const actions=(label,id)=>`<div class="od-actions"><button type="button" id="profitBack">Back</button>${nextButton(id,label)}</div>`;
    function risk(){
      layout(title('Maximize weekly profit')+
        `<p>An event in Olaya could leave one café short of coffee. See which stock transfers earn the most across three Riyadh cafés after transport costs.</p>
        <div class="p-caption ex-tag">This week · Bags of coffee</div>
        <table class="p-book p-stock"><thead><tr><th>Branch</th><th>In stock</th><th>Demand</th><th>Balance</th></tr></thead>
          <tbody id="pData"></tbody></table>
        <p id="pPuzzle"></p>`,
        `<div><div class="ex-tag">Demand scenario</div>
          <h3>A weekend event in Olaya</h3>
          <p>Change the expected increase in Friday and Saturday sales. The other branches stay at their usual levels.</p></div>
         <div>${slider('exEvent','Weekend increase',100,5,state.lift)}
           <div class="p-eq"><div><span>Sun–Thu</span><b id="pWeek"></b></div><i>+</i><div><span>Fri–Sat</span><b id="pEnd"></b></div><i>=</i><div><span>Olaya total</span><b id="pDemand"></b></div></div>
         </div>
         <div class="ex-impact" aria-live="polite"><span>Profit at risk without a transfer</span>
           <strong id="pAtRisk"></strong><p id="pRiskNote"></p></div>
         <div class="od-actions" id="pStartActions"><button type="button" id="pTry">Try a transfer</button>${nextButton('pShortcut','See best plan')}</div>`);
      el('exEvent').oninput=e=>{state.lift=+e.target.value;refreshModel();riskNumbers()};
      placeActions();
      el('pTry').onclick=()=>go(1);
      el('pShortcut').onclick=()=>go(2);
      riskNumbers();
    }
    function riskNumbers(){
      plan=calculate(forecast,0,0,margin);
      const total=sum(forecast.map(d=>d.total)),gap=stockTotal-total;
      const tableRow=(name,n,d)=>{
        const surplus=n-d;
        return `<tr><th scope="row">${name}</th><td>${n}</td><td>${d}</td><td><b class="${surplus<0?'p-red':''}">${surplus>0?'+':''}${surplus}</b></td></tr>`;
      };
      el('pData').innerHTML=stores.map((s,i)=>tableRow(s.name,s.stock,forecast[i].total)).join('')+tableRow('Total',stockTotal,total);
      set('pPuzzle',gap<0?
        `Olaya is ${lots(plan.lost)} short. The other cafés can spare ${lots(plan.lost+gap)} between them, leaving a gap of ${lots(-gap)}.`:
        (gap?`You have ${lots(gap)} to spare overall, yet `:'Supply matches demand overall, yet ')+
        `Olaya could miss ${lots(plan.lost,'sale')} because the stock is elsewhere.`);
      controls('exEvent',pct(state.lift));
      const d=forecast[0];
      set('pWeek',sum(d.days.slice(0,5)));set('pEnd',sum(d.days.slice(5)));set('pDemand',lots(d.total));
      set('pAtRisk',cash(plan.lost*margin));
      set('pRiskNote',`${lots(plan.lost,'missed sale')} × ${cash(margin)} per bag after product costs. Moving stock also costs money.`);
      inspection();
    }
    function transferMap(){
      const node=(i,css)=>`<div class="p-node ${css}"><b>${stores[i].name}</b><span id="pBalance${i}"></span></div>`;
      const line=(i,from,to)=>`<path d="M0 ${from} C76 ${from} 52 ${to} 130 ${to}" class="p-wire"/>
        <path id="pFlow${i}" d="M0 ${from} C76 ${from} 52 ${to} 130 ${to}" class="p-stream"/>`;
      return `<div class="p-network" role="group" aria-label="Bags remaining or short after transfers">
         ${node(1,'p-malqa')}${node(2,'p-yasmin')}
         <div class="p-wires">
          <svg viewBox="0 0 130 180" aria-hidden="true" preserveAspectRatio="none">
            ${line(1,40,82)}${line(2,140,98)}
          </svg>
          <span id="pFlowQty1"></span><span id="pFlowQty2"></span>
         </div>
         ${node(0,'p-olaya')}
      </div>`;
    }
    function routeControl(id,branch,count){
      return `<div class="p-route">${slider(id,'From '+branch.name,capacity,1,count)}
       <div class="ex-row"><span>SAR ${branch.fixed} + ${branch.unit} per bag</span><b id="${id}Fee"></b></div></div>`;
    }
    function transfers(){
      const short=forecast[0].total-stores[0].stock;
      layout(title('One route or two?')+
        `<p>Olaya needs ${lots(short)} more. Malqa is cheaper to ship from. How many bags can it spare without losing sales?</p>
         <div class="p-caption ex-tag">After transfers · Bags of coffee</div>
         ${transferMap()}<p id="pConsequence" aria-live="polite"></p>`,
        `<div><div class="ex-row"><span class="ex-tag">Your plan</span><button type="button" class="p-link" id="exClear">Clear moves</button></div>
         <h3>Move bags to Olaya</h3>
         <p>Adjust each route. You pay the fixed fee only if you use it.</p></div>
         ${routeControl('exMalqa',stores[1],state.m)}
         ${routeControl('exYasmin',stores[2],state.y)}
         <div class="ex-impact" aria-live="polite"><span>Extra profit vs. no transfers</span>
           <strong id="exGain"></strong><p id="exOutcome"></p></div>
         ${actions('Find best plan','exBest')}`);
      for(const [id,key] of [['exMalqa','m'],['exYasmin','y']]){
        el(id).oninput=e=>{state[key]=+e.target.value;state.manual=true;transferNumbers()};
      }
      el('exClear').onclick=()=>{
        state.manual=true;
        const clear=state.m+state.y>0;
        el('exMalqa').value=state.m=clear?0:Math.min(capacity,short);
        el('exYasmin').value=state.y=0;
        transferNumbers();
      };
      el('exBest').onclick=()=>go(2);
      transferNumbers();
    }
    function transferNumbers(){
      plan=calculate(forecast,state.m,state.y,margin);
      const {m,y,storesAfter,saved,cost,profit,lost}=plan;
      const sent=m+y;
      set('exClear',sent?'Clear moves':'Try Malqa only');
      [m,y].forEach((n,k)=>{
        const id=k?'exYasmin':'exMalqa';
        controls(id,lots(n));set(id+'Fee',cash(routeCost(routes[k],n)));
        set('pFlowQty'+(k+1),lots(n));
        const path=el('pFlow'+(k+1));
        path.style.strokeWidth=n?1.8+3.3*n/capacity:0;
      });
      storesAfter.forEach(({after},i)=>{
        const target=el('pBalance'+i);
        target.textContent=after===0?'On target':display(after);
        target.parentElement.classList.toggle('p-short',after<0);
      });
      const senders=storesAfter.slice(1).map((s,i)=>s.after<0?routes[i].name+' is '+Math.abs(s.after)+' short':'').filter(Boolean);
      const covered=Math.min(sent,-storesAfter[0].net);
      let note='Try moving bags from Malqa or Yasmin. The diagram shows who still has enough to sell.';
      if(senders.length)note=`Olaya gains ${lots(covered,'sale')}, but ${senders.join(' and ')}. ${saved>0?'Across the three cafés, you gain '+lots(saved,'sale')+'.':saved<0?'Across the three cafés, you lose '+lots(-saved,'sale')+'.':'Total sales stay flat.'}`;
      else if(sent&&lost)note=`You recover ${lots(saved,'sale')}. Olaya still needs ${lots(lost)}. Would another transfer be worth the cost?`;
      else if(sent&&!lost)note=storesAfter[0].after>0?'Olaya now has spare bags. Moving fewer could cut costs.':'All three cafés can meet demand. Can a different split save money?';
      set('pConsequence',note);
      set('exGain',cash(profit));
      set('exOutcome',!sent?'No transport costs. All '+lost+' sales remain at risk.':
        `${lots(Math.abs(saved),saved<0?'lost sale':'extra sale')} × ${cash(margin)} ${saved<0?'plus':'minus'} ${cash(cost)} in transport.`);
      inspection();
    }


    function comparison(a,b,labels,mark){
      return `<table class="p-book p-compare ${mark}">
        <thead><tr><th>Weekly plan</th><th>${labels[0]}</th><th>${labels[1]}</th></tr></thead>
        <tbody>
         ${row('From Malqa',lots(a.m),lots(b.m))}
         ${row('From Yasmin',lots(a.y),lots(b.y))}
         ${row('Net sales gained',a.saved,b.saved)}
         ${row('Sales missed',a.lost,b.lost)}
         ${row('Contribution',cash(a.saved*margin),cash(b.saved*margin),'p-break')}
         ${row('Transport cost',cash(-a.cost),cash(-b.cost))}
         ${row('Profit vs. no transfers',cash(a.profit),cash(b.profit),'p-final')}
        </tbody>
      </table>`;
    }
    function results(){
      const current=calculate(forecast,quick?0:state.m,quick?0:state.y,margin);
      plan=best;
      const delta=best.profit-current.profit;
      const skipTrip=best.lost&&best.y===0;
      const takeaway=skipTrip?'Skip the second trip.':best.lost?'Move every spare bag.':
        best.y?'Keep 100 bags in Malqa.':'One trip covers the gap.';
      const reason=skipTrip?
        `The last ${lots(best.lost,'sale')} would earn ${cash(best.lost*margin)} but cost ${cash(routeCost(stores[2],best.lost))} to deliver.`:
        best.lost?`Olaya is still ${lots(best.lost)} short. Sending more would cost another café a sale and add transport costs.`:
        best.y?'Malqa expects to sell 100 of its 135 bags. Take the 35 it can spare and get the rest from Yasmin. All three cafés can meet demand.':'Malqa can cover the shortage on its own. A second trip would add a fee without gaining any sales.';
      const scenario=state.lift?`a ${state.lift}% increase in Olaya’s weekend sales`:'a normal weekend in Olaya';
      layout(`<div class="p-benchmark ex-tag">Best plan vs. ${quick?'no transfers':'your plan'}</div>`+title(delta?cash(delta)+' more profit':quick?'Keep stock in place':'You found the best plan')+
        `<p><strong>${routeLabel(best.m,best.y)}</strong> ${planInsight(current,best,margin)}</p>
         ${comparison(current,best,[quick?'No transfers':'Your plan','Best plan'],delta?'p-right':'p-tie')}
         <p class="p-note">We compared ${fmt(transferCount)} plans assuming ${scenario}. Each route can carry up to ${capacity} bags.</p>`,
        `<div><div class="ex-row"><span class="ex-tag">Highest projected profit</span><button type="button" id="pApply" class="p-link">${delta?'Use best plan':'View transfers'}</button></div>
          <h3>${takeaway}</h3>
          <p>${reason}</p>
        </div>
        <div class="ex-impact"><span>Best plan · Extra profit vs. no transfers</span><strong>${cash(best.profit)}</strong>
          <p>${lots(best.saved,'extra sale')} × ${cash(margin)} after product costs, minus ${cash(best.cost)} for transport.</p></div>
        <div class="p-next">
          <div class="ex-tag">Profit vs. volume</div>
          <p>Try a different weekend. If demand rises 30%, is a second trip worth it for three extra sales?</p>
        </div>
        <div class="od-actions"><button type="button" id="pEdit">${quick?'Try a transfer':'Edit plan'}</button>${nextButton('pTest','Can selling less earn more?')}</div>`);
      el('pEdit').onclick=()=>go(1);
      el('pApply').onclick=()=>{state.manual=true;state.m=best.m;state.y=best.y;go(1)};
      el('pTest').onclick=()=>{state.testRate=defaultMargin;go(2,true)};
      inspection();
    }
    function lastSales(){
      layout(title('Sell the last 3 bags?')+
        `<p>With a 30% weekend increase, Olaya needs 38 more bags. Malqa can spare 35. The last three would need a separate trip from Yasmin.</p>
         <div id="pTestCompare"></div>
         <p class="p-note">Both plans use Malqa. Only the second pays Yasmin’s fixed fee of SAR 120 plus SAR 4 per bag.</p>`,
        `<div><div class="ex-tag">Profit vs. volume · +30% demand</div>
          <h3>Is the second trip worth it?</h3>
          <p>Change what you earn on each bag after product costs. Watch when the best plan switches.</p></div>
         <div>${slider('pMargin','Contribution per bag',60,1,state.testRate)}
           <div class="ex-row p-money"><span>3 additional sales</span><b id="pLastValue"></b></div>
           <div class="ex-row p-money"><span>Extra trip</span><b id="pLastCost"></b></div>
         </div>
         <div class="ex-impact" aria-live="polite"><span>Most profitable decision</span><strong id="pChoice"></strong><p id="pWhy"></p></div>
         <div class="od-actions"><button type="button" id="pBreakEven">Break-even</button>${nextButton('pReturn','Back to my results')}</div>`);
      const input=el('pMargin');
      input.min=15;
      input.oninput=()=>{state.testRate=+input.value;refreshModel();lastNumbers()};
      el('pBreakEven').onclick=()=>{input.value=routeCost(stores[2],3)/3;input.oninput()};
      el('pReturn').onclick=()=>go(2);
      lastNumbers();
    }
    function lastNumbers(){
      const first=calculate(forecast,35,0,margin),full=calculate(forecast,35,3,margin);
      const difference=full.profit-first.profit;
      plan=best;
      controls('pMargin',cash(margin));
      el('pTestCompare').innerHTML=comparison(first,full,['Move 35','Move 38'],difference<0?'p-left':difference>0?'p-right':'p-tie');
      set('pLastValue',cash(3*margin));set('pLastCost',cash(full.cost-first.cost));
      set('pChoice',difference<0?'Skip the trip':difference>0?'Send all 38 bags':'Same profit either way');
      set('pWhy',difference<0?
        `Sell three fewer bags and earn ${cash(-difference)} more. The trip costs more than those sales bring in.`:
        difference>0?`The three extra sales now cover the trip and add ${cash(difference)} in profit.`:
        `At ${cash(margin)} per bag, the three sales exactly cover the trip. Either plan adds ${cash(first.profit)} over making no transfers.`);
      inspection();
    }
    function go(stage,experiment=false,focus=true){
      if(stage!==2)quick=false;
      else if(state.stage!==2)quick=state.stage===0;
      state.stage=stage;state.experiment=experiment;
      el('exBeyond').hidden=stage!==2;
      trend=details=false;selected=0;
      refreshModel();
      rail.querySelectorAll('button').forEach((b,i)=>{
        if(stage===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
        b.classList.toggle('od-past',i<stage&&!(quick&&i===1));
        b.firstElementChild.innerHTML=icon(i<stage&&!(quick&&i===1)?'done':['bars','truck','profit'][i]);
      });
      if(experiment)lastSales();else [risk,transfers,results][stage]();
      if(!focus)return;
      panel.scrollTop=0;panel.querySelector('article').scrollTop=0;
      el('heading').focus({preventScroll:true});
      if(!still)el('profitStage').animate([{opacity:.48,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:270,easing:'ease-out'});
    }
    listen('exStores',i=>{selected=i;chart()});
    el('exMath').onclick=()=>{details=!details;chart()};
    el('showTrend').onclick=()=>{
      trend=!trend;inspection();
      const parent=el('profitStory');
      if(parent.getBoundingClientRect().top<panel.getBoundingClientRect().top+42)
        parent.scrollIntoView({behavior:still?'instant':'smooth',block:'start'});
    };
    rail.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(i!==state.stage||state.experiment)go(i)});
    el('exReset').onclick=()=>{state=defaults();go(0)};
    go(0,false,false);
  }
  return {open};
})();
