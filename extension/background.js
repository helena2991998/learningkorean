// Nghe Hàn – Phụ đề: lấy phụ đề tiếng Hàn có mốc thời gian cho một video YouTube.
// Chạy trong Chrome của bạn (đã đăng nhập YouTube), nên YouTube trả dữ liệu như khi bạn xem trên youtube.com.

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg && msg.type === 'getCaptions') {
    getCaptions(msg.videoId)
      .then(reply)
      .catch(err => reply({ ok: false, reason: 'error', message: 'Lỗi khi đọc phụ đề: ' + (err && err.message || err) }));
    return true; // trả lời bất đồng bộ
  }
});

const isKo = t => /^ko(\b|-|$)/i.test(t.languageCode || '');
const isAsr = t => t.kind === 'asr';

async function getCaptions(videoId) {
  // 1) Trang xem video: lấy khoá API, thông tin video, danh sách phụ đề dự phòng
  const html = await (await fetch(`https://www.youtube.com/watch?v=${videoId}&hl=ko`, { credentials: 'include' })).text();
  const key = (html.match(/"INNERTUBE_API_KEY":"([^"]+)"/) || [])[1];
  const pr = extractJSON(html, 'ytInitialPlayerResponse');
  const details = (pr && pr.videoDetails) || {};
  const info = { lengthSeconds: +details.lengthSeconds || undefined, author: details.author, title: details.title };

  // 2) Danh sách phụ đề: ưu tiên client ANDROID (link phụ đề không cần thêm mã xác minh)
  const candidates = [];
  if (key) {
    for (const client of [
      { clientName: 'ANDROID', clientVersion: '20.10.38', androidSdkVersion: 30, hl: 'ko' },
      { clientName: 'IOS', clientVersion: '20.10.4', deviceModel: 'iPhone16,2', hl: 'ko' }
    ]) {
      try {
        const r = await fetch(`https://www.youtube.com/youtubei/v1/player?key=${key}&prettyPrint=false`, {
          method: 'POST', credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ context: { client }, videoId })
        });
        const j = await r.json();
        const tr = tracksOf(j);
        if (tr.length) candidates.push(tr);
        if (!info.lengthSeconds && j.videoDetails) info.lengthSeconds = +j.videoDetails.lengthSeconds || undefined;
        if (!info.author && j.videoDetails) info.author = j.videoDetails.author;
      } catch (_) { /* thử client tiếp theo */ }
    }
  }
  candidates.push(tracksOf(pr));

  const all = candidates.flat();
  if (!all.length) return { ok: false, reason: 'no-captions', message: 'Video không có phụ đề nào trên YouTube.', ...info };
  if (!all.some(isKo)) return { ok: false, reason: 'no-korean', message: 'Video có phụ đề nhưng không có tiếng Hàn.', ...info };

  // 3) Thử từng danh sách: phụ đề do kênh đăng trước, rồi phụ đề tự động
  for (const want of ['manual', 'asr']) {
    for (const list of candidates) {
      const t = list.find(x => isKo(x) && (want === 'asr' ? isAsr(x) : !isAsr(x)));
      if (!t) continue;
      const cues = await downloadTrack(t.baseUrl);
      if (cues.length >= 3) return { ok: true, kind: want, lang: t.languageCode, cues, ...info };
    }
  }
  // 4) Cách chắc chắn: mở video trong tab YouTube ẩn (tắt tiếng), để chính trình phát của YouTube
  //    tải phụ đề Hàn, bắt lại đường dẫn phụ đề hợp lệ đó rồi tải nội dung.
  try {
    const r = await viaPlayerTab(videoId);
    if (r && r.cues && r.cues.length >= 3) {
      return { ok: true, kind: r.kind, lang: r.lang, cues: r.cues, ...info,
        lengthSeconds: info.lengthSeconds || r.length, author: info.author || r.author };
    }
    if (r && r.reason === 'no-korean') return { ok: false, reason: 'no-korean', message: 'Video có phụ đề nhưng không có tiếng Hàn.', ...info };
    if (r && r.reason === 'no-captions') return { ok: false, reason: 'no-captions', message: 'Video không có phụ đề nào trên YouTube.', ...info };
  } catch (e) {
    return { ok: false, reason: 'error', message: 'Không mở được tab YouTube ẩn: ' + (e && e.message || e), ...info };
  }
  return { ok: false, reason: 'blocked', message: 'Có phụ đề Hàn nhưng YouTube không trả nội dung. Hãy mở video này một lần trên youtube.com rồi thử lại.', ...info };
}

