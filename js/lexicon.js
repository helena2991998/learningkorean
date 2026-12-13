// Bộ từ điển cụm từ dùng để chọn chỗ trống khi chưa có AI.
// Mỗi dòng: dạng từ điển | nghĩa tiếng Việt | loại
//   e = khẩu ngữ, thành ngữ, cách nói có sắc thái (ưu tiên cho phỏng vấn, talk show)
//   c = cụm kết hợp tự nhiên (dùng cho mọi loại video)
//   t = thuật ngữ, khái niệm (ưu tiên cho bài giảng, video kiến thức)
// Web nhận cả dạng chia: "엄두가 안 났어요" khớp với "엄두가 안 나다".
window.LEXICON_RAW = `
말문이 막히다|cứng họng, không nói nên lời|e
말문이 트이다|bắt đầu nói được, mở lời được|e
엄두가 안 나다|chẳng dám nghĩ tới, không dám bắt tay vào|e
엄두를 내다|dám bắt tay làm|e
허심탄회하게 털어놓다|thẳng thắn bộc bạch|e
속을 털어놓다|giãi bày nỗi lòng|e
마음을 털어놓다|mở lòng tâm sự|e
툭 터놓고 말하다|nói toạc ra, thẳng thắn|e
숨김없이 말하다|nói không giấu giếm|e
눈치를 보다|dè chừng, nhìn sắc mặt người khác|e
눈치가 빠르다|nhanh ý, tinh ý|e
눈치가 없다|không biết ý|e
눈치를 채다|nhận ra, đánh hơi thấy|e
눈치 좀 챙기다|biết ý một chút đi|e
눈이 높다|kén chọn, tiêu chuẩn cao|e
눈에 띄다|nổi bật, đập vào mắt|e
눈에 밟히다|cứ hiện lên trong tâm trí (vì thương nhớ)|e
눈을 붙이다|chợp mắt|e
눈 깜짝할 사이|trong nháy mắt|e
눈코 뜰 새 없다|bận tối mắt tối mũi|e
눈에 불을 켜다|chăm chăm, hăng hái lao vào|e
눈물이 핑 돌다|rưng rưng nước mắt|e
눈물을 훔치다|lau nước mắt|e
발이 넓다|quen biết rộng|e
발을 끊다|cắt đứt qua lại|e
발을 빼다|rút lui, rút chân ra|e
발 벗고 나서다|xắn tay áo lao vào giúp|e
발목을 잡다|níu chân, cản trở|e
발등에 불이 떨어지다|nước đến chân mới nhảy|e
발걸음이 무겁다|bước chân nặng trĩu|e
발을 들이다|đặt chân vào (một lĩnh vực)|c
손이 크다|hào phóng, làm gì cũng nhiều|e
손이 많이 가다|tốn nhiều công|e
손을 놓다|buông tay, bỏ bê|e
손을 떼다|rút tay, thôi không dính vào|e
손을 쓰다|ra tay xử lý|e
손발이 맞다|ăn ý|e
손에 땀을 쥐다|hồi hộp toát mồ hôi tay|e
손꼽아 기다리다|đếm từng ngày mong đợi|e
입이 무겁다|kín miệng|e
입이 가볍다|ba hoa, không giữ mồm|e
입을 모으다|đồng thanh, cùng một ý kiến|e
입에 달고 살다|lúc nào cũng nói (hoặc ăn) cái gì đó|e
입이 떡 벌어지다|há hốc mồm|e
입에 침이 마르다|khen nức nở|e
입맛이 없다|chán ăn|e
입맛을 다시다|tặc lưỡi thèm thuồng|e
군침이 돌다|thèm chảy nước miếng|e
귀가 얇다|cả tin, dễ nghe theo|e
귀를 기울이다|lắng tai nghe|e
귀에 못이 박히다|nghe đến nhàm tai|e
귀가 따갑다|nghe mãi đến đau tai|e
머리를 맞대다|chụm đầu bàn bạc|e
머리를 식히다|thư giãn đầu óc|e
머리가 복잡하다|đầu óc rối bời|e
머리가 하얘지다|đầu óc trống rỗng|e
가슴이 뭉클하다|xúc động nghẹn ngào|e
가슴이 철렁하다|thót tim|e
가슴이 벅차다|tràn ngập cảm xúc|e
가슴에 와닿다|chạm đến trái tim|e
마음에 와닿다|chạm đến lòng|e
마음이 놓이다|yên tâm|e
마음을 먹다|quyết tâm|e
마음이 무겁다|nặng lòng|e
마음을 비우다|buông bỏ, không kỳ vọng nữa|e
마음을 다잡다|lấy lại tinh thần|e
마음을 졸이다|thấp thỏm lo âu|e
속이 시원하다|nhẹ lòng, hả dạ|e
속이 상하다|buồn lòng, đau lòng|e
속이 타다|sốt ruột|e
속을 썩이다|làm (ai) lo phiền khổ sở|e
속이 깊다|sâu sắc, chín chắn|e
속마음을 드러내다|bộc lộ nỗi lòng|e
애가 타다|ruột nóng như lửa đốt|e
애를 쓰다|cố gắng hết sức|e
진땀을 빼다|toát mồ hôi hột|e
간이 크다|to gan|e
간이 콩알만 해지다|sợ teo gan|e
간 떨어지다|hết hồn|e
코가 납작해지다|bẽ mặt|e
콧대가 높다|kiêu kỳ|e
얼굴이 두껍다|mặt dày|e
얼굴을 붉히다|đỏ mặt (vì giận hoặc xấu hổ)|e
얼굴을 들 수 없다|không dám ngẩng mặt|e
낯을 가리다|ngại người lạ|e
낯이 익다|quen mặt|e
배가 아프다|ghen tị (khi người khác hơn mình)|e
등을 돌리다|quay lưng|e
어깨가 무겁다|trách nhiệm nặng nề|e
어깨를 나란히 하다|sánh vai, ngang hàng|e
허리띠를 졸라매다|thắt lưng buộc bụng|e
바가지를 쓰다|bị chặt chém (giá)|e
바람을 맞다|bị cho leo cây|e
바람을 쐬다|hóng gió, đi đâu đó cho khuây khỏa|e
뒤통수를 치다|đâm sau lưng|e
뒷북을 치다|làm khi chuyện đã qua|e
김칫국부터 마시다|mừng trước khi có kết quả|e
미역국을 먹다|thi trượt|e
국수를 먹다|(ăn mì) làm đám cưới|e
한턱내다|khao, đãi|e
한숨을 돌리다|thở phào nhẹ nhõm|e
한눈을 팔다|lơ đễnh, nhìn chỗ khác|e
한몫하다|góp một phần|e
한 우물을 파다|theo đuổi một việc đến cùng|e
기가 막히다|tuyệt vời không tả nổi; hoặc cạn lời|e
기가 죽다|nhụt chí, cụt hứng|e
기를 쓰다|dốc hết sức|e
비위를 맞추다|chiều theo ý|e
분위기를 띄우다|làm sôi nổi bầu không khí|e
분위기를 깨다|phá hỏng không khí|e
분위기를 파악하다|nắm bắt không khí|e
찬물을 끼얹다|dội gáo nước lạnh|e
선을 넘다|quá giới hạn|e
선을 긋다|vạch rõ ranh giới|e
선을 지키다|giữ chừng mực|e
판을 깔다|dọn sẵn sân chơi|e
일리가 있다|có lý|e
말이 되다|hợp lý, nói nghe được|e
말도 안 되다|vô lý, không thể tin được|e
말이 나온 김에|nhân tiện nói đến|e
말을 돌리다|nói tránh, lảng sang chuyện khác|e
말을 아끼다|giữ lời, hạn chế nói|e
말꼬리를 잡다|bắt bẻ từng lời|e
말을 놓다|chuyển sang nói trống không (thân mật)|e
말을 걸다|bắt chuyện|e
말이 통하다|nói chuyện hợp nhau|e
말이 씨가 되다|nói gở thành thật|e
말끝을 흐리다|bỏ lửng câu nói|e
말을 잇지 못하다|không nói tiếp được|e
딱 잘라 말하다|nói dứt khoát|e
에둘러 말하다|nói vòng vo|e
돌려 말하다|nói tránh, nói vòng|e
꼬집어 말하다|nói rõ ra, chỉ đích danh|e
어처구니가 없다|vô lý hết chỗ nói|e
어이가 없다|cạn lời, thật buồn cười|e
얼떨결에|trong lúc bối rối, vô tình|e
엉겁결에|bất giác, trong lúc hoảng|e
어쩔 수 없다|đành chịu|e
어쩔 줄 모르다|không biết phải làm sao|e
뜬금없다|đột ngột, chẳng đâu vào đâu|e
생뚱맞다|lạc quẻ, chẳng ăn nhập|e
뻔뻔하다|trơ trẽn|e
애매하다|mơ hồ, lấp lửng|e
쑥스럽다|ngượng ngùng|e
민망하다|ngại, xấu hổ|e
머쓱하다|ngượng, quê|e
뿌듯하다|tự hào, mãn nguyện|e
홀가분하다|nhẹ nhõm|e
후련하다|nhẹ lòng, sảng khoái|e
서운하다|tủi thân, buồn|e
섭섭하다|buồn, tiếc nuối|e
억울하다|oan ức|e
답답하다|bức bối, bí bách|e
짠하다|xót xa, tội nghiệp|e
설레다|xao xuyến, hồi hộp|e
막막하다|mờ mịt, không biết bắt đầu từ đâu|e
울컥하다|nghẹn ngào, xúc động bất chợt|e
찡하다|cay sống mũi, cảm động|e
소름이 돋다|nổi da gà|e
식은땀이 나다|toát mồ hôi lạnh|e
목이 메다|nghẹn ngào|e
숨이 막히다|ngột ngạt|e
숨을 고르다|lấy lại nhịp thở|e
정신이 없다|bận rối, không còn tỉnh táo|e
정신을 차리다|tỉnh táo lại|e
정이 들다|nảy sinh tình cảm, quen thân|e
정이 떨어지다|hết thiện cảm|e
철이 들다|trưởng thành, hiểu chuyện|e
철이 없다|trẻ con, chưa hiểu chuyện|e
뒤끝이 없다|không để bụng|e
뒤끝이 있다|hay để bụng|e
사서 고생하다|tự chuốc lấy khổ|e
고생 끝에 낙이 오다|khổ trước sướng sau|e
티가 나다|lộ ra, thấy rõ|e
티를 내다|tỏ ra, khoe ra|e
생색을 내다|kể công|e
신경을 쓰다|bận tâm, để ý|e
신경이 쓰이다|thấy bận lòng|e
신경을 끄다|mặc kệ, không quan tâm|e
신세를 지다|mang ơn|e
신세를 갚다|trả ơn|e
폐를 끼치다|làm phiền|e
힘이 되다|tiếp sức, là chỗ dựa|e
힘을 빼다|thả lỏng, bớt gồng|e
기대에 부응하다|đáp ứng kỳ vọng|c
기대를 저버리다|phụ lòng mong đợi|c
욕심을 내다|tham, có tham vọng|e
욕심을 버리다|bớt tham, buông bỏ tham vọng|e
자리를 잡다|ổn định, có chỗ đứng|c
꼬리표가 붙다|bị gắn mác|e
꼬투리를 잡다|bới lông tìm vết|e
트집을 잡다|bắt bẻ, kiếm cớ|e
핑계를 대다|viện cớ|e
변명을 늘어놓다|bao biện dài dòng|e
농담을 던지다|buông lời đùa|e
화제를 돌리다|đổi chủ đề|e
웃음이 터지다|bật cười|e
웃음을 참다|nhịn cười|e
빵 터지다|cười phá lên|e
배꼽을 잡다|cười đau bụng|e
코앞에 닥치다|cận kề, sát nút|e
물 건너가다|hỏng rồi, hết cơ hội|e
산 넘어 산|khó khăn chồng chất|e
식은 죽 먹기|dễ như ăn cháo|e
누워서 떡 먹기|dễ như trở bàn tay|e
그림의 떡|bánh vẽ (thấy mà không có được)|e
하늘의 별 따기|khó như hái sao trên trời|e
수박 겉 핥기|cưỡi ngựa xem hoa|e
우물 안 개구리|ếch ngồi đáy giếng|e
가는 날이 장날|đúng lúc xui|e
티끌 모아 태산|góp gió thành bão|e
쥐구멍에라도 들어가고 싶다|xấu hổ muốn độn thổ|e
죽을 맛이다|khổ muốn chết|e
장난이 아니다|không đùa được đâu, kinh khủng|e
말할 것도 없다|khỏi phải nói|e
두말할 나위 없다|không cần bàn cãi|e
그럴 만하다|cũng đáng thôi, có lý do|e
그럴 리가 없다|không thể nào có chuyện đó|e
어림도 없다|còn lâu, không đời nào|e
턱도 없다|còn xa mới tới, chẳng thấm vào đâu|e
작정을 하다|quyết từ trước, nhất quyết|e
각오를 다지다|củng cố quyết tâm|e
진심을 전하다|bày tỏ lòng thành|c
돌직구를 날리다|nói thẳng thừng|e
뼈를 때리다|nói trúng tim đen (đau mà đúng)|e
뼈 때리다|nói trúng tim đen (đau mà đúng)|e
현타가 오다|tỉnh mộng, chợt thấy thực tế phũ phàng|e
멘붕이 오다|hoảng loạn tinh thần|e
멘탈이 나가다|tinh thần sụp đổ|e
멘탈을 잡다|giữ vững tinh thần|e
킹받다|tức điên lên (tiếng lóng)|e
갑분싸|đang vui bỗng chùng xuống (tiếng lóng)|e
웃프다|vừa buồn cười vừa buồn|e
가성비가 좋다|đáng đồng tiền|e
소확행|hạnh phúc nhỏ bé mà chắc chắn|e
워라밸|cân bằng công việc và cuộc sống|e
번아웃이 오다|bị kiệt sức (burnout)|e
예의를 차리다|giữ phép lịch sự|e
체면을 차리다|giữ thể diện|e
체면이 서다|giữ được thể diện|e
고개를 숙이다|cúi đầu (xin lỗi, khuất phục)|e
고개를 끄덕이다|gật gù|e
무릎을 치다|vỗ đùi (chợt hiểu ra)|e
무릎을 꿇다|quỳ gối, chịu khuất phục|e
혀를 차다|tặc lưỡi (chê, tiếc)|e
갈피를 못 잡다|không biết đâu mà lần|e
감을 잡다|nắm được cảm giác, hiểu ra|e
감이 오다|đoán ra, có cảm giác|e
감이 떨어지다|mất nhạy bén|e
촉이 좋다|linh cảm tốt|e
재수가 없다|xui xẻo|e
팔자가 세다|số vất vả|e
인연이 닿다|có duyên|e
인연을 맺다|kết duyên, kết giao|c
연락이 끊기다|mất liên lạc|c
사이가 틀어지다|quan hệ rạn nứt|e
죽이 맞다|ăn ý, hợp cạ|e
코드가 맞다|hợp gu|e
궁합이 맞다|hợp nhau|e
호흡을 맞추다|phối hợp ăn ý|c
합을 맞추다|phối hợp nhịp nhàng|e
케미가 좋다|ăn ý, có "phản ứng hóa học"|e
흐름을 타다|bắt nhịp xu hướng|c
몸에 배다|thành thói quen, ngấm vào người|e
몸이 열 개라도 모자라다|bận đến mức mười cái thân cũng không đủ|e
밤을 새우다|thức trắng đêm|c
잠을 설치다|ngủ chập chờn|c
졸음이 쏟아지다|buồn ngủ díp mắt|e
허를 찌르다|đánh vào chỗ sơ hở|e
정곡을 찌르다|trúng tim đen|e
핵심을 짚다|chỉ ra điểm cốt lõi|c
기억이 가물가물하다|nhớ mang máng|e
격차를 좁히다|thu hẹp khoảng cách|c
격차가 벌어지다|khoảng cách bị nới rộng|c
간극을 메우다|lấp khoảng trống|c
균형을 맞추다|giữ cân bằng|c
균형을 잃다|mất cân bằng|c
갈등을 빚다|gây ra xung đột|c
갈등을 해소하다|giải quyết mâu thuẫn|c
논란이 일다|dấy lên tranh cãi|c
논란을 빚다|gây tranh cãi|c
비판을 받다|bị chỉ trích|c
의문을 제기하다|đặt nghi vấn|c
문제를 제기하다|đặt vấn đề|c
화두를 던지다|đưa ra một chủ đề để suy ngẫm|c
관심을 끌다|thu hút sự quan tâm|c
주목을 받다|được chú ý|c
눈길을 끌다|thu hút ánh nhìn|c
영향을 미치다|gây ảnh hưởng|c
영향을 끼치다|gây ảnh hưởng|c
역할을 맡다|đảm nhận vai trò|c
공감을 얻다|nhận được sự đồng cảm|c
공감을 사다|gây được đồng cảm|c
반감을 사다|gây phản cảm|c
오해를 사다|gây hiểu lầm|c
오해를 풀다|giải tỏa hiểu lầm|c
신뢰를 쌓다|xây dựng niềm tin|c
신뢰를 잃다|mất lòng tin|c
경험을 쌓다|tích lũy kinh nghiệm|c
경력을 쌓다|tích lũy kinh nghiệm làm việc|c
실력을 쌓다|trau dồi năng lực|c
기반을 다지다|củng cố nền tảng|c
토대를 마련하다|tạo nền móng|c
발판을 마련하다|tạo bàn đạp|c
계기가 되다|trở thành cơ hội, bước ngoặt|c
계기를 마련하다|tạo cơ hội|c
전환점을 맞다|đón bước ngoặt|c
한계에 부딪히다|chạm tới giới hạn|c
벽에 부딪히다|gặp trở ngại|c
난관에 부딪히다|gặp khó khăn|c
위기를 맞다|đối mặt khủng hoảng|c
위기를 극복하다|vượt qua khủng hoảng|c
고비를 넘기다|vượt qua giai đoạn khó khăn|c
위험을 감수하다|chấp nhận rủi ro|c
책임을 지다|chịu trách nhiệm|c
책임을 묻다|truy cứu trách nhiệm|c
대가를 치르다|trả giá|c
부담을 느끼다|cảm thấy áp lực|c
부담을 덜다|giảm gánh nặng|c
스트레스를 풀다|giải tỏa căng thẳng|c
압박을 받다|chịu áp lực|c
불이익을 받다|chịu thiệt|c
혜택을 누리다|hưởng lợi ích|c
기회를 놓치다|bỏ lỡ cơ hội|c
기회를 잡다|nắm lấy cơ hội|c
우선순위를 정하다|xác định thứ tự ưu tiên|c
결론을 내리다|đưa ra kết luận|c
결론에 이르다|đi đến kết luận|c
판단을 내리다|đưa ra phán đoán|c
선택의 기로에 서다|đứng trước ngã rẽ lựa chọn|c
갈림길에 서다|đứng trước ngã ba đường|c
방향을 잡다|định hướng|c
물꼬를 트다|khơi thông, mở đường|c
첫발을 내딛다|bước những bước đầu tiên|c
자리매김하다|định vị, khẳng định vị trí|c
두각을 나타내다|nổi trội|c
빛을 보다|được công nhận, thành công|c
결실을 맺다|đơm hoa kết trái|c
성과를 거두다|đạt thành quả|c
효과를 거두다|đạt hiệu quả|c
가치를 지니다|mang giá trị|c
의미를 부여하다|gán ý nghĩa|c
초점을 맞추다|tập trung vào|c
중점을 두다|chú trọng|c
무게를 두다|đặt trọng tâm vào|c
비중을 차지하다|chiếm tỷ trọng|c
대세를 이루다|thành xu thế chủ đạo|c
추세를 보이다|cho thấy xu hướng|c
양상을 띠다|mang hình thái|c
성격을 띠다|mang tính chất|c
맥락을 짚다|nắm bắt mạch, ngữ cảnh|c
근거를 대다|đưa ra căn cứ|c
설득력이 있다|có sức thuyết phục|c
타당성이 있다|có tính xác đáng|c
일맥상통하다|cùng một mạch, tương thông|c
맞물려 있다|gắn liền, đan xen nhau|c
직결되다|liên quan trực tiếp|t
귀결되다|quy về, dẫn đến kết cục|t
비롯되다|bắt nguồn|t
기인하다|bắt nguồn từ|t
수반하다|kéo theo|t
초래하다|gây ra (hậu quả)|t
야기하다|gây ra|t
촉진하다|thúc đẩy|t
저해하다|cản trở|t
억제하다|kìm hãm|t
완화하다|nới lỏng, giảm nhẹ|t
보완하다|bổ sung, hoàn thiện|t
극대화하다|tối đa hóa|t
최소화하다|giảm thiểu|t
간과하다|xem nhẹ, bỏ qua|t
도외시하다|làm ngơ, gạt sang bên|t
감안하다|tính đến, cân nhắc|t
염두에 두다|ghi nhớ trong đầu, tính đến|c
도마 위에 오르다|bị đem ra mổ xẻ|c
수면 위로 떠오르다|nổi lên bề mặt|c
급물살을 타다|diễn biến nhanh chóng|c
제동을 걸다|phanh lại, ngăn chặn|c
박차를 가하다|thúc đẩy mạnh|c
가속화되다|được tăng tốc|t
합의를 이끌어 내다|đạt được đồng thuận|c
걸음마 단계|giai đoạn chập chững|t
과도기|giai đoạn quá độ|t
악순환|vòng luẩn quẩn|t
선순환|vòng tuần hoàn tích cực|t
양극화|phân cực|t
고령화|già hóa|t
저출생|tỷ lệ sinh thấp|t
저출산|tỷ lệ sinh thấp|t
인구 절벽|"vách đá" dân số|t
지방 소멸|địa phương biến mất (do suy giảm dân số)|t
수도권 집중|tập trung về vùng thủ đô|t
입시 경쟁|cạnh tranh tuyển sinh|t
사교육|giáo dục tư (học thêm)|t
공교육|giáo dục công|t
학벌주의|chủ nghĩa bằng cấp, trường danh tiếng|t
성과주의|chủ nghĩa thành tích|t
능력주의|chủ nghĩa trọng năng lực|t
고정관념|định kiến, khuôn mẫu|t
편견|thiên kiến|t
확증 편향|thiên kiến xác nhận|t
인지 부조화|bất hòa nhận thức|t
자존감|lòng tự trọng (tự đánh giá bản thân)|t
자기효능감|niềm tin vào năng lực bản thân|t
회복탄력성|khả năng phục hồi|t
동기 부여|tạo động lực|t
내적 동기|động lực nội tại|t
외적 동기|động lực bên ngoài|t
보상 심리|tâm lý đòi bù đắp|t
방어 기제|cơ chế phòng vệ|t
트라우마|sang chấn tâm lý|t
공감 능력|khả năng đồng cảm|t
감정 노동|lao động cảm xúc|t
가스라이팅|thao túng tâm lý|t
인정 욕구|nhu cầu được công nhận|t
소속감|cảm giác thuộc về|t
정체성|bản sắc, danh tính|t
가치관|hệ giá trị|t
세대 갈등|xung đột thế hệ|t
세대 차이|khoảng cách thế hệ|t
진입 장벽|rào cản gia nhập|t
기회비용|chi phí cơ hội|t
매몰 비용|chi phí chìm|t
규모의 경제|lợi thế kinh tế theo quy mô|t
수요와 공급|cung và cầu|t
공급망|chuỗi cung ứng|t
인플레이션|lạm phát|t
물가 상승|giá cả tăng|t
금리 인상|tăng lãi suất|t
경기 침체|suy thoái kinh tế|t
경기 부양|kích thích kinh tế|t
무역 수지|cán cân thương mại|t
무역 흑자|thặng dư thương mại|t
무역 적자|thâm hụt thương mại|t
비교 우위|lợi thế so sánh|t
절대 우위|lợi thế tuyệt đối|t
보호 무역|bảo hộ mậu dịch|t
자유 무역|tự do thương mại|t
관세|thuế quan|t
압축 성장|tăng trưởng thần tốc (nén)|t
산업화|công nghiệp hóa|t
근대화|hiện đại hóa|t
사회 기반 시설|cơ sở hạ tầng xã hội|t
자본 축적|tích lũy tư bản|t
시장 경제|kinh tế thị trường|t
계획 경제|kinh tế kế hoạch|t
노동 시장|thị trường lao động|t
경제 활동 참가율|tỷ lệ tham gia lực lượng lao động|t
경력 단절|gián đoạn sự nghiệp|t
유리 천장|trần kính|t
임금 격차|chênh lệch tiền lương|t
지정학|địa chính trị|t
에너지 안보|an ninh năng lượng|t
식량 안보|an ninh lương thực|t
해협|eo biển|t
원유|dầu thô|t
지형|địa hình|t
산지|vùng núi|t
평야|đồng bằng|t
기후 변화|biến đổi khí hậu|t
탄소 중립|trung hòa carbon|t
지속 가능성|tính bền vững|t
생태계|hệ sinh thái|t
멸종 위기|nguy cơ tuyệt chủng|t
신경 세포|tế bào thần kinh|t
신경 전달 물질|chất dẫn truyền thần kinh|t
시냅스|khớp thần kinh (synapse)|t
가소성|tính dẻo (của não)|t
작업 기억|trí nhớ làm việc|t
장기 기억|trí nhớ dài hạn|t
단기 기억|trí nhớ ngắn hạn|t
망각 곡선|đường cong quên lãng|t
전두엽|thùy trán|t
인지 능력|năng lực nhận thức|t
무의식|vô thức|t
메타인지|siêu nhận thức|t
패러다임 전환|chuyển đổi hệ hình|t
패러다임|hệ hình|t
본질|bản chất|t
전제|tiền đề|t
가설|giả thuyết|t
인과 관계|quan hệ nhân quả|t
상관관계|tương quan|t
변수|biến số|t
일반화|khái quát hóa|t
역설|nghịch lý|t
딜레마|tiến thoái lưỡng nan|t
부작용|tác dụng phụ|t
파급 효과|hiệu ứng lan tỏa|t
나비 효과|hiệu ứng cánh bướm|t
낙수 효과|hiệu ứng nhỏ giọt|t
풍선 효과|hiệu ứng quả bóng|t
사각지대|vùng mù, điểm mù|t
이해관계|quan hệ lợi ích|t
이해 당사자|các bên liên quan|t
여론|dư luận|t
공론화|đưa ra bàn luận công khai|t
제도화|thể chế hóa|t
규제 완화|nới lỏng quy định|t
사회 안전망|mạng lưới an sinh xã hội|t
양성평등|bình đẳng giới|t
다문화|đa văn hóa|t
사회 통합|hội nhập xã hội|t
비자 면제|miễn thị thực|t
위계질서|trật tự thứ bậc|t
서열 문화|văn hóa thứ bậc|t
집단주의|chủ nghĩa tập thể|t
개인주의|chủ nghĩa cá nhân|t
유교 문화|văn hóa Nho giáo|t
빨리빨리 문화|văn hóa "nhanh lên"|t
명절 증후군|hội chứng sau ngày lễ|t
미의 기준|chuẩn mực cái đẹp|t
외모 지상주의|chủ nghĩa ngoại hình|t
충동구매|mua sắm bốc đồng|t
재테크|đầu tư tài chính cá nhân|t
가계 부채|nợ hộ gia đình|t
문해력|năng lực đọc hiểu|t
묵독|đọc thầm|t
음독|đọc thành tiếng|t
색각 이상|bất thường sắc giác|t
착시|ảo giác thị giác|t
망각|sự quên lãng|t
포경|săn bắt cá voi|t
구황 작물|cây lương thực cứu đói|t
`;

