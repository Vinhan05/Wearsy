# Phương Án Khắc Phục Tuân Thủ Pháp Luật Việt Nam (vn-law-check) — Project WEARSY

**Ngày lập:** 14/12/2026  
**Phạm vi:** Mobile App (`apps/mobile-client`) & Backend API (`apps/api-server`)  
**Cơ sở đối chiếu:** Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15, Nghị định 356/2025/NĐ-CP, Luật Trí tuệ nhân tạo 134/2025/QH15, Nghị định 142/2026/NĐ-CP.

> **Lưu ý:** Tài liệu này là kế hoạch kỹ thuật và chuẩn bị tuân thủ ban đầu từ kết quả rà soát tự động, không thay thế tư vấn pháp lý chính thức của luật sư.

---

## 1. Nhóm 🔴 Cần xử lý ngay (Ưu tiên cao)

### 1.1. Bổ sung cơ chế xin đồng ý (Consent) và lưu bằng chứng

- **Vấn đề hiện tại:** `apps/mobile-client/lib/features/auth/screens/register_screen.dart` chưa có ô tích xin đồng ý xử lý dữ liệu cá nhân tách riêng theo từng mục đích và chưa lưu thời điểm đồng ý.
- **Phương án kỹ thuật:**
  1. **Frontend (`apps/mobile-client`):**
     - Tại `register_screen.dart` (và luồng đăng nhập lần đầu bằng Google/Facebook): thêm Checkbox **không tích sẵn** với nội dung rõ ràng (ví dụ: *"Tôi đồng ý cho WEARSY thu thập và xử lý dữ liệu cá nhân (tên, email, ảnh trang phục) phục vụ tính năng tủ đồ số và gợi ý phối đồ AI theo Chính sách bảo mật"*), kèm nút/link mở trực tiếp modal Chính sách bảo mật.
     - Tách riêng tùy chọn đồng ý nhận thông báo/khuyến mãi hoặc chia sẻ dữ liệu phân tích (không gộp chung vào điều khoản bắt buộc).
     - Chặn gửi OTP / gọi API đăng ký nếu người dùng chưa tích ô đồng ý bắt buộc.
  2. **Backend (`apps/api-server`):**
     - Trong `src/models/user.entity.ts`: bổ sung các trường lưu vết đồng ý như `consentAcceptedAt` (`timestamp`), `consentVersion` (`varchar`), `analyticsConsent` (`boolean`).
     - Trong `src/dto/auth.dto.ts` và `src/services/auth.service.ts`: nhận và xác thực `consentAccepted: true` khi đăng ký, lưu timestamp vào PostgreSQL (Supabase).

### 1.2. Hoàn thiện chức năng Xóa tài khoản thực sự trên Server

- **Vấn đề hiện tại:** `apps/mobile-client/lib/features/profile/screens/account_settings_screen.dart` (dòng 1129) có nút *"XÓA TÀI KHOẢN VĨNH VIỄN"* và `apps/mobile-client/lib/features/auth/services/auth_service.dart` (dòng 638) gọi `DELETE /users/profile` trong khối `try { ... } catch (_) {}`, nhưng `apps/api-server/src/controllers/users.controller.ts` chưa có endpoint `@Delete('profile')`.
- **Phương án kỹ thuật:**
  1. **Backend (`apps/api-server`):**
     - Trong `src/controllers/users.controller.ts`: bổ sung endpoint `@Delete('profile')` (bảo vệ bằng JWT Guard để xác thực đúng chủ tài khoản).
     - Trong `src/services/users.service.ts`: thực hiện transaction xóa toàn bộ dữ liệu liên quan của user trong PostgreSQL (tài khoản, `wardrobe_items`, lịch sử liên quan) và gọi Cloudinary API (`cloudinary.uploader.destroy`) để xóa các ảnh trang phục đã upload của user đó.
  2. **Frontend (`apps/mobile-client`):**
     - Trong `auth_service.dart` (dòng 638): bỏ `catch (_) {}` nuốt lỗi; chỉ xóa token/SharedPreferences và điều hướng về màn hình đăng nhập khi server trả về thành công, nếu thất bại phải hiển thị thông báo lỗi rõ ràng để người dùng biết hoặc gửi yêu cầu hỗ trợ.

### 1.3. Cập nhật nội dung Chính sách bảo mật trong App

- **Vấn đề hiện tại:** `_showPrivacyPolicyModal` trong `apps/mobile-client/lib/features/profile/screens/app_settings_screen.dart` (dòng 1429–1482) mới có 4 mục ngắn, thiếu thông tin bắt buộc theo Luật 91/2025/QH15 và Điều 5 Nghị định 356/2025/NĐ-CP.
- **Phương án cập nhật nội dung (`app_settings_screen.dart`):**
  - Bổ sung **phân loại dữ liệu**: dữ liệu cơ bản (họ tên, email, ngày sinh, giới tính) và dữ liệu/hành vi nhạy cảm (nếu có thu thập dữ liệu sử dụng).
  - Liệt kê **danh sách các bên thứ ba** tiếp nhận/xử lý dữ liệu và địa điểm máy chủ ở nước ngoài:
    - Render (lưu trữ và vận hành Backend API — Singapore)
    - Supabase (cơ sở dữ liệu PostgreSQL — `ap-southeast-1`, Singapore)
    - Cloudinary (lưu trữ & xử lý tách nền ảnh trang phục)
    - Google Gemini API (phân tích ảnh quần áo & AI Stylist)
    - Google OAuth / Facebook Login (nếu người dùng chọn đăng nhập nhanh)
    - Gmail SMTP (gửi mã OTP xác thực)
  - Nêu đầy đủ **quyền của chủ thể dữ liệu** (Điều 4 khoản 1 Luật 91/2025): quyền được biết, đồng ý/rút đồng ý, xem, chỉnh sửa, xóa, hạn chế xử lý, phản đối và khiếu nại.
  - Nêu rõ **kênh liên hệ** (`privacy@wearsy.app`) và **cam kết thời hạn xử lý** (Điều 5 NĐ 356/2025): phản hồi tiếp nhận trong **2 ngày làm việc**; xem/chỉnh sửa trong **10 ngày** (15 ngày nếu qua bên thứ ba); rút đồng ý/hạn chế trong **15 ngày** (20 ngày nếu qua bên thứ ba); xóa dữ liệu trong **20 ngày** (30 ngày nếu qua bên thứ ba).

