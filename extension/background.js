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

  // 3) Cách nhanh: tải trực tiếp (thường bị YouTube trả rỗng hoặc thiếu). Chỉ nhận nếu phủ gần hết video.
  let best = null;
  const consider = (cand) => {
    if (!cand || !cand.cues || cand.cues.length < 3) return;
    cand.cover = coverage(cand.cues, info.lengthSeconds || cand.length);
    if (!best || cand.cover > best.cover + 0.02 || (Math.abs(cand.cover - best.cover) <= 0.02 && cand.cues.length > best.cues.length)) best = cand;
  };
  for (const want of ['manual', 'asr']) {
    for (const list of candidates) {
      const t = list.find(x => isKo(x) && (want === 'asr' ? isAsr(x) : !isAsr(x)));
      if (!t) continue;
      consider({ cues: await downloadTrack(t.baseUrl), kind: want, lang: t.languageCode, method: 'direct' });
      if (best && best.cover >= 0.9) break;
    }
    if (best && best.cover >= 0.9) break;
  }

  // 4) Cách chắc chắn: mở video trong tab YouTube ẩn (tắt tiếng), bật phụ đề Hàn trên trình phát,
  //    tua qua nhiều điểm để YouTube tải hết các đoạn phụ đề, rồi ghép lại.
  if (!best || best.cover < 0.9) {
    try {
      const r = await viaPlayerTab(videoId, info.lengthSeconds);
      if (r && r.reason === 'no-korean' && !best) return { ok: false, reason: 'no-korean', message: 'Video có phụ đề nhưng không có tiếng Hàn.', ...info };
      if (r && r.reason === 'no-captions' && !best) return { ok: false, reason: 'no-captions', message: 'Video không có phụ đề nào trên YouTube.', ...info };
      if (r && r.cues) { r.method = 'player'; consider(r); }
      if (r && !info.lengthSeconds) info.lengthSeconds = r.length;
      if (r && !info.author) info.author = r.author;
    } catch (e) {
      if (!best) return { ok: false, reason: 'error', message: 'Không mở được tab YouTube ẩn: ' + (e && e.message || e), ...info };
    }
  }
  if (best) {
    return { ok: true, kind: best.kind, lang: best.lang, cues: best.cues, ...info,
      cover: best.cover, method: best.method, parts: best.parts || 1 };
  }
  return { ok: false, reason: 'blocked', message: 'Có phụ đề Hàn nhưng YouTube không trả nội dung. Hãy mở video này một lần trên youtube.com rồi thử lại.', ...info };
}

function coverage(cues, len) {
  if (!len || !cues.length) return cues.length ? 1 : 0;
  const last = cues[cues.length - 1];
  return Math.min(1, (last.e || last.s) / len);
}

function mergeCues(lists) {
  const all = lists.flat().sort((a, b) => a.s - b.s);
  const out = [];
  for (const c of all) {
    const prev = out[out.length - 1];
    if (prev && Math.abs(prev.s - c.s) < 0.3 && (prev.t === c.t || prev.t.includes(c.t) || c.t.includes(prev.t))) {
      if (c.t.length > prev.t.length) prev.t = c.t;
      prev.e = Math.max(prev.e || 0, c.e || 0);
      continue;
    }
    out.push({ ...c });
  }
  return out;
}

// ---------- tab YouTube ẩn ----------
let tabQueue = Promise.resolve();
function viaPlayerTab(videoId, len) {
  // chạy lần lượt từng video, không mở nhiều tab cùng lúc
  const run = tabQueue.then(() => playerTabOnce(videoId, len));
  tabQueue = run.catch(() => {});
  return run;
}

async function playerTabOnce(videoId, len) {
  const tab = await chrome.tabs.create({ url: 'about:blank', active: false });
  const tabId = tab.id;
  const urls = new Set();
  let first, listener;
  const firstSeen = new Promise(res => { first = res; });
  listener = d => {
    if (d.tabId !== tabId) return;
    let u; try { u = new URL(d.url); } catch (_) { return; }
    if (/^ko/i.test(u.searchParams.get('lang') || '') && !u.searchParams.get('tlang')) { urls.add(d.url); first(d.url); }
  };
  chrome.webRequest.onBeforeRequest.addListener(listener, { urls: ['https://www.youtube.com/api/timedtext*'], tabId });
  const sleep = ms => new Promise(res => setTimeout(() => res(null), ms));
  try {
    await chrome.tabs.update(tabId, { muted: true, url: `https://www.youtube.com/watch?v=${videoId}&hl=ko` });
    await waitComplete(tabId, 20000);
    const [{ result: pick } = {}] = await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: enableKoreanCaptions });
    if (!pick || pick.reason) return pick || { reason: 'error' };
    let got = await Promise.race([firstSeen, sleep(8000)]);
    if (!got) {
      // trình phát chưa tải phụ đề: bấm nút phụ đề (CC) trên trình phát rồi chờ thêm
      await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: clickCaptionButton });
      got = await Promise.race([firstSeen, sleep(10000)]);
    }
    if (!got) return { reason: 'blocked', length: pick.length, author: pick.author };

    const length = len || pick.length;
    const lists = [];
    const grab = async () => {
      for (const u of urls) {
        if (grab.done.has(u)) continue;
        grab.done.add(u);
        lists.push(await downloadTrack(u));
        const su = stripRange(u);
        if (su !== u) lists.push(await downloadTrack(su));
      }
      return coverage(mergeCues(lists), length);
    };
    grab.done = new Set();
    let cover = await grab();
    // Nếu chưa phủ hết: tua tới các điểm khác nhau để trình phát tải thêm các đoạn phụ đề
    if (cover < 0.9 && length) {
      for (const frac of [0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 0.98]) {
        if ((cover) >= 0.95) break;
        await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: seekFrac, args: [frac] });
        await sleep(1800);
        cover = await grab();
      }
    }
    const cues = mergeCues(lists);
    return { cues, kind: pick.kind, lang: pick.lang, length, author: pick.author, parts: urls.size };
  } finally {
    chrome.webRequest.onBeforeRequest.removeListener(listener);
    chrome.tabs.remove(tabId).catch(() => {});
  }
}

// Bỏ các tham số giới hạn khoảng thời gian (nếu có) nhưng giữ mã xác minh của YouTube.
function stripRange(u) {
  try {
    const x = new URL(u);
    for (const k of ['range', 'begin', 'end', 'start', 'startMs', 'endMs', 'tstart', 'tend']) x.searchParams.delete(k);
    return x.toString();
  } catch (_) { return u; }
}

function seekFrac(frac) {
  const p = document.getElementById('movie_player');
  if (!p || !p.getDuration) return;
  try { p.seekTo(p.getDuration() * frac, true); p.playVideo(); } catch (_) {}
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
