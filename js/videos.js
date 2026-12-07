// Danh mục video khám phá — Lệnh 1
// Mỗi video là video YouTube thật, tìm và chọn ngày 07/12/2026.
// level: trình độ ước tính (B2 / C1 / C2) dựa trên tốc độ nói, độ trừu tượng, từ vựng.
// channel: tên kênh/chương trình đã biết; web sẽ tự thay bằng tên kênh thật đọc từ YouTube.
// hint: điều tiêu đề/kênh công bố về phụ đề (chưa phải kết quả kiểm tra).
// Thời lượng và tình trạng phụ đề KHÔNG ghi tay: web đo thời lượng từ trình phát YouTube,
// và chỉ gắn "Sẵn sàng luyện nghe" sau khi thực sự đọc được phụ đề Hàn có mốc thời gian.

window.GROUPS = [
  { id: 'talk',  ko: '인터뷰·토크쇼', vi: 'Phỏng vấn và trò chuyện',
    note: 'Hội thoại tự nhiên, nói nhanh, chen lời, nhiều khẩu ngữ.' },
  { id: 'lecture', ko: '특강·강연', vi: 'Bài giảng và diễn thuyết',
    note: 'Một người nói, mạch lạc, từ vựng giáo dục – tâm lý – xã hội.' },
  { id: 'general', ko: '상식·교양', vi: 'Thường thức',
    note: 'Thuyết minh rõ ràng về đời sống và xã hội Hàn Quốc.' },
  { id: 'insight', ko: '지식·해설', vi: 'Kiến thức và phân tích',
    note: 'Đi sâu vào khái niệm, lịch sử, kinh tế; nhiều từ Hán Hàn.' }
];

