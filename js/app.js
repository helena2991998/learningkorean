(() => {
'use strict';

const GROUPS = window.GROUPS, VIDEOS = window.VIDEOS;
const LEVELS = ['B2', 'C1', 'C2'];
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------------- lưu trữ cục bộ ---------------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('nh.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('nh.' + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem('nh.' + k); } catch {} }
};
let meta = store.get('meta', {});        // {id: {dur, author, title, gone}}
let checks = store.get('checks', {});    // {id: {status:'none'|'error', msg, at}}
const saveMeta = () => store.set('meta', meta);
const saveChecks = () => store.set('checks', checks);
// Xoá nhãn thời gian dạng chữ mà bảng chép lời của YouTube chèn vào đầu câu ("3 phút, 47 giây", "3분 47초"…),
// chỉ khi con số đó trùng mốc thời gian của chính câu, để không xoá nhầm lời nói thật như "5분만 기다려요".
function stripTimeLabel(t, s) {
  t = String(t || '').trim();
  const m = t.match(/^(?:(\d+)\s*(?:giờ|시간|hours?)[\s,.]*)?(?:(\d+)\s*(?:phút|분|minutes?)[\s,.]*)?(?:(\d+)\s*(?:giây|초|seconds?))?[\s,.]*/i);
  if (m && m[0].trim() && (m[1] || m[2] || m[3]) && (m[0].length === t.length || /[\s,.]/.test(t[m[0].length - 1]))) {
    const sec = (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0);
    if (!Number.isFinite(s) || Math.abs(sec - Math.floor(s)) <= 1) t = t.slice(m[0].length).trim();
  }
  return t;
}
const cleanCueText = (t, s) => stripTimeLabel(String(t || '').replace(/^\s*\d{1,2}(?::\d{2}){1,2}\s+/, ''), s);
const getCaps = id => {
  const c = store.get('cap.' + id, null);   // {kind, lang, source, cues:[{s,e,t}], at}
  if (c && Array.isArray(c.cues)) c.cues = c.cues.map(q => ({ ...q, t: cleanCueText(q.t, q.s) })).filter(q => q.t);
  return c;
};

function hasCaps(id) {
  const c = getCaps(id);
  return !!(c && Array.isArray(c.cues) && c.cues.length >= 3 && c.cues.every(x => Number.isFinite(x.s)));
}
// Phụ đề phủ tới đâu so với thời lượng video (0..1). Không biết thời lượng thì coi như đủ.
// Tỉ lệ thời lượng thực sự có phụ đề: mỗi câu tính tối đa 10 giây, cộng lại rồi chia thời lượng.
function capCover(id) {
  const c = getCaps(id); if (!c || !c.cues || !c.cues.length) return 0;
  const len = (meta[id] && meta[id].dur) || c.len;
  if (!len) return 1;
  let sum = 0;
  c.cues.forEach((q, i) => {
    const next = c.cues[i + 1] ? c.cues[i + 1].s : len;
    sum += Math.max(0, Math.min(next - q.s, (q.e && q.e > q.s ? q.e - q.s : 4) + 2, 10));
  });
  return Math.min(1, sum / len);
}
const capEnd = id => { const c = getCaps(id), l = c.cues[c.cues.length - 1]; return l.e || l.s; };
// Sẵn sàng = đọc được phụ đề Hàn có mốc thời gian, chạy tới gần cuối video (≥ 85%),
// không có khoảng trống quá 2 phút, và trung bình ít nhất 1 câu mỗi 12 giây.
function isReady(id) {
  if (!hasCaps(id)) return false;
  const c = getCaps(id), len = (meta[id] && meta[id].dur) || c.len;
  if (!len) return true;
  let gap = c.cues[0].s, end = 0;
  for (const q of c.cues) { gap = Math.max(gap, q.s - end); end = Math.max(end, q.e && q.e > q.s ? q.e : q.s + 3); }
  return end >= len * 0.85 && gap <= 120 && c.cues.length >= len / 12;
}

/* ---------------- tiện ích ---------------- */
const fmt = sec => {
  if (!Number.isFinite(sec) || sec <= 0) return '';
  sec = Math.round(sec);
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
};
const ts = sec => { const m = Math.floor(sec / 60), s = Math.floor(sec % 60); return m + ':' + String(s).padStart(2, '0'); };
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 3200);
}

