import "@fontsource-variable/plus-jakarta-sans";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BalanceU | Radar Kapasitas & Kesejahteraan Mahasiswa",
  description:
    "Platform manajemen kapasitas mingguan, prioritas krisis, templat negosiasi, simulasi finansial vs tidur, dan dukungan kampus untuk mahasiswa.",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('balanceu-theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}else if(window.matchMedia('(prefers-color-scheme: dark)').matches){document.documentElement.setAttribute('data-theme','dark');}else{document.documentElement.setAttribute('data-theme','light');}}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-theme="light" suppressHydrationWarning className="h-full">
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
