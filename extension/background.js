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
  return { ok: false, reason: 'blocked', message: 'Có phụ đề Hàn nhưng YouTube không trả nội dung. Hãy mở video này một lần trên youtube.com rồi thử lại.', ...info };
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
