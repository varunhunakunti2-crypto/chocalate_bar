import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Burst! — Small-batch energy bars",
  description: "Artisanal small-batch fruit & cacao energy bars dipped in 70% dark chocolate.",
  openGraph: {
    title: "Burst! — Small-batch energy bars",
    description: "Artisanal small-batch fruit & cacao energy bars dipped in 70% dark chocolate.",
    type: "website",
  },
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
