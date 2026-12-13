# Nghe Hàn — luyện nghe tiếng Hàn qua YouTube

Web cá nhân luyện nghe tiếng Hàn trình độ B2–C1, giao diện tiếng Việt.
Địa chỉ: https://helena2991998.github.io/learningkorean/

## Có gì trong bản này (Lệnh 1)
- **Khám phá video**: 4 nhóm 인터뷰·토크쇼, 특강·강연, 상식·교양, 지식·해설 với video YouTube thật.
- Thẻ video: ảnh đại diện, tiêu đề tiếng Hàn, tên kênh và thời lượng (đọc từ YouTube), trình độ ước tính, tình trạng phụ đề.
- Bấm vào thẻ là phát video ngay trong web, kèm danh sách phụ đề Hàn chạy theo video khi đã có phụ đề.
- Nhãn **Sẵn sàng luyện nghe** chỉ hiện khi web đã thực sự đọc được phụ đề Hàn có mốc thời gian.

## Lệnh 2: hai chế độ học
- **Xem phụ đề**: câu đang nói được làm nổi; bật/tắt bản dịch tiếng Việt; nút ▶ phát riêng từng câu; lặp câu; tốc độ 0.5×–1.5×; tự dừng cuối câu. Phím: cách = phát/dừng, ←/→ = câu trước/sau, R = lặp câu.
- **Gõ từ**: nghe câu, gõ cụm còn thiếu; báo riêng lỗi khoảng cách; hiện dạng người nói dùng và dạng từ điển; nghĩa tiếng Việt chỉ hiện khi bấm; gợi ý phụ âm đầu; báo lỗi câu; câu không có chỗ trống được nghe liền.
- Cụm được chọn bởi bộ từ điển `js/lexicon.js` (miễn phí) hoặc bởi AI Gemini nếu có khóa (nút ✦).
- Bản dịch: Google Dịch qua tiện ích (bản 1.7.0 trở lên) hoặc AI Gemini.

## Tiện ích Chrome đọc phụ đề (thư mục `extension/`)
YouTube không cho trang web bên ngoài lấy phụ đề, nên phần này do một tiện ích nhỏ chạy trong Chrome đảm nhận.
1. Code → Download ZIP, giải nén.
2. Chrome → `chrome://extensions` → bật **Developer mode**.
3. **Load unpacked** → chọn thư mục `extension`.
4. Tải lại web, bấm **Kiểm tra phụ đề tất cả**.

Phụ đề chỉ lưu trong trình duyệt của bạn, không đưa lên kho này.

## Cấu trúc
- `index.html`, `css/app.css`, `js/app.js` — giao diện
- `js/videos.js` — danh mục video (thêm/bớt video ở đây)
- `manifest.webmanifest`, `sw.js`, `icons/` — cài lên màn hình chính như app
- `extension/` — tiện ích Chrome
