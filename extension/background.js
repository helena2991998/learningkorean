// Nghe Hàn – Phụ đề: lấy phụ đề tiếng Hàn có mốc thời gian cho một video YouTube.
// Chạy trong Chrome của bạn (đã đăng nhập YouTube), nên YouTube trả dữ liệu như khi bạn xem trên youtube.com.

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  if (msg && msg.type === 'getCaptions') {
    getCaptions(msg.videoId)
      .then(reply)
      .catch(err => reply({ ok: false, reason: 'error', message: 'Lỗi khi đọc phụ đề: ' + (err && err.message || err) }));
    return true; // trả lời bất đồng bộ
  }
  if (msg && msg.type === 'translate') {
    translateAll(msg.texts || [])
      .then(out => reply({ ok: true, out }))
      .catch(err => reply({ ok: false, message: 'Lỗi khi dịch: ' + (err && err.message || err) }));
    return true;
  }
});

// Dịch Hàn → Việt bằng Google Dịch, theo từng lô ~600 ký tự, giữ nguyên thứ tự câu.
async function translateAll(texts) {
  const out = new Array(texts.length).fill('');
  const one = async q => {
    const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=ko&tl=vi&dt=t&q=' + encodeURIComponent(q);
    const r = await fetch(url);
    if (!r.ok) throw new Error('Google Dịch trả mã ' + r.status);
    const j = await r.json();
    return (j[0] || []).map(x => x[0] || '').join('');
  };
  let batch = [];
  const flush = async () => {
    if (!batch.length) return;
    const joined = batch.map(b => texts[b].replace(/\n/g, ' ')).join('\n');
    const res = (await one(joined)).split('\n').map(x => x.trim());
    if (res.length === batch.length) batch.forEach((b, i) => { out[b] = res[i]; });
    else for (const b of batch) { out[b] = (await one(texts[b])).trim(); await sleep(120); }
    batch = [];
    await sleep(250);
  };
  let len = 0;
  for (let i = 0; i < texts.length; i++) {
    if (len + texts[i].length > 600 && batch.length) { await flush(); len = 0; }
    batch.push(i); len += texts[i].length + 1;
  }
  await flush();
  return out;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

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
      if (best && best.cover >= 0.6) break;
    }
    if (best && best.cover >= 0.6) break;
  }

  // 4) Cách chắc chắn: mở video trong tab YouTube ẩn (tắt tiếng), bật phụ đề Hàn trên trình phát,
  //    tua qua nhiều điểm để YouTube tải hết các đoạn phụ đề, rồi ghép lại.
  let tabDebug;
  if (!best || best.cover < 0.6) {
    try {
      const r = await viaPlayerTab(videoId, info.lengthSeconds);
      if (r && r.reason === 'no-korean' && !best) return { ok: false, reason: 'no-korean', message: 'Video có phụ đề nhưng không có tiếng Hàn.', ...info };
      if (r && r.reason === 'no-captions' && !best) return { ok: false, reason: 'no-captions', message: 'Video không có phụ đề nào trên YouTube.', ...info };
      tabDebug = r && r.debug;
      if (r && r.cues) { r.method = 'player'; consider(r); }
      if (r && !info.lengthSeconds) info.lengthSeconds = r.length;
      if (r && !info.author) info.author = r.author;
    } catch (e) {
      if (!best) return { ok: false, reason: 'error', message: 'Không mở được tab YouTube ẩn: ' + (e && e.message || e), ...info };
    }
  }
  if (best) {
    return { ok: true, kind: best.kind, lang: best.lang, cues: best.cues, ...info,
      cover: best.cover, method: best.method, parts: best.parts || 1, debug: best.debug };
  }
  return { ok: false, reason: 'blocked', message: 'Có phụ đề Hàn nhưng YouTube không trả nội dung. Hãy mở video này một lần trên youtube.com rồi thử lại.', ...info, debug: tabDebug };
}

