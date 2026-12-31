import type { Metadata, Viewport } from "next";
import { Baloo_2, Be_Vietnam_Pro } from "next/font/google";
import { Toaster } from "sonner";
import { SakuraDefs } from "@/components/sakura";
import { SHOP_NAME } from "@/lib/config";
import "./globals.css";

const heading = Baloo_2({ variable: "--font-heading", subsets: ["latin", "vietnamese"] });

const body = Be_Vietnam_Pro({
  variable: "--font-body",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: SHOP_NAME, template: `%s | ${SHOP_NAME}` },
  description: "Đặt bánh, sữa cho các bạn trong công ty",
  appleWebApp: { capable: true, title: SHOP_NAME },
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#ffeaf0", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${heading.variable} ${body.variable} antialiased`}>
      <body className="min-h-dvh">
        <SakuraDefs />
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              fontFamily: "var(--font-sans)",
              fontSize: "0.8125rem",
              color: "var(--color-ink)",
              borderColor: "var(--color-line)",
              borderRadius: "1rem",
            },
          }}
        />
      </body>
    </html>
  );
}
