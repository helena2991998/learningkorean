// Cầu nối giữa trang Nghe Hàn và phần nền của tiện ích.
(() => {
  const VERSION = chrome.runtime.getManifest().version;
  const hello = () => window.postMessage({ source: 'nghehan-ext', type: 'ready', version: VERSION }, location.origin);

  window.addEventListener('message', e => {
    if (e.source !== window || !e.data || e.data.source !== 'nghehan-app') return;
    const d = e.data;
    if (d.type === 'ping') return hello();
    let msg = null;
    if (d.type === 'getCaptions' && /^[\w-]{11}$/.test(d.videoId || '')) msg = { type: 'getCaptions', videoId: d.videoId };
    if (d.type === 'translate' && Array.isArray(d.texts)) msg = { type: 'translate', texts: d.texts.slice(0, 3000).map(t => String(t).slice(0, 500)) };
    if (msg) {
      chrome.runtime.sendMessage(msg, payload => {
        if (chrome.runtime.lastError) payload = { ok: false, reason: 'error', message: 'Tiện ích lỗi: ' + chrome.runtime.lastError.message };
        window.postMessage({ source: 'nghehan-ext', type: 'result', reqId: d.reqId, payload }, location.origin);
      });
    }
  });

  hello();
  document.addEventListener('DOMContentLoaded', hello);
})();