/* ---------------- tiện ích Chrome (cầu nối) ---------------- */
const ext = { on: false, version: '', pending: new Map(), seq: 0 };
window.addEventListener('message', e => {
  if (e.source !== window || !e.data || e.data.source !== 'nghehan-ext') return;
  const d = e.data;
  if (d.type === 'ready') { ext.on = true; ext.version = d.version || ''; renderExt(); return; }
  if (d.type === 'result' && ext.pending.has(d.reqId)) { ext.pending.get(d.reqId)(d.payload); ext.pending.delete(d.reqId); }
});
function askExt(videoId) {
  return new Promise(res => {
    const reqId = ++ext.seq;
    ext.pending.set(reqId, res);
    window.postMessage({ source: 'nghehan-app', type: 'getCaptions', reqId, videoId }, location.origin);
    setTimeout(() => { if (ext.pending.has(reqId)) { ext.pending.delete(reqId); res({ ok: false, reason: 'timeout', message: 'Tiện ích không trả lời sau 60 giây.' }); } }, 60000);
  });
}
window.postMessage({ source: 'nghehan-app', type: 'ping' }, location.origin);
setTimeout(() => { if (!ext.on) renderExt(); }, 1200);

function renderExt() {
  const p = $('#extPill');
  p.classList.toggle('on', ext.on); p.classList.toggle('off', !ext.on);
  $('#extPillText').textContent = ext.on ? 'Tiện ích đã bật' : 'Chưa có tiện ích phụ đề';
  $('#checkAll').textContent = ext.on ? 'Kiểm tra phụ đề tất cả' : 'Cài tiện ích để kiểm tra';
}

async function checkVideo(id, { quiet } = {}) {
  if (!ext.on) { openSheet(); return null; }
  checking.add(id); paintCard(id);
  const r = await askExt(id);
  checking.delete(id);
  if (r && r.ok && Array.isArray(r.cues) && r.cues.length >= 3) {
    const cues = r.cues.map(c => ({ ...c, t: cleanCueText(c.t, c.s) })).filter(c => Number.isFinite(c.s) && c.t);
    store.set('cap.' + id, { kind: r.kind, lang: r.lang, source: 'youtube', cues, len: r.lengthSeconds ? +r.lengthSeconds : undefined, method: r.method, parts: r.parts, debug: r.debug, at: Date.now() }) ||
      (!quiet && toast('Bộ nhớ trình duyệt đầy, chưa lưu được phụ đề.'));
    delete checks[id];
    meta[id] = Object.assign(meta[id] || {}, r.lengthSeconds ? { dur: +r.lengthSeconds } : {}, r.author ? { author: r.author } : {});
    saveMeta();
  } else {
    checks[id] = { status: r && r.reason === 'no-korean' ? 'none' : 'error', msg: (r && r.message) || 'Không đọc được phụ đề.', debug: r && r.debug, at: Date.now() };
  }
  saveChecks(); paintCard(id); updateBoard();
  if (current === id) loadCaptionsIntoWatch();
  return r;
}

/* ---------------- dữ liệu thật từ YouTube: tên kênh + thời lượng ---------------- */
async function fetchOembed(v) {
  if (meta[v.id] && meta[v.id].author) return;
  try {
    const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + v.id));
    const j = await r.json();
    if (j.error) { meta[v.id] = Object.assign(meta[v.id] || {}, { gone: true }); }
    else meta[v.id] = Object.assign(meta[v.id] || {}, { author: j.author_name, title: j.title });
    saveMeta(); paintCard(v.id);
  } catch {}
}

