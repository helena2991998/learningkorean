// Danh mục video khám phá — Lệnh 1
// Mỗi video là video YouTube thật, tìm và chọn ngày 07/12/2026.
// level: trình độ ước tính (B2 / C1 / C2) dựa trên tốc độ nói, độ trừu tượng, từ vựng.
// channel: tên kênh/chương trình đã biết; web sẽ tự thay bằng tên kênh thật đọc từ YouTube.
// sub: 'tagged' = tiêu đề hoặc mô tả do kênh ghi rõ có phụ đề Hàn (CC). Đây là lời kênh công bố,
//      chưa phải kết quả web kiểm tra. hint: nguồn của lời công bố đó.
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
  {"id": "muR9h2GH6iA", "group": "talk", "level": "B2", "title": "수다 타임: 새로운 친구를 어디서 사귀나요? - Korean Listening Practice (한국어 자막)", "channel": "Talk To Me In 100% Korean", "why": "Hai giáo viên trò chuyện tự nhiên 100% tiếng Hàn về chuyện kết bạn.", "sub": "tagged", "hint": "Tiêu đề ghi (한국어 자막)."},
  {"id": "61cDjfNygZs", "group": "talk", "level": "B2", "title": "수다 타임: 환경 보호 (Protecting the environment)", "channel": "Talk To Me In 100% Korean", "why": "Trò chuyện về bảo vệ môi trường; từ vựng xã hội ở mức vừa.", "sub": "tagged", "hint": "Cùng loạt 수다 타임 (한국어 자막) của kênh."},
  {"id": "bQO_uXMGDtg", "group": "talk", "level": "B2", "title": "TTMIK Talk - University Life", "channel": "Talk To Me In Korean", "why": "Ba người kể về đời sống đại học Hàn Quốc.", "sub": "tagged", "hint": "Mô tả ghi: có phụ đề Hàn và Anh (nút CC)."},
  {"id": "7mu-kBpyYiA", "group": "talk", "level": "B2", "title": "[Korean Podcast] Korean Confucian culture (ENG/KOR SUB)", "channel": "Now Korean", "why": "Podcast về văn hoá Nho giáo trong đời sống Hàn hiện đại.", "sub": "tagged", "hint": "Mô tả ghi: video có phụ đề Hàn và Anh."},
  {"id": "sd5UJ4LzQp0", "group": "talk", "level": "B2", "title": "Korean Podcast Ep 47. 외국인들이 놀라는 한국 문화", "channel": "Narae Korean Podcast", "why": "Những nét văn hoá Hàn khiến người nước ngoài bất ngờ.", "sub": "tagged", "hint": "Mô tả ghi: 자막 (한국어, English, 日本語, Tiếng Việt)."},
  {"id": "qjb1jNoWSDQ", "group": "talk", "level": "C1", "title": "인연은 핑계고 ㅣ EP.52 #전도연 #임지연 #남창희 #유재석", "channel": "뜬뜬 DdeunDdeun", "why": "Bốn người trò chuyện tự do về duyên gặp gỡ; tốc độ nhanh, nhiều câu đùa."},
  {"id": "ZUktSKuy-Qc", "group": "talk", "level": "C1", "title": "꽃구경은 핑계고｜EP.101 #하정우 #이동휘 #심은경 #유재석", "channel": "뜬뜬 DdeunDdeun", "why": "Diễn viên kể chuyện nghề và đời thường, nhiều phản ứng tự nhiên."},
  {"id": "vXiBTHJI1SY", "group": "talk", "level": "C1", "title": "여름 방학식은 핑계고｜EP.114 #황정민 #조인성 #정호연 #유재석", "channel": "뜬뜬 DdeunDdeun", "why": "Tập hè 2026; ba diễn viên trò chuyện cùng 유재석."},
  {"id": "Ykiu-S3SzYM", "group": "talk", "level": "B2", "title": "240919 mini핑계고 : 유재석, 조세호, 박신혜 @뜬뜬편집실 ㅣ EP.18", "channel": "뜬뜬 DdeunDdeun", "why": "Bản ngắn khoảng nửa giờ, ba người, dễ theo dõi hơn bản đầy đủ."},
  {"id": "6pIQ7FKfhD4", "group": "talk", "level": "C1", "title": "하고 싶은 일만 하다 보니 빚이 3억이에요", "channel": "KBS 말자쇼", "why": "Khán giả kể nỗi lo, 말자할매 trả lời; giọng già, nói đùa, tục ngữ."},
  {"id": "fsp_LlAgBVg", "group": "talk", "level": "C1", "title": "나이 50에 이룬게 없어서 할 수 있어요 | 말자쇼 EP.27", "channel": "KBS 말자쇼", "why": "Tư vấn đời sống tuổi trung niên, nhiều cách nói an ủi và khuyên nhủ."},
  {"id": "1Ap3LS3FsGU", "group": "talk", "level": "B2", "title": "'책책책' 길거리 인터뷰 당시 웃는 역할 전문이었던 큰 자기?! #유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Đoạn trích You Quiz: khách mời kể lại kỷ niệm, nhịp vừa phải."},
  {"id": "GGx0u6K8Hdo", "group": "talk", "level": "C1", "title": "(눈물 주의) 자기 자신이 불쌍하다는 김남주 자기님... #유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Diễn viên kể chuyện đời, nhiều cảm xúc và cách nói thân mật."},
  {"id": "9KJLZHaDe10", "group": "lecture", "level": "B2", "title": "(Kor, Eng) 세상을 바꾸는 시간, 15분 - 세바시 267회 당신의 꿈을 이야기하라", "channel": "세바시 강연 Sebasi Talk", "why": "Đầu bếp kể về ước mơ; phát âm rõ, bố cục mở – thân – kết.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "u62fQPPcDNA", "group": "lecture", "level": "C1", "title": "(Kor, Chn) 내가 전문가라고 생각하면 성장이 멈추는 이유", "channel": "세바시 강연 Sebasi Talk", "why": "Nghề nghiệp và tư duy phát triển, nhiều từ trừu tượng.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "Vuis10IrjPQ", "group": "lecture", "level": "C1", "title": "(Kor) 게임을 이해하면 성장과 성공이 보인다ㅣ김경일 아주대 심리학과 교수ㅣ세바시 1466회", "channel": "세바시 강연 Sebasi Talk", "why": "Giáo sư tâm lý học nhận thức giải thích động lực qua trò chơi.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "yUt9ACfZz7o", "group": "lecture", "level": "B2", "title": "(ko, es, En, De, Jp) 결심하고 포기하는 생활이 반복된다면?", "channel": "세바시 강연 Sebasi Talk", "why": "Tâm lý quyết tâm rồi bỏ cuộc; ví dụ đời thường.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "2hf8e8SWK00", "group": "lecture", "level": "B2", "title": "(Kor, En, Jpn) 상대가 아니라 나 자신의 마음을 먼저 헤아려야 합니다", "channel": "세바시 강연 Sebasi Talk", "why": "Chữa lành tổn thương trong quan hệ; giọng chậm, ấm.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "ZynXI_scUgc", "group": "lecture", "level": "B2", "title": "(Kor, zh-cn, en) 나를 규정하는 틀에서 자유롭고 행복할 수 있는 방법", "channel": "세바시 강연 Sebasi Talk", "why": "Cảm giác thuộc về ở gia đình, trường học, công ty.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "QDYFwWvQqfw", "group": "lecture", "level": "B2", "title": "(Kor, Eng) 그래, 여기까지 잘 왔다", "channel": "세바시 강연 Sebasi Talk", "why": "Bài nói nổi tiếng của 김창옥; kể chuyện, hài hước, nhiều khẩu ngữ.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "4RIAXlLt95w", "group": "lecture", "level": "C1", "title": "(Kor) 세바시 709회 생각이 바뀌면 삶이 바뀐다", "channel": "세바시 강연 Sebasi Talk", "why": "Giáo dục và cách tư duy trong thời đại mới; từ Hán Hàn dày.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "uQenQpjnVZY", "group": "lecture", "level": "C1", "title": "(Kor, Eng) 세바시 640회 자유가 없는 나라의 공부", "channel": "세바시 강연 Sebasi Talk", "why": "Phê bình hệ thống giáo dục Hàn Quốc; lập luận chặt.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "TpmeW6ahNl0", "group": "lecture", "level": "C1", "title": "(Kor, Eng, Spa, Jpn) 세바시 554회 유엔에서 본 세상, 그리고 북한", "channel": "세바시 강연 Sebasi Talk", "why": "Cựu đại sứ LHQ nói về thế giới và Triều Tiên; ngoại giao.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "mknNRMAc0Zg", "group": "lecture", "level": "B2", "title": "(Kor, Eng, Ja) 세바시 686회 나를 위해 살아봅시다", "channel": "세바시 강연 Sebasi Talk", "why": "Sống cho chính mình; câu ngắn, nhịp đều.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "mJSpQe0V8T4", "group": "lecture", "level": "B2", "title": "(Kor, Eng, Jpn) 세바시 437회 인생은 뜻대로 되지 않습니다만", "channel": "세바시 강연 Sebasi Talk", "why": "Doanh nhân kể về thất bại và đổi hướng.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "euefb-dITbo", "group": "lecture", "level": "B2", "title": "(Kor, Eng, Jpn) 세바시 610회 상실로부터 나를 지키는 방법", "channel": "세바시 강연 Sebasi Talk", "why": "Đối diện mất mát; từ vựng cảm xúc.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "Y4OfcxcM9CY", "group": "lecture", "level": "B2", "title": "(Kor, Eng) 세바시 615회 큰 물에서 놀아봐야 진짜 나를 만난다", "channel": "세바시 강연 Sebasi Talk", "why": "Người Hàn làm quảng cáo ở Hồng Kông kể về làm việc ở nước ngoài.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "CxFecE30_Q4", "group": "lecture", "level": "B2", "title": "(Kor, Eng) 세바시 316회 나는 대단한 꿈을 꾸지 않겠다", "channel": "세바시 강연 Sebasi Talk", "why": "Ca sĩ ban nhạc nói về ước mơ bình thường; giọng trẻ.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "I-AmaJ0rXgQ", "group": "lecture", "level": "B2", "title": "(Kor, Eng) 세바시 145회 [컴패션특집] 사랑이 사람을 키웁니다", "channel": "세바시 강연 Sebasi Talk", "why": "Từ thiện và trẻ em; kể chuyện cảm động.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "K4i0K9kZl2I", "group": "lecture", "level": "C1", "title": "급진적인 변화를 위해 선택해야 할 매 순간을 상상합시다. (KOR)", "channel": "TEDxSeoul", "why": "Sống xanh ở đô thị sau thảm hoạ Fukushima; xã hội – môi trường.", "sub": "tagged", "hint": "Mô tả ghi (KOR)."},
  {"id": "pVqvf-VB1A0", "group": "lecture", "level": "C1", "title": "애정 대신 비난 하는 심리 | 클래스e 김정규의 심리상담 7강", "channel": "EBS 클래스e", "why": "Giáo sư tâm lý giảng về cảm xúc; thuật ngữ tâm lý học."},
  {"id": "k1GzN-Br8fw", "group": "lecture", "level": "C1", "title": "[1강 무료보기] 클래스e - 송민령의 《오늘의 뇌과학》", "channel": "EBS 클래스e", "why": "Khoa học thần kinh; nhiều khái niệm chuyên ngành, câu dài."},
  {"id": "QTL-WRivwIQ", "group": "general", "level": "B2", "title": "[SUB] 법무부 사회통합프로그램 한국사회이해(기본) 02. 가족/일터", "channel": "법무부 사회통합프로그램", "why": "Bài giảng chính thức về gia đình và nơi làm việc ở Hàn Quốc.", "sub": "tagged", "hint": "Tiêu đề ghi [SUB], có nhiều ngôn ngữ phụ đề."},
  {"id": "hxEHhgwWFI0", "group": "general", "level": "B2", "title": "옛날엔 책을 소리내어 읽었는데, 언제부터 조용히 읽게 됐을까?", "channel": "사물궁이 잡학지식", "why": "Thói quen đọc sách thay đổi ra sao; thuyết minh chậm, rõ."},
  {"id": "REDdbucBoD4", "group": "general", "level": "B2", "title": "왜 갑자기 까먹곤 할까?", "channel": "사물궁이 잡학지식", "why": "Hiện tượng quên khi bước qua cửa; tâm lý học đời thường."},
  {"id": "hkd4lvFGgvs", "group": "general", "level": "B2", "title": "색맹·색약이 보는 세상은 어떨까?", "channel": "사물궁이 잡학지식", "why": "Giải thích y học phổ thông bằng câu ngắn, có mốc chương."},
  {"id": "8-UYSFXoc2M", "group": "general", "level": "B2", "title": "1초 │ #지식채널e", "channel": "EBS 지식채널e", "why": "Phim ngắn 5 phút: điều gì xảy ra trong một giây quanh ta."},
  {"id": "kQ1f1RI8GdY", "group": "general", "level": "C1", "title": "한국인들이 해외여행 편하게 가는 이유 / 대한민국 여권의 위엄", "channel": "지식해적단", "why": "Hộ chiếu Hàn Quốc và miễn thị thực; giọng kể hài hước, nhanh."},
  {"id": "KVdaNzhORGg", "group": "general", "level": "C1", "title": "유튜브와 함께한 20년, 한국 사회는 무엇을 얻고 또 잃었을까? ㅣ KBS 다큐 인사이트", "channel": "KBS 다큐", "why": "Phim tài liệu về YouTube và xã hội Hàn Quốc 20 năm qua."},
  {"id": "dJDREvd3_YE", "group": "insight", "level": "C1", "title": "한국의 무역 1-2 (Trade in Korea 1-2) 국가들은 왜 무역을 하는가?", "channel": "서울대 한국경제와 K 학술확산 연구센터", "why": "Bài giảng ĐH Seoul (K-MOOC): vì sao các nước buôn bán.", "sub": "tagged", "hint": "Mô tả ghi: chọn được phụ đề Hàn, Anh, Trung."},
  {"id": "-3Mgj21EbJk", "group": "insight", "level": "C1", "title": "한국의 무역 1-4 (Trade in Korea 1-4) 시기별 국제무역체제", "channel": "서울대 한국경제와 K 학술확산 연구센터", "why": "Hệ thống thương mại quốc tế qua các thời kỳ.", "sub": "tagged", "hint": "Mô tả ghi: chọn được phụ đề Hàn, Anh, Trung."},
  {"id": "TOfnBKAkvcE", "group": "insight", "level": "C2", "title": "한국의 산업혁명 4-1 (Industrial Revolution of Korea 4-1) 인프라스트럭처의 구축", "channel": "서울대 한국경제와 K 학술확산 연구센터", "why": "Lịch sử kinh tế: xây dựng hạ tầng thời công nghiệp hoá.", "sub": "tagged", "hint": "Mô tả ghi: chọn được phụ đề Hàn, Anh, Trung."},
  {"id": "s8wW0T2noxo", "group": "insight", "level": "C2", "title": "한국의 산업혁명 4-2 (Industrial Revolution of Korea 4-2) 농업에서의 시장경제의 진전", "channel": "서울대 한국경제와 K 학술확산 연구센터", "why": "Kinh tế thị trường trong nông nghiệp; thuật ngữ học thuật.", "sub": "tagged", "hint": "Mô tả ghi: chọn được phụ đề Hàn, Anh, Trung."},
  {"id": "hVenhb7FOHU", "group": "insight", "level": "C1", "title": "한국경제와 여성 12-1 (Korean women and the Korean economy) 한국 여성의 과거와 현재", "channel": "서울대 한국경제와 K 학술확산 연구센터", "why": "Phụ nữ trong kinh tế Hàn Quốc: quá khứ và hiện tại.", "sub": "tagged", "hint": "Mô tả ghi: chọn được phụ đề Hàn, Anh, Trung."},
  {"id": "ySfNjLwwgKQ", "group": "insight", "level": "C1", "title": "북한경제의 어제와 오늘 소개영상 (Past and Present of North Korean Economy)", "channel": "서울대 한국경제와 K 학술확산 연구센터", "why": "Giới thiệu khoá học kinh tế Triều Tiên; ngắn, rõ.", "sub": "tagged", "hint": "Mô tả ghi: chọn được phụ đề Hàn, Anh, Trung."},
  {"id": "dPsbz5gdYTE", "group": "insight", "level": "C2", "title": "[근대 자본주의의 역사] #7. 16세기 유럽의 인플레이션과 자본축적", "channel": "근대 자본주의의 역사", "why": "Lạm phát thế kỷ 16 và tích luỹ tư bản; rất học thuật.", "sub": "tagged", "hint": "Tiêu đề ghi: hãy bật phụ đề Hàn."},
  {"id": "3rjhFUvZRas", "group": "insight", "level": "C1", "title": "산지 70%의 나라… 여기서 어떻게 살아남았을까? / 한반도 지형 눈물의 리뷰", "channel": "지식해적단", "why": "Địa lý bán đảo Hàn và lịch sử sinh tồn; nhiều từ Hán Hàn."},
  {"id": "2eA1LTWi0i4", "group": "insight", "level": "C1", "title": "중동에서 싸우는데 한국이 처맞는 이유 / 호르무즈 해협의 중요성", "channel": "지식해적단", "why": "Kinh tế năng lượng và địa chính trị tác động tới Hàn Quốc."},
  {"id": "y7OMrkjkFPg", "group": "insight", "level": "C1", "title": "쓰레기 땅에서도 재배 가능한 개사기 작물 / 감자가 치트키인 이유", "channel": "지식해적단", "why": "Lịch sử nông nghiệp lúa mì – lúa gạo – khoai tây."},
  {"id": "rNgTbOTaN9E", "group": "insight", "level": "C1", "title": "먹지도 않을 거면서 고래를 왜 잡을까? / 고래잡이의 역사", "channel": "지식해적단", "why": "Lịch sử săn cá voi và kinh tế dầu mỡ; mạch kể theo thời gian."}
];
