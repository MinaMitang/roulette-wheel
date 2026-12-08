import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const holidayDisplay = localFont({
  src: "./fonts/baloo-2-latin.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-holiday-display",
});

const holidayBody = localFont({
  src: "./fonts/nunito-latin.woff2",
  weight: "400 900",
  display: "swap",
  variable: "--font-holiday-body",
});

export const metadata: Metadata = {
  title: "Spin the Wheel",
  description: "A customizable draw wheel for names, numbers, and words.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${holidayDisplay.variable} ${holidayBody.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
