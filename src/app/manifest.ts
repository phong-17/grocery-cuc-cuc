import type { MetadataRoute } from "next";
import { SHOP_NAME } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SHOP_NAME,
    short_name: SHOP_NAME,
    description: "Đặt bánh, sữa cho các bạn trong công ty",
    start_url: "/",
    display: "standalone",
    background_color: "#fff7f9",
    theme_color: "#ffeaf0",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
