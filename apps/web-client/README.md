# WEARSY Web Client (Next.js 14+ Omnichannel Fashion Tech)

Ứng dụng Web chính thức của hệ sinh thái **WEARSY**, phục vụ giai đoạn phát triển sản phẩm hoàn chỉnh, gọi vốn và thương mại hóa (**EXE101 - FA26 - FPT University**).

---

## 🛠️ Stack Công Nghệ Triển Khai (Chuẩn Giai Đoạn 2)

| Thành phần | Công nghệ | Mục đích |
| :--- | :--- | :--- |
| **Framework** | **Next.js 14+ (App Router)** | SSR/SSG, Server Components, SEO tối ưu cho nền tảng thời trang |
| **Ngôn ngữ** | **TypeScript 5.x** | Type safety đồng bộ với Backend NestJS |
| **Styling** | **Tailwind CSS + shadcn/ui** | Design System độc quyền: *Wearsy Minimalist Studio* (Obsidian & Gold) |
| **State Management** | **Zustand** | Quản lý trạng thái tủ đồ số (`useWardrobeStore`) và AI Stylist (`useStylistStore`) |
| **Image Optimization** | **Next.js `<Image />`** | Tự động nén ảnh WebP/AVIF, lazy-loading ảnh tủ đồ và model runway |
| **Animation** | **Framer Motion** | Hiệu ứng quét laser AI, chuyển cảnh mượt mà, micro-interactions |
| **Backend Sync** | **Render Cloud REST API** | Kết nối trực tiếp: `https://wearsy-wd0c.onrender.com/v1` (dùng chung với Mobile App) |

*(Lưu ý: Đã lược bỏ thành phần 2D PixiJS Canvas theo đúng yêu cầu tinh gọn).*

---

## 📁 Cấu Trúc Thư Mục `apps/web-client`

```text
apps/web-client/
├── app/
│   ├── layout.tsx             # Root layout (Google Fonts Outfit, Montserrat, Inter)
│   ├── page.tsx               # Trang chủ Showcase Omnichannel
│   ├── globals.css            # Tailwind directives, CSS variables, luxury tokens
│   ├── wardrobe/
│   │   └── page.tsx           # Tủ đồ kỹ thuật số (Digital Wardrobe Sync)
│   └── stylist/
│       └── page.tsx           # Trợ lý AI Stylist Studio trực tuyến
├── components/
│   ├── home/                  # Các section trang chủ (Hero, Features, AI Lab, Download)
│   ├── layout/                # Navbar (Live Render Status), Footer
│   └── ui/                    # Thư viện shadcn/ui (Button, Card, Badge)
├── lib/
│   ├── api-client.ts          # Client gọi Render Cloud Backend API
│   ├── utils.ts               # Helper cn() cho Tailwind
│   └── store/                 # Zustand stores (Wardrobe, Stylist)
├── public/
│   └── assets/images/         # Tài nguyên hình ảnh chất lượng cao
├── next.config.mjs            # Cấu hình Next.js (Cloudinary & Unsplash domains)
├── tailwind.config.ts         # Cấu hình bảng màu Obsidian `#18181B` & Gold `#C5A869`
└── tsconfig.json              # TypeScript alias path `@/*`
```

---

## 🚀 Hướng Dẫn Chạy & Phát Triển

### 1. Cài đặt Dependencies (chạy 1 lần)
```bash
cd "apps/web-client"
npm install
```

### 2. Chạy Môi Trường Development
```bash
npm run dev
```
Truy cập: `http://localhost:3001` trên trình duyệt.

### 3. Build Production
```bash
npm run build
npm run start
```
Web client sẵn sàng 100% để deploy trực tiếp lên **Vercel** chỉ bằng 1 cú click từ GitHub Repository!

---
© 2026 WEARSY Team • EXE101 FA26 - FPT University.

