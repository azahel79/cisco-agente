import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cisco Support Agent",
  description: "Agente de soporte para diagnostico de redes Cisco"
};

const themeScript = `
(function () {
  try {
    var stored = localStorage.getItem("cisco-agent-theme");
    var prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    var theme = stored || (prefersLight ? "light" : "dark");
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
  } catch (error) {
    document.documentElement.classList.add("dark");
  }
})();
`;

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className="dark" lang="es" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}