window.VIDEOS = [
  // ── 인터뷰·토크쇼 ─────────────────────────────
  { id: 'qjb1jNoWSDQ', group: 'talk', level: 'C1',
    title: '인연은 핑계고 ㅣ EP.52 #전도연 #임지연 #남창희 #유재석',
    channel: '뜬뜬 DdeunDdeun', show: '핑계고',
    why: 'Bốn người trò chuyện tự do về duyên gặp gỡ; tốc độ nhanh, nhiều câu đùa.' },
  { id: 'ZUktSKuy-Qc', group: 'talk', level: 'C1',
    title: '꽃구경은 핑계고｜EP.101 #하정우 #이동휘 #심은경 #유재석',
    channel: '뜬뜬 DdeunDdeun', show: '핑계고',
    why: 'Diễn viên kể chuyện nghề và đời thường, nhiều phản ứng tự nhiên.' },
  { id: 'Ykiu-S3SzYM', group: 'talk', level: 'B2',
    title: '240919 mini핑계고 : 유재석, 조세호, 박신혜 @뜬뜬편집실 ㅣ EP.18',
    channel: '뜬뜬 DdeunDdeun', show: 'mini핑계고',
    why: 'Bản ngắn khoảng nửa giờ, ba người, dễ theo dõi hơn bản đầy đủ.' },
  { id: '6pIQ7FKfhD4', group: 'talk', level: 'C1',
    title: '하고 싶은 일만 하다 보니 빚이 3억이에요',
    channel: 'KBS 말자쇼', show: '말자쇼 · 소통왕 말자할매',
    why: 'Khán giả kể nỗi lo, 말자할매 trả lời; có giọng già, nói đùa, tục ngữ.' },
  { id: 'fsp_LlAgBVg', group: 'talk', level: 'C1',
    title: '나이 50에 이룬게 없어서 할 수 있어요 | 말자쇼 EP.27',
    channel: 'KBS 말자쇼', show: '말자쇼 · 소통왕 말자할매',
    why: 'Tư vấn đời sống tuổi trung niên, nhiều cách nói an ủi và khuyên nhủ.' },
  { id: '1Ap3LS3FsGU', group: 'talk', level: 'B2',
    title: "'책책책' 길거리 인터뷰 당시 웃는 역할 전문이었던 큰 자기?! #유퀴즈온더블럭",
    channel: 'tvN 유 퀴즈 온 더 블럭', show: '유 퀴즈 온 더 블럭',
    why: 'Đoạn trích You Quiz: khách mời kể lại kỷ niệm, nhịp vừa phải.' },

  // ── 특강·강연 ─────────────────────────────
  { id: '9KJLZHaDe10', group: 'lecture', level: 'B2',
    title: '세상을 바꾸는 시간, 15분 - 세바시 267회 당신의 꿈을 이야기하라',
    channel: '세바시 강연 Sebasi Talk', show: '세바시',
    hint: 'Tiêu đề ghi (Kor, Eng): kênh có đăng phụ đề Hàn.',
    why: 'Bài nói 15 phút về ước mơ; phát âm rõ, cấu trúc mở – thân – kết.' },
  { id: 'u62fQPPcDNA', group: 'lecture', level: 'C1',
    title: '내가 전문가라고 생각하면 성장이 멈추는 이유',
    channel: '세바시 강연 Sebasi Talk', show: '세바시',
    hint: 'Tiêu đề ghi (Kor, Chn): kênh có đăng phụ đề Hàn.',
    why: 'Chủ đề nghề nghiệp và tư duy phát triển, nhiều từ trừu tượng.' },
  { id: 'R6ojskFNB6w', group: 'lecture', level: 'C1',
    title: '세바시 660회 진짜 문제를 발견하는 법',
    channel: '세바시 강연 Sebasi Talk', show: '세바시',
    why: 'Đổi mới và đồng cảm (공감) trong thiết kế; từ vựng kinh doanh.' },
  { id: 'pVqvf-VB1A0', group: 'lecture', level: 'C1',
    title: '애정 대신 비난 하는 심리 | 클래스e 김정규의 심리상담 7강',
    channel: 'EBS 클래스e', show: '클래스e',
    why: 'Giáo sư tâm lý giảng về cảm xúc; thuật ngữ tâm lý học.' },
  { id: 'k1GzN-Br8fw', group: 'lecture', level: 'C2',
    title: '[1강 무료보기] 클래스e - 송민령의 《오늘의 뇌과학》',
    channel: 'EBS 클래스e', show: '클래스e',
    why: 'Khoa học thần kinh; nhiều khái niệm chuyên ngành, câu dài.' },

  // ── 상식·교양 ─────────────────────────────
  { id: 'hxEHhgwWFI0', group: 'general', level: 'B2',
    title: '옛날엔 책을 소리내어 읽었는데, 언제부터 조용히 읽게 됐을까?',
    channel: '사물궁이 잡학지식', show: '사물궁이',
    why: 'Thói quen đọc sách ở Hàn Quốc thay đổi ra sao; thuyết minh chậm, rõ.' },
  { id: 'REDdbucBoD4', group: 'general', level: 'B2',
    title: '왜 갑자기 까먹곤 할까?',
    channel: '사물궁이 잡학지식', show: '사물궁이',
    why: 'Hiện tượng quên khi bước qua cửa; tâm lý học đời thường.' },
  { id: 'hkd4lvFGgvs', group: 'general', level: 'B2',
    title: '색맹·색약이 보는 세상은 어떨까?',
    channel: '사물궁이 잡학지식', show: '사물궁이',
    why: 'Giải thích y học phổ thông bằng câu ngắn, có mốc chương.' },
  { id: 'kQ1f1RI8GdY', group: 'general', level: 'C1',
    title: '한국인들이 해외여행 편하게 가는 이유 / 대한민국 여권의 위엄',
    channel: '지식해적단', show: '지식해적단',
    why: 'Hộ chiếu Hàn Quốc và miễn thị thực; giọng kể hài hước, nhanh.' },

  // ── 지식·해설 ─────────────────────────────
  { id: '3rjhFUvZRas', group: 'insight', level: 'C1',
    title: '산지 70%의 나라… 여기서 어떻게 살아남았을까? / 한반도 지형 눈물의 리뷰',
    channel: '지식해적단', show: '지식해적단',
    why: 'Địa lý bán đảo Hàn và lịch sử sinh tồn; nhiều từ Hán Hàn.' },
  { id: '2eA1LTWi0i4', group: 'insight', level: 'C1',
    title: '중동에서 싸우는데 한국이 처맞는 이유 / 호르무즈 해협의 중요성',
    channel: '지식해적단', show: '지식해적단',
    why: 'Kinh tế năng lượng và địa chính trị tác động tới Hàn Quốc.' },
  { id: 'y7OMrkjkFPg', group: 'insight', level: 'C1',
    title: '쓰레기 땅에서도 재배 가능한 개사기 작물 / 감자가 치트키인 이유',
    channel: '지식해적단', show: '지식해적단',
    why: 'Lịch sử nông nghiệp lúa mì – lúa gạo – khoai tây.' },
  { id: 'rNgTbOTaN9E', group: 'insight', level: 'C1',
    title: '먹지도 않을 거면서 고래를 왜 잡을까? / 고래잡이의 역사',
    channel: '지식해적단', show: '지식해적단',
    why: 'Lịch sử săn cá voi và kinh tế dầu mỡ; mạch kể theo thời gian.' }
];
