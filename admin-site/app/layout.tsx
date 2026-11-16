import type { Metadata } from "next";
import "./globals.css";
import "./theme.css";
import "./catalog.css";
import "./newsroom.css";

export const metadata: Metadata = {
  title: "Göktürk Yönetim · Yayın Masası",
  description: "Göktürk Dergisi özel yayın ve mobil uygulama yönetimi.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{__html:"(()=>{let saved;try{saved=localStorage.getItem('gokturk_admin_theme')}catch{}document.documentElement.dataset.theme=saved==='dark'||(saved!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'})()"}}/></head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