// Đo thời lượng bằng trình phát YouTube ẩn (cue, không phát).
let ytReady;
function loadYT() {
  if (ytReady) return ytReady;
  ytReady = new Promise(res => {
    if (window.YT && YT.Player) return res();
    window.onYouTubeIframeAPIReady = () => res();
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
  });
  return ytReady;
}
async function measureDurations() {
  const todo = VIDEOS.filter(v => !(meta[v.id] && meta[v.id].dur));
  if (!todo.length) return;
  await loadYT();
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:180px;pointer-events:none';
  host.innerHTML = '<div id="ytProbe"></div>'; document.body.appendChild(host);
  const probe = await new Promise(res => {
    const p = new YT.Player('ytProbe', { width: 320, height: 180, playerVars: { mute: 1, playsinline: 1 }, events: { onReady: () => res(p) } });
  });
  for (const v of todo) {
    const d = await new Promise(res => {
      let n = 0; probe.cueVideoById(v.id);
      const iv = setInterval(() => {
        const x = probe.getDuration ? probe.getDuration() : 0;
        if (x > 0 || ++n > 30) { clearInterval(iv); res(x); }
      }, 150);
    });
    if (d > 0) { meta[v.id] = Object.assign(meta[v.id] || {}, { dur: d }); saveMeta(); paintCard(v.id); }
  }
  probe.destroy(); host.remove();
}

/* ---------------- màn khám phá ---------------- */
const ui = { group: 'all', levels: new Set(), q: '', sub: false };
const checking = new Set();
let durDone = false;

function capInfo(id) {
  if (checking.has(id)) return { cls: 'checking', text: 'Đang kiểm tra phụ đề…' };
  const c = getCaps(id);
  if (isReady(id)) return {
    cls: 'ready', text: 'Sẵn sàng luyện nghe',
    sub: (c.source === 'file' ? 'Phụ đề Hàn từ file' : c.kind === 'manual' ? 'Phụ đề Hàn do kênh đăng' : 'Phụ đề Hàn tự động') + ' · ' + c.cues.length + ' câu'
  };
  if (hasCaps(id)) {
    const len = (meta[id] && meta[id].dur) || c.len;
    return { cls: 'err', text: 'Phụ đề chưa đủ', sub: c.cues.length + ' câu, phủ khoảng ' + Math.round(capCover(id) * 100) + '% video. Bấm vào video để đọc lại.' };
  }
  const k = checks[id];
  if (k && k.status === 'none') return { cls: 'none', text: 'Không có phụ đề Hàn' };
  if (k && k.status === 'error') return { cls: 'err', text: 'Chưa đọc được phụ đề', sub: k.msg };
  const v = VIDEOS.find(x => x.id === id);
  if (v && v.sub === 'tagged') return { cls: 'tagged', text: 'Kênh ghi có phụ đề Hàn', sub: (v.hint || '') + ' Web chưa kiểm tra.' };
  return { cls: '', text: 'Chưa kiểm tra phụ đề' };
}

function cardHTML(v) {
  const m = meta[v.id] || {}, cap = capInfo(v.id), dur = fmt(m.dur);
  return `<button class="card" type="button" data-id="${esc(v.id)}" id="c-${esc(v.id)}">
    <div class="thumb"><img loading="lazy" alt="" onerror="this.style.visibility='hidden'" src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg">
      <span class="lvl ${esc(v.level)}" title="Trình độ ước tính">${esc(v.level)}</span>
      <span class="dur${dur ? '' : ' unknown'}">${dur ? esc(dur) : (durDone ? '—:—' : 'đang đo…')}</span></div>
    <div class="card-body">
      <div class="card-title" lang="ko">${esc(v.title)}</div>
      <div class="card-ch">${esc(m.author || v.channel)}</div>
      <span class="cap ${cap.cls}">${esc(cap.text)}</span>
      ${cap.sub ? `<span class="cap-sub">${esc(cap.sub)}</span>` : ''}
      ${m.gone ? '<span class="cap err">Video không còn trên YouTube</span>' : ''}
    </div></button>`;
}
function paintCard(id) {
  const el = document.getElementById('c-' + id), v = VIDEOS.find(x => x.id === id);
  if (el && v) el.outerHTML = cardHTML(v);
}

