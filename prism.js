// The two faces use the original Aventric wordmark's symbol coordinates.
(() => {
  const host = document.querySelector('.prism');
  const faces = ['525.84,1392.33 766.67,605.86 1223.75,605.86','888.39,983.95 1349.09,983.95 1474.16,1394.14'];
  let art = `<svg viewBox="426 425 1240 1120" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="a" x1="0%" x2="85%" y1="0%" y2="80%">
      <stop stop-color="#e7faff"/><stop offset=".18" stop-color="#b8cbff"/><stop offset=".36" stop-color="#556aff"/><stop offset=".52" stop-color="#293cdc" stop-opacity=".72"/><stop offset=".68" stop-color="#152a91" stop-opacity=".42"/><stop offset=".87" stop-color="#718aff"/><stop offset="1" stop-color="#e8faff"/>
    </linearGradient>
    <linearGradient id="b" x1="85%" x2="30%" y1="100%" y2="0%">
      <stop stop-color="#768aff"/><stop offset=".3" stop-color="#1731cb"/><stop offset=".68" stop-color="#4055f2" stop-opacity=".7"/><stop offset=".95" stop-color="#b4d6ff"/><stop offset="1" stop-color="#ffffff"/>
    </linearGradient>
    <linearGradient id="rim" x2=".8" y2=".5">
      <stop stop-color="#fff"/><stop offset=".25" stop-color="#749cff"/><stop offset=".44" stop-color="#e1feff"/><stop offset=".7" stop-color="#6077ff"/><stop offset=".91" stop-color="#314dfd"/><stop offset="1" stop-color="#9bc4ff"/>
    </linearGradient>
    <linearGradient id="beam" x1="0%" y1="50%" x2="95%" y2="90%">
      <stop stop-color="#09126b"/><stop offset=".22" stop-color="#3445ff"/><stop offset=".43" stop-color="#808dff"/><stop offset=".56" stop-color="#2245f8"/><stop offset=".78" stop-color="#111569"/><stop offset=".96" stop-color="#5958fd"/><stop offset="1" stop-color="#f4eeff"/>
    </linearGradient>
    <linearGradient id="flash" gradientTransform="rotate(25)">
      <stop stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#e9fcff" stop-opacity="0"/><stop offset=".6" stop-color="#e9fcff" stop-opacity=".67"/><stop offset=".65" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <filter id="light" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="20"/></filter>
  </defs>`;
  faces.forEach((f,j)=>{
    art += '<g class="facet f'+j+'">';
    const coords=f.split(' ').map(p=>p.split(',').map(Number));
    const back=coords.map(([x,y])=>[x+120,y+106]);
    art+=`<polygon points="${back.join(' ')}" fill="#2739f5" filter="url(#light)" opacity=".74"/>`;
    coords.forEach((point,i)=>{
      const k=(i+1)%3;
      art+=`<polygon points="${[point,coords[k],back[k],back[i]].join(' ')}" fill="url(#beam)" opacity=".75"/>`;
    });
    for(let i=20;i>=0;i--) {
      const z=i/20;
      art+=`<polygon points="${f}" transform="translate(${120*z},${106*z})" stroke="url(#rim)" stroke-linejoin="round" stroke-width="${i%5===0?3:1.5}" stroke-opacity="${i%5===0?.97:.69}" fill="${i?'#2032e2':j?'url(#b)':'url(#a)'}" fill-opacity="${i?.027:.91}"/>`;
    }
    art+=`<polygon points="${f}" fill="url(#flash)" class="glint"/><polygon points="${f}" stroke="#c6deff" stroke-width="3.5" stroke-linejoin="round"/>`;
    coords.forEach(([x,y],i)=>{
      art+=`<path d="M${x},${y}l120,106" stroke="#cce5ff" stroke-width="2.3"/>`;
      if (i===1||j&&i===0) art+=`<circle cx="${x}" cy="${y}" r="28" fill="#cbf6ff" filter="url(#light)"/>`;
    });
    art+='</g>';
  });
  host.innerHTML=art+'</svg>';
  const reveal = new IntersectionObserver(([entry]) => {
    host.classList.toggle('in', entry.isIntersecting);
  });
  reveal.observe(host);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if(matchMedia('(pointer:fine)').matches){
    const hero = host.closest('.cta');
    hero.addEventListener('pointermove',e=>{
      host.style.setProperty('--tilt', (e.clientX/innerWidth-.5)*16+'deg');
      host.style.setProperty('--lift', (.5-e.clientY/innerHeight)*16+'deg');
    });
    hero.addEventListener('pointerleave',()=>{host.style.removeProperty('--tilt');host.style.removeProperty('--lift');});
  }
})();
