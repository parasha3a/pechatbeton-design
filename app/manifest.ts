import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ПечатБетон — печатный бетон под ключ",
    short_name: "ПечатБетон",
    description: "Печатный бетон под камень, плитку и дерево. Москва и МО, Россия, СНГ.",
    start_url: "/",
    display: "standalone",
    background_color: "#141613",
    theme_color: "#141613",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
