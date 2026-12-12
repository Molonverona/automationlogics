import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "AutomationLogics by BacsHelp — Protocol Explorer | Giuliano Molon",
  description:
    "Tool grafico interattivo dell'ecosistema BacsHelp (www.bacshelp.com), ideato da Giuliano Molon, per comprendere e confrontare Modbus RTU/TCP, BACnet MS/TP & IP, KNX TP/IP, DALI-2, M-Bus, LoRa, LoRaWAN, MQTT, OPC UA, PROFIBUS, PROFINET, EtherCAT, IO-Link, EtherNet/IP e CANopen.",
  authors: [
    {
      name: "Giuliano Molon",
      url: "https://www.bacshelp.com/about-me.php",
    },
  ],
  creator: "Giuliano Molon",
  publisher: "BacsHelp — Engineering Platform",
  openGraph: {
    title: "AutomationLogics by BacsHelp — Giuliano Molon",
    description:
      "Simulatore grafico interattivo dei 18 protocolli di Building & Industrial Automation — BacsHelp Engineering Platform.",
    url: "https://automationlogics.vercel.app",
    siteName: "BacsHelp — Engineering Platform",
    locale: "it_IT",
    type: "website",
    images: [
      {
        url: "https://www.bacshelp.com/assets/img/bacshelp_og_banner.jpg",
        width: 1200,
        height: 630,
        alt: "BacsHelp — Precision Engineering & Building Automation Intelligence — Giuliano Molon",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
  ],
};

// Runs before first paint: applies saved theme or system preference (no flash).
const themeInitScript = `(function(){try{var t=localStorage.getItem("al_theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}var r=document.documentElement;r.setAttribute("data-theme",t);if(t==="dark"){r.classList.add("dark");}else{r.classList.remove("dark");}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="it"
      className={`${plusJakarta.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased overflow-x-hidden">{children}</body>
    </html>
  );
}