// ---------- bộ khớp dạng chia ----------
(() => {
  const PARTICLE_RE = /(으로|에서|에게|한테|이랑|이|가|을|를|은|는|도|만|에|로|와|과|의|랑)$/;
  const PARTICLES = '(?:이|가|을|를|은|는|도|만|에|에서|로|으로|와|과|의|이랑|랑|에게|한테)?';
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const HB = 0xAC00;
  const dec = ch => { const c = ch.charCodeAt(0) - HB; return c < 0 || c > 11171 ? null : [Math.floor(c / 588), Math.floor(c % 588 / 28), c % 28]; };
  const syl = (a, b, c) => String.fromCharCode(HB + a * 588 + b * 28 + c);
  const anyJong = (a, b) => `[${syl(a, b, 0)}-${syl(a, b, 27)}]`;
  // nguyên âm sau khi rút gọn: ㅗ→ㅘ, ㅜ→ㅝ, ㅣ→ㅕ, ㅡ→ㅓ/ㅏ, ㅚ→ㅙ
  const CONTRACT = { 8: [9], 13: [14], 20: [6], 18: [4, 0], 11: [10] };

  function stemRegex(stem, multi) {
    const last = stem.slice(-1), prefix = esc(stem.slice(0, -1)), d = dec(last);
    if (!d) return esc(stem);
    const [a, b, c] = d, alts = [];
    if (c === 0) {
      alts.push(prefix + anyJong(a, b));
      (CONTRACT[b] || []).forEach(nb => alts.push(prefix + anyJong(a, nb)));
      if (last === '하') alts.push(prefix + anyJong(18, 1));             // 하 → 해/했
      if (last === '르' && stem.length >= 2) {                            // 모르 → 몰라/몰랐
        const pd = dec(stem.slice(-2, -1));
        if (pd && pd[2] === 0) alts.push(esc(stem.slice(0, -2)) + syl(pd[0], pd[1], 8) + '[라-랗러-렇]');
      }
    } else {
      alts.push(esc(stem));
      if (multi) {
        if (c === 7) alts.push(prefix + syl(a, b, 8));                                   // ㄷ → ㄹ (듣 → 들어)
        if (c === 17) alts.push(prefix + syl(a, b, 0) + '[우-웋워-웧와-왛]');            // ㅂ (어렵 → 어려워)
        if (c === 19) alts.push(prefix + syl(a, b, 0) + '[아-앟어-엏으-읗]');            // ㅅ (낫 → 나아)
        if (c === 27) { alts.push(prefix + anyJong(a, 1)); alts.push(prefix + anyJong(a, b)); } // ㅎ (그렇 → 그래/그런)
        if (c === 8) alts.push(prefix + anyJong(a, b));                                  // ㄹ rụng (살 → 사는)
      }
    }
    return '(?:' + alts.join('|') + ')';
  }

  function buildPattern(lemma) {
    const toks = lemma.trim().split(/\s+/);
    const isVerb = /다$/.test(toks[toks.length - 1]) && toks[toks.length - 1].length >= 2;
    const parts = toks.map((tok, i) => {
      const last = i === toks.length - 1;
      if (last && isVerb) return stemRegex(tok.slice(0, -1), toks.length > 1) + '[가-힣]*';
      if (!last) {
        const m = tok.match(PARTICLE_RE);
        if (m && tok.length > m[1].length) return esc(tok.slice(0, -m[1].length)) + PARTICLES;
      }
      return esc(tok);
    });
    // cho phép chen một trạng từ ngắn trước động từ cuối (눈치를 엄청 봤어요), trừ 안/못/잘 vì làm đổi nghĩa
    if (isVerb && toks.length >= 2) {
      const head = parts.slice(0, -1).join('\\s*'), tail = parts[parts.length - 1];
      return new RegExp(head + '(?:\\s+(?!(?:안|못|잘)(?:\\s|$))[가-힣]{1,3}(?=\\s))?\\s*' + tail, 'g');
    }
    return new RegExp(parts.join('\\s*'), 'g');
  }

  const entries = window.LEXICON_RAW.trim().split('\n').map(l => {
    const [lemma, vi, cat] = l.split('|').map(x => (x || '').trim());
    return lemma ? { lemma, vi, cat: cat || 'c', re: buildPattern(lemma) } : null;
  }).filter(Boolean);

  // Tìm cụm đáng học trong một câu. Trả về danh sách {surface, lemma, vi, cat, start}.
  function findIn(text) {
    const out = [];
    for (const e of entries) {
      e.re.lastIndex = 0;
      let m;
      while ((m = e.re.exec(text))) {
        const prev = m.index > 0 ? text[m.index - 1] : ' ';
        if (/[가-힣]/.test(prev)) { e.re.lastIndex = m.index + 1; continue; }   // phải bắt đầu ở đầu một từ
        const surface = m[0].trim();
        if (surface.length >= 2) out.push({ surface, lemma: e.lemma, vi: e.vi, cat: e.cat, start: m.index });
        if (!m[0].length) e.re.lastIndex++;
      }
    }
    return out;
  }

  window.LEXICON = { entries, findIn, buildPattern };
})();
