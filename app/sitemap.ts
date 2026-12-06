import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/shop", "/redeem", "/business", "/login", "/register"];
  return routes.map((route) => ({
    url: `https://gogift.cash${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/shop" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
