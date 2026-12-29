(() => {
  const get = id => document.getElementById(id);
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', hourCycle:'h23'
  });
  function updateClock() {
    get('clock').textContent = time.format(new Date());
  }
  updateClock();
  setInterval(updateClock, 15000);

  const currency = value => 'SAR ' + (value / 100).toLocaleString('en-US', {
    maximumFractionDigits: 2
  });
  const discount = get('discount'), orders = get('orders');
  // Use halalas to keep the comparison exact, including equality at break-even.
  function calculate() {
    const rate = Number(discount.value), count = Number(orders.value);
    const usual = 100 * (6000 - 3600);
    const perMeal = (100 - rate) * 60 - 3600;
    const total = perMeal * count;
    const change = total - usual;
    const scale = Math.max(usual, total);
    get('rate').textContent = rate + '%';
    discount.setAttribute('aria-valuetext', rate+' percent');
    get('count').textContent = count;
    get('afterAmt').textContent = currency(total);
    get('before').style.transform = 'scaleX(' + (usual / scale) + ')';
    get('after').style.transform = 'scaleX(' + (total / scale) + ')';
    get('after').style.background = change < 0 ? '#f3bb93' : '#87d9b4';
    const verdict = change === 0 ? 'The promotion matches the usual contribution.' :
      currency(Math.abs(change)) + (change < 0 ? ' less' : ' more') + ' contribution.';
    const target = change === 0 ? '' : perMeal > 0 ? 'It takes at least ' + Math.ceil(usual / perMeal).toLocaleString('en-US') +
      ' orders to match the usual contribution.' : 'Each meal contributes zero, regardless of volume.';
    get('verdict').textContent = verdict + ' ' + target;
  }
  [discount, orders].forEach(el => el.addEventListener('input', calculate));
  get('reset').addEventListener('click', () => {
    discount.value = discount.defaultValue;
    orders.value = orders.defaultValue;
    calculate();
  });
  window.addEventListener('pageshow', calculate);
  calculate();
})();
