# 🚀 HỆ THỐNG CI/CD PIPELINE & QUALITY GATE DỰ ÁN WEARSY

> **Dự án:** WEARSY - Smart Wardrobe & AI Fashion Assistant  
> **Chủ trì Kỹ thuật & CI/CD:** Võ Thế Dân  
> **Mã dự án:** EXE101 - FA26  
> **Nền tảng CI/CD:** GitHub Actions & GitHub Container Registry (GHCR)  
> **Phiên bản:** v1.0.0  

---

## 1. Tổng quan Kiến trúc Pipeline

Dự án WEARSY được cấu trúc theo dạng Monorepo chuẩn gồm 2 thành phần chính:
- **Backend Service:** NestJS 10, TypeScript 5, TypeORM, PostgreSQL 13+.
- **Mobile Client:** Flutter 3.24.x, Dart 3.x, Clean Architecture & Provider.

Hệ thống CI/CD được thiết kế tuân thủ nghiêm ngặt **Enterprise DevOps Lifecycle**:

```mermaid
flowchart TD
    subgraph BranchingStrategy ["1. Branch / Gate Policy"]
        Dev["feature/*"] -->|Tạo Pull Request| PR["Pull Request"]
        PR -->|Trigger Tự Động| CI["CI Pipeline (Quality Gate)"]
        CI -->|All 7 Steps PASS| Gate["🛡️ PR Gate PASS"]
        Gate -->|Code Review Approval| Merge["Merge -> main"]
    end

    subgraph CIPipeline ["2. CI — Continuous Integration"]
        direction TB
        C1["1. Install Dependencies"] --> C2["2. Check Format"]
        C2 --> C3["3. Run Lint"]
        C3 --> C4["4. Run Typecheck"]
        C4 --> C5["5. Run Unit Tests"]
        C5 --> C6["6. Run Integration Tests"]
        C6 --> C7["7. Build Project"]
        C7 --> Gate
    end

    subgraph CDPipeline ["3. CD — Continuous Deployment"]
        direction TB
        Merge --> CD1["Build Artifact / Docker Image (Immutable Tag)"]
        CD1 --> CD2["Push Artifact / Image to Registry (GHCR)"]
        CD2 --> CD3["Deploy to Staging"]
        CD3 --> CD4["Health Check / Smoke Test (Staging)"]
        CD4 -->|PASS| CD5["Deploy to Production (Zero Rebuild)"]
        CD4 -->|FAIL| CDFail["CI/CD Fail & Chặn Production"]
        CD5 --> CD6["Post-deployment Health Check (Production)"]
        CD6 -->|PASS| CDPass["🎉 Production Live"]
        CD6 -->|FAIL| CDRollback["🔄 Rollback Strategy (Khôi phục bản stable)"]
    end
```

---

## 2. Bảng tổng hợp Công nghệ, Build System & Commands

| Hạng mục | Backend (NestJS / TypeScript) | Mobile (Flutter / Dart) |
| :--- | :--- | :--- |
| **Package Manager** | `npm` (Node.js 20.x, `package-lock.json`) | `flutter pub` (`pubspec.lock`) |
| **Framework / Build System** | NestJS CLI (`@nestjs/cli`), TypeScript (`tsc`) | Flutter SDK 3.24.3, Gradle / Android SDK |
| **1. Install Dependencies** | `npm ci` | `flutter pub get` |
| **2. Check Format** | `npm run format:check` (`prettier --check`) | `dart format --output=none --set-exit-if-changed lib test` |
| **3. Run Lint** | `npm run lint` (`eslint`) | `flutter analyze --no-fatal-infos` |
| **4. Run Typecheck** | `npm run typecheck` (`tsc --noEmit`) | `dart analyze --fatal-warnings lib test` |
| **5. Run Unit Tests** | `npm test -- --coverage` (`jest`) | `flutter test test/auth_validation_test.dart test/smart_fit_test.dart --coverage` |
| **6. Run Integration Tests**| `npm run test:e2e` (`jest-e2e` & `/health`) | `flutter test test/widget_test.dart` |
| **7. Build Project** | `npm run build` (`nest build` -> `dist/`) | `flutter build apk --debug --no-tree-shake-icons` |