// Tỉ lệ thời lượng video thực sự có phụ đề (mỗi câu tính tối đa 10 giây), 0..1.
function coverage(cues, len) {
  if (!cues.length) return 0;
  if (!len) return 1;
  let sum = 0;
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i], next = cues[i + 1] ? cues[i + 1].s : len;
    sum += Math.max(0, Math.min(next - c.s, (c.e && c.e > c.s ? c.e - c.s : 4) + 2, 10));
  }
  return Math.min(1, sum / len);
}
// Điểm tiếp theo cần tua tới: đi dọc từng khoảng trống > 20 giây, mỗi bước 30 giây.
function firstGap(cues, len, probed) {
  const gaps = [];
  let end = 0;
  for (const c of cues) {
    if (c.s - end > 20) gaps.push([end, c.s]);
    end = Math.max(end, c.e && c.e > c.s ? c.e : c.s + 3);
  }
  if (len && len - end > 20) gaps.push([end, len]);
  for (const [a, b] of gaps) {
    for (let x = a; x < b - 5; x += 30) {
      const k = Math.round(x);
      if (!probed.has(k)) return x;
    }
  }
  return null;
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
    const debug = { version: chrome.runtime.getManifest().version };
    // A) Bảng "Lời thoại" (transcript) của YouTube: trả cả bài trong một lần
    const [{ result: tr } = {}] = await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: getTranscriptFull });
    debug.transcript = tr ? (tr.err || (tr.cues ? tr.cues.length + ' câu' : '?')) : 'không chạy';
    const length0 = len || (tr && tr.length);
    if (tr && tr.cues && tr.cues.length >= 3 && coverage(tr.cues, length0) >= 0.6) {
      return { cues: tr.cues, kind: tr.kind, lang: 'ko', length: length0, author: tr.author, parts: 1, debug: { ...debug, method: 'transcript' } };
    }
    // A2) Bấm nút "Hiện bản chép lời" (스크립트 표시) trên trang như người dùng, rồi đọc toàn bộ bảng
    const [{ result: sp } = {}] = await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: scrapeTranscriptPanel });
    debug.panel = sp ? (sp.err || (sp.cues ? sp.cues.length + ' câu' + (sp.label ? ' · ' + sp.label : '') : '?')) : 'không chạy';
    if (sp && sp.cues && sp.cues.length >= 3 && coverage(sp.cues, length0) >= 0.6) {
      return { cues: sp.cues, kind: sp.kind, lang: 'ko', length: length0, author: tr && tr.author, parts: 1, debug: { ...debug, method: 'panel' } };
    }

    // B) Bật phụ đề Hàn trên trình phát và gom các đoạn phụ đề trình phát tải về
    const [{ result: pick } = {}] = await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: enableKoreanCaptions });
    if (!pick || pick.reason) return Object.assign(pick || { reason: 'error' }, { debug });
    let got = await Promise.race([firstSeen, sleep(8000)]);
    if (!got) {
      await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: clickCaptionButton });
      got = await Promise.race([firstSeen, sleep(10000)]);
    }
    const length = len || pick.length || length0;
    const lists = [];
    if (tr && tr.cues && tr.cues.length) lists.push(tr.cues);
    if (sp && sp.cues && sp.cues.length) lists.push(sp.cues);
    if (!got && !lists.length) return { reason: 'blocked', length, author: pick.author, debug };
    const done = new Set();
    const grab = async () => {
      for (const u of urls) {
        if (done.has(u)) continue;
        done.add(u);
        const c1 = await downloadTrack(u, tabId); lists.push(c1);
        const su = stripRange(u);
        const c2 = su !== u ? await downloadTrack(su, tabId) : [];
        lists.push(c2);
        (debug.sizes = debug.sizes || []).push(c1.length + '/' + c2.length + (c1.length ? '@' + Math.round(c1[0].s) + '-' + Math.round(c1[c1.length - 1].s) : ''));
      }
    };
    await grab();
    // Tua vào từng khoảng trống của phụ đề để trình phát tải đoạn đó, tối đa 4 phút mỗi video
    const probed = new Set(), deadline = Date.now() + 300000;
    let probes = 0;
    while (length && Date.now() < deadline) {
      const g = firstGap(mergeCues(lists), length, probed);
      if (g == null) break;
      probed.add(Math.round(g)); probes++;
      await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: seekSec, args: [g + 1] });
      await sleep(1500);
      await grab();
    }
    const cues = mergeCues(lists);
    Object.assign(debug, { method: 'captions', urls: urls.size, probes, cues: cues.length,
      params: [...urls].slice(0, 2).map(u => { try { return [...new URL(u).searchParams.keys()].join(','); } catch (_) { return '?'; } }) });
    return { cues, kind: pick.kind, lang: pick.lang, length, author: pick.author, parts: urls.size, debug };
  } finally {
    chrome.webRequest.onBeforeRequest.removeListener(listener);
    chrome.tabs.remove(tabId).catch(() => {});
  }
}

// Bỏ các tham số giới hạn khoảng thời gian (nếu có) nhưng giữ mã xác minh của YouTube.
function stripRange(u) {
  try {
    const x = new URL(u);
    for (const k of ['range', 'begin', 'end', 'start', 'startMs', 'endMs', 'tstart', 'tend', 'xorb', 'xobt', 'xovt']) x.searchParams.delete(k);
    return x.toString();
  } catch (_) { return u; }
}

