# Diễn đàn Commons

1. Firebase: tạo dự án, thêm ứng dụng web, bật đăng nhập bằng Email/Password và Google, tạo cơ sở dữ liệu Firestore.
2. Project settings > Service accounts: tạo khóa riêng tư (private key).
3. Cloudinary: sao chép cloud name, API key và secret.
4. Chạy `cp .env.example .env.local` rồi điền thông tin.
5. Chạy `npx firebase-tools login`, sau đó `npx firebase-tools deploy --only firestore --project YOUR_ID`
6. `npm install && npm run dev`

Đăng nhập: cư dân chỉ cần chọn số căn hộ (tòa A-B, căn A1, A2, B3, B4, tầng 2-13, ví dụ `AA1-2` hoặc `BB4-13`), chọn ngay khi đăng bài hoặc tại `/dang-nhap`. Không có mật khẩu, nên ai biết số căn hộ cũng đăng và xóa bài được dưới tên căn đó. Ban quản trị đăng nhập bằng Email/Password hoặc Google tại `/dang-nhap/quan-tri`; tài khoản không có vai trò bị từ chối. Để thêm người điều hành, để họ thử đăng nhập Google một lần (hoặc tạo tài khoản trong Firebase console), rồi đặt vai trò tại `/quan-tri/nguoi-dung`. Cấm một căn hộ đăng bài bằng cách tìm số căn hộ ở trang đó.

Trang quản trị: đặt `ADMIN_UIDS` là ID người dùng của bạn (Firebase console > Authentication), khởi động lại, rồi mở `/quan-tri`. Quản trị viên có thể cấp vai trò điều hành viên hoặc quản trị viên cho người khác.

Bài viết: thành viên thêm ảnh (JPG, PNG, WebP hoặc GIF, tối đa 5 MB) và video (MP4, WebM hoặc MOV, tối đa 40 MB) bằng nút Ảnh/Video của trình soạn thảo, hoặc bằng cách dán hay kéo thả. Tệp được tải lên Cloudinary.

Tài liệu: thành viên đính kèm PDF, DOCX hoặc TXT (tối đa 10 MB) bằng nút Tài liệu, hoặc kéo thả. Bấm vào tài liệu để xem trước ngay trên trang (PDF hiển thị tối đa 20 trang). Gói Cloudinary miễn phí mặc định chặn phát PDF: vào Settings > Security và bật “Allow delivery of PDF and ZIP files”.

Nhận diện trang: tại `/quan-tri/cai-dat`, quản trị viên có thể đặt mô tả, favicon (PNG, 256×256 hoặc 512×512) và ảnh Open Graph (PNG hoặc JPG, 1200×630). Ảnh được tải lên Cloudinary; bấm “Lưu cài đặt” để áp dụng.

Giao diện: quản trị viên có thể đổi màu sắc, phông chữ, nền, kiểu thẻ, thanh đầu trang, biểu ngữ, cột bên lề, kiểu chuyên mục và bố cục danh sách tại `/quan-tri/giao-dien`, với các mẫu có sẵn và xem trước trực tiếp. Mỗi người đọc cũng có thể tự chọn sáng/tối, bố cục, bảng màu, cỡ chữ và giảm chuyển động bằng nút bảng màu trên đầu trang (lưu trong cookie của trình duyệt). Các phông chữ khác “Phông thiết bị” được tải từ Google Fonts.

Khi triển khai, đặt các biến tương tự trên máy chủ lưu trữ và thêm tên miền vào danh sách Authorized domains của Firebase Auth.

Chuyên mục: có hai cấp (ví dụ `/phan-nan` và `/phan-nan/block-a`), quản lý tại `/quan-tri/chuyen-muc`. Trang chuyên mục cha hiển thị cả chủ đề của các chuyên mục con. Danh sách mặc định trong `lib/categories.ts` chỉ áp dụng khi chưa lưu chuyên mục nào; trang đã có dữ liệu thì thêm chuyên mục tại trang quản trị.
