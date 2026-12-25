# Hướng dẫn Cài đặt & Test trên Máy ảo Android (Android Studio Emulator)

Tài liệu này lưu lại thông tin môi trường máy ảo Android đang dùng để build, cài đặt và test nhanh ứng dụng `apps/mobile-client`.

## 1. Thông tin Máy ảo & Android SDK (Local Windows)

| Thành phần | Giá trị |
| :--- | :--- |
| **ADB Path** | `C:\Users\vothi\AppData\Local\Android\Sdk\platform-tools\adb.exe` |
| **Emulator Path** | `C:\Users\vothi\AppData\Local\Android\Sdk\emulator\emulator.exe` |
| **Flutter Path** | `C:\src\flutter\bin\flutter.bat` |
| **AVD chính (đang dùng)** | `Pixel_8` (Android 14 / API 34, ABI `x86_64`) |
| **AVD dự phòng** | `Pixel_4` |
| **Device ID mặc định** | `emulator-5556` (model `sdk_gphone64_x86_64`) |
| **Application ID (Package)** | `app.wearsy.mobile` |
| **APK mới nhất** | `releases/apk/wearsy-latest.apk` |

> **Lưu ý:** Nếu `adb` báo lỗi `cannot connect to daemon` trong môi trường sandbox, cần chạy `adb` và `flutter` bên ngoài sandbox (`BypassSandbox: true`) để mở port `tcp:5037`.

---

## 2. Cài đặt & Chạy nhanh

### Cách 1: Dùng script tự động
```powershell
# Cài lại APK mới nhất đã build (wearsy-latest.apk) và mở app
.\infrastructure\scripts\install-emulator.ps1

# Hoặc build lại APK debug rồi cài và mở app
.\infrastructure\scripts\install-emulator.ps1 -Build
```

### Cách 2: Chạy lệnh thủ công
```powershell
$adb = "C:\Users\vothi\AppData\Local\Android\Sdk\platform-tools\adb.exe"

# 1. Kiểm tra thiết bị đang kết nối
& $adb devices -l

# 2. (Nếu chưa mở máy ảo) Khởi động AVD Pixel_8
Start-Process "C:\Users\vothi\AppData\Local\Android\Sdk\emulator\emulator.exe" -ArgumentList "-avd Pixel_8"

# 3. Cài đặt APK mới nhất (giữ dữ liệu / cho phép downgrade nếu cần)
& $adb -s emulator-5556 install -r -d "releases\apk\wearsy-latest.apk"

# 4. Mở ứng dụng WEARSY
& $adb -s emulator-5556 shell monkey -p app.wearsy.mobile -c android.intent.category.LAUNCHER 1
```
