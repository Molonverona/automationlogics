import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "AutomationLogics — Explorer Protocolli Building & Industrial",
  description:
    "Tool grafico interattivo per imparare e confrontare Modbus RTU/TCP, BACnet MS/TP & IP, KNX TP/IP, DALI-2, M-Bus, LoRa, LoRaWAN, MQTT, OPC UA, PROFIBUS, PROFINET, EtherCAT, IO-Link, EtherNet/IP e CANopen.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="it"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
      data-theme="dark"
      suppressHydrationWarning
    >
      <body className="antialiased overflow-x-hidden">{children}</body>
    </html>
  );
}
