// Keep the standalone scenarios isolated from the site's card and dialog styles.
const trellisView=(()=>{
'use strict';
const host=document.getElementById('trellis-host');
const shadow=host.attachShadow({mode:'open'});
shadow.append(document.getElementById('trellis-layout').content.cloneNode(true));
const names=trellisCapabilities;
const isTrellis=hash=>hash.startsWith('#trellis-')&&Object.hasOwn(names,hash.slice(9));
const $=selector=>shadow.querySelector(selector);
const play=$('#play'), modal=$('#modal'), stage=$('#stage');
function backToProducts(){
  if(history.state?.fromProducts)history.back();
  else{
    history.replaceState({path:0},'','#products');
    close();
  }
}
let example = '', result = false, lowerDemand = false;
const sym = content => `<svg aria-hidden="true" viewBox="0 0 24 24">${content}</svg>`;
const check = sym('<path d="m4.8 12.4 4.7 4.6L19 7"/>');
const kitchen = sym('<path d="M6 14a5 5 0 0 1 0-10 7 7 0 0 1 12 0 5 5 0 0 1 0 10v7H6v-7m0 3h12"/>');
const people = sym('<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1.5C2 12 16 12 16 18.5V20M16 5a3.5 3.5 0 0 1 0 6.5M18 15c2 .5 4 1.4 4 4.5"/>');
const tag = sym('<path d="M3 3h10l9 9-10 10-9-9Z"/><circle cx="8" cy="8" r="1.3"/>');
const go = sym('<circle cx="12" cy="12" r="9.5"/><path d="m10 8 6 4-6 4z" fill="currentColor" stroke="none"/>');
const channelIcons=[
 sym('<path d="M4 3v5a3 3 0 0 0 6 0V3M7 3v18M19 3c-3 1-5 6-5 11h5M19 3v18"/>'),
 sym('<path d="M5 8h14l2 13H3zM9 10V6a3 3 0 0 1 6 0v4"/>'),
 sym('<path d="M2 6h12v11H7m-4 0H2V6m12 3h4l4 5v3h-2m-4 0h-2M5 10h5"/><circle cx="5" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>')
];


const button = (label, id, cls='main') => `<button data-do="${id}" class="${cls}">${label}</button>`;
const note = (title, text) => `<div class="note"><b>${title}</b><p>${text}</p></div>`;
const intro = (where, head, copy, extra='') => `<section class="story">
  <div class="pix kicker">${where}</div><h2 id="scene" tabindex="-1">${head}</h2>
  ${copy ? `<p>${copy}</p>` : ''}${extra}</section>`;
const sheet = (title, body, action='') => `<section class="paper">
  <h3>${title}</h3>${body}${action ? `<div class="controls">${action}</div>` : ''}</section>`;
const row = (label,value,cls='') => `<div class="pair ${cls}"><span>${label}</span><strong>${value}</strong></div>`;
const item = (icon, title, text, amount='') => `<div class="item">
  <span class="glyph">${icon}</span><div><div class="split"><b>${title}</b>${amount ? `<strong>${amount}</strong>` : ''}</div><p>${text}</p></div></div>`;
const outcome = (text, desc) => `<div class="outcome"><b>${text}</b><p>${desc}</p></div>`;
const view = text => button(text,'see');
const back = text => button(text,'return','inline');
const historyList = events => `<ol class="events">${events.map(([date,title,detail],i) =>
  `<li style="--i:${i}"><time>${date}</time><div><b>${title}</b><p>${detail}</p></div></li>`
).join('')}</ol>`;

// These are two fictional, prewritten plans. This preview contains no optimizer.
function profit(){
  if(result) return profitResult();
  const plan = lowerDemand
    ? item(kitchen,'Chicken kabsa','At Yasmin, prepare 166 portions instead of 180 on 24 quieter nights.','SAR 4,704')
    : item(tag,'Family Box','Let the current promotion expire at six branches.','SAR 56,000');
  const shift = item(people,'Grill overtime','Schedule two Malqa cooks at Olaya for 12 dinners. Travel costs are included.','SAR 5,520');
  return intro('12 Riyadh branches · 6 weeks left',
    lowerDemand?'The revised plan could save <em>SAR&nbsp;10,224.</em>':'Two changes could add <em>SAR&nbsp;61,520.</em>',
    lowerDemand?'With fewer guests paying full price, Trellis recommends renewing the offer and reducing kabsa prep instead.':
    'Quarterly operating profit is forecast to fall SAR&nbsp;450,000 short.',
    `<div class="gauge">${row('Share of the gap covered',lowerDemand?'2.3%':'13.7%')}
    <div class="track"><i style="width:${lowerDemand?'2.3':'13.7'}%"></i></div></div>`) +
    sheet(lowerDemand?'Revised recommendations':'Trellis recommends', (lowerDemand?shift+plan:plan+shift),
    view('See how the plan performed') + button('Why these recommendations?','reason','inline'));
}

function explain(){
  const starting = note('Family Box · Six branches',
    'Past sales suggest 8,000 full-price orders versus 10,000 on promotion. That keeps 80% of orders, with SAR&nbsp;32 left per box instead of SAR&nbsp;20.');
  const revised = note('Family Box · Keep the offer',
    'At 60% of the usual volume, full-price sales would leave the six branches SAR&nbsp;8,000 worse off. Trellis recommends renewing the offer.');
  const prep = note('Chicken kabsa · Yasmin',
    'Across eight comparable dinners, Yasmin prepared 180 portions a night, sold 158 on average and discarded 22. Preparing 166 covers the busiest night. Each portion saved is worth SAR&nbsp;14. A missed sale costs SAR&nbsp;28 in contribution.');
  const staff = note('Grill coverage · Malqa and Olaya',
    'On Thursdays and Fridays, Malqa needs four of its six grill cooks. With both managers’ approval, the other two can cover Olaya’s overtime shifts. Travel is already deducted.');
  openBox('Why these recommendations?', `<p>The team has time to try two changes this quarter.</p>
    ${lowerDemand?revised+prep:starting}${staff}
    ${lowerDemand?'':'<p class="hint">What if only 60% of orders remain at full price?</p>'}
    <div class="actions">${button(lowerDemand?'Restore the original forecast':'See the plan at lower demand','adapt')}</div>`);
}

function profitResult(){
  const gain = lowerDemand?'8,912':'51,000';
  const diff = lowerDemand?'1,312':'10,520';
  const observed = lowerDemand?'2,558,912':'2,601,000';
  return intro('Quarter end · Sample outcome', `Profit finished <em>SAR&nbsp;${gain}</em> above forecast.`,
    `That’s SAR&nbsp;${diff} below plan. ${lowerDemand?'Two bookings required larger batches':'Family Box sales fell 300 orders short'} and Malqa needed both cooks twice.`,
    `<div class="readings">${row('Original forecast','SAR 2,550,000')}${row('Operating profit','SAR '+observed,'sum')}</div>`) +
    sheet('What finance verified',
    item(check,'Overtime saved','Payroll confirmed 120 fewer overtime hours. Travel cost SAR&nbsp;800.','SAR 4,600') +
    (lowerDemand?item(check,'Food costs saved','Kitchen records showed 308 fewer wasted portions over 22 dinners. Two large bookings needed full batches.','SAR 4,312'):
    item(tag,'Family Box estimate','The six branches sold 7,700 boxes at full price. Trellis compared that result with projected sales under the offer.','SAR 46,400'))+
    outcome(lowerDemand?'SAR 8,912 verified':'SAR 4,600 verified',lowerDemand?'Payroll and kitchen records confirm both savings.':'Only the overtime savings are confirmed.'),
    back('Back to the plan'));
}

function transparency(){
  const where = 'Hittin · Chicken shawarma platter';
  if(!result) return intro(where, 'Sales rose 20%. <em>We kept SAR&nbsp;3,000 less.</em>',
    'More guests ordered through delivery. Fees and packaging halved what Hittin kept from each SAR&nbsp;50 platter.') +
    sheet('After direct costs',
      `<div class="bars">${[['Dine-in',30],['Delivery',15]].map(([channel,n])=>`<div>${row(channel,'SAR '+n)}
       <div class="track"><i style="width:${n===30?100:50}%"></i></div></div>`).join('')}</div>`,
      view('See where the difference went'));
  return intro(where, 'Delivery grew. <em>Dine-in fell.</em>',
    'Hittin sold 200 more platters this week. The extra delivery orders didn’t make up for the lost dine-in sales.',
    `<div class="readings">${row('400 fewer dine-in orders','−SAR 12,000')+row('600 extra deliveries','+SAR 9,000')+row('Change in contribution','−SAR 3,000','sum')}</div>`)+
    sheet('Where each SAR 50 went',`<table>
      <thead><tr><th>Per platter</th><th>Dine-in</th><th>Delivery</th></tr></thead>
      <tbody><tr><th>Price</th><td>50</td><td>50</td></tr><tr><th>Ingredients</th><td>−20</td><td>−20</td></tr>
      <tr><th>App fees</th><td>0</td><td>−10</td></tr><tr><th>Packaging</th><td>0</td><td>−5</td></tr></tbody>
      <tfoot><tr><th>Left per platter</th><td>30</td><td>15</td></tr></tfoot></table>
      <p class="caption">Contribution is what remains for wages, rent and other operating costs.</p>`, back('Back to the comparison'));
}

function recovery(){
  if(!result) return intro('Olaya · June payout','Trellis found a <em>SAR&nbsp;4,500 overcharge.</em>',
    'Commission fell to 17% on 1 June. The delivery app kept charging 18% on all 5,590 orders.') +
    sheet('Olaya’s payout',
      `<div class="readings">${row('Expected payout','SAR 369,500')+row('Received','SAR 365,000')+row('Overcharge','SAR 4,500','sum')}</div>`,
      view('See how the money was recovered'));
  return intro('Olaya · Follow-up', 'The money came back. <em>So did the error.</em>',
    'The bank confirmed the full June recovery. Trellis spotted the old rate again on 1,240 July orders.',
    outcome('SAR 1,000 still outstanding','Finance has a new claim for July. The June recovery stays closed.')) +
    sheet('From claim to cash', historyList([
      ['30 Jun','Finance approves the claim','Trellis links the affected orders to the signed rate.'],
      ['4 Jul','The app issues a credit','The SAR 4,500 credit is still awaiting payment.'],
      ['8 Jul','The bank confirms payment','Trellis matches the credit to the deposit and counts it once.'],
      ['9 Jul','The overcharge returns','Trellis flags the new charges for finance.']
    ]), back('Back to the payout'));
}

function channels(done){
  return `<div class="channels">${['Dine-in','Pickup','Delivery'].map((v,i)=>
     `<div class="${i===2&&!done?'off':''}">${channelIcons[i]}<b>${v}</b>
      <span>${i===2&&!done?'Paused':'Available'}</span></div>`).join('')}</div>`;
}

function operations(){
  if(!result) return intro('Olaya · Lunch service','The fryer is fixed. <em>Delivery is still paused.</em>',
    'Guests can order the crispy chicken combo in the restaurant or for pickup. Trellis spotted that the app was still blocking orders.') +
    sheet('Crispy chicken lunch combo',channels(false),view(go+'Watch the resolution'));
  return intro('Olaya · Service restored','Guests can order <em>the combo again.</em>',
    'When the delivery coordinator missed the request, Trellis alerted the area manager. The team confirmed a test order reached the kitchen.',
    channels(true))+
    sheet('From repair to verified order',historyList([
      ['12:40','Maintenance fixes the fryer','The combo is still paused on the app.'],
      ['12:44','Hind approves relisting','Only the combo is ready. The mango shake stays offline.'],
      ['12:47','Trellis escalates the request','No reply from the coordinator. Rana, the area manager, takes over.'],
      ['12:52','Rana restores the listing','The team checks that guests can order.'],
      ['12:54','Test order #482 reaches the kitchen','Hind confirms delivery is back.']
    ]),back('Back to the incident'));
}

const scenes = {profit, transparency, recovery, operations};
function render(){
  play.dataset.kind = example;
  play.dataset.view = result ? 'outcome' : 'finding';
  $('#caseTitle').textContent = 'Trellis · ' + names[example];
  stage.innerHTML = scenes[example]();
  if(!play.open) play.showModal();
  play.scrollTop = 0;
  $('#scene').focus({preventScroll:true});
  $('#announcer').textContent = '';
}
function show(hash){
  if(!isTrellis(hash))return;
  if(modal.open)modal.close();
  example=hash.slice(9);
  result=lowerDemand=false;
  host.setAttribute('data-open','');
  render();
}
function close(){
  if(!play.open)return;
  if(modal.open)modal.close();
  play.close();
  host.removeAttribute('data-open');
  document.querySelector('[data-trellis="'+example+'"]')?.focus({preventScroll:true});
  example='';
}
function openBox(title,body){
  $('#detail').innerHTML = `<h2 id="dialogTitle" tabindex="-1">${title}</h2>${body}`;
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
  $('#dialogTitle').focus({preventScroll:true});
}
function about(){
  openBox('How Trellis works',
    note('Business transparency','Trellis explains what changed across dishes, channels and branches, and what it means for profit.')+
    note('Profit assurance','It flags overcharges, tracks repayments and checks whether the problem returns.')+
    note('Prescriptive profit intelligence','It weighs costs, expected demand and operational limits to recommend the changes most likely to improve profit.')+
    note('Accountable execution &amp; verified outcomes','It follows up with the people responsible and checks what happened after the decision.')+
    `<div class="actions">${button('Discuss Trellis','contact')}</div>`);
}
function contact(){
  if(modal.open)modal.close();
  const formPanel=document.getElementById('panel');
  delete formPanel.dataset.lab;
  delete formPanel.dataset.demo;
  window.openBrief(2,names[example]);
}
shadow.addEventListener('click',e=>{
  const el = e.target.closest('[data-do]');
  if(!el) return;
  switch(el.dataset.do){
    case 'exit': return backToProducts();
    case 'close': return modal.close();
    case 'see': result=true; return render();
    case 'return': result=false; return render();
    case 'about': return about();
    case 'contact': return contact();
    case 'reason': return explain();
    case 'adapt':
      modal.close();
      lowerDemand=!lowerDemand;
      render();
      $('#announcer').textContent = lowerDemand ?
        'Trellis kept the Family Box offer and switched to smaller kabsa batches. Estimated savings are SAR 10,224.' :
        'The original plan is restored. Potential gain is SAR 61,520.';
      break;
  }
});
play.addEventListener('cancel',e=>{e.preventDefault();backToProducts()});
[play,modal].forEach(dialog=>dialog.addEventListener('click',e=>{
  if(e.target!==dialog) return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom){
    if(dialog===play) backToProducts();
    else modal.close();
  }
}));

return {isTrellis,show,close};
})();
