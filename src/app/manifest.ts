// Lets people install SenTaku from the browser ("Add to home screen").

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SenTaku",
    short_name: "SenTaku",
    start_url: "/",
    display: "standalone",
    background_color: "#050807",
    theme_color: "#00B484",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
