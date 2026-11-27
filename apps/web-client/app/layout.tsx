import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://wearsy.app"),
  title: "WEARSY - Smart Wardrobe & Trợ Lý Thời Trang AI Cho Người Việt",
  description:
    "Nền tảng số hóa tủ đồ thông minh và trợ lý thời trang AI thế hệ mới. Gợi ý outfit chuẩn vóc dáng người Việt với Gemini 2.5 Vision, đồng bộ đa nền tảng Web & Mobile App.",
  keywords: [
    "Wearsy",
    "AI Stylist",
    "Smart Wardrobe",
    "Tủ đồ thông minh",
    "Phối đồ AI",
    "Thời trang bền vững",
    "EXE101",
    "FPT University",
  ],
  authors: [{ name: "WEARSY Team • EXE101 FA26" }],
  icons: {
    icon: "/assets/images/logo_icon_transparent.png",
    apple: "/assets/images/logo_icon.png",
  },
  openGraph: {
    title: "WEARSY - Omnichannel AI Fashion Tech Platform",
    description: "Định hình phong cách với trí tuệ nhân tạo. Đồng bộ đa kênh Web & Mobile App.",
    url: "https://wearsy.app",
    siteName: "WEARSY",
    images: [
      {
        url: "/assets/images/logo.png",
        width: 1200,
        height: 630,
        alt: "WEARSY Fashion Tech",
      },
    ],
    locale: "vi_VN",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#18181B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Montserrat:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#0D0D10] text-neutral-100 font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