---

## 3. Chi tiết CI — Continuous Integration (PR Gate)

File cấu hình: [`.github/workflows/ci.yml`](file:///d:/FPTDocuments/FA26/EXE101/Project%20WEARSY/.github/workflows/ci.yml)

### 3.1. Thứ tự 7 bước bắt buộc
Pipeline chạy tự động khi tạo mới hoặc cập nhật bất kỳ Pull Request nào vào nhánh `main` hoặc `develop`:
1. **Install dependencies**: Cài đặt gói thư viện chính xác từ lockfile (`npm ci` / `flutter pub get`).
2. **Check format**: Kiểm tra quy chuẩn trình bày code mà không tự ý ghi đè (`prettier --check` / `dart format`).
3. **Run lint**: Phân tích tĩnh code để phát hiện lỗi cú pháp, anti-patterns (`eslint` / `flutter analyze`).
4. **Run typecheck**: Kiểm tra tính toàn vẹn kiểu dữ liệu (`tsc --noEmit` / `dart analyze`).
5. **Run unit tests**: Kiểm tra logic nghiệp vụ từng hàm, service (bảo đảm độ phủ test).
6. **Run integration tests**: Kiểm tra luồng tương tác giữa các thành phần (`test:e2e` kiểm tra API endpoint và sức khỏe hệ thống; `widget_test` kiểm tra giao diện).
7. **Build project**: Biên dịch toàn bộ project ra artifact cuối (`dist/` cho Backend, APK cho Mobile).

### 3.2. Yêu cầu & Cơ chế PR Gate
- **Strict Failure**: Bất kỳ bước nào trong 7 bước trên bị lỗi, toàn bộ CI Job sẽ thất bại ngay lập tức.
- **Required Check / PR Gate**: Job `pull-request-gate` tổng hợp kết quả của cả `backend-ci` và `mobile-ci`. Nếu có bất kỳ lỗi nào, Gate sẽ trả về mã lỗi `exit 1` và khóa tính năng Merge trên Pull Request.
- **Không Bypass**: Nghiêm cấm gộp nhánh trực tiếp mà không thông qua CI Gate.

---

## 4. Chi tiết CD — Continuous Deployment

File cấu hình: [`.github/workflows/cd.yml`](file:///d:/FPTDocuments/FA26/EXE101/Project%20WEARSY/.github/workflows/cd.yml)

### 4.1. Quy trình CD chuẩn khi Merge vào `main`
```
Merge → main
    ↓
Build artifact / Docker image (Immutable Tag: sha-<commit_sha>)
    ↓
Push artifact / image to registry (ghcr.io)
    ↓
Deploy to Staging
    ↓
Health Check / Smoke Test (Staging)
    ↓
PASS
    ↓
Deploy to Production (Triển khai chính image đã pass Staging - Không build lại)
    ↓
Post-deployment Health Check (Production)
    ↓
[Nếu thất bại] → Kích hoạt Rollback Strategy (Khôi phục image prod-stable)
```

### 4.2. Các tiêu chuẩn CD Enterprise đạt được
1. **Zero Rebuild (Ưu tiên deploy chính artifact đã kiểm tra)**:
   - Image backend được build một lần duy nhất tại job `build-and-push` với định danh bất biến `ghcr.io/<owner>/wearsy/backend:sha-<commit_sha>`.
   - Cả môi trường Staging và Production đều triển khai cùng một container image tag này, loại trừ tuyệt đối sự sai lệch môi trường (configuration drift).
2. **Thứ tự tuần tự nghiêm ngặt (Staging trước Production)**:
   - Job `deploy-production` có `needs: [build-and-push, deploy-staging]`.
   - Production chỉ chạy khi Staging deploy và smoke test đạt 100% `success`.
3. **Health Check & Smoke Test**:
   - Sử dụng endpoint `/api/v1/health` để kiểm tra độ sẵn sàng của ứng dụng sau triển khai.
   - Cơ chế Polling Retry: 5 lần thử với khoảng cách 10 giây/lần.
4. **Chiến lược Rollback tự động (Rollback Strategy)**:
   - Trước khi triển khai, image `prod-stable` hiện tại được lưu bằng tag bất biến `rollback-<run_id>-<attempt>`.
   - Job `production-rollback` khôi phục cả `prod-stable` và `prod-latest`, gọi webhook triển khai lại nếu có cấu hình, rồi kiểm tra health check.
   - Có thể kích hoạt rollback thủ công từ workflow `WEARSY CD System` bằng `manual_rollback=true` và tag image bất biến cần khôi phục (`sha-*` hoặc `rollback-*`). Job lưu image hiện tại để phục hồi nếu webhook thất bại.
5. **Chiến lược Database Migration an toàn (Safe Migration Strategy)**:
   - Script runner: [`infrastructure/scripts/migrate.js`](../../infrastructure/scripts/migrate.js).
   - Sử dụng cơ chế Transaction (`BEGIN ... COMMIT`) an toàn: nếu có lỗi bất ngờ, tự động kích hoạt `ROLLBACK` để bảo toàn dữ liệu.
   - Hỗ trợ chế độ `--dry-run` để kiểm tra schema trong CI trước khi áp dụng vào cơ sở dữ liệu thật.
6. **Bảo mật Secrets**:
   - Hoàn toàn không lưu mật khẩu hay API Key trong mã nguồn.
   - Tách biệt Secrets theo GitHub Environments: `staging` và `production`.

---

## 5. Branch & Gate Policy

### 5.1. Mô hình phân nhánh
```
feature/*  --->  Pull Request  --->  CI Required Checks  --->  Code Review  --->  Merge main  --->  CD Pipeline
```

### 5.2. Chính sách bảo vệ nhánh `main` (Branch Protection Rules)
Cấu hình thủ công trên GitHub Repository (**Settings** -> **Branches** -> **Add branch protection rule**):
- **Branch name pattern:** `main`
- ✅ **Require a pull request before merging**: Bắt buộc tạo PR, không cho phép `git push` trực tiếp.
- ✅ **Require approvals**: Yêu cầu tối thiểu 1 code review approval từ thành viên phụ trách.
- ✅ **Require status checks to pass before merging**:
  - Tích chọn: `🛡️ Pull Request Gate (All Checks Must Pass)`
  - Tích chọn: `Backend CI (Install, Format, Lint, Typecheck, Unit, E2E, Build)`
  - Tích chọn: `Mobile CI (Install, Format, Lint, Typecheck, Unit, Integration, Build)`
- ✅ **Require branches to be up to date before merging**: Đảm bảo PR được rebase/merge code mới nhất của `main`.
- ✅ **Do not allow bypassing the above settings**: Áp dụng quy tắc cho cả quản trị viên (Admin).

---

## 6. Hướng dẫn chạy & kiểm thử CI/CD

### 6.1. Kiểm thử cục bộ (Local Development)

Trước khi commit và tạo Pull Request, lập trình viên chạy chuỗi lệnh sau:

#### A. Kiểm tra Backend (NestJS)
```bash
cd wearsy-backend

# 1. Cài đặt dependencies
npm ci

# 2. Kiểm tra format
npm run format:check
# (Nếu cần tự format: npm run format)

# 3. Kiểm tra lint
npm run lint

# 4. Kiểm tra typecheck
npm run typecheck

# 5. Chạy unit tests
npm test

# 6. Chạy integration tests (bao gồm /health test)
npm run test:e2e

# 7. Build dự án
npm run build

# Kiểm tra migration an toàn ở chế độ dry-run
npm run db:migrate:dry
```

#### B. Kiểm tra Mobile (Flutter)
```bash
cd wearsy_mobile

# 1. Cài đặt dependencies
flutter pub get

# 2. Kiểm tra format
dart format --output=none --set-exit-if-changed lib test

# 3. Kiểm tra lint
flutter analyze --no-fatal-infos

# 4. Kiểm tra typecheck
dart analyze --fatal-warnings lib test

# 5. Chạy unit tests
flutter test test/auth_validation_test.dart test/smart_fit_test.dart

# 6. Chạy integration / widget tests
flutter test test/widget_test.dart

# 7. Build dự án kiểm tra (Smoke check)
flutter build apk --debug --no-tree-shake-icons
```

---

## 7. Cấu hình GitHub Secrets & Environments (Hướng dẫn thủ công)

Do các thiết lập này thuộc về quyền quản trị của Repository và Cloud Provider, Quản trị viên dự án thực hiện cấu hình tại giao diện GitHub:

### 7.1. Cấu hình Environments (Settings -> Environments)
Tạo 2 môi trường:
1. `staging`
2. `production` (Khuyến nghị bật: **Required reviewers** trước khi deploy)

### 7.2. Cấu hình Repository Secrets (Settings -> Secrets and variables -> Actions)

| Tên Secret | Mô tả | Môi trường |
| :--- | :--- | :---: |
| `GEMINI_API_KEY` | Khóa API Google Gemini AI cho AI Outfit Engine | All |
| `STAGING_DEPLOY_WEBHOOK_URL` | Webhook URL kích hoạt reload container Staging (Render, Railway, Portainer, v.v.) | Staging |
| `STAGING_API_URL` | Domain API Staging để chạy Smoke Test (VD: `https://staging-api.wearsy.app`) | Staging |
| `STAGING_DB_HOST` | Địa chỉ PostgreSQL Staging (dùng cho Safe Migration) | Staging |
| `STAGING_DB_PORT` | Cổng PostgreSQL Staging (Supabase Session Pooler thường dùng `5432`) | Staging |
| `STAGING_DB_USERNAME` | Tên đăng nhập DB Staging | Staging |
| `STAGING_DB_PASSWORD` | Mật khẩu DB Staging | Staging |
| `STAGING_DB_DATABASE` | Tên Database Staging | Staging |
| `PRODUCTION_DEPLOY_WEBHOOK_URL`| Webhook URL triển khai Production; cần ở Repository secrets để rollback tự động dùng được | Repository |
| `PRODUCTION_API_URL` | Domain API Production cho Post-deployment và rollback health check | Repository |
| `ANDROID_KEYSTORE_BASE64` | Keystore Android release đã mã hóa Base64, dùng để ký APK | Repository |
| `ANDROID_KEYSTORE_PASSWORD` | Mật khẩu keystore Android release | Repository |
| `ANDROID_KEY_ALIAS` | Alias của khóa ký Android release | Repository |
| `ANDROID_KEY_PASSWORD` | Mật khẩu khóa ký Android release | Repository |
| `PROD_DB_HOST` | Địa chỉ PostgreSQL Production | Production |
| `PROD_DB_PORT` | Cổng PostgreSQL Production (Supabase Session Pooler thường dùng `5432`) | Production |
| `PROD_DB_USERNAME` | Tên đăng nhập DB Production | Production |
| `PROD_DB_PASSWORD` | Mật khẩu DB Production | Production |
| `PROD_DB_DATABASE` | Tên Database Production | Production |
| `ROLLBACK_WEBHOOK_URL` | Webhook kích hoạt rollback khẩn cấp; cần ở Repository secrets để rollback tự động dùng được | Repository |

> [!NOTE]
> Migration hỗ trợ `--dry-run` và bật SSL cho các kết nối PostgreSQL từ xa. Với Supabase, dùng connection details của **Session Pooler** cho Render và migration runner; giữ host, username, password và database riêng giữa staging và production. Webhook triển khai có thể không cấu hình, nhưng health check vẫn phải đạt. Các Android signing secrets là bắt buộc cho job build CD.

### 7.3. Ký APK Android release
- Tạo đủ 4 Android signing secrets ở **Repository secrets** (không chỉ Environment secrets), vì job build không gắn với GitHub Environment.
- Tạo Base64 một dòng từ keystore `.jks` trên Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\secure\wearsy-release.jks")) | Set-Clipboard`, sau đó dán trực tiếp vào `ANDROID_KEYSTORE_BASE64`.
- Giữ keystore và mật khẩu ở nơi an toàn; không commit keystore hoặc Base64 vào repository. Dùng cùng một khóa ký cho các bản phát hành tiếp theo để người dùng có thể cập nhật ứng dụng.
- Workflow từ chối build release nếu thiếu signing credentials và xác minh chữ ký của từng APK trước khi upload artifact. Build debug cục bộ không cần các secrets này.