function seekSec(sec) {
  const p = document.getElementById('movie_player');
  if (!p || !p.seekTo) return;
  try { p.seekTo(sec, true); p.playVideo(); } catch (_) {}
}

// Chạy bên trong trang youtube.com (MAIN world): đọc bảng "Lời thoại" (transcript) đầy đủ.
async function getTranscriptFull() {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 40 && !(window.ytInitialData && window.ytcfg && window.ytcfg.get); i++) await wait(250);
  if (!window.ytcfg || !window.ytcfg.get) return { err: 'không có ytcfg' };
  const find = (o, key, d = 0) => {
    if (!o || typeof o !== 'object' || d > 45) return null;
    if (o[key]) return o[key];
    for (const k in o) { const r = find(o[k], key, d + 1); if (r) return r; }
    return null;
  };
  const p = document.getElementById('movie_player');
  const pr = (p && p.getPlayerResponse && p.getPlayerResponse()) || window.ytInitialPlayerResponse || {};
  const vd = pr.videoDetails || {};
  const tracks = (pr.captions && pr.captions.playerCaptionsTracklistRenderer && pr.captions.playerCaptionsTracklistRenderer.captionTracks) || [];
  const ep = find(window.ytInitialData, 'getTranscriptEndpoint');
  if (!ep || !ep.params) return { err: 'video không có bảng lời thoại', length: +vd.lengthSeconds || undefined, author: vd.author };
  const cfg = window.ytcfg;
  const headers = { 'Content-Type': 'application/json', 'X-Youtube-Client-Name': '1',
    'X-Youtube-Client-Version': cfg.get('INNERTUBE_CLIENT_VERSION'), 'X-Origin': location.origin };
  const sap = (document.cookie.match(/(?:^|;\s*)(?:SAPISID|__Secure-3PAPISID)=([^;]+)/) || [])[1];
  if (sap) {
    const ts = Math.floor(Date.now() / 1000);
    const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(ts + ' ' + sap + ' ' + location.origin));
    headers.Authorization = 'SAPISIDHASH ' + ts + '_' + [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  const call = async params => {
    const r = await fetch('/youtubei/v1/get_transcript?prettyPrint=false&key=' + cfg.get('INNERTUBE_API_KEY'), {
      method: 'POST', credentials: 'include', headers, body: JSON.stringify({ context: cfg.get('INNERTUBE_CONTEXT'), params }) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  };
  const parse = j => {
    const segs = find(j, 'initialSegments') || [];
    const cues = [];
    for (const sg of segs) {
      const t = sg.transcriptSegmentRenderer;
      if (!t) continue;
      const text = ((t.snippet && t.snippet.runs) || []).map(x => x.text).join('').replace(/\s+/g, ' ').trim();
      if (text) cues.push({ s: +t.startMs / 1000, e: +t.endMs / 1000, t: text });
    }
    return { cues, menu: find(j, 'subMenuItems') || [] };
  };
  let res;
  try { res = parse(await call(ep.params)); } catch (e) { return { err: 'lời thoại: ' + (e.message || e), length: +vd.lengthSeconds || undefined, author: vd.author }; }
  let { cues, menu } = res;
  const sel = menu.find(m => m.selected);
  let title = sel ? sel.title : '';
  const isKoT = t => /한국어|Korean/i.test(t || ''), isAuto = t => /자동|auto/i.test(t || '');
  const want = menu.find(m => isKoT(m.title) && !isAuto(m.title)) || menu.find(m => isKoT(m.title));
  if (want && want !== sel) {
    const c = want.continuation && want.continuation.reloadContinuationData && want.continuation.reloadContinuationData.continuation;
    if (c) { try { const r2 = parse(await call(c)); if (r2.cues.length) { cues = r2.cues; title = want.title; } } catch (_) {} }
  }
  const all = cues.map(c => c.t).join('');
  const hangul = (all.match(/[\uAC00-\uD7A3]/g) || []).length, total = all.replace(/\s/g, '').length || 1;
  if (hangul / total < 0.3) return { err: 'lời thoại không phải tiếng Hàn', length: +vd.lengthSeconds || undefined, author: vd.author };
  const koTracks = tracks.filter(t => /^ko/i.test(t.languageCode || ''));
  const kind = title ? (isAuto(title) ? 'asr' : 'manual') : (koTracks.some(t => t.kind !== 'asr') ? 'manual' : 'asr');
  return { cues, kind, title, length: +vd.lengthSeconds || undefined, author: vd.author };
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
  // Ghi nhớ "luôn bật phụ đề" như khi người dùng bấm CC, để trình phát tải cả phụ đề tự động
  try {
    const now = Date.now();
    localStorage.setItem('yt-player-sticky-caption', JSON.stringify({ data: 'true', expiration: now + 30 * 864e5, creation: now }));
  } catch (_) {}
  try { p.mute(); } catch (_) {}
  try { p.playVideo(); } catch (_) {}
  try { p.loadModule('captions'); } catch (_) {}
  await wait(600);
  // Bấm nút CC trên trình phát nếu phụ đề chưa bật
  try {
    const b = document.querySelector('.ytp-subtitles-button');
    if (b && b.getAttribute('aria-pressed') !== 'true') b.click();
  } catch (_) {}
  await wait(900);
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

// Tải một đường dẫn phụ đề. Có tabId thì tải từ bên trong trang YouTube (giống trình phát),
// vì tải từ bên ngoài YouTube có khi chỉ trả khoảng 1 phút đầu.
async function downloadTrack(baseUrl, tabId) {
  const url = new URL(baseUrl.replace(/\\u0026/g, '&'));
  const tries = [];
  const j3 = new URL(url); j3.searchParams.set('fmt', 'json3'); tries.push(j3.toString());
  const raw = new URL(url); raw.searchParams.delete('fmt'); tries.push(raw.toString());
  let best = [];
  for (const u of tries) {
    let txt = '';
    if (tabId != null) {
      try {
        const [{ result } = {}] = await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', func: pageFetchText, args: [u] });
        txt = result || '';
      } catch (_) {}
    }
    if (!txt) { try { txt = await (await fetch(u, { credentials: 'include' })).text(); } catch (_) {} }
    const cues = parseTrackText(txt);
    if (cues.length > best.length) best = cues;
    if (best.length) break;
  }
  return best;
}

async function pageFetchText(u) {
  try { const r = await fetch(u, { credentials: 'include' }); return r.ok ? await r.text() : ''; } catch (_) { return ''; }
}

function parseTrackText(txt) {
  if (!txt) return [];
  const t0 = txt.trim();
  if (t0.startsWith('{')) {
    try {
      const j = JSON.parse(t0);
      const cues = (j.events || [])
        .filter(ev => ev.segs && Number.isFinite(ev.tStartMs))
        .map(ev => ({ s: ev.tStartMs / 1000, e: (ev.tStartMs + (ev.dDurationMs || 0)) / 1000, t: clean(ev.segs.map(sg => sg.utf8 || '').join('')) }))
        .filter(c => c.t);
      return mergeShort(cues);
    } catch (_) { return []; }
  }
  const cues = [];
  let m;
  const reOld = /<text start="([\d.]+)"(?: dur="([\d.]+)")?[^>]*>([\s\S]*?)<\/text>/g;
  while ((m = reOld.exec(t0))) cues.push({ s: +m[1], e: +m[1] + (+m[2] || 0), t: clean(decode(m[3])) });
  if (!cues.length) {
    const reNew = /<p t="(\d+)"(?: d="(\d+)")?[^>]*>([\s\S]*?)<\/p>/g;
    while ((m = reNew.exec(t0))) cues.push({ s: m[1] / 1000, e: (+m[1] + (+m[2] || 0)) / 1000, t: clean(decode(m[3].replace(/<[^>]+>/g, ''))) });
  }
  return mergeShort(cues.filter(c => c.t));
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


// Chạy bên trong trang youtube.com (MAIN world): mở bảng "Bản chép lời" bằng nút trên trang và đọc hết.
async function scrapeTranscriptPanel() {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const TS = /^(\d{1,2}:)?\d{1,2}:\d{2}$/;
  const toSec = t => t.split(':').reduce((a, x) => a * 60 + +x, 0);
  const findPanel = () => [...document.querySelectorAll('ytd-engagement-panel-section-list-renderer')]
    .find(p => /transcript/i.test(p.getAttribute('target-id') || ''));
  const rowsOf = p => p ? [...p.querySelectorAll('ytd-transcript-segment-renderer, transcript-segment-view-model, ytd-transcript-segment-list-renderer [class*="segment"]')] : [];
  const findBtn = () =>
    document.querySelector('ytd-video-description-transcript-section-renderer button') ||
    [...document.querySelectorAll('button, tp-yt-paper-button, yt-button-shape button')]
      .find(b => /스크립트|대본|transcript|bản chép lời|lời thoại/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '')));

  // chờ trang xem video dựng xong phần mô tả
  for (let i = 0; i < 40 && !document.querySelector('#description, ytd-watch-metadata'); i++) await wait(250);
  let btn = findBtn();
  if (!btn) {
    const exp = document.querySelector('#description-inline-expander #expand, ytd-text-inline-expander #expand, tp-yt-paper-button#expand');
    if (exp) { exp.click(); await wait(900); }
    btn = findBtn();
  }
  if (!btn) return { err: 'không thấy nút bản chép lời' };
  btn.click();

  let panel, rows = [];
  for (let i = 0; i < 60; i++) { panel = findPanel(); rows = rowsOf(panel); if (rows.length) break; await wait(250); }
  if (!rows.length) return { err: 'bảng chép lời trống' };

  // chọn bản tiếng Hàn do kênh đăng nếu bảng đang hiện ngôn ngữ khác hoặc bản tự động
  const labelEl = panel.querySelector('ytd-transcript-footer-renderer #label-text, ytd-transcript-footer-renderer yt-dropdown-menu #label');
  let label = labelEl ? labelEl.textContent.trim() : '';
  const isKo = t => /한국어|Korean|Hàn/i.test(t), isAuto = t => /자동|auto|tự động/i.test(t);
  if (labelEl && (!isKo(label) || isAuto(label))) {
    const opener = panel.querySelector('ytd-transcript-footer-renderer yt-dropdown-menu tp-yt-paper-button, ytd-transcript-footer-renderer yt-dropdown-menu #label');
    if (opener) {
      opener.click(); await wait(500);
      const items = [...document.querySelectorAll('ytd-transcript-footer-renderer tp-yt-paper-item, tp-yt-paper-listbox a, tp-yt-paper-listbox tp-yt-paper-item')];
      const pick = items.find(x => isKo(x.textContent) && !isAuto(x.textContent)) || items.find(x => isKo(x.textContent));
      if (pick) {
        const before = rows.length ? rows[0].textContent : '';
        pick.click();
        for (let i = 0; i < 40; i++) { await wait(250); rows = rowsOf(findPanel()); if (rows.length && rows[0].textContent !== before) break; }
        label = pick.textContent.trim();
      }
    }
  }

  // đọc từng dòng: một dòng thời gian (0:31) và phần chữ
  const cues = [];
  for (const r of rows) {
    const lines = (r.innerText || r.textContent || '').split('\n').map(x => x.trim()).filter(Boolean);
    const i = lines.findIndex(x => TS.test(x));
    if (i < 0) continue;
    // chỉ lấy phần chữ của câu, bỏ nhãn thời gian dạng chữ dành cho trình đọc màn hình
    const sec0 = toSec(lines[i]);
    const strip = (t, s) => {
      t = String(t || '').trim();
      const m = t.match(/^(?:(\d+)\s*(?:giờ|시간|hours?)[\s,.]*)?(?:(\d+)\s*(?:phút|분|minutes?)[\s,.]*)?(?:(\d+)\s*(?:giây|초|seconds?))?[\s,.]*/i);
      if (m && m[0].trim() && (m[1] || m[2] || m[3]) && (m[0].length === t.length || /[\s,.]/.test(t[m[0].length - 1]))) {
        const sec = (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
        if (!Number.isFinite(s) || Math.abs(sec - Math.floor(s)) <= 1) t = t.slice(m[0].length).trim();
      }
      return t;
    };
    const textEl = r.querySelector('.segment-text, yt-formatted-string.segment-text');
    let text = textEl ? textEl.textContent : lines.filter((x, k) => k !== i && strip(x, sec0) !== '').join(' ');
    text = strip(text.replace(/\s+/g, ' '), sec0);
    if (text) cues.push({ s: toSec(lines[i]), t: text });
  }
  cues.sort((a, b) => a.s - b.s);
  cues.forEach((c, k) => { c.e = cues[k + 1] ? cues[k + 1].s : c.s + 4; });
  const all = cues.map(c => c.t).join('');
  const hangul = (all.match(/[가-힣]/g) || []).length, total = all.replace(/\s/g, '').length || 1;
  if (cues.length && hangul / total < 0.3) return { err: 'bản chép lời không phải tiếng Hàn (' + label + ')' };
  let kind = isAuto(label) ? 'asr' : 'manual';
  if (!label) {
    try {
      const pr = document.getElementById('movie_player').getPlayerResponse();
      const ko = pr.captions.playerCaptionsTracklistRenderer.captionTracks.filter(t => /^ko/i.test(t.languageCode || ''));
      if (ko.length && ko.every(t => t.kind === 'asr')) kind = 'asr';
    } catch (_) {}
  }
  return { cues, label, kind };
}
