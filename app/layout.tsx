import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "快速去背景",
  description: "上传图片，自动去除背景",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}