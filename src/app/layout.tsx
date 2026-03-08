import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "キャッチコピー生成ツール",
  description: "AIが3段階の思考プロセスで、エモーショナルなキャッチコピーを30案自動生成します",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-background antialiased">
        {children}
      </body>
    </html>
  );
}