function matches(v) {
  if (ui.group !== 'all' && v.group !== ui.group) return false;
  if (ui.levels.size && !ui.levels.has(v.level)) return false;
  if (ui.sub && !(v.sub === 'tagged' || isReady(v.id))) return false;
  if (ui.q) {
    const hay = (v.title + ' ' + v.channel + ' ' + (v.show || '') + ' ' + (v.why || '') + ' ' + ((meta[v.id] || {}).author || '')).toLowerCase();
    if (!ui.q.split(/\s+/).every(w => hay.includes(w))) return false;
  }
  return true;
}

function renderControls() {
  $('#groupTabs').innerHTML = [{ id: 'all', vi: 'Tất cả' }, ...GROUPS].map(g =>
    `<button class="chip" role="tab" type="button" data-g="${g.id}" aria-selected="${ui.group === g.id}">${g.ko ? `<span class="k" lang="ko">${esc(g.ko)}</span>` : esc(g.vi)}</button>`).join('');
  $('#levelChips').innerHTML = LEVELS.map(l =>
    `<button class="chip" type="button" data-l="${l}" aria-pressed="${ui.levels.has(l)}">${l}</button>`).join('') +
    `<button class="chip" type="button" data-sub="1" aria-pressed="${ui.sub}">Có phụ đề Hàn</button>`;
}

function renderShelves() {
  let any = false;
  $('#shelves').innerHTML = GROUPS.map(g => {
    const rank = v => isReady(v.id) ? 0 : v.sub === 'tagged' ? 1 : 2;
    const list = VIDEOS.filter(v => v.group === g.id && matches(v)).sort((a, b) => rank(a) - rank(b));
    if (!list.length) return '';
    any = true;
    const ready = list.filter(v => isReady(v.id)).length;
    return `<section class="shelf" aria-labelledby="h-${g.id}">
      <div class="shelf-head">
        <div><h2 id="h-${g.id}" lang="ko">${esc(g.ko)}<small>${esc(g.vi)} · ${list.length} video${ready ? ' · ' + ready + ' sẵn sàng' : ''}</small></h2><p>${esc(g.note)}</p></div>
        <div class="arrows"><button class="icon-btn" type="button" data-scroll="-1" data-row="r-${g.id}" aria-label="Video trước"><svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg></button>
        <button class="icon-btn" type="button" data-scroll="1" data-row="r-${g.id}" aria-label="Video sau"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div>
      </div>
      <div class="row" id="r-${g.id}">${list.map(cardHTML).join('')}</div>
    </section>`;
  }).join('');
  $('#empty').hidden = any;
}

