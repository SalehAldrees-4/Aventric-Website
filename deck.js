// The menu and the active demo use the same names, colours and actions.
const trellisCapabilities=Object.freeze({
  profit:'Profit optimization',
  transparency:'Business transparency',
  recovery:'Profit assurance',
  operations:'Accountable execution'
});
const solutionDeck=(()=>{
  const deck=$('.solution-deck');
  const slots=[...deck.querySelectorAll('.solution')];
  const play='<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" stroke-width="1.2"/><path fill="currentColor" d="M7.15 5.7 12.3 9l-5.15 3.3Z"/></svg>';
  const productInfo=[
    {kind:'trellis',title:'Trellis',
     copy:'Know where your restaurants are losing profit. See which decisions pay off.'},
    {kind:'convoy',title:'Convoy',stage:'Soon',unavailable:true,
     copy:'See which kitchens received a recalled batch and confirm who set it aside.'}
  ];
  const services=slots.map(slot=>({
    kind:slot.dataset.kind,content:slot.querySelector('.drop-details')
  }));
  function addLinks(content,kind){
    const demos=cases.filter(demo=>demo.service===kind).reverse();
    content.querySelector('.demo-links').innerHTML=demos.map(({id,name})=>
      '<button type="button" class="try-case" data-action="'+id+'" aria-haspopup="dialog">'+play+'<span>'+name+'</span></button>'
    ).join('');
  }
  for(const {kind,content} of services){
    addLinks(content,kind);
  }
  const products=productInfo.map(({kind,title,stage,copy,unavailable},index)=>{
    const content=document.createElement('div');
    content.className='drop-details product-details';
    content.innerHTML='<h3 aria-label="'+title+'">'+brand(index)+'</h3>'+
      (stage?'<small class="product-stage">'+stage+'</small>':'')+'<p>'+copy+'</p>';
    if(kind==='trellis')content.querySelector('p').insertAdjacentHTML('afterend','<span class="short-position">Profit intelligence for restaurants</span>');
    if(unavailable){
      content.setAttribute('role','group');
      content.setAttribute('aria-label',title);
      content.setAttribute('aria-disabled','true');
    }else{
      content.insertAdjacentHTML('beforeend','<div class="demo-links" role="group" aria-label="Trellis capabilities"></div>');
      content.querySelector('.demo-links').innerHTML=Object.entries(trellisCapabilities).map(([id,name])=>
        '<button type="button" class="try-case" data-trellis="'+id+'" aria-haspopup="dialog">'+play+name+'</button>'
      ).join('');
    }
    return {kind,content};
  });
  const nav=$('#scope .section-jumps');
  function choose(isProduct){
    const title=isProduct?'SaaS Products':'Custom Solutions';
    $('#serviceTitle').textContent=title;
    nav.setAttribute('aria-label',title+' shortcuts');
    nav.lastElementChild.hash=isProduct?'#product-process':'#process';
    (isProduct?products:services).forEach(({kind,content},i)=>{
      slots[i].dataset.kind=kind;
      if(content.parentElement!==slots[i])slots[i].replaceChildren(content);
    });
  }
  // The details are permanent. Only the individual examples open a dialog.
  deck.addEventListener('click',e=>{
    const launch=e.target.closest('.try-case');
    if(!launch||launch.hasAttribute('data-trellis'))return;
    launch.focus({preventScroll:true});
    const r=launch.getBoundingClientRect();
    panel.style.setProperty('--from-x',Math.round((r.left+r.width/2-innerWidth/2)*.58)+'px');
    panel.style.setProperty('--from-y',Math.round((r.top+r.height/2-innerHeight/2)*.58)+'px');
  });
  return {choose,
    openExample(id){deck.querySelector('[data-action="'+id+'"]').click()},
    showExamples(){deck.querySelector('.try-case').focus({preventScroll:true})}};
})();
