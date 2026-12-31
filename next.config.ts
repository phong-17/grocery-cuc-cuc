import { existsSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// Đặt ảnh QR chuyển khoản vào public/qr.png (hoặc .jpg, .jpeg, .webp, .svg) rồi build lại.
const qrFile = ["qr.png", "qr.jpg", "qr.jpeg", "qr.webp", "qr.svg"].find((name) =>
  existsSync(path.join(process.cwd(), "public", name)),
);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        // Không cho trang khác nhúng app vào khung để lừa bấm.
        {
          key: "Content-Security-Policy",
          value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
        },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ],
  env: {
    PAYMENT_QR_SRC: qrFile ? `/${qrFile}` : "",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
