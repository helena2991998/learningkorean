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
  {"id": "ZUktSKuy-Qc", "group": "talk", "level": "C1", "title": "꽃구경은 핑계고｜EP.101 #하정우 #이동휘 #심은경 #유재석", "channel": "뜬뜬 DdeunDdeun", "why": "Diễn viên kể chuyện nghề và đời thường, nhiều phản ứng tự nhiên."},
  {"id": "vXiBTHJI1SY", "group": "talk", "level": "C1", "title": "여름 방학식은 핑계고｜EP.114 #황정민 #조인성 #정호연 #유재석", "channel": "뜬뜬 DdeunDdeun", "why": "Tập hè 2026; ba diễn viên trò chuyện cùng 유재석."},
  {"id": "Ykiu-S3SzYM", "group": "talk", "level": "B2", "title": "240919 mini핑계고 : 유재석, 조세호, 박신혜 @뜬뜬편집실 ㅣ EP.18", "channel": "뜬뜬 DdeunDdeun", "why": "Bản ngắn khoảng nửa giờ, ba người, dễ theo dõi hơn bản đầy đủ."},
  {"id": "6pIQ7FKfhD4", "group": "talk", "level": "C1", "title": "하고 싶은 일만 하다 보니 빚이 3억이에요", "channel": "KBS 말자쇼", "why": "Khán giả kể nỗi lo, 말자할매 trả lời; giọng già, nói đùa, tục ngữ."},
  {"id": "fsp_LlAgBVg", "group": "talk", "level": "C1", "title": "나이 50에 이룬게 없어서 할 수 있어요 | 말자쇼 EP.27", "channel": "KBS 말자쇼", "why": "Tư vấn đời sống tuổi trung niên, nhiều cách nói an ủi và khuyên nhủ."},
  {"id": "1Ap3LS3FsGU", "group": "talk", "level": "B2", "title": "'책책책' 길거리 인터뷰 당시 웃는 역할 전문이었던 큰 자기?! #유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Đoạn trích You Quiz: khách mời kể lại kỷ niệm, nhịp vừa phải."},
  {"id": "GGx0u6K8Hdo", "group": "talk", "level": "C1", "title": "(눈물 주의) 자기 자신이 불쌍하다는 김남주 자기님... #유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Diễn viên kể chuyện đời, nhiều cảm xúc và cách nói thân mật."},
  {"id": "lbunPmtDPJo", "group": "talk", "level": "B2", "title": "수다 타임: 잠을 잘 자나요? (Do you sleep well?) - Korean Listening Practice (한국어 자막)", "channel": "Talk To Me In 100% Korean", "why": "Hai giáo viên trò chuyện về giấc ngủ và thói quen buổi tối.", "sub": "tagged", "hint": "Tiêu đề ghi (한국어 자막)."},
  {"id": "KC9zy4g81FQ", "group": "talk", "level": "B2", "title": "수다 타임: 내가 나이 들었다고 느낄 때 (When do you feel old?) - Korean Listening Practice (한국어 자막)", "channel": "Talk To Me In 100% Korean", "why": "Những khoảnh khắc thấy mình già đi; nhiều câu cảm thán tự nhiên.", "sub": "tagged", "hint": "Tiêu đề ghi (한국어 자막)."},
  {"id": "NHgmXJAWXl0", "group": "talk", "level": "B2", "title": "Korean Podcast Ep 62. 낯선 사람들과의 어색한 순간들 (small talk)", "channel": "Narae Korean Podcast", "why": "Những tình huống ngượng ngùng khi nói chuyện với người lạ.", "sub": "tagged", "hint": "Mô tả ghi: 자막 (한국어, English)."},
  {"id": "8cgquFhw5h8", "group": "talk", "level": "B2", "title": "Korean Podcast Ep 54. “눈치 좀 챙겨” (Read the room)", "channel": "Narae Korean Podcast", "why": "Khái niệm 눈치 trong giao tiếp người Hàn.", "sub": "tagged", "hint": "Mô tả ghi: 자막 (한국어, English)."},
  {"id": "b8zyB9GyqOg", "group": "talk", "level": "B2", "title": "Korean Podcast Ep 64. “미의 기준, 예쁜 건 누가 정할까?”", "channel": "Narae Korean Podcast", "why": "Chuẩn mực cái đẹp ở Hàn Quốc; có ý kiến và lập luận.", "sub": "tagged", "hint": "Mô tả ghi: 자막 (한국어, English)."},
  {"id": "TIpJlAoojU8", "group": "talk", "level": "B2", "title": "Korean Podcast Ep 56. “돈 관리” (Money Management)", "channel": "Narae Korean Podcast", "why": "Quản lý tiền bạc trong đời sống hằng ngày.", "sub": "tagged", "hint": "Mô tả ghi: 자막 (한국어, English)."},
  {"id": "OCFxvTAd2hI", "group": "talk", "level": "B2", "title": "Korean Podcast Ep 45. 김장 (Preparing Kimchi for the winter)", "channel": "Narae Korean Podcast", "why": "Phong tục muối kimchi mùa đông.", "sub": "tagged", "hint": "Mô tả ghi: 자막 (한국어, English, 日本語, Tiếng Việt)."},
  {"id": "LXhOIUQ-F-Q", "group": "talk", "level": "B2", "title": "Korean Podcast Ep 44. 짝사랑 (Have a crush on)", "channel": "Narae Korean Podcast", "why": "Chuyện thầm thương trộm nhớ; từ vựng cảm xúc.", "sub": "tagged", "hint": "Mô tả ghi: 자막 (한국어, English, 日本語, Tiếng Việt)."},
  {"id": "w-nJOW7K9po", "group": "talk", "level": "B2", "title": "비빔챗: 어린 시절의 추억과 향수 (Childhood memories and nostalgia)", "channel": "Talk To Me In 100% Korean", "why": "Nhóm giáo viên tán gẫu về tuổi thơ; nhiều người nói xen nhau."},
  {"id": "p2wDHMtKnhM", "group": "talk", "level": "B2", "title": "비빔챗: 귀신이 있다고 믿으세요? (Do you believe in ghosts?)", "channel": "Talk To Me In 100% Korean", "why": "Chuyện ma và mê tín; kể chuyện có cao trào."},
  {"id": "90CPl6HFecg", "group": "talk", "level": "C1", "title": "홍대 거리에서 사랑을 묻다 (길거리 인터뷰) ㅣ 아라보깡 EP.22", "channel": "극동방송 아라보깡", "why": "Phỏng vấn đường phố ở Hongdae về tình yêu; giọng nhiều người, có tiếng ồn."},
  {"id": "UJ2tW9WN2n4", "group": "talk", "level": "C1", "title": "전성기는 핑계고｜EP.103 #허경환 #홍현희 #지석진 #유재석", "channel": "뜬뜬 DdeunDdeun", "why": "Bốn diễn viên hài nói về thời đỉnh cao; rất nhanh, nhiều câu đùa."},
  {"id": "XKIRUOlNdpo", "group": "talk", "level": "C1", "title": "240718 mini핑계고 : 유재석, 이성민, 신하균, 조세호 @뜬뜬편집실 ㅣ EP.16", "channel": "뜬뜬 DdeunDdeun", "why": "Hai diễn viên gạo cội kể về lối sống; nhịp chậm hơn bản thường."},
  {"id": "U-zgLc2f0TI", "group": "talk", "level": "C1", "title": "20년 만에 예능으로 돌아온 강동원 자기님 '전우치', '의형제' 비하인드 #유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Diễn viên kể hậu trường phim; trả lời phỏng vấn dài."},
  {"id": "aaPE84GRXqk", "group": "talk", "level": "C1", "title": "시간을 쓰지 않으면 몰라요! 울고 웃는 고민이 가득한 말자쇼", "channel": "KBS 말자쇼", "why": "Nhiều khán giả kể chuyện, 말자할매 tư vấn."},
  {"id": "S3VrsHRqLjs", "group": "talk", "level": "C1", "title": "임우일 김영희한테 플러팅했다? 안했다? | 말자쇼 EP.8", "channel": "KBS 말자쇼", "why": "Khách mời đấu khẩu vui; nhiều khẩu ngữ, nói chen."},
  {"id": "0FHWKzu8y4c", "group": "talk", "level": "B2", "title": "Korean Podcast Ep 42. 잠 (Sleep)", "channel": "Narae Korean Podcast", "why": "Các cách nói về giấc ngủ: 늦잠, 잠을 설치다, 졸다…", "sub": "tagged", "hint": "Mô tả ghi: 자막 (한국어, English)."},
  {"id": "CQqNiVDT55o", "group": "talk", "level": "B2", "title": "Korean Podcast Ep 58. 혼잣말 (talking to yourself)", "channel": "Narae Korean Podcast", "why": "Những câu người Hàn hay tự nói một mình.", "sub": "tagged", "hint": "Mô tả ghi: 자막 (한국어, English)."},
  {"id": "WajYB31yG0s", "group": "talk", "level": "B2", "title": "Korean Podcast Ep 61. 봄 그리고 벚꽃 이야기 (Spring and Cherry Blossoms)", "channel": "Narae Korean Podcast", "why": "Mùa xuân và lễ hội hoa anh đào ở Hàn Quốc.", "sub": "tagged", "hint": "Mô tả ghi: 자막 (한국어, English)."},
  {"id": "GqvjBOa5GlQ", "group": "talk", "level": "B2", "title": "비빔챗: 어떤 여행을 좋아하세요? (What is your style of traveling?)", "channel": "Talk To Me In 100% Korean", "why": "Nhóm giáo viên so sánh kiểu đi du lịch của mỗi người."},
  {"id": "J9COzg6M9yM", "group": "talk", "level": "C1", "title": "다니던 직장을 그만두고, 선택한 직업 도배사! 새로운 길을 도전하는 배윤슬 자기님#유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Bỏ việc văn phòng để làm thợ dán giấy tường; chuyện chọn nghề."},
  {"id": "Cau3bHA3H24", "group": "talk", "level": "C1", "title": "취업의 神 자기님도 당황했던 압박 면접 질문? 유느님의 답변은...#유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Chuyên gia tuyển dụng nói về phỏng vấn xin việc; từ vựng công sở."},
  {"id": "fM6_-NUP2Hg", "group": "talk", "level": "C1", "title": "무한도전 '직장 오래 다니는 법' 짤의 주인공 이성엽 자기님! 유퀴즈 핫 컴백☆#유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Nhân viên văn phòng kể chuyện đi làm lâu năm; hài hước đời thường."},
  {"id": "DjK2NeSsKdg", "group": "talk", "level": "B2", "title": "배울 점이 많은 초등학생 등장🎊 세상에 고운 말을 전하는 김휘우 자기님 #highlight#유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Cậu bé tiểu học viết bình luận tốt trên mạng; câu ngắn, rõ."},
  {"id": "DQpptFilSZY", "group": "talk", "level": "C1", "title": "투병 중에 큰 힘이 되어주신 기사님을 추천합니다! 300회 주인공의 특별한 사연 #highlight#유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Câu chuyện cảm động về người tài xế và bệnh nhân; nhiều cảm xúc."},
  {"id": "sRiwMLcG33M", "group": "talk", "level": "B2", "title": "감동길 걷다가 돌발(?) 웃음으로 유턴하는 나태주 자기님의 토크#highlight#유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Nhà thơ 나태주 nói chậm, ấm; vừa sâu lắng vừa hài."},
  {"id": "jfm5O95VeHM", "group": "talk", "level": "C1", "title": "유재석 찐텐 나오는 인터뷰ㅋㅋㅋ 너 '만'을 '만'이 사랑해 김용만 자기님!#유퀴즈온더블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Hai danh hài bạn lâu năm đùa giỡn; khẩu ngữ, nói nhanh."},
  {"id": "uCqyfX5mZ8s", "group": "talk", "level": "C1", "title": "[#하이라이트#] 전국에 딱 7명 있는 직업? 국과수 자기님들과의 토크#유 퀴즈 온 더 블럭", "channel": "tvN 유 퀴즈 온 더 블럭", "why": "Chuyên viên giám định pháp y kể về nghề hiếm; từ vựng chuyên môn."},
  {"id": "9KJLZHaDe10", "group": "lecture", "level": "B2", "title": "(Kor, Eng) 세상을 바꾸는 시간, 15분 - 세바시 267회 당신의 꿈을 이야기하라", "channel": "세바시 강연 Sebasi Talk", "why": "Đầu bếp kể về ước mơ; phát âm rõ, bố cục mở – thân – kết.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "Vuis10IrjPQ", "group": "lecture", "level": "C1", "title": "(Kor) 게임을 이해하면 성장과 성공이 보인다ㅣ김경일 아주대 심리학과 교수ㅣ세바시 1466회", "channel": "세바시 강연 Sebasi Talk", "why": "Giáo sư tâm lý học nhận thức giải thích động lực qua trò chơi.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "QDYFwWvQqfw", "group": "lecture", "level": "B2", "title": "(Kor, Eng) 그래, 여기까지 잘 왔다", "channel": "세바시 강연 Sebasi Talk", "why": "Bài nói nổi tiếng của 김창옥; kể chuyện, hài hước, nhiều khẩu ngữ.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "uQenQpjnVZY", "group": "lecture", "level": "C1", "title": "(Kor, Eng) 세바시 640회 자유가 없는 나라의 공부", "channel": "세바시 강연 Sebasi Talk", "why": "Phê bình hệ thống giáo dục Hàn Quốc; lập luận chặt.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "u62fQPPcDNA", "group": "lecture", "level": "C1", "title": "(Kor, Chn) 내가 전문가라고 생각하면 성장이 멈추는 이유", "channel": "세바시 강연 Sebasi Talk", "why": "Nghề nghiệp và tư duy phát triển, nhiều từ trừu tượng.", "sub": "tagged", "hint": "Tiêu đề ghi (Kor): kênh công bố có phụ đề Hàn."},
  {"id": "QTL-WRivwIQ", "group": "general", "level": "B2", "title": "[SUB] 법무부 사회통합프로그램 한국사회이해(기본) 02. 가족/일터", "channel": "법무부 사회통합프로그램", "why": "Bài giảng chính thức về gia đình và nơi làm việc ở Hàn Quốc.", "sub": "tagged", "hint": "Tiêu đề ghi [SUB], có nhiều ngôn ngữ phụ đề."},
  {"id": "hxEHhgwWFI0", "group": "general", "level": "B2", "title": "옛날엔 책을 소리내어 읽었는데, 언제부터 조용히 읽게 됐을까?", "channel": "사물궁이 잡학지식", "why": "Thói quen đọc sách thay đổi ra sao; thuyết minh chậm, rõ."},
  {"id": "REDdbucBoD4", "group": "general", "level": "B2", "title": "왜 갑자기 까먹곤 할까?", "channel": "사물궁이 잡학지식", "why": "Hiện tượng quên khi bước qua cửa; tâm lý học đời thường."},
  {"id": "kQ1f1RI8GdY", "group": "general", "level": "C1", "title": "한국인들이 해외여행 편하게 가는 이유 / 대한민국 여권의 위엄", "channel": "지식해적단", "why": "Hộ chiếu Hàn Quốc và miễn thị thực; giọng kể hài hước, nhanh."},
  {"id": "KVdaNzhORGg", "group": "general", "level": "C1", "title": "유튜브와 함께한 20년, 한국 사회는 무엇을 얻고 또 잃었을까? ㅣ KBS 다큐 인사이트", "channel": "KBS 다큐", "why": "Phim tài liệu về YouTube và xã hội Hàn Quốc 20 năm qua."},
  {"id": "dJDREvd3_YE", "group": "insight", "level": "C1", "title": "한국의 무역 1-2 (Trade in Korea 1-2) 국가들은 왜 무역을 하는가?", "channel": "서울대 한국경제와 K 학술확산 연구센터", "why": "Bài giảng ĐH Seoul (K-MOOC): vì sao các nước buôn bán.", "sub": "tagged", "hint": "Mô tả ghi: chọn được phụ đề Hàn, Anh, Trung."},
  {"id": "hVenhb7FOHU", "group": "insight", "level": "C1", "title": "한국경제와 여성 12-1 (Korean women and the Korean economy) 한국 여성의 과거와 현재", "channel": "서울대 한국경제와 K 학술확산 연구센터", "why": "Phụ nữ trong kinh tế Hàn Quốc: quá khứ và hiện tại.", "sub": "tagged", "hint": "Mô tả ghi: chọn được phụ đề Hàn, Anh, Trung."},
  {"id": "TOfnBKAkvcE", "group": "insight", "level": "C2", "title": "한국의 산업혁명 4-1 (Industrial Revolution of Korea 4-1) 인프라스트럭처의 구축", "channel": "서울대 한국경제와 K 학술확산 연구센터", "why": "Lịch sử kinh tế: xây dựng hạ tầng thời công nghiệp hoá.", "sub": "tagged", "hint": "Mô tả ghi: chọn được phụ đề Hàn, Anh, Trung."},
  {"id": "dPsbz5gdYTE", "group": "insight", "level": "C2", "title": "[근대 자본주의의 역사] #7. 16세기 유럽의 인플레이션과 자본축적", "channel": "근대 자본주의의 역사", "why": "Lạm phát thế kỷ 16 và tích luỹ tư bản; rất học thuật.", "sub": "tagged", "hint": "Tiêu đề ghi: hãy bật phụ đề Hàn."},
  {"id": "3rjhFUvZRas", "group": "insight", "level": "C1", "title": "산지 70%의 나라… 여기서 어떻게 살아남았을까? / 한반도 지형 눈물의 리뷰", "channel": "지식해적단", "why": "Địa lý bán đảo Hàn và lịch sử sinh tồn; nhiều từ Hán Hàn."}
];