function updateBoard() {
  const n = VIDEOS.filter(v => isReady(v.id)).length;
  $('#readyCount').textContent = n; $('#totalCount').textContent = VIDEOS.length;
  const checked = VIDEOS.filter(v => isReady(v.id) || checks[v.id]).length;
  $('#boardSub').textContent = checked
    ? `Đã kiểm tra ${checked}/${VIDEOS.length} video. Chỉ tính video web đã đọc được phụ đề Hàn có mốc thời gian.`
    : `${VIDEOS.filter(v => v.sub === 'tagged').length} video được kênh ghi là có phụ đề Hàn. Chỉ tính là sẵn sàng khi web đọc được phụ đề có mốc thời gian.`;
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-g],[data-l],[data-sub],[data-scroll],.card,[data-close]');
  if (!t) return;
  if (t.dataset.g) { ui.group = t.dataset.g; renderControls(); renderShelves(); }
  else if (t.dataset.l) { const l = t.dataset.l; ui.levels.has(l) ? ui.levels.delete(l) : ui.levels.add(l); renderControls(); renderShelves(); }
  else if (t.dataset.sub) { ui.sub = !ui.sub; renderControls(); renderShelves(); }
  else if (t.dataset.scroll) { const r = document.getElementById(t.dataset.row); r.scrollBy({ left: +t.dataset.scroll * r.clientWidth * .85, behavior: 'smooth' }); }
  else if (t.classList.contains('card')) location.hash = 'xem-' + t.dataset.id;
  else if (t.hasAttribute('data-close')) closeSheet();
});
$('#q').addEventListener('input', e => { ui.q = e.target.value.trim().toLowerCase(); renderShelves(); });
$('#extPill').addEventListener('click', () => ext.on ? toast('Tiện ích phụ đề đang hoạt động' + (ext.version ? ' (bản ' + ext.version + ')' : '') + '.') : openSheet());
$('#checkAll').addEventListener('click', async () => {
  if (!ext.on) return openSheet();
  const b = $('#checkAll'); b.disabled = true;
  let ok = 0;
  const todo = VIDEOS.filter(v => !isReady(v.id));
  ok = VIDEOS.length - todo.length;
  toast('Tiện ích sẽ mở từng video trong tab YouTube ẩn, tắt tiếng. Bạn cứ để yên cho đến khi xong.');
  for (const [i, v] of todo.entries()) {
    b.textContent = `Đang kiểm tra ${i + 1}/${todo.length}…`;
    const r = await checkVideo(v.id, { quiet: true });
    if (r && r.ok) ok++;
  }
  b.disabled = false; renderExt(); renderShelves();
  ok = VIDEOS.filter(v => isReady(v.id)).length;
  toast(`Xong: ${ok}/${VIDEOS.length} video có phụ đề Hàn đầy đủ.`);
});

function openSheet() { $('#extSheet').hidden = false; }
function closeSheet() { $('#extSheet').hidden = true; }
$('#extSheet').addEventListener('click', e => { if (e.target.id === 'extSheet') closeSheet(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSheet();
  if (!$('#explore').hidden && document.activeElement && document.activeElement.classList.contains('card') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    const sib = e.key === 'ArrowRight' ? document.activeElement.nextElementSibling : document.activeElement.previousElementSibling;
    if (sib) { sib.focus(); sib.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); }
  }
});

/* ---------------- màn xem video ---------------- */
let current = null, player = null, cues = [], active = -1, loopIdx = -1, tick = null;

async function openWatch(id) {
  const v = VIDEOS.find(x => x.id === id);
  if (!v) { location.hash = ''; return; }
  current = id; active = -1; loopIdx = -1;
  $('#explore').hidden = true; $('#watch').hidden = false; window.scrollTo(0, 0);
  const m = meta[id] || {};
  $('#wTitle').textContent = v.title;
  $('#wChannel').textContent = m.author || v.channel;
  const g = GROUPS.find(x => x.id === v.group);
  $('#wTags').innerHTML = `<span class="tag lv">${esc(v.level)} · ước tính</span><span class="tag" lang="ko">${esc(g.ko)}</span>${m.dur ? `<span class="tag">${esc(fmt(m.dur))}</span>` : ''}`;
  $('#wWhy').textContent = v.why || '';
  $('#loopCue').setAttribute('aria-pressed', 'false');
  loadCaptionsIntoWatch();
  await loadYT();
  if (current !== id) return;
  if (player && player.loadVideoById) { player.loadVideoById(id); }
  else {
    player = new YT.Player('player', {
      videoId: id,
      playerVars: { playsinline: 1, rel: 0, modestbranding: 1, autoplay: 1, cc_load_policy: 0, origin: location.origin },
      events: { onReady: e => { try { e.target.playVideo(); } catch {} }, onError: e => toast('YouTube báo lỗi phát video (mã ' + e.data + ').') }
    });
  }
  clearInterval(tick); tick = setInterval(sync, 200);
}
function closeWatch() {
  current = null; clearInterval(tick);
  try { player && player.pauseVideo && player.pauseVideo(); } catch {}
  $('#watch').hidden = true; $('#explore').hidden = false;
  renderShelves(); updateBoard();
}

