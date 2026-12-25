# Quy tắc dự án WEARSY (.agent/rules.md)

## 1. Quy tắc App Mobile & Phiên bản APK
- **Tên file APK bắt buộc:** Mọi file APK tạo ra cho ứng dụng mobile WEARSY (`apps/mobile-client`) **bắt buộc phải đặt tên là `WEARSY.apk`** (hoặc `WEARSY-<abi>-release.apk` nếu tách ABI, hoặc `wearsy-beta-X.Y.Z.apk` / `wearsy-latest.apk` trong `releases/apk/`). Không gửi hoặc bàn giao file với tên mặc định `app-release.apk`.
  - Cấu hình tự động đã được thiết lập trong `apps/mobile-client/android/app/build.gradle.kts` để mỗi lần chạy `flutter build apk` đều xuất ra `build/app/outputs/flutter-apk/WEARSY.apk`.
- **Quy tắc đánh số phiên bản APK (`VERSIONING_GUIDE.md`):**
  - Trước mỗi lần tạo file APK mới, **bắt buộc** tăng version theo chuẩn trong `VERSIONING_GUIDE.md` (`+0.0.1` cho `versionName` và `+1` cho `buildNumber`) ở cả `apps/mobile-client/pubspec.yaml` và `apps/mobile-client/lib/core/constants/app_version.dart`.
  - Build và lưu trữ lịch sử rollback qua `.\build_and_archive_apk.ps1 -Mode release` vào `releases/apk/` (tuyệt đối không xóa các bản APK cũ).

---

## 2. Asset Placement (Tùy chỉnh theo cấu trúc WEARSY / `AGENTS.md`)

Giữ nguyên cấu trúc thư mục gốc theo `AGENTS.md`, không tạo thêm thư mục gốc mới ngoài các thư mục đã quy định (`apps/`, `packages/`, `infrastructure/`, `docs/`, `releases/`, `.agent/`, `.github/`):

- **Tài liệu & báo cáo:** `docs/` (theo phân nhóm chủ đề bên dưới)
- **Hình ảnh, font chữ, tài nguyên mobile:** `apps/mobile-client/assets/`
- **Dữ liệu / SQL schema / dump:** `infrastructure/scripts/` hoặc `docs/02-ky-thuat/`
- **Script tự động hóa (build, migrate):** `infrastructure/scripts/` (hoặc script build gốc `build_and_archive_apk.*`)
- **File APK phát hành & rollback:** `releases/apk/` (được ignore trong `.gitignore`, chỉ giữ `.gitkeep`)
- **File tạm / download / build output:** `tmp/`, `downloads/`, `dist/`, `build/`, `coverage/`, `*.log` (đều được khai báo trong `.gitignore`)

### Nguyên tắc cốt lõi
- Không tự ý di chuyển hoặc tạo lại source code, cấu hình, tài liệu, asset hay build artifact sang vị trí khác nếu cấu trúc dự án không yêu cầu.
- Giữ nguyên các file cấu hình gốc tại root (`package.json`, `render.yaml`, `AGENTS.md`, `VERSIONING_GUIDE.md`, `.gitignore`, `build_and_archive_apk.*`).
- Không chuyển đổi file source code sang Markdown chỉ để AI đọc; AI phải đọc trực tiếp file gốc.
- Hỏi xác nhận trước khi tạo file chưa rõ vị trí hoặc trước khi xóa/di chuyển file đang tồn tại.

---

## 3. Documentation Placement

Tài liệu mới của dự án đặt trong `docs/`, ưu tiên phân loại theo các thư mục đánh số:

```text
docs/
├── README.md          # Mục lục liên kết tới toàn bộ tài liệu trong docs/
├── 01-tong-quan/      # Tổng quan & tầm nhìn dự án
├── 02-ky-thuat/       # API, database, kiến trúc, bảo mật
├── 03-san-pham/       # PRD, đặc tả tính năng, user stories
├── 04-van-hanh/       # Deploy, CI/CD, runbook, backup
├── 05-mau/            # Template, checklist, hướng dẫn dịch thuật
├── 06-design/         # UI/UX, theme, design system, sơ đồ
└── 99-ghi-chu/        # Ghi chú làm việc, tài khoản demo, meeting notes
```

### Quy tắc đặt tên & tra cứu tài liệu
- Tên file mới dùng `kebab-case.md` (ví dụ: `kebab-case.md`).
- Nếu tài liệu gắn với một sự kiện/sự cố cụ thể theo thời gian, thêm ngày ở đầu tên file: `YYYY-MM-DD-ten-tai-lieu.md` (ví dụ: `2026-12-16-incident-ci-fail.md`).
- Không dùng tên chung chung như `note.md`, `untitled.md` cho tài liệu độc lập.
- Mọi tài liệu mới tạo ra **phải** thêm link vào `docs/README.md`.
- Trước khi tạo mới hoặc tìm tài liệu: kiểm tra `docs/README.md` và các thư mục trong `docs/` trước khi tìm ở root. Không để lại file ghi chú tạm trong `docs/`.

---

## 4. Môi trường Android Emulator & Cài đặt nhanh
- **ADB:** `C:\Users\vothi\AppData\Local\Android\Sdk\platform-tools\adb.exe` (không nằm trong `PATH` mặc định; cần chạy ngoài sandbox để kết nối `tcp:5037`).
- **Emulator:** `C:\Users\vothi\AppData\Local\Android\Sdk\emulator\emulator.exe` (AVD chính: `Pixel_8` - Android 14 / API 34 / `x86_64`; dự phòng: `Pixel_4`).
- **Device ID mặc định:** `emulator-5556` | **Package ID:** `app.wearsy.mobile`
- **Cài đặt & mở nhanh:** Dùng `.\infrastructure\scripts\install-emulator.ps1` (hoặc thêm `-Build` để build lại APK debug trước khi cài). Chi tiết xem tại `docs/04-van-hanh/android-emulator-guide.md`.
