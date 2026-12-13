// Ghép các mẩu phụ đề thành câu, và các hàm dùng chung cho chế độ học.
(() => {
  // Đuôi câu tiếng Hàn thường gặp (khi phụ đề tự động không có dấu câu)
  const END_RE = /(요|죠|다|까|네|군|지|야|래|대|걸|구나|거든|잖아|니다|세요)[.?!~…]*$/;
  const PUNCT_END = /[.?!。…]["'”’)\]]*$/;

  // cues: [{s, e, t}] → câu: [{s, e, t, k}] (k = khóa ổn định theo thời gian bắt đầu)
  function build(cues) {
    const out = [];
    let cur = null;
    const endOf = c => (c.e && c.e > c.s ? c.e : c.s + 3);
    for (const c of cues) {
      const t = (c.t || '').trim();
      if (!t) continue;
      if (!cur) { cur = { s: c.s, e: endOf(c), t }; continue; }
      const gap = c.s - cur.e;
      const dur = cur.e - cur.s;
      const closed = PUNCT_END.test(cur.t) || (END_RE.test(cur.t) && cur.t.length >= 8);
      if (gap > 1.2 || closed || dur > 11 || cur.t.length > 80) { out.push(cur); cur = { s: c.s, e: endOf(c), t }; }
      else { cur.t += ' ' + t; cur.e = Math.max(cur.e, endOf(c)); }
    }
    if (cur) out.push(cur);
    // kết thúc câu = đầu câu sau (nếu chồng lên nhau), để phát riêng câu không bị lẫn câu sau
    out.forEach((x, i) => {
      const n = out[i + 1];
      if (n && x.e > n.s) x.e = n.s;
      if (x.e - x.s < 0.6) x.e = x.s + 0.6;
      x.t = x.t.replace(/\s+/g, ' ').trim();
      x.k = x.s.toFixed(1);
    });
    return out;
  }

  // Phụ âm đầu để gợi ý: "엄두가 안 났어요" → "ㅇㄷㄱ ㅇ ㄴㅇㅇ"
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const chosung = s => [...s].map(ch => { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c <= 11171 ? CHO[Math.floor(c / 588)] : ch; }).join('');

  // So đáp án: 'ok' | 'space' (đúng chữ, sai khoảng cách) | 'lemma' (gõ dạng từ điển) | 'wrong'
  const norm = s => (s || '').replace(/[.,!?~…"'“”‘’·]/g, '').replace(/\s+/g, ' ').trim();
  const nos = s => norm(s).replace(/\s/g, '');
  function grade(input, surface, lemma) {
    if (!nos(input)) return 'empty';
    if (norm(input) === norm(surface)) return 'ok';
    if (nos(input) === nos(surface)) return 'space';
    if (lemma && nos(input) === nos(lemma)) return 'lemma';
    return 'wrong';
  }

  // Chọn chỗ trống bằng bộ từ điển: tối đa 1 cụm mỗi câu, ưu tiên theo loại video
  function lexiconBlanks(sentences, genre) {
    const pref = genre === 'talk' ? { e: 3, c: 2, t: 1 } : { t: 3, c: 2, e: 1 };
    const items = [];
    for (const s of sentences) {
      const found = window.LEXICON.findIn(s.t);
      if (!found.length) continue;
      found.sort((a, b) => (pref[b.cat] - pref[a.cat]) || (b.surface.length - a.surface.length));
      const f = found[0];
      items.push({ k: s.k, surface: f.surface, lemma: f.lemma, vi: f.vi,
        type: f.cat === 'e' ? 'khẩu ngữ / thành ngữ' : f.cat === 't' ? 'thuật ngữ / khái niệm' : 'cụm kết hợp' });
    }
    return items;
  }

  window.SENT = { build, chosung, grade, lexiconBlanks, norm };
})();
