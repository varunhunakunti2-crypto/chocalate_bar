import type { Metadata } from "next";
import Script from "next/script";
import { TruckPreloader } from "@/components/ui/truck-preloader";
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
      <body>
        <Script id="domain-guard" strategy="beforeInteractive">
          {`
            var ok = ['yourdomain.com', 'www.yourdomain.com', 'localhost', '127.0.0.1'];
            if (ok.indexOf(location.hostname) === -1) {
              document.documentElement.innerHTML = 'This copy is not allowed.';
            }
          `}
        </Script>
        <TruckPreloader />
        {children}
      </body>
    </html>
  );
}
