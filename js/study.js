// Màn học một video: chế độ Xem phụ đề và chế độ Gõ từ (dùng chung câu đang học).
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const N = () => window.NH;
  const S = window.SENT;

  let vid = null, video = null, sents = [], idx = -1, player = null, tick = null;
  let loopIdx = -1, stopAt = null, pausedFor = -1, rateRestore = null, lastPlaying = false;
  let mode = 'sub', tyIdx = -1, tyChecked = false, busyAI = false;
  const prefs = Object.assign({ mode: 'sub', vi: false, autoPause: false, speed: 1, sync: true }, safeGet('prefs', {}));

  function safeGet(k, d) { try { const v = localStorage.getItem('nh.' + k); return v ? JSON.parse(v) : d; } catch { return d; } }
  function safeSet(k, v) { try { localStorage.setItem('nh.' + k, JSON.stringify(v)); return true; } catch { return false; } }
  const savePrefs = () => safeSet('prefs', prefs);
  const esc = s => N().esc(s);
  const toast = m => N().toast(m);
  const genre = () => (video && video.group === 'talk') ? 'talk' : 'lecture';

  /* ---------- dữ liệu theo video ---------- */
  const viData = () => safeGet('vi.' + vid, null);           // {src, map:{k: text}}
  const aiBlanks = () => safeGet('blank.' + vid, null);      // {src:'ai', model, at, items}
  const offSet = () => new Set(safeGet('off.' + vid, []));   // cụm bị tắt
  const repSet = () => new Set(safeGet('rep.' + vid, []));   // câu bị báo lỗi
  const prog = () => safeGet('prog.' + vid, {});             // {k: kết quả}

  function blankItems() {
    const ai = aiBlanks();
    const items = ai && ai.items ? ai.items : S.lexiconBlanks(sents, genre());
    const off = offSet(), rep = repSet();
    return items.filter(x => !rep.has(x.k)).map(x => Object.assign({}, x, { off: off.has(x.k + '|' + x.surface) }));
  }
  function activeBlankMap() {
    const m = new Map();
    blankItems().forEach(x => { if (!x.off && !m.has(x.k)) m.set(x.k, x); });
    return m;
  }

  /* ---------- mở / đóng ---------- */
  async function open(id) {
    const v = N().VIDEOS.find(x => x.id === id);
    if (!v) { location.hash = ''; return; }
    vid = id; video = v; loopIdx = -1; stopAt = null; pausedFor = -1; tyChecked = false;
    $('#explore').hidden = true; $('#watch').hidden = false; window.scrollTo(0, 0);
    const m = N().meta[id] || {};
    $('#wTitle').textContent = v.title;
    $('#wChannel').textContent = m.author || v.channel;
    const g = N().GROUPS.find(x => x.id === v.group);
    $('#wTags').innerHTML = `<span class="tag lv">${esc(v.level)} · ước tính</span><span class="tag" lang="ko">${esc(g.ko)}</span>${m.dur ? `<span class="tag">${esc(N().fmt(m.dur))}</span>` : ''}`;
    $('#wWhy').textContent = v.why || '';
    $('#loopCue').setAttribute('aria-pressed', 'false');
    $('#viOn').checked = prefs.vi; $('#autoPause').checked = prefs.autoPause; $('#syncOn').checked = prefs.sync;
    $('#speed').value = String(prefs.speed);
    loadSentences();
    const saved = safeGet('pos.' + id, null);
    idx = saved != null ? Math.max(0, sents.findIndex(s => s.k === saved)) : -1;
    setMode(prefs.mode, true);
    await N().loadYT();
    if (vid !== id) return;
    if (player && player.loadVideoById) {
      player.cueVideoById(id);
      if (idx > 0 && sents[idx]) player.seekTo(sents[idx].s, true);
    } else {
      player = new YT.Player('player', {
        videoId: id,
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1, autoplay: 0, cc_load_policy: 0, origin: location.origin },
        events: {
          onReady: () => { applySpeed(); if (idx > 0 && sents[idx]) player.seekTo(sents[idx].s, true); },
          onStateChange: e => { if (e.data === 1) applySpeed(true); },
          onError: e => toast('YouTube báo lỗi phát video (mã ' + e.data + ').')
        }
      });
    }
    clearInterval(tick); tick = setInterval(sync, 120);
  }
  function close() {
    savePos();
    vid = null; clearInterval(tick);
    try { player && player.pauseVideo && player.pauseVideo(); } catch {}
    $('#watch').hidden = true; $('#explore').hidden = false;
  }
  const savePos = () => { if (vid && sents[idx]) safeSet('pos.' + vid, sents[idx].k); };

  function loadSentences() {
    const c = N().getCaps(vid);
    sents = N().hasCaps(vid) ? S.build(c.cues) : [];
  }
  function onCaps(id) {
    if (id !== vid) return;
    loadSentences();
    renderSub(); if (mode === 'type') enterType();
  }

  /* ---------- trình phát ---------- */
  const playing = () => { try { return player && player.getPlayerState && player.getPlayerState() === 1; } catch { return false; } };
  function applySpeed(onlyIfDiff) {
    if (!player || !player.setPlaybackRate) return;
    const want = rateRestore != null ? 0.75 : prefs.speed;
    try { if (!onlyIfDiff || player.getPlaybackRate() !== want) player.setPlaybackRate(want); } catch {}
  }
  // Phát câu i (đến hết câu j nếu có) rồi dừng
  function playRange(i, j, slow) {
    if (!player || !sents[i]) return;
    const end = sents[j != null ? j : i].e;
    rateRestore = slow ? prefs.speed : null;
    applySpeed();
    pausedFor = j != null ? j : i;
    stopAt = end;
    player.seekTo(Math.max(0, sents[i].s - 0.05), true);
    player.playVideo();
  }
  function findIdx(t) {
    let lo = 0, hi = sents.length - 1, ans = -1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (sents[m].s <= t + 0.05) { ans = m; lo = m + 1; } else hi = m - 1; }
    return ans;
  }
  function sync() {
    if (!player || !player.getCurrentTime || !sents.length) return;
    const t = player.getCurrentTime();
    const isPlaying = playing();
    if (stopAt != null && t >= stopAt - 0.06 && isPlaying) {
      player.pauseVideo(); stopAt = null;
      if (rateRestore != null) { rateRestore = null; applySpeed(); }
    }
    if (loopIdx >= 0) {
      const c = sents[loopIdx];
      if (t >= c.e - 0.03 || t < c.s - 0.6) { player.seekTo(c.s, true); return; }
    }
    const i = findIdx(t);
    if (mode === 'sub') {
      if (prefs.autoPause && isPlaying && stopAt == null && loopIdx < 0 && i >= 0 && t >= sents[i].e - 0.1 && pausedFor !== i) {
        player.pauseVideo(); pausedFor = i;
      }
      if (i !== idx && i >= 0 && isPlaying) setIdx(i, true);
    }
    lastPlaying = isPlaying;
  }
  function setIdx(i, fromPlayback) {
    const list = $('#cues');
    if (idx >= 0 && list.children[idx]) list.children[idx].classList.remove('on');
    idx = i;
    if (!fromPlayback) pausedFor = -1;
    const el = list.children[i];
    if (el) {
      el.classList.add('on');
      if (prefs.sync && mode === 'sub') list.scrollTo({ top: el.offsetTop - list.clientHeight * 0.3, behavior: 'smooth' });
    }
    if (i % 5 === 0) savePos();
  }

  /* ---------- chế độ ---------- */
  function setMode(m, initial) {
    mode = m === 'type' ? 'type' : 'sub';
    prefs.mode = mode; savePrefs();
    document.querySelectorAll('.mode').forEach(b => b.setAttribute('aria-selected', String(b.dataset.mode === mode)));
    $('#paneSub').hidden = mode !== 'sub';
    $('#paneType').hidden = mode !== 'type';
    loopIdx = -1; $('#loopCue').setAttribute('aria-pressed', 'false');
    if (mode === 'sub') {
      if (tyIdx >= 0 && !initial) idx = tyIdx;
      renderSub();
      if (prefs.vi) ensureVi();
    } else {
      enterType();
    }
  }
  document.querySelectorAll('.mode').forEach(b => b.addEventListener('click', () => { if (b.dataset.mode !== mode) { stopAt = null; try { player && player.pauseVideo(); } catch {} setMode(b.dataset.mode); } }));

  /* ---------- XEM PHỤ ĐỀ ---------- */
  function renderSub() {
    const list = $('#cues'), empty = $('#capEmpty');
    const c = N().getCaps(vid);
    if (!sents.length) {
      list.innerHTML = ''; list.hidden = true; empty.hidden = false;
      renderNoCaps(empty);
      $('#capState').textContent = 'Chưa có phụ đề';
      return;
    }
    const vi = prefs.vi ? viData() : null;
    const src = c.source === 'file' ? 'Từ file bạn nạp' : c.kind === 'manual' ? 'Phụ đề do kênh đăng' : 'Phụ đề tự động của YouTube';
    let state = src + ' · ' + sents.length + ' câu';
    if (prefs.vi && vi) state += ' · Bản dịch: ' + (vi.src === 'ai' ? 'AI Gemini' : 'Google Dịch');
    $('#capState').innerHTML = esc(state) + (prefs.vi && !vi ? (viStatusHTML(vid) || ' · chưa có bản dịch <button class="link" type="button" data-vi-retry>Dịch ngay</button>') : '') +
      (prefs.vi && vi && vi.src !== 'ai' && window.AI.hasKey() ? ' · <button class="link" type="button" id="reAiVi">Dịch lại bằng AI</button>' : '');
    const rb = $('#reAiVi'); if (rb) rb.onclick = () => translateWith('ai');
    const rr = $('#capState').querySelector('[data-vi-retry]'); if (rr) rr.onclick = () => translateWith('auto');
    list.innerHTML = sents.map((s, i) => `<li class="cue${i === idx ? ' on' : ''}" data-i="${i}">
      <button class="pl" type="button" data-play="${i}" aria-label="Phát riêng câu này" title="${N().ts(s.s)}"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>
      <div class="txt"><p lang="ko">${esc(s.t)}</p>${vi && vi.map[s.k] ? `<p class="vi">${esc(vi.map[s.k])}</p>` : ''}</div></li>`).join('');
    list.hidden = false; empty.hidden = true;
    if (!N().isReady(vid) && N().ext.on) {
      list.insertAdjacentHTML('beforeend', `<li class="cue-more"><p>Phụ đề chưa đủ: phủ khoảng ${Math.round(N().capCover(vid) * 100)}% video.</p><button class="btn" type="button" id="reCheck">Đọc lại toàn bộ phụ đề</button>${N().debugHTML(c.debug, c.method, vid)}</li>`);
      $('#reCheck').onclick = e => { e.target.disabled = true; e.target.textContent = 'Đang đọc lại…'; N().checkVideo(vid); };
    }
    if (idx >= 0 && list.children[idx]) list.scrollTo({ top: list.children[idx].offsetTop - list.clientHeight * 0.3 });
  }
  function renderNoCaps(box) {
    const k = N().checks[vid];
    box.innerHTML = N().ext.on
      ? `<p>${k ? esc(k.msg) : 'Web chưa đọc phụ đề Hàn của video này.'}</p><button class="btn" type="button" data-checkone>Đọc phụ đề Hàn</button>`
      : `<p>Video vẫn phát bình thường. Để học theo câu, hãy cài tiện ích trên Chrome của Mac, hoặc nạp file <b>.vtt / .srt</b> ở chế độ Xem phụ đề.</p><button class="btn" type="button" data-howext>Cách cài tiện ích</button>`;
    if (k && k.debug) box.insertAdjacentHTML('beforeend', N().debugHTML(k.debug, '', vid));
    const b1 = box.querySelector('[data-checkone]'), b2 = box.querySelector('[data-howext]');
    if (b1) b1.onclick = () => { b1.disabled = true; b1.textContent = 'Đang đọc…'; N().checkVideo(vid); };
    if (b2) b2.onclick = N().openSheet;
  }

  $('#cues').addEventListener('click', e => {
    const pb = e.target.closest('[data-play]');
    if (pb) { const i = +pb.dataset.play; setIdx(i); playRange(i); return; }
    const li = e.target.closest('.cue');
    if (li && player) { const i = +li.dataset.i; setIdx(i); stopAt = null; pausedFor = -1; player.seekTo(sents[i].s, true); player.playVideo(); }
  });
  const goRel = d => {
    if (!sents.length || !player) return;
    const i = Math.max(0, Math.min(sents.length - 1, (idx < 0 ? 0 : idx) + d));
    if (loopIdx >= 0) loopIdx = i;
    setIdx(i); stopAt = null; pausedFor = -1;
    player.seekTo(sents[i].s, true); player.playVideo();
  };
  $('#prevCue').onclick = () => goRel(-1);
  $('#nextCue').onclick = () => goRel(1);
  $('#loopCue').onclick = () => {
    if (!sents.length) return toast('Cần có phụ đề để lặp từng câu.');
    loopIdx = loopIdx >= 0 ? -1 : Math.max(0, idx);
    $('#loopCue').setAttribute('aria-pressed', String(loopIdx >= 0));
    if (loopIdx >= 0) { stopAt = null; player.seekTo(sents[loopIdx].s, true); player.playVideo(); }
    toast(loopIdx >= 0 ? 'Đang lặp câu hiện tại.' : 'Đã tắt lặp câu.');
  };
  $('#syncOn').onchange = e => { prefs.sync = e.target.checked; savePrefs(); };
  $('#autoPause').onchange = e => { prefs.autoPause = e.target.checked; pausedFor = idx; savePrefs(); toast(prefs.autoPause ? 'Video sẽ dừng ở cuối mỗi câu. Bấm ▶ trên video hoặc phím cách để nghe tiếp.' : 'Đã tắt tự dừng.'); };
  $('#speed').onchange = e => { prefs.speed = +e.target.value; savePrefs(); applySpeed(); };
  $('#viOn').onchange = e => { prefs.vi = e.target.checked; savePrefs(); renderSub(); if (prefs.vi) ensureVi(); };
  $('#back').onclick = () => { history.length > 1 && location.hash.startsWith('#xem-') ? history.back() : (location.hash = ''); };

  // Bản dịch tiếng Việt
  const viJobs = new Map();   // vid → {status:'running'|'error', msg}
  async function ensureVi() {
    if (!sents.length || viData()) return renderSub();
    const job = viJobs.get(vid);
    if (job && job.status === 'running') return renderSub();
    translateWith('auto');
  }

  // Google Dịch gọi thẳng từ trang (chạy cả trên điện thoại nếu Google cho phép); lỗi thì để tiện ích làm.
  async function googleDirect(texts) {
    const one = async q => {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 12000);
      try {
        const r = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=ko&tl=vi&dt=t&q=' + encodeURIComponent(q), { signal: ctl.signal });
        if (!r.ok) throw new Error('Google Dịch trả mã ' + r.status);
        const j = await r.json();
        return (j[0] || []).map(x => x[0] || '').join('');
      } finally { clearTimeout(t); }
    };
    const out = new Array(texts.length).fill('');
    let batch = [], len = 0;
    const flush = async () => {
      if (!batch.length) return;
      const res = (await one(batch.map(i => texts[i].replace(/\n/g, ' ')).join('\n'))).split('\n').map(x => x.trim());
      if (res.length === batch.length) batch.forEach((b, k) => { out[b] = res[k]; });
      else for (const b of batch) out[b] = (await one(texts[b])).trim();
      batch = []; len = 0;
    };
    for (let i = 0; i < texts.length; i++) {
      if (len + texts[i].length > 600 && batch.length) await flush();
      batch.push(i); len += texts[i].length + 1;
    }
    await flush();
    return out;
  }

  function viStatusHTML(id) {
    const job = viJobs.get(id);
    if (!job) return '';
    if (job.status === 'running') return ' · ' + esc(job.msg || 'đang dịch…');
    return ' · <span class="err-txt">Chưa dịch được: ' + esc(job.msg) + '</span> <button class="link" type="button" data-vi-retry>Thử lại</button>';
  }

  async function translateWith(src) {
    const id = vid, list = sents.slice();
    if (!list.length) return;
    const job = { status: 'running', msg: 'đang dịch…' };
    viJobs.set(id, job);
    const show = m => { job.msg = m; if (vid === id) renderSub(); };
    const texts = list.map(s => s.t);
    const errors = [];
    let out = null, used = '';
    const ext = N().ext;
    // 1) AI nếu người dùng yêu cầu
    if (src === 'ai') {
      try { show('AI đang dịch…'); const res = await window.AI.translate(list.map((s, i) => ({ i, t: s.t })), (k, n) => show(`AI đang dịch… ${Math.round(k / n * 100)}%`));
        out = list.map((_, i) => res[i] || ''); used = 'ai'; } catch (e) { errors.push('AI: ' + (e.message || e)); }
    }
    // 2) Google Dịch trực tiếp
    if (!out) {
      try { show('đang dịch bằng Google Dịch…'); out = await googleDirect(texts); used = 'google'; }
      catch (e) { errors.push('Google trực tiếp: ' + (e.name === 'AbortError' ? 'quá thời gian' : (e.message || 'bị chặn'))); }
    }
    // 3) Google Dịch qua tiện ích
    if (!out && ext.on) {
      if (!N().extAtLeast('1.7.0')) errors.push('tiện ích đang là bản ' + (ext.version || '?') + ', cần 1.7.0 trở lên');
      else {
        show('đang dịch qua tiện ích…');
        const r = await N().askExt('translate', { texts }, 60000);
        if (r && r.ok) { out = r.out; used = 'google'; } else errors.push('tiện ích: ' + ((r && r.message) || 'không trả lời'));
      }
    }
    // 4) AI nếu có khóa
    if (!out && src !== 'ai' && window.AI.hasKey()) {
      try { show('AI đang dịch…'); const res = await window.AI.translate(list.map((s, i) => ({ i, t: s.t })), (k, n) => show(`AI đang dịch… ${Math.round(k / n * 100)}%`));
        out = list.map((_, i) => res[i] || ''); used = 'ai'; } catch (e) { errors.push('AI: ' + (e.message || e)); }
    }
    const map = {};
    (out || []).forEach((t, i) => { if (t && list[i]) map[list[i].k] = t; });
    if (Object.keys(map).length) {
      safeSet('vi.' + id, { src: used, map, at: Date.now() }) || toast('Bộ nhớ trình duyệt đầy, chưa lưu được bản dịch.');
      viJobs.delete(id);
    } else {
      job.status = 'error';
      job.msg = errors.length ? errors.join(' · ') : 'không có cách dịch nào dùng được (cần tiện ích 1.7.0 hoặc khóa Gemini)';
    }
    if (vid === id) renderSub();
  }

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
    if (!f || !vid) return;
    const list = parseSubs(await f.text());
    if (list.length < 3) return toast('File không có mốc thời gian hợp lệ (cần .vtt hoặc .srt).');
    N().store.set('cap.' + vid, { kind: 'file', lang: 'ko', source: 'file', cues: list, at: Date.now() });
    delete N().checks[vid]; N().saveChecks();
    onCaps(vid); toast('Đã nạp ' + list.length + ' câu phụ đề.');
  });

  /* ---------- GÕ TỪ ---------- */
  function blankIdxList(map) { return sents.map((s, i) => map.has(s.k) ? i : -1).filter(i => i >= 0); }

  function enterType() {
    const empty = $('#tyEmpty'), card = $('#tyCard'), ctx = $('#tyCtx');
    updateTyHead();
    if (!sents.length) { card.hidden = true; ctx.hidden = true; empty.hidden = false; renderNoCaps(empty); return; }
    const map = activeBlankMap(), list = blankIdxList(map);
    if (!list.length) {
      card.hidden = true; ctx.hidden = true; empty.hidden = false;
      empty.innerHTML = `<p>Bộ từ điển cụm từ chưa tìm thấy cụm đáng học nào trong video này.</p>
        <p>Dùng AI để chọn theo ngữ cảnh thật của video.</p><button class="btn" type="button" data-ai>Chọn bằng AI</button>`;
      empty.querySelector('[data-ai]').onclick = runAI;
      return;
    }
    empty.hidden = true; card.hidden = false; ctx.hidden = false;
    const from = Math.max(0, idx);
    tyIdx = list.find(i => i >= from);
    if (tyIdx == null) tyIdx = list[0];
    renderType();
  }

  function updateTyHead() {
    const ai = aiBlanks();
    const map = sents.length ? activeBlankMap() : new Map();
    const p = prog();
    const done = [...map.keys()].filter(k => p[k] && p[k] !== 'skip').length;
    const right = [...map.keys()].filter(k => p[k] === 'ok').length;
    const pos = tyIdx >= 0 ? blankIdxList(map).indexOf(tyIdx) + 1 : 0;
    $('#tyProgress').textContent = map.size ? `Chỗ trống ${pos || '–'}/${map.size} · đã làm ${done} · đúng ${right}` : 'Chưa có chỗ trống';
    $('#tySource').textContent = busyAI ? 'AI đang chọn cụm…' : ai ? 'Chọn bởi AI Gemini' : 'Chọn bởi bộ từ điển cụm từ (chưa dùng AI)';
    $('#tyAi').textContent = ai ? 'Chọn lại bằng AI' : 'Chọn bằng AI';
  }

  function gapHTML(text, surface, reveal, verdict) {
    const at = text.indexOf(surface);
    if (at < 0) return esc(text);
    const w = Math.max(4, Math.round(surface.length * 1.15));
    const mid = reveal
      ? `<mark class="ans ${verdict || ''}">${esc(surface)}</mark>`
      : `<span class="gap" style="--w:${w}ch" aria-label="chỗ trống"></span>`;
    return esc(text.slice(0, at)) + mid + esc(text.slice(at + surface.length));
  }

  function renderType() {
    const map = activeBlankMap(), s = sents[tyIdx], item = s && map.get(s.k);
    if (!item) return enterType();
    idx = tyIdx; savePos();
    tyChecked = false;
    $('#tyCtx').innerHTML = sents[tyIdx - 1] ? `<span>${esc(sents[tyIdx - 1].t)}</span>` : '';
    $('#tySent').innerHTML = gapHTML(s.t, item.surface, false);
    $('#tyInput').value = ''; $('#tyInput').disabled = false;
    $('#tyResult').hidden = true; $('#tyResult').innerHTML = '';
    $('#tyHintLine').hidden = true;
    $('#tyCheck').textContent = 'Kiểm tra';
    updateTyHead();
  }

  function check() {
    const map = activeBlankMap(), s = sents[tyIdx], item = s && map.get(s.k);
    if (!item) return;
    if (tyChecked) return nextBlank();
    const input = $('#tyInput').value;
    const g = S.grade(input, item.surface, item.lemma);
    if (g === 'empty') { toast('Hãy gõ từ hoặc cụm còn thiếu, hoặc bấm Nghe câu để nghe lại.'); return; }
    tyChecked = true;
    const verdict = { ok: 'Chính xác!', space: 'Đúng chữ, sai khoảng cách', lemma: 'Bạn gõ dạng từ điển — người nói dùng dạng khác', wrong: 'Chưa đúng' }[g];
    $('#tySent').innerHTML = gapHTML(s.t, item.surface, true, g);
    const spacingNote = g === 'space' ? `<p class="note">Bạn gõ: <code>${esc(input.trim())}</code> · Đúng là: <code>${esc(item.surface)}</code></p>` : '';
    const wrongNote = g === 'wrong' ? `<p class="note">Bạn gõ: <code>${esc(input.trim())}</code></p>` : '';
    $('#tyResult').innerHTML = `<p class="verdict ${g}">${verdict}</p>${spacingNote}${wrongNote}
      <dl><dt>Người nói dùng</dt><dd lang="ko">${esc(item.surface)}</dd><dt>Dạng từ điển</dt><dd lang="ko">${esc(item.lemma)}</dd><dt>Loại</dt><dd>${esc(item.type || '')}</dd></dl>
      <div class="res-btns"><button class="btn sm" type="button" id="tyMeaning">Xem nghĩa tiếng Việt</button>${g !== 'ok' ? '<button class="btn sm" type="button" id="tyRetry">Thử lại</button>' : ''}</div>
      <p class="meaning" id="tyMeaningText" hidden>${esc(item.vi || '(chưa có nghĩa)')}</p>`;
    $('#tyResult').hidden = false;
    $('#tyMeaning').onclick = () => { $('#tyMeaningText').hidden = false; $('#tyMeaning').hidden = true; };
    const rt = $('#tyRetry'); if (rt) rt.onclick = () => { renderType(); $('#tyInput').focus(); };
    $('#tyCheck').textContent = 'Câu tiếp →';
    // lưu tiến độ và cụm gõ sai
    const p = prog(); p[s.k] = g; safeSet('prog.' + vid, p);
    if (g !== 'ok') {
      const ms = safeGet('mistakes', []);
      ms.push({ id: vid, k: s.k, surface: item.surface, lemma: item.lemma, vi: item.vi, input: input.trim(), result: g, at: Date.now() });
      safeSet('mistakes', ms.slice(-1000));
    }
    updateTyHead();
  }

  // Sang chỗ trống tiếp theo: nghe liền các câu không có chỗ trống rồi dừng ở cuối câu có chỗ trống
  function nextBlank() {
    const list = blankIdxList(activeBlankMap());
    const j = list.find(i => i > tyIdx);
    if (j == null) return finish();
    const from = tyIdx + 1;
    tyIdx = j; renderType();
    playRange(from, j);
    $('#tyInput').focus({ preventScroll: true });
  }
  function finish() {
    const p = prog(), map = activeBlankMap();
    const count = r => [...map.keys()].filter(k => p[k] === r).length;
    $('#tyCard').hidden = true;
    const empty = $('#tyEmpty'); empty.hidden = false;
    empty.innerHTML = `<p><b>Hết chỗ trống của video này.</b></p>
      <p>Đúng ${count('ok')} · Sai khoảng cách ${count('space')} · Gõ dạng từ điển ${count('lemma')} · Sai ${count('wrong')} · Bỏ qua ${count('skip')}</p>
      <button class="btn" type="button" data-redo>Làm lại các câu chưa đúng</button> <button class="btn" type="button" data-restart>Làm lại từ đầu</button>`;
    empty.querySelector('[data-restart]').onclick = () => { safeSet('prog.' + vid, {}); idx = 0; enterType(); };
    empty.querySelector('[data-redo]').onclick = () => {
      const keep = {}; Object.entries(p).forEach(([k, v]) => { if (v === 'ok') keep[k] = v; }); safeSet('prog.' + vid, keep);
      const list = blankIdxList(map), first = list.find(i => keep[sents[i].k] !== 'ok');
      if (first == null) return toast('Bạn đã đúng tất cả!');
      idx = first; enterType();
    };
  }

  $('#tyForm').addEventListener('submit', e => { e.preventDefault(); check(); });
  $('#tyNext').onclick = () => nextBlank();
  $('#tyPlay').onclick = () => playRange(tyIdx);
  $('#tySlow').onclick = () => playRange(tyIdx, null, true);
  $('#tyHint').onclick = () => {
    const item = activeBlankMap().get(sents[tyIdx].k);
    const n = [...item.surface.replace(/\s/g, '')].length;
    $('#tyHintLine').innerHTML = `Phụ âm đầu: <b lang="ko">${esc(S.chosung(item.surface))}</b> · ${n} âm tiết`;
    $('#tyHintLine').hidden = false;
  };
  $('#tySkip').onclick = () => { const p = prog(); p[sents[tyIdx].k] = p[sents[tyIdx].k] || 'skip'; safeSet('prog.' + vid, p); nextBlank(); };
  $('#tyReport').onclick = () => {
    const r = safeGet('rep.' + vid, []); r.push(sents[tyIdx].k); safeSet('rep.' + vid, r);
    toast('Đã đánh dấu câu này có lỗi phụ đề và bỏ khỏi bài.');
    nextBlank();
  };

  // Danh sách chỗ trống để duyệt (bật/tắt từng cụm)
  function openList() {
    const items = blankItems();
    const ai = aiBlanks();
    $('#listSub').innerHTML = `${items.length} cụm · ${ai ? 'chọn bởi AI Gemini' : 'chọn bởi bộ từ điển cụm từ'} · Bỏ dấu ✓ để không đục lỗ cụm đó.` +
      (ai ? ' <button class="link" type="button" id="useLex">Quay về bộ từ điển</button>' : '');
    const byK = new Map(sents.map((s, i) => [s.k, i]));
    $('#blist').innerHTML = items.map(x => {
      const i = byK.get(x.k), s = sents[i];
      if (!s) return '';
      const at = s.t.indexOf(x.surface);
      const sentHTML = at < 0 ? esc(s.t) : esc(s.t.slice(0, at)) + '<b>' + esc(x.surface) + '</b>' + esc(s.t.slice(at + x.surface.length));
      return `<li><label class="bchk"><input type="checkbox" data-key="${esc(x.k + '|' + x.surface)}" ${x.off ? '' : 'checked'}></label>
        <div><p lang="ko">${sentHTML}</p><p class="meta"><span lang="ko">${esc(x.lemma)}</span> · ${esc(x.type || '')} · <button class="link" type="button" data-go="${i}">Tới câu này</button></p>
        <details><summary>Nghĩa</summary>${esc(x.vi || '')}</details></div></li>`;
    }).join('');
    $('#listSheet').hidden = false;
    const ul = $('#useLex'); if (ul) ul.onclick = () => { try { localStorage.removeItem('nh.blank.' + vid); } catch {} openList(); enterType(); };
  }
  $('#tyList').onclick = () => { if (!sents.length) return toast('Chưa có phụ đề.'); openList(); };
  $('#blist').addEventListener('change', e => {
    const c = e.target.closest('[data-key]'); if (!c) return;
    const off = offSet(); c.checked ? off.delete(c.dataset.key) : off.add(c.dataset.key);
    safeSet('off.' + vid, [...off]);
    updateTyHead();
  });
  $('#blist').addEventListener('click', e => {
    const g = e.target.closest('[data-go]'); if (!g) return;
    $('#listSheet').hidden = true; idx = +g.dataset.go; enterType();
  });

  // Chọn cụm bằng AI
  async function runAI() {
    if (!window.AI.hasKey()) { openSettings(); toast('Thêm khóa Gemini để dùng AI.'); return; }
    if (busyAI || !sents.length) return;
    busyAI = true; updateTyHead();
    const id = vid, list = sents.slice();
    try {
      const res = await window.AI.selectBlanks(list.map((s, i) => ({ i, t: s.t })), genre(),
        (k, n) => { if (vid === id) $('#tySource').textContent = `AI đang chọn cụm… ${Math.round(k / n * 100)}%`; });
      const items = [];
      const seen = new Set();
      for (const x of res) {
        const s = list[x.i];
        if (!s || seen.has(s.k)) continue;
        let surface = (x.surface || '').trim().replace(/[.,!?~…]+$/, '');
        if (!surface || !s.t.includes(surface)) continue;          // chỉ nhận cụm có nguyên văn trong câu
        seen.add(s.k);
        items.push({ k: s.k, surface, lemma: (x.lemma || surface).trim(), vi: (x.vi || '').trim(), type: (x.type || '').trim() });
      }
      if (!items.length) throw new Error('AI không trả về cụm hợp lệ.');
      safeSet('blank.' + id, { src: 'ai', model: window.AI.model, at: Date.now(), items });
      toast(`AI đã chọn ${items.length} cụm. Bấm "Danh sách chỗ trống" để duyệt.`);
    } catch (e) {
      toast('AI chưa chọn được: ' + (e.message || e));
    } finally {
      busyAI = false;
      if (vid === id) { if (mode === 'type') enterType(); else updateTyHead(); }
    }
  }
  $('#tyAi').onclick = runAI;

  /* ---------- Cài đặt AI ---------- */
  function openSettings() {
    $('#keyInput').value = '';
    $('#keyState').textContent = window.AI.hasKey() ? 'Đã có khóa' + (window.AI.model ? ' · model: ' + window.AI.model.replace('models/', '') : '') + '.' : 'Chưa có khóa.';
    $('#setSheet').hidden = false;
  }
  $('#openSettings').onclick = openSettings;
  $('#openSettings2').onclick = openSettings;
  $('#keyForm').addEventListener('submit', async e => {
    e.preventDefault();
    const k = $('#keyInput').value.trim();
    if (!k) return;
    window.AI.setKey(k);
    $('#keyState').textContent = 'Đang kiểm tra khóa…';
    try {
      await window.AI.pickModel(true);
      const ok = await window.AI.test();
      $('#keyState').textContent = ok ? 'Khóa dùng được · model: ' + window.AI.model.replace('models/', '') : 'Khóa lưu rồi nhưng kiểm tra chưa đạt.';
    } catch (err) {
      $('#keyState').textContent = 'Khóa chưa dùng được: ' + (err.message || err);
    }
  });
  $('#keyClear').onclick = () => { window.AI.clear(); $('#keyState').textContent = 'Đã xoá khóa.'; };
  document.addEventListener('click', e => {
    if (e.target.closest('[data-close-sheet]')) e.target.closest('.sheet').hidden = true;
    else if (e.target.classList && e.target.classList.contains('sheet') && (e.target.id === 'setSheet' || e.target.id === 'listSheet')) e.target.hidden = true;
  });

  /* ---------- phím tắt ---------- */
  document.addEventListener('keydown', e => {
    if (!vid || $('#watch').hidden) return;
    if (e.key === 'Escape') { $('#setSheet').hidden = true; $('#listSheet').hidden = true; return; }
    const typing = /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '');
    if (typing) return;
    if (e.key === ' ') { e.preventDefault(); if (!player) return; playing() ? player.pauseVideo() : (pausedFor = idx, player.playVideo()); }
    else if (mode === 'sub' && e.key === 'ArrowRight') { e.preventDefault(); goRel(1); }
    else if (mode === 'sub' && e.key === 'ArrowLeft') { e.preventDefault(); goRel(-1); }
    else if (mode === 'sub' && (e.key === 'r' || e.key === 'R')) $('#loopCue').click();
    else if (mode === 'type' && (e.key === 'r' || e.key === 'R')) playRange(tyIdx);
  });
  window.addEventListener('pagehide', savePos);

  window.NHStudy = { open, close, onCaps, current: () => vid };
})();