function loadCaptionsIntoWatch() {
  const id = current, c = getCaps(id), list = $('#cues'), empty = $('#capEmpty');
  if (hasCaps(id)) {
    cues = c.cues;
    $('#capState').textContent = (c.source === 'file' ? 'Từ file bạn nạp' : c.kind === 'manual' ? 'Do kênh đăng' : 'Tự động của YouTube') + ' · ' + cues.length + ' câu' +
      (isReady(id) ? '' : ' · mới phủ khoảng ' + Math.round(capCover(id) * 100) + '%');
    list.innerHTML = cues.map((q, i) => `<li class="cue" data-i="${i}"><time>${ts(q.s)}</time><p lang="ko">${esc(q.t)}</p></li>`).join('');
    if (!isReady(id) && ext.on) list.insertAdjacentHTML('beforeend', '<li class="cue-more"><p>Phụ đề chưa đủ: ' + cues.length + ' câu, phủ khoảng ' + Math.round(capCover(id) * 100) + '% video.</p><button class="btn" type="button" id="reCheck">Đọc lại toàn bộ phụ đề</button>' + debugHTML(c.debug, c.method) + '</li>');
    const rb = $('#reCheck'); if (rb) rb.onclick = () => { rb.disabled = true; rb.textContent = 'Đang đọc lại…'; checkVideo(id); };
    list.hidden = false; empty.hidden = true;
  } else {
    cues = []; list.innerHTML = ''; list.hidden = true; empty.hidden = false;
    const k = checks[id];
    $('#capState').textContent = k ? (k.status === 'none' ? 'Video không có phụ đề Hàn' : 'Chưa đọc được') : 'Chưa kiểm tra';
    empty.innerHTML = ext.on
      ? `<p>${k ? esc(k.msg) : 'Web chưa đọc phụ đề Hàn của video này.'}</p><button class="btn" type="button" id="checkOne">Đọc phụ đề Hàn</button>`
      : `<p>Video vẫn phát bình thường. Để hiện phụ đề Hàn có mốc thời gian, hãy cài tiện ích trên Chrome của Mac, hoặc nạp file <b>.vtt / .srt</b> bằng nút bên dưới.</p><button class="btn" type="button" id="howExt">Cách cài tiện ích</button>`;
    if (k && k.debug) empty.insertAdjacentHTML('beforeend', debugHTML(k.debug));
    const b1 = $('#checkOne'), b2 = $('#howExt');
    if (b1) b1.onclick = () => { b1.disabled = true; b1.textContent = 'Đang đọc…'; checkVideo(id); };
    if (b2) b2.onclick = openSheet;
  }
}

// Thông tin kỹ thuật để gửi cho người sửa web khi phụ đề vẫn thiếu
function debugHTML(d, method) {
  if (!d) return '';
  const txt = 'Nghe Hàn debug · video ' + current + ' · ' + JSON.stringify(Object.assign({ via: method }, d));
  return '<details class="dbg"><summary>Chi tiết kỹ thuật</summary><code>' + esc(txt) + '</code><button class="btn" type="button" data-copy="' + esc(txt) + '">Sao chép</button></details>';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  navigator.clipboard.writeText(b.dataset.copy).then(() => toast('Đã sao chép.'), () => toast('Không sao chép được, hãy bôi đen để chép.'));
});

