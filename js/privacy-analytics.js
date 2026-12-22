// Optional analytics is off until the visitor expressly allows it.
(function () {
  'use strict';
  var key = 'promoznachki-analytics-2026-12-22';
  var choice = null;
  try { choice = localStorage.getItem(key); } catch (e) {}
  var loaded = false;
  function enableAnalytics() {
    if (loaded) return;
    loaded = true;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.appendChild(script);
    window.ym(113761709, 'init', {clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false});
    var referrals = document.createElement('script');
    referrals.src = '/js/referrals.js?v=1';
    document.head.appendChild(referrals);
    document.querySelectorAll('form').forEach(function (form) {
      var sent = false;
      function check() {
        if (!sent && form.classList.contains('is-sent')) {
          sent = true;
          window.ym(113761709, 'reachGoal', 'lead');
        }
      }
      check();
      new MutationObserver(check).observe(form, {attributes: true, attributeFilter: ['class']});
    });
  }

  var panel = document.createElement('section');
  panel.className = 'privacy-banner';
  panel.setAttribute('aria-label', 'Настройки аналитики и cookie');
  panel.hidden = choice === 'allow' || choice === 'deny';
  panel.innerHTML = '<div><p style="margin:0">Мы используем файлы cookie для работы сайта. Нажимая «Принять», вы соглашаетесь на использование cookie сервиса Яндекс Метрика. Закрытие окна — без аналитики. Подробнее — в <a href="/politika-konfidencialnosti.html">политике конфиденциальности</a> и <a href="/politika-konfidencialnosti.html#p8">условиях использования cookie</a>.</p></div><div class="privacy-banner-actions" style="align-items:center"><button type="button" class="privacy-choice privacy-allow">Принять</button><button type="button" class="privacy-choice privacy-deny" aria-label="Закрыть без аналитики" title="Закрыть без аналитики" style="border:0;background:transparent;padding:4px 8px;flex:0 0 auto;font-size:22px;line-height:1">×</button></div>';
  panel.style.maxWidth = '800px';
  panel.style.marginLeft = '0';
  document.body.appendChild(panel);
  function setChoice(value) {
    var previous = choice;
    choice = value;
    try { localStorage.setItem(key, value); } catch (e) {}
    panel.hidden = true;
    if (value === 'allow') enableAnalytics();
    if (value === 'deny' && previous === 'allow' && loaded) {
      // Remove the counter and stop its observers by reloading with opt-out persisted.
      // If localStorage is unavailable, the next page also defaults to no analytics.
      location.reload();
    }
  }
  panel.querySelector('.privacy-deny').addEventListener('click', function () { setChoice('deny'); });
  panel.querySelector('.privacy-allow').addEventListener('click', function () { setChoice('allow'); });
  document.querySelectorAll('[data-privacy-settings]').forEach(function (button) {
    button.addEventListener('click', function () {
      panel.hidden = false;
      panel.querySelector('.privacy-deny').focus();
    });
  });
  if (choice === 'allow') enableAnalytics();
})();