// ---------- tab YouTube ẩn ----------
let tabQueue = Promise.resolve();
function viaPlayerTab(videoId) {
  // chạy lần lượt từng video, không mở nhiều tab cùng lúc
  const run = tabQueue.then(() => playerTabOnce(videoId));
  tabQueue = run.catch(() => {});
  return run;
}

async function playerTabOnce(videoId) {
  const tab = await chrome.tabs.create({ url: 'about:blank', active: false });
  const tabId = tab.id;
  let listener;
  const captured = new Promise(res => {
    listener = d => {
      if (d.tabId !== tabId) return;
      let u; try { u = new URL(d.url); } catch (_) { return; }
      const lang = u.searchParams.get('lang') || '';
      if (/^ko/i.test(lang) && !u.searchParams.get('tlang')) res(d.url);
    };
    chrome.webRequest.onBeforeRequest.addListener(listener, { urls: ['https://www.youtube.com/api/timedtext*'], tabId });
  });
  const timeout = ms => new Promise(res => setTimeout(() => res(null), ms));
  try {
    await chrome.tabs.update(tabId, { muted: true, url: `https://www.youtube.com/watch?v=${videoId}&hl=ko` });
    await waitComplete(tabId, 20000);
    const [{ result: pick } = {}] = await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: enableKoreanCaptions });
    if (!pick || pick.reason) return pick || { reason: 'error' };
    let url = await Promise.race([captured, timeout(8000)]);
    if (!url) {
      // trình phát chưa tải phụ đề: bấm nút phụ đề (CC) trên trình phát rồi chờ thêm
      await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: clickCaptionButton });
      url = await Promise.race([captured, timeout(10000)]);
    }
    if (!url) return { reason: 'blocked' };
    const cues = await downloadTrack(url);
    return { cues, kind: pick.kind, lang: pick.lang, length: pick.length, author: pick.author };
  } finally {
    chrome.webRequest.onBeforeRequest.removeListener(listener);
    chrome.tabs.remove(tabId).catch(() => {});
  }
}

function waitComplete(tabId, ms) {
  return new Promise(res => {
    const done = () => { chrome.tabs.onUpdated.removeListener(on); clearTimeout(t); res(); };
    const on = (id, info) => { if (id === tabId && info.status === 'complete') done(); };
    const t = setTimeout(done, ms);
    chrome.tabs.onUpdated.addListener(on);
  });
}

// Chạy bên trong trang youtube.com (MAIN world): bật phụ đề Hàn trên trình phát.
async function enableKoreanCaptions() {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let p;
  for (let i = 0; i < 80; i++) {
    p = document.getElementById('movie_player');
    if (p && p.getPlayerResponse && p.getPlayerResponse()) break;
    await wait(250);
  }
  if (!p || !p.getPlayerResponse) return { reason: 'error' };
  const pr = p.getPlayerResponse() || {};
  const tracks = (pr.captions && pr.captions.playerCaptionsTracklistRenderer && pr.captions.playerCaptionsTracklistRenderer.captionTracks) || [];
  if (!tracks.length) return { reason: 'no-captions' };
  const ko = tracks.filter(t => /^ko/i.test(t.languageCode || ''));
  if (!ko.length) return { reason: 'no-korean' };
  const t = ko.find(x => x.kind !== 'asr') || ko[0];
  try { p.mute(); } catch (_) {}
  try { p.playVideo(); } catch (_) {}
  try { p.loadModule('captions'); } catch (_) {}
  await wait(1200);
  try {
    const list = p.getOption('captions', 'tracklist') || [];
    const m = list.find(x => x.languageCode === t.languageCode && (x.kind || '') === (t.kind || '')) || list.find(x => /^ko/i.test(x.languageCode || ''));
    p.setOption('captions', 'track', m || { languageCode: t.languageCode, kind: t.kind });
  } catch (_) {}
  const vd = pr.videoDetails || {};
  return { kind: t.kind === 'asr' ? 'asr' : 'manual', lang: t.languageCode, length: +vd.lengthSeconds || undefined, author: vd.author };
}

