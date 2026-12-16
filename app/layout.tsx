import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Burst! — Small-batch fruit ice",
  description: "Artisanal small-batch fruit ice bars dipped in 70% dark chocolate.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
