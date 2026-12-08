// Only send the service name, never the referrer's path or query.
(function () {
  if (!document.referrer || typeof window.ym !== 'function') return;
  var host = new URL(document.referrer).hostname;
  var services = {
    'chatgpt.com': 'ChatGPT', 'chat.openai.com': 'ChatGPT',
    'perplexity.ai': 'Perplexity', 'gemini.google.com': 'Gemini',
    'claude.ai': 'Claude', 'copilot.microsoft.com': 'Copilot',
    'alice.yandex.ru': 'Алиса', 'alice.yandex.com': 'Алиса'
  };
  Object.keys(services).some(function (domain) {
    if (host !== domain && !host.endsWith('.' + domain)) return false;
    window.ym(113761709, 'params', { ai_referrer: services[domain] });
    return true;
  });
})();
