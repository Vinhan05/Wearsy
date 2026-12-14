# Quy tắc dự án WEARSY (.agent/rules.md)

1. **Tên file APK bắt buộc:** Mọi file APK tạo ra cho ứng dụng mobile WEARSY (`apps/mobile-client`) **bắt buộc phải đặt tên là `WEARSY.apk`** (hoặc `WEARSY-<abi>-release.apk` nếu tách ABI, hoặc `wearsy-beta-X.Y.Z.apk` / `wearsy-latest.apk` trong `releases/apk/`). Không gửi hoặc bàn giao file với tên mặc định `app-release.apk`.
   - Cấu hình tự động đã được thiết lập trong `apps/mobile-client/android/app/build.gradle.kts` để mỗi lần chạy `flutter build apk` đều xuất ra `build/app/outputs/flutter-apk/WEARSY.apk`.

2. **Quy tắc đánh số phiên bản APK (`VERSIONING_GUIDE.md`):**
   - Trước mỗi lần tạo file APK mới, **bắt buộc** tăng version theo chuẩn trong `VERSIONING_GUIDE.md` (`+0.0.1` cho `versionName` và `+1` cho `buildNumber`) ở cả:
     - `apps/mobile-client/pubspec.yaml` (`version: X.Y.Z+N`)
     - `apps/mobile-client/lib/core/constants/app_version.dart` (`versionName`, `buildNumber`, `releaseDate`)
   - Build và lưu trữ lịch sử rollback qua `.\build_and_archive_apk.ps1 -Mode release` vào `releases/apk/` (tuyệt đối không xóa các bản APK cũ).
