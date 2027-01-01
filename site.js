// Only the public origin can use production delivery. Private reviews stay in draft mode.
const aventricSite = (() => {
  'use strict';
  const live = location.origin === 'https://aventric.io';
  const deliveryURL = ''; // Set to the deployed enquiry service URL after launch approval.
  const endpoint = live && deliveryURL ? deliveryURL : null;

  // These events contain controlled labels only. No third-party script, network
  // request, persistent identifier or form values are required to review the site.
  const track = (name, item) => {
    if (!live) return;
    (window.dataLayer ||= []).push({event: 'aventric_' + name, item});
  };
  document.addEventListener('DOMContentLoaded', () => {
    if (!live) return;
    const root = document.documentElement;
    const panel = document.querySelector('#panel');
    const play = document.querySelector('#trellis-host').shadowRoot.querySelector('#play');
    let path = '', demo = '', completed = false;
    function record() {
      const current = root.classList.contains('in-path') ? root.dataset.path : '';
      if (current && path !== current) track('path_open', current);
      path = current;
      const custom = panel.open && panel.dataset.lab;
      const scenario = play.open ? 'trellis_' + play.dataset.kind : custom || '';
      if (scenario !== demo) {
        if (scenario) track('example_open', scenario);
        completed = false;
        demo = scenario;
      }
      if (!demo || completed) return;
      const reachedResult = play.open ? play.dataset.view === 'outcome'
        : !!panel.querySelector('#exBeyond:not([hidden])');
      if (reachedResult) {
        completed = true;
        track('example_complete', demo);
      }
    }
    const observer = new MutationObserver(record);
    observer.observe(root, {attributes: true, attributeFilter: ['class','data-path']});
    observer.observe(panel, {attributes: true, subtree: true, attributeFilter: ['open','data-lab','hidden']});
    observer.observe(play, {attributes: true, attributeFilter: ['open','data-view','data-kind']});
    record();
  });
  return Object.freeze({live, endpoint, track});
})();
