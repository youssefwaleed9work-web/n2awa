import type { MetadataRoute } from "next";

// Icons: app/favicon.ico + app/icon.png (32px) carry the «ن» of the wordmark, since the whole word is unreadable at tab size;
// app/apple-icon.png (180px) and the two below carry the full mark. display "browser": this is a shop, not an installed app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "نقاوة — تمور مختارة", short_name: "نقاوة", lang: "ar", dir: "rtl",
    start_url: "/", display: "browser", background_color: "#1F3B2D", theme_color: "#1F3B2D",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
