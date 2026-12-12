(() => {
  const el = id => document.getElementById(id);
  const cards = [...document.querySelectorAll('.models article')];
  const qty = el('amount'), shade = el('shade'), heat = el('heat'), box = el('box'), names = el('personal');
  const file = el('upload'), quote = el('quote'), message = el('errorArt');
  const money = n => n.toLocaleString('ru-RU') + ' ₽';
  let generation = 0, pending = false;
  function refresh() {
    const n = qty.valueAsNumber, valid = qty.validity.valid;
    quote.disabled = !valid || pending;
    el('statusM').textContent = valid ? 'Расчёт на ' + n.toLocaleString('ru-RU') + ' шт. с печатью' : 'Введите целое число от 10 до 1 000 000.';
    cards.forEach((card, i) => {
      const [limits, prices] = JSON.parse(card.dataset.prices);
      const price = prices[limits.filter(min => min <= n).length - 1];
      const unit = Math.round(price * (names.checked ? 1.3 : 1)) + (box.checked ? 50 : 0);
      card.querySelector('strong').textContent = valid ? money(n * unit) : '—';
      card.querySelector('small').textContent = valid ? money(unit) + ' за штуку' : '';
      const dest = card.querySelector('h3 a').href;
      const params = new URLSearchParams({compare:1,n,box:+box.checked,names:+names.checked});
      if (i === 1) params.set('color',shade.value);
      card.querySelector('.choose').href = dest + (valid ? '#' + params : '#calc');
    });
    const color = cards[1].querySelector('.blank');
    const src = 'assets/img/mugc-inner-' + shade.value + '.webp';
    if (color.getAttribute('src') !== src) color.src = src;
    cards[3].style.setProperty('--warm', heat.value + '%');
    cards[3].querySelector('.art').style.opacity = heat.value / 100;
  }
  const sample = cards[0].querySelector('.art').getAttribute('src');
  function showLogo(data) {
    cards.forEach(card => {
      const logo = card.querySelector('.art');
      logo.src = data || sample;
      logo.alt = data ? 'Ваш логотип' : 'Горный пейзаж на закате';
    });
    file.parentElement.querySelector('span').textContent = data ? 'Заменить логотип' : 'Загрузить логотип';
    el('clearArt').hidden = !data;
  }
  el('clearArt').onclick = () => {
    generation++; pending = false; file.value = ''; message.textContent = ''; showLogo(''); refresh();
  };
  file.onchange = async () => {
    const source = file.files[0], version = ++generation;
    showLogo(''); message.textContent = ''; pending = true; refresh();
    let url;
    try {
      if (!source) return;
      if (!['image/png','image/jpeg','image/webp'].includes(source.type) || source.size > 10485760) throw Error();
      const image = new Image();
      url = URL.createObjectURL(source);
      image.src = url;
      await image.decode();
      if (version !== generation) return;
      const scale = Math.min(1,1000 / Math.max(image.width,image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1,Math.round(image.width*scale));
      canvas.height = Math.max(1,Math.round(image.height*scale));
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
      showLogo(canvas.toDataURL());
    } catch {
      if (version === generation) { file.value = ''; message.textContent = 'Не удалось прочитать файл. Выберите PNG, JPG или WebP до 10 МБ.'; }
    } finally {
      if (url) URL.revokeObjectURL(url);
      if (version === generation) { pending = false; refresh(); }
    }
  };
  [qty,shade,box,names,heat].forEach(field => field.addEventListener('input',refresh));
  refresh();
  quote.onclick = async () => {
    if (!qty.reportValidity() || pending) return;
    const copies = cards.map(card => card.cloneNode(true));
    const label = shade.selectedOptions[0].textContent;
    const options = [qty.value+' шт.', names.checked?'разные имена':'один макет',box.checked?'с коробками':'без коробок'].join(' · ');
    const temperature = heat.value;
    try {
      await Promise.all(copies.map(async (card,i) => {
        const art = card.querySelector('.art');
        if (art.getAttribute('src') === sample) art.remove();
        const image = card.querySelector('.blank');
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width=image.naturalWidth; canvas.height=image.naturalHeight;
        canvas.getContext('2d').drawImage(image,0,0);
        image.src=canvas.toDataURL('image/webp',0.92);
        card.querySelector('.options').textContent = i===1?'Цвет — '+label:i===3?'Нагрев — '+temperature+'%':'';
        card.querySelector('.choose').remove();
        card.querySelector('h3 a').href = 'https://promoznachki.ru/' + card.querySelector('h3 a').getAttribute('href');
      }));
      const page = `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>КП — Кружки с логотипом</title>
      <style>body{max-width:800px;margin:3% auto;padding:10px;font:16px Georgia;color:#222}section{display:grid;grid-template-columns:1fr 1fr;gap:12px}article{border:1px solid #ccc;padding:12px;text-align:center;break-inside:avoid}a{color:#943800}h3,p{margin:7px 0}.mock{width:205px;max-width:100%;margin:auto;position:relative;aspect-ratio:5/4}.blank{width:100%;height:100%;object-fit:contain}.art{position:absolute;width:37%;height:39%;left:39.5%;top:54%;object-fit:contain;transform:translate(-50%,-50%);mix-blend-mode:multiply}article:first-child .art{left:40%;width:32%}.mock i{position:absolute;inset:22% 33% 2% 14%;background:linear-gradient(90deg,#bbb,white 42%,#eee 80%,#bbb);border-radius:0 0 50% 50% / 0 0 13% 13%;mask-image:linear-gradient(to top,black var(--warm),transparent calc(var(--warm) + 10%));print-color-adjust:exact}strong,small{display:block}strong{font-size:21px}@media screen and (max-width:520px){section{grid-template-columns:1fr}}@media print{body{margin:0;font-size:13px}.mock{width:165px}}</style>
      <body>ПромоЗначки · ${new Date().toLocaleDateString('ru-RU')}<h2>Предварительное коммерческое предложение</h2>
      <p>Кружки с полноцветной печатью · ${options}</p><section>${copies.map(c=>c.outerHTML).join('')}</section>
      <p>Варианты рассчитаны отдельно. Примерка ориентировочная. Срок изготовления — 5–7 рабочих дней после оплаты и согласования макета. Доставка оплачивается отдельно. Не является публичной офертой.</p>
      sales@promoznachki.ru · promoznachki.ru</body></html>`;
      const a = document.createElement('a');
      a.href=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}));
      a.download='КП-кружки-'+qty.value+'.html';
      document.body.append(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    } catch { message.textContent='Не удалось загрузить фото для КП. Обновите страницу и повторите попытку.'; }
  };
})();
