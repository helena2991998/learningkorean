// Gemini API: chọn cụm đáng học và dịch câu sang tiếng Việt.
// Khóa API chỉ lưu trong trình duyệt của người dùng (localStorage), không đưa lên GitHub.
(() => {
  const BASE = 'https://generativelanguage.googleapis.com/v1beta/';
  const KEY = 'nh.ai';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };

  const AI = {
    get key() { return load().key || ''; },
    get model() { return load().model || ''; },
    hasKey() { return !!load().key; },
    setKey(key) { const s = load(); s.key = (key || '').trim(); delete s.model; save(s); },
    clear() { save({}); },

    // Chọn model Flash mới nhất mà khóa dùng được (tên model thay đổi theo thời gian, nên không ghi cứng).
    async pickModel(force) {
      const s = load();
      if (s.model && !force) return s.model;
      const r = await fetch(BASE + 'models?pageSize=200&key=' + encodeURIComponent(s.key));
      const j = await r.json();
      if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
      const ok = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
        .map(m => m.name).filter(n => /gemini-[\d.]+-flash/.test(n) && !/image|tts|audio|live|embedding|thinking|exp/.test(n));
      const ver = n => parseFloat((n.match(/gemini-([\d.]+)/) || [])[1] || 0);
      const score = n => ver(n) * 10 - (/lite/.test(n) ? 3 : 0) - (/preview/.test(n) ? 1 : 0);
      ok.sort((a, b) => score(b) - score(a));
      s.model = ok[0] || 'models/gemini-2.5-flash';
      save(s);
      return s.model;
    },

    async generate(prompt, schema) {
      const model = await AI.pickModel();
      const body = { contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: 'application/json', responseSchema: schema } };
      for (let attempt = 0; attempt < 3; attempt++) {
        const r = await fetch(BASE + model + ':generateContent?key=' + encodeURIComponent(AI.key), {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const j = await r.json().catch(() => ({}));
        if (r.status === 429 || r.status === 503) {
          if (attempt === 2) throw new Error('Gemini đang giới hạn lượt dùng (mã ' + r.status + '). Thử lại sau ít phút.');
          await new Promise(res => setTimeout(res, 20000 * (attempt + 1)));
          continue;
        }
        if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
        const txt = (((j.candidates || [])[0] || {}).content || {}).parts?.map(p => p.text || '').join('') || '';
        return JSON.parse(txt);
      }
    },

    async test() {
      const out = await AI.generate('Trả về JSON {"ok": true}.', { type: 'OBJECT', properties: { ok: { type: 'BOOLEAN' } } });
      return out && out.ok === true;
    },

    // Chọn cụm đáng học. sentences: [{i, t}]. genre: 'talk' | 'lecture'.
    async selectBlanks(sentences, genre, onProgress) {
      const rules = genre === 'talk'
        ? `Đây là phỏng vấn/talk show. Ưu tiên cách nói khẩu ngữ, thành ngữ (관용구), cụm kết hợp tự nhiên (연어) và cách diễn đạt có sắc thái mà người học TOPIK 6 nên học, ví dụ: 말문이 막히다, 엄두가 안 나다, 허심탄회하게 털어놓다, 눈치를 보다, 선을 넘다.`
        : `Đây là bài giảng/video kiến thức. Ưu tiên thuật ngữ, khái niệm và cụm từ giúp hiểu lập luận của người nói, ví dụ: 확증 편향, 진입 장벽, 격차를 좁히다, 비교 우위, 기회비용.`;
      const schema = { type: 'ARRAY', items: { type: 'OBJECT', properties: {
        i: { type: 'INTEGER' }, surface: { type: 'STRING' }, lemma: { type: 'STRING' },
        vi: { type: 'STRING' }, type: { type: 'STRING' } }, required: ['i', 'surface', 'lemma', 'vi', 'type'] } };
      const out = [];
      const CH = 120;
      for (let k = 0; k < sentences.length; k += CH) {
        const chunk = sentences.slice(k, k + CH);
        onProgress && onProgress(k, sentences.length);
        const prompt = `Bạn là giáo viên tiếng Hàn cho người Việt trình độ cao (đã có TOPIK 6, luyện nghe B2–C1).
Dưới đây là các câu phụ đề tiếng Hàn của một video, mỗi dòng "số<TAB>câu".
${rules}
Quy tắc bắt buộc:
- Chất lượng quan trọng hơn số lượng. Mỗi câu chọn tối đa 1 mục; câu không có gì đáng học thì bỏ qua (đa số câu sẽ bị bỏ qua).
- "surface" phải là một đoạn xuất hiện NGUYÊN VĂN trong câu (giữ nguyên chữ, dấu cách, đuôi chia), là toàn bộ cụm có nghĩa mà người học sẽ gõ lại. Ví dụ câu "처음에는 엄두가 안 났어요" → surface "엄두가 안 났어요".
- Không chọn riêng từ quá cơ bản (하다, 되다, 있다, 없다, 좋다, 많다…), trợ từ hay đuôi câu thông thường. Nếu chúng thuộc một cách diễn đạt đáng học thì chọn cả cụm.
- Không chọn tên riêng, số, từ cảm thán, từ lấp chỗ trống (그, 이제, 약간, 진짜, 막…).
- "lemma": dạng từ điển của cụm (ví dụ 엄두가 안 나다, 격차를 좁히다, 확증 편향).
- "vi": nghĩa tiếng Việt ngắn gọn, tự nhiên, đúng sắc thái trong ngữ cảnh.
- "type": một trong "khẩu ngữ", "thành ngữ", "cụm kết hợp", "thuật ngữ", "khái niệm".
- Phụ đề có thể do YouTube tự tạo và có lỗi nhận dạng; nếu câu có vẻ sai chữ thì bỏ qua câu đó.

${chunk.map(s => s.i + '\t' + s.t).join('\n')}`;
        const res = await AI.generate(prompt, schema);
        (Array.isArray(res) ? res : []).forEach(x => out.push(x));
      }
      onProgress && onProgress(sentences.length, sentences.length);
      return out;
    },

    // Dịch từng câu sang tiếng Việt. sentences: [{i, t}] → {i: vi}
    async translate(sentences, onProgress) {
      const schema = { type: 'ARRAY', items: { type: 'OBJECT', properties: { i: { type: 'INTEGER' }, vi: { type: 'STRING' } }, required: ['i', 'vi'] } };
      const map = {};
      const CH = 80;
      for (let k = 0; k < sentences.length; k += CH) {
        const chunk = sentences.slice(k, k + CH);
        onProgress && onProgress(k, sentences.length);
        const prompt = `Dịch từng câu phụ đề tiếng Hàn sau sang tiếng Việt tự nhiên, đúng khẩu khí người nói (hội thoại thì dịch thân mật, bài giảng thì dịch trang trọng vừa phải). Các câu liền nhau thuộc cùng một mạch nói, hãy dịch theo ngữ cảnh. Giữ đúng số thứ tự, mỗi câu một bản dịch. Mỗi dòng "số<TAB>câu".

${chunk.map(s => s.i + '\t' + s.t).join('\n')}`;
        const res = await AI.generate(prompt, schema);
        (Array.isArray(res) ? res : []).forEach(x => { if (Number.isInteger(x.i) && x.vi) map[x.i] = x.vi; });
      }
      onProgress && onProgress(sentences.length, sentences.length);
      return map;
    }
  };
  window.AI = AI;
})();