### 1.4. Chuẩn bị hồ sơ chuyển dữ liệu xuyên biên giới (Thủ tục pháp lý)

- **Vấn đề hiện tại:** Dữ liệu người dùng Việt Nam được lưu/xử lý trên hạ tầng nước ngoài (Render, Supabase, Cloudinary, Google Gemini). Nghĩa vụ tại khoản 2 Điều 20 Luật 91/2025 không thuộc diện miễn trừ của khoản 3 Điều 38.
- **Phương án thực hiện:**
  1. Kiểm tra với luật sư xem mô hình vận hành hiện tại có rơi vào trường hợp miễn trừ tại khoản 6 Điều 20 Luật 91/2025 hay không.
  2. Nếu không được miễn: lập **Hồ sơ đánh giá tác động chuyển dữ liệu cá nhân ra nước ngoài** theo **Mẫu 09** (Điều 18 Nghị định 356/2025/NĐ-CP) và nộp Bộ Công an trong vòng **60 ngày** kể từ lần chuyển dữ liệu đầu tiên, kèm văn bản ràng buộc/DPA với các nhà cung cấp dịch vụ nước ngoài.

---

## 2. Nhóm 🟡 Nên cải thiện (Ưu tiên trung bình)

### 2.1. Siết bảo mật kết nối & quyền truy cập Mobile

- **File:** `apps/mobile-client/android/app/src/main/AndroidManifest.xml` (dòng 11).
- **Phương án:**
  - Chuyển `android:usesCleartextTraffic="true"` thành `"false"` cho bản build release (vì API chính thức trên Render sử dụng HTTPS).
  - Đảm bảo quyền `RECORD_AUDIO` chỉ được yêu cầu ngay tại thời điểm người dùng nhấn nút micro trong `ai_stylist_chat_screen.dart`, kèm giải thích ngắn gọn.
  - Nếu triển khai build iOS, bổ sung đầy đủ mô tả mục đích vào `Info.plist` (`NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`, `NSMicrophoneUsageDescription`).

### 2.2. Bổ sung thông báo minh bạch khi tương tác với AI

- **File:** `apps/mobile-client/lib/features/outfits/screens/ai_stylist_chat_screen.dart` (dòng 60) và các màn hình phân tích ảnh AI.
- **Phương án:**
  - Hiển thị thêm 1 dòng lưu ý ngắn gọn ở đầu cuộc trò chuyện AI Stylist: *"Nội dung tin nhắn và hình ảnh của bạn được xử lý qua hệ thống AI của bên thứ ba (Google Gemini) để gợi ý trang phục. Vui lòng không gửi thông tin cá nhân nhạy cảm."*
  - Nếu ứng dụng có tính năng xuất/chia sẻ ảnh do AI tạo hoặc chỉnh sửa ra bên ngoài, gắn nhãn/chú thích nhận biết nội dung do AI tạo theo Điều 11 Luật 134/2025/QH15 và Điều 18 Nghị định 142/2026/NĐ-CP.

### 2.3. Quy trình ứng phó sự cố & tài liệu nội bộ

- **Phương án:**
  - Chuẩn bị sẵn quy trình nội bộ thông báo vi phạm/rò rỉ dữ liệu cá nhân cho cơ quan chuyên trách trong vòng **72 giờ** theo **Mẫu 08** (Điều 23 khoản 1 Luật 91/2025).
  - Xác định quy mô chủ thể vận hành (hộ kinh doanh, doanh nghiệp siêu nhỏ, hay startup) để áp dụng đúng diện miễn trừ/hoãn 5 năm đối với DPIA (Điều 21) và nhân sự bảo vệ dữ liệu (Điều 33) theo Điều 38 Luật 91/2025.

---

## 3. Lộ trình thực hiện đề xuất

| Giai đoạn | Hạng mục | Thành phần liên quan |
|---|---|---|
| **Bước 1 (Code Backend)** | Thêm `DELETE /v1/users/profile` (xóa DB + Cloudinary) và lưu `consentAcceptedAt` khi đăng ký | `users.controller.ts`, `users.service.ts`, `user.entity.ts`, `auth.service.ts` |
| **Bước 2 (Code Mobile)** | Thêm checkbox đồng ý khi đăng ký/SSO; cập nhật `auth_service.dart` xử lý lỗi xóa tài khoản; cập nhật nội dung `_showPrivacyPolicyModal`; thêm ghi chú AI & tắt `usesCleartextTraffic` bản release | `register_screen.dart`, `auth_service.dart`, `app_settings_screen.dart`, `ai_stylist_chat_screen.dart`, `AndroidManifest.xml` |
| **Bước 3 (Pháp lý trước khi public)** | Rà soát Chính sách bảo mật với luật sư; chuẩn bị hồ sơ chuyển dữ liệu xuyên biên giới (Mẫu 09) và quy trình 72h (Mẫu 08) | Tài liệu vận hành & pháp lý |
