# WEARSY Official Web Landing Page & Frontend Hub

Trang thông tin giới thiệu dự án, trải nghiệm **AI Style Lab** tương tác, tải ứng dụng di động WEARSY (Android APK) và kết nối với máy chủ Backend chung của hệ thống trên **Render Cloud**.

Dự án thuộc môn học **EXE101 - Khởi nghiệp (FA26) - Trường Đại học FPT**.

---

## 🌟 Điểm Nổi Bật Của Trang Web

1. **Bộ Màu Sắc & Nhận Diện Đồng Bộ Chuẩn 100% Với Mobile App**:
   - Phong cách: **Wearsy Minimalist Studio**
   - Palette: Đen Obsidian (`#18181B`), Vàng Đồng Hoàng Gia (`#8A6728` / `#C5A869`), Trắng Studio Canvas (`#FFFFFF`).
   - Typography: Font **Outfit** (Heading thời thượng, chuẩn runway quốc tế) kết hợp **Montserrat & Inter** (Body text mượt mà, sắc nét).
   - Chế độ giao diện: Hỗ trợ chuyển đổi mượt mà giữa **Obsidian Dark Mode** và **Studio Light Canvas** với lưu trữ `localStorage`.

2. **Cấu Trúc Các Tab & Phân Đoạn Chức Năng**:
   - **Trang chủ (`#home`)**: Hero section hoành tráng, Slogan, Phone Mockup 3D viền kim loại hiển thị giao diện app thực tế, các chỉ số ấn tượng (10+ phút tiết kiệm mỗi sáng, 98% chuẩn màu AI, 0đ mua sắm lãng phí).
   - **Tính năng nổi bật (`#features`)**:
     - *Số hóa tủ đồ 1 chạm & Bulk Scan (Gemini 2.5 Vision + Cloudinary AI)*
     - *AI Stylist & SmartFit 2D Canvas (Gợi ý outfit theo thời tiết & vóc dáng người Việt)*
     - *Smart Shopping Check (Tránh mua sắm lãng phí, chấm điểm tương thích trước khi mua)*
     - *Bảng màu 4 mùa & Tỷ lệ phối màu vàng 60-30-10*
   - **AI Style Lab Tương Tác (`#ai-lab`)**: Widget tương tác thực tế kết nối trực tiếp với Backend API trên Render Cloud (`https://wearsy-wd0c.onrender.com/v1`), cho phép người dùng chọn sự kiện, thời tiết, tone da và bấm *"AI Gợi Ý Phối Đồ Ngay"* để trải nghiệm hiệu ứng quét laser AI và nhận outfit gợi ý.
   - **Về chúng tôi (`#about`)**: Câu chuyện dự án EXE101, sứ mệnh thời trang bền vững (Zero Waste, tối ưu Cost Per Wear), hình ảnh studio và giá trị cốt lõi.
   - **Bảng giá & Gói VIP (`#pricing`)**: So sánh gói Starter Free và VIP Studio Member.
   - **Tải ứng dụng (`#download`)**:
     - Nút tải trực tiếp tự động kích hoạt tải file `wearsy-latest.apk`.
     - Link liên kết với GitHub Repository chính thức: `https://github.com/Vinhan05/Wearsy/raw/main/releases/apk/wearsy-latest.apk`.
     - Mã QR Code vector chất lượng cao để quét điện thoại tải trực tiếp.
     - Hướng dẫn cài đặt 3 bước trên thiết bị Android.
   - **Hỏi đáp & FAQ (`#faq`)**: Accordion giải đáp về bảo mật dữ liệu cá nhân, lý do dùng APK và nguyên lý hoạt động của AI.

3. **Tích Hợp Backend Render Cloud Dùng Chung Với Mobile App**:
   - Module [Web/js/api.js](file:///D:/FPTDocuments/FA26/EXE101/Project%20WEARSY/Web/js/api.js) mặc định kết nối trực tiếp với:
     ```
     https://wearsy-wd0c.onrender.com/v1
     ```
   - **Đồng bộ 100% với Mobile App**: Cùng trỏ vào một instance Backend duy nhất (được cấu hình trong `apps/mobile-client/lib/core/constants/api_constants.dart`).
   - **Tự động nhận diện & hiển thị trạng thái**:
     - Badge `#backendStatusBadge` hiển thị trạng thái kết nối tới Render Cloud.
     - Xử lý tình trạng Cold Start của gói Render Free Tier (tự động chuyển sang chế độ Demo dữ liệu chuẩn khi backend đang thức dậy, không làm đơ giao diện).
     - Cho phép click vào huy hiệu để tùy chỉnh hoặc chuyển đổi linh hoạt giữa Render Cloud và Localhost (`http://localhost:3000/v1`) khi cần debug offline.

---

## 🚀 Cách Chạy & Trải Nghiệm Trang Web

Vì Backend đã được deploy sẵn trên Render Cloud, bạn **không cần phải khởi động backend trên máy**:

### Cách 1: Mở Trực Tiếp Trên Trình Duyệt (Đơn giản nhất)
- Click đúp vào file [Web/index.html](file:///D:/FPTDocuments/FA26/EXE101/Project%20WEARSY/Web/index.html) để mở ngay trên Chrome, Edge, Brave, v.v.

### Cách 2: Chạy Qua Local Web Server
```bash
cd "Web"
python -m http.server 8080
```
Truy cập `http://localhost:8080` trên trình duyệt.

*(Tùy chọn: Nếu muốn tự chạy Backend offline trên máy riêng, bạn có thể chạy `cd apps/api-server && npm run start:dev` rồi click vào badge trạng thái trên web để đổi URL về `http://localhost:3000/v1`)*

---

## 📁 Cấu Trúc Thư Mục Chuẩn Hóa

```text
Web/
├── index.html            # Trang giao diện chính của website & AI Lab
├── README.md             # Tài liệu hướng dẫn
├── css/
│   ├── styles.css        # Hệ thống giao diện, theme token, backend badge, layout
│   └── animations.css    # Hiệu ứng chuyển động compositor, laser scan, keyframes
├── js/
│   ├── api.js            # Client kết nối Backend Render Cloud (https://wearsy-wd0c.onrender.com/v1)
│   ├── app.js            # Điều hướng, theme switch, sticky header, scrollspy, FAQ
│   ├── interactive.js    # Logic tương tác AI Stylist Lab & kết nối live Render AI
│   └── download.js       # Xử lý tự động tải APK từ GitHub Releases và thông báo
└── assets/
    └── images/           # Ảnh logo, mockup màn hình, người mẫu, outfit tuyển chọn
```

---
© 2026 WEARSY Team • EXE101 FA26 - FPT University.
