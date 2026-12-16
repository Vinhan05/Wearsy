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

---

## 4. Bản cập nhật kế hoạch khắc phục — 16/12/2026

> Kết quả dưới đây dựa trên rà soát mã nguồn và đối chiếu văn bản công khai tính đến 16/12/2026. Đây không phải kết luận pháp lý độc lập; trước khi public, cần luật sư hoặc tư vấn pháp lý xác nhận phạm vi áp dụng, miễn trừ và mẫu hồ sơ bắt buộc.

### 4.1. Tình trạng thực thi hiện tại

| Hạng mục | Trạng thái | Nhận xét |
|---|---|---|
| Đồng ý đăng ký bằng mật khẩu | Đã thêm | App kiểm tra checkbox bắt buộc; backend kiểm tra `consentAccepted === true` và lưu thời điểm, phiên bản consent. |
| Đồng ý đăng nhập SSO | Đang hoàn thiện | Google/Facebook hiển thị dialog consent bắt buộc trước khi gọi nhà cung cấp; backend vẫn kiểm tra `consentAccepted === true`. Cần kiểm thử thiết bị thực tế. |
| Xóa tài khoản server | Đã thêm | Endpoint JWT, transaction xóa DB và xóa ảnh Cloudinary đã được triển khai. Cần kiểm thử end-to-end. |
| Chính sách bảo mật | Đang hoàn thiện | Modal đã bổ sung dữ liệu, bên thứ ba, quyền chủ thể và thời hạn phản hồi; consent đăng ký và SSO đã có liên kết/ngăn xem chính sách. Cần API quản lý yêu cầu chủ thể dữ liệu. |
| Cảnh báo AI Gemini | Đã thêm | AI Stylist hiển thị thông báo nội dung/hình ảnh được xử lý qua Google Gemini. |
| Cleartext traffic Android | Đã thêm | `usesCleartextTraffic=false`; cần kiểm tra build trên môi trường production và môi trường local. |

### 4.2. Nguyên tắc ưu tiên trước khi public

1. **Không suy đoán consent:** không tự động gửi `consentAccepted=true` cho luồng Google/Facebook nếu người dùng chưa chủ động xác nhận.
2. **Không nuốt lỗi:** mọi yêu cầu xử lý dữ liệu cá nhân phải trả kết quả rõ ràng hoặc yêu cầu hỗ trợ.
3. **Chỉ thu thập mục đích cần thiết:** đồng ý phân tích hành vi phải tách riêng và không bắt buộc.
4. **Cho phép rút đồng ý:** consent không chỉ lưu khi đăng ký mà còn phải quản lý được sau đăng nhập.
5. **Đối chiếu pháp lý bằng văn bản chính thức:** không dùng kết quả rà soát tự động làm thay tư vấn luật sư.

### 4.3. Kế hoạch khắc phục chi tiết

#### P0 — Chặn phát hành nếu chưa hoàn thành

| Công việc | Phạm vi | Tiêu chí hoàn thành |
|---|---|---|
| Hoàn thiện consent SSO | Mobile + Backend | Google/Facebook lần đầu hiển thị checkbox consent bắt buộc và tùy chọn analytics; không gửi consent khi người dùng chưa chọn. |
| Thêm liên kết Chính sách | `register_screen.dart`, `app_settings_screen.dart` | Nội dung consent có liên kết mở được Chính sách bảo mật và consent có phiên bản hiển thị rõ. |
| Kiểm thử xóa tài khoản | Mobile + Backend + Database + Cloudinary | Tài khoản, profile, wardrobe, outfit, lịch sử shopping và ảnh liên quan bị xóa hoặc không truy xuất được; người dùng chỉ được điều hướng sau khi server xác nhận thành công. |
| Xác định nghĩa vụ chuyển dữ liệu ra nước ngoài | Pháp lý + Backend | Danh sách thực tế dữ liệu, nhà cung cấp, quốc gia máy chủ và luồng chuyển dữ liệu được xác nhận; kết luận có/không thuộc hồ sơ bắt buộc được ghi bằng văn bản. |
| Chuẩn bị hồ sơ Mẫu 09/DPA | Pháp lý | Hồ sơ đánh giá tác động chuyển dữ liệu ra nước ngoài, danh mục nhà cung cấp và DPA được ký hoặc có quyết định pháp lý tương ứng nếu bắt buộc. |
| Chuẩn bị quy trình rò rỉ Mẫu 08 | Vận hành | Quy trình phát hiện, đánh giá, ghi nhận, thông báo nội bộ và cơ quan chuyên trách trong 72 giờ được phân công trách nhiệm. |

#### P1 — Hoàn thành trước public hoặc ngay sau beta có kiểm soát