function findCue(t) {
  let lo = 0, hi = cues.length - 1, ans = -1;
  while (lo <= hi) { const mid = (lo + hi) >> 1; if (cues[mid].s <= t + 0.05) { ans = mid; lo = mid + 1; } else hi = mid - 1; }
  return ans;
}
function sync() {
  if (!player || !player.getCurrentTime || !cues.length) return;
  const t = player.getCurrentTime();
  if (loopIdx >= 0) {
    const c = cues[loopIdx], end = c.e || (cues[loopIdx + 1] ? cues[loopIdx + 1].s : c.s + 4);
    if (t >= end || t < c.s - 0.5) { player.seekTo(c.s, true); return; }
  }
  const i = findCue(t);
  if (i === active) return;
  const list = $('#cues');
  if (active >= 0 && list.children[active]) list.children[active].classList.remove('on');
  active = i;
  const el = list.children[i];
  if (el) {
    el.classList.add('on');
    if ($('#syncOn').checked) {
      const top = el.offsetTop - list.clientHeight * 0.3;
      list.scrollTo({ top, behavior: 'smooth' });
    }
  }
}
function seekCue(i) {
  if (!cues.length || !player) return;
  i = Math.max(0, Math.min(cues.length - 1, i));
  if (loopIdx >= 0) loopIdx = i;
  player.seekTo(cues[i].s, true); player.playVideo && player.playVideo();
}
$('#cues').addEventListener('click', e => { const li = e.target.closest('.cue'); if (li) seekCue(+li.dataset.i); });
$('#prevCue').onclick = () => seekCue((active > 0 ? active : 1) - 1);
$('#nextCue').onclick = () => seekCue(active + 1);
$('#loopCue').onclick = () => {
  if (!cues.length) return toast('Cần có phụ đề để lặp từng câu.');
  loopIdx = loopIdx >= 0 ? -1 : Math.max(0, active);
  $('#loopCue').setAttribute('aria-pressed', String(loopIdx >= 0));
  toast(loopIdx >= 0 ? 'Đang lặp câu hiện tại.' : 'Đã tắt lặp câu.');
};
$('#back').onclick = () => { history.length > 1 && location.hash.startsWith('#xem-') ? history.back() : (location.hash = ''); };

// Nạp file phụ đề .vtt / .srt
function parseSubs(text) {
  const toSec = s => { const p = s.trim().replace(',', '.').split(':').map(Number); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; };
  const out = [];
  for (const block of text.replace(/\r/g, '').split(/\n{2,}/)) {
    const lines = block.split('\n'), k = lines.findIndex(l => l.includes('-->'));
    if (k < 0) continue;
    const [a, b] = lines[k].split('-->');
    const t = lines.slice(k + 1).join(' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    const s = toSec(a), e = toSec(b.split(' ').filter(Boolean)[0] || '');
    if (t && Number.isFinite(s)) out.push({ s, e: Number.isFinite(e) ? e : undefined, t });
  }
  return out.sort((x, y) => x.s - y.s);
}
$('#capFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f || !current) return;
  const list = parseSubs(await f.text());
  if (list.length < 3) return toast('File không có mốc thời gian hợp lệ (cần .vtt hoặc .srt).');
  store.set('cap.' + current, { kind: 'file', lang: 'ko', source: 'file', cues: list, at: Date.now() });
  delete checks[current]; saveChecks();
  loadCaptionsIntoWatch(); toast('Đã nạp ' + list.length + ' câu phụ đề.');
});

/* ---------------- điều hướng ---------------- */
function route() {
  const h = location.hash.slice(1);
  if (h.startsWith('xem-')) openWatch(h.slice(4));
  else if (current) closeWatch();
}
window.addEventListener('hashchange', route);

/* ---------------- khởi động ---------------- */
renderControls(); renderShelves(); updateBoard();
route();
(async () => { for (const v of VIDEOS) await fetchOembed(v); })();
setTimeout(() => measureDurations().catch(() => {}).finally(() => { durDone = true; renderShelves(); }), 600);
setTimeout(() => { if (!durDone) { durDone = true; renderShelves(); } }, 30000);

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
})();