function clickCaptionButton() {
  const b = document.querySelector('.ytp-subtitles-button');
  if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
  const p = document.getElementById('movie_player');
  try { p && p.playVideo && p.playVideo(); } catch (_) {}
}

function tracksOf(resp) {
  try { return resp.captions.playerCaptionsTracklistRenderer.captionTracks || []; } catch (_) { return []; }
}

function extractJSON(html, name) {
  const i = html.indexOf(name + ' = ');
  const j = i >= 0 ? i + name.length + 3 : html.indexOf(name + '=') + name.length + 1;
  if (j <= name.length) return null;
  let depth = 0, inStr = false, esc = false;
  for (let k = j; k < html.length; k++) {
    const c = html[k];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth === 0) { try { return JSON.parse(html.slice(j, k + 1)); } catch (_) { return null; } } }
  }
  return null;
}

async function downloadTrack(baseUrl) {
  const url = new URL(baseUrl.replace(/\\u0026/g, '&'));
  // json3 trước
  try {
    url.searchParams.set('fmt', 'json3');
    const r = await fetch(url, { credentials: 'include' });
    const txt = await r.text();
    if (txt && txt.trim().startsWith('{')) {
      const j = JSON.parse(txt);
      const cues = (j.events || [])
        .filter(ev => ev.segs && Number.isFinite(ev.tStartMs))
        .map(ev => ({ s: ev.tStartMs / 1000, e: (ev.tStartMs + (ev.dDurationMs || 0)) / 1000, t: clean(ev.segs.map(sg => sg.utf8 || '').join('')) }))
        .filter(c => c.t);
      if (cues.length) return mergeShort(cues);
    }
  } catch (_) {}
  // XML (srv3 hoặc dạng cũ)
  try {
    url.searchParams.delete('fmt');
    const xml = await (await fetch(url, { credentials: 'include' })).text();
    const cues = [];
    let m;
    const reOld = /<text start="([\d.]+)"(?: dur="([\d.]+)")?[^>]*>([\s\S]*?)<\/text>/g;
    while ((m = reOld.exec(xml))) cues.push({ s: +m[1], e: +m[1] + (+m[2] || 0), t: clean(decode(m[3])) });
    if (!cues.length) {
      const reNew = /<p t="(\d+)"(?: d="(\d+)")?[^>]*>([\s\S]*?)<\/p>/g;
      while ((m = reNew.exec(xml))) cues.push({ s: m[1] / 1000, e: (+m[1] + (+m[2] || 0)) / 1000, t: clean(decode(m[3].replace(/<[^>]+>/g, ''))) });
    }
    return mergeShort(cues.filter(c => c.t));
  } catch (_) { return []; }
}

const clean = s => s.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
function decode(s) {
  return s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}
// Phụ đề tự động hay chia vụn: gộp các mẩu < 1,2 giây liền nhau.
function mergeShort(cues) {
  const out = [];
  for (const c of cues.sort((a, b) => a.s - b.s)) {
    const last = out[out.length - 1];
    if (last && c.s - last.s < 1.2 && (last.t.length + c.t.length) < 60) { last.t += ' ' + c.t; last.e = Math.max(last.e, c.e); }
    else out.push({ ...c });
  }
  return out;
}
