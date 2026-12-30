// Лёгкое движение при прокрутке без скрытия контента.
(function () {
  if (!('IntersectionObserver' in window) || !('animate' in Element.prototype)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SELECTORS = [
    '.section-head', '.section-title--left',
    '.catalog-grid > li', '.adv-card', '.product-card', '.work',
    '.feature-grid > li', '.price-card', '.price-table-wrap', '.calc-card',
    '.template-card', '.pp-gallery-grid > li', '.seo-article', '.faq',
    '.chameleon-how-img', '.chameleon-steps > li', '.delivery-card', '.delivery-note',
    '.contacts-card', '.contacts-map', '.contacts-req', '.faq-group', '.policy-sec',
    '.stats-grid > *', '.steps > li', '.cta-card', '.request-card'
  ].join(',');

  // Элементы видимы сразу, в том числе без прокрутки или при сбое JS.
  var vh = window.innerHeight;
  var items = Array.prototype.filter.call(document.querySelectorAll(SELECTORS), function (el) {
    return el.getBoundingClientRect().top > vh * 0.92;
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      io.unobserve(el);
      el.animate([{ translate: '0 10px' }, { translate: '0 0' }],
        { duration: 350, easing: 'ease-out' });
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();