| Công việc | Phạm vi | Tiêu chí hoàn thành |
|---|---|---|
| API quản lý consent | Backend | Có thể truy vấn, rút consent analytics và ghi nhận timestamp/phiên bản consent mới. |
| Quyền rút đồng ý/hạn chế/xóa | Mobile + Backend | Người dùng có thể gửi yêu cầu, theo dõi trạng thái, nhận kết quả và được hướng dẫn kênh hỗ trợ. |
| Quản lý yêu cầu chủ thể dữ liệu | Backend + vận hành | Có ticket ID, thời gian tiếp nhận, deadline nội bộ và nhật ký kết quả xem/chỉnh sửa/xóa/rút consent. |
| Quy trình lưu trữ/xóa dữ liệu | Backend | Danh mục dữ liệu, thời hạn lưu trữ, dữ liệu cần giữ theo nghĩa vụ pháp lý và quy trình xóa không còn liên kết được tài liệu hóa. |
| Xin quyền micro khi cần | Android/iOS | Micro chỉ xin quyền khi người dùng nhấn nút; có lý do ngắn gọn; iOS bổ sung mô tả phù hợp vào `Info.plist`. |
| Gắn nhãn nội dung AI | Mobile | Ảnh/nội dung do AI tạo hoặc chỉnh sửa có nhãn nhận biết nếu tính năng export/share áp dụng quy định. |
| Tách riêng backend và mobile production | Hạ tầng | API production dùng HTTPS; môi trường local không ảnh hưởng build release. |

#### P2 — Tăng cường sau beta

| Công việc | Phạm vi | Tiêu chí hoàn thành |
|---|---|---|
| DPIA/nhân sự bảo vệ dữ liệu | Pháp lý + vận hành | Xác định quy mô startup, chủ thể xử lý và thời điểm cần đánh giá tác động/cần nhân sự bảo vệ dữ liệu. |
| Audit log xử lý dữ liệu | Backend | Ghi lịch sử xử lý consent, yêu cầu chủ thể dữ liệu và xóa tài khoản theo quyền truy cập tối thiểu. |
| Kiểm tra kiểm toán định kỳ | Kỹ thuật + pháp lý | Có lịch rà soát thay đổi nhà cung cấp, dữ liệu thu thập, chính sách consent và bảo mật. |

### 4.4. Kế hoạch theo mốc

| Mốc | Hạng mục bắt buộc | Cổng nghiệm thu |
|---|---|---|
| **T1 — Trước soft launch** | Consent SSO, liên kết policy, xóa tài khoản end-to-end, HTTPS production | Test pass + không còn fallback nuốt lỗi liên quan consent/xóa tài khoản |
| **T2 — Trước public launch** | DPA/hồ sơ chuyển dữ liệu, quy trình 72 giờ, quy trình yêu cầu chủ thể dữ liệu | Luật sư xác nhận và quy trình vận hành đã phân công |
| **T3 — Sau public** | DPIA nhân sự nếu áp dụng, audit log, kiểm tra định kỳ | Biên bản rà soát và danh mục rủi ro còn mở |

### 4.5. Đối chiếu trạng thái mã nguồn

- Thêm hoặc cập nhật consent tại [auth.dto.ts](../../apps/api-server/src/dto/auth.dto.ts), [auth.service.ts](../../apps/api-server/src/services/auth.service.ts), [user.entity.ts](../../apps/api-server/src/models/user.entity.ts) và [register_screen.dart](../../apps/mobile-client/lib/features/auth/screens/register_screen.dart).
- Xóa tài khoản tại [users.controller.ts](../../apps/api-server/src/controllers/users.controller.ts), [users.service.ts](../../apps/api-server/src/services/users.service.ts), [cloudinary.service.ts](../../apps/api-server/src/services/cloudinary.service.ts) và [auth_service.dart](../../apps/mobile-client/lib/features/auth/services/auth_service.dart).
- Chính sách tại [app_settings_screen.dart](../../apps/mobile-client/lib/features/profile/screens/app_settings_screen.dart).
- Minh bạch AI tại [ai_stylist_chat_screen.dart](../../apps/mobile-client/lib/features/outfits/screens/ai_stylist_chat_screen.dart).
- Cấu hình kết nối Android tại [AndroidManifest.xml](../../apps/mobile-client/android/app/src/main/AndroidManifest.xml).

### 4.6. Các điểm bắt buộc luật sư xác nhận

- Tình trạng áp dụng chính xác của Luật 91/2025/QH15, Nghị định 356/2025/NĐ-CP, Luật 134/2025/QH15 và Nghị định 142/2026/NĐ-CP tại thời điểm launch.
- WEARSY có thuộc đối tượng, quy mô và trường hợp miễn trừ nào theo Luật 91/2025/QH15 hay không.
- Dữ liệu nào là dữ liệu cá nhân cơ bản, dữ liệu nhạy cảm, dữ liệu trẻ em hoặc dữ liệu hành vi cần consent riêng.
- Dữ liệu ra nước ngoài có thuộc nghĩa vụ đánh giá/thông báo/nộp hồ sơ hay không.
- Quy trình thông báo vi phạm/rò rỉ 72 giờ, mẫu hồ sơ và kênh nhận thông báo.
- Tính chất hệ thống AI Stylist có phải danh mục AI rủi ro cao hay yêu cầu đánh giá/đăng ký/thẩm định chuyên biệt hay không.
- Điều kiện gắn nhãn hoặc cảnh báo với ảnh/nội dung do AI tạo, chỉnh sửa hoặc khuyến nghị.
