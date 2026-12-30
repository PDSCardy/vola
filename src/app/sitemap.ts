import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/shopify";
import { getSiteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const products = await getProducts();
  const routes = ["", "/shop", "/about", "/faq", "/contact", "/cart", "/privacy", "/terms"];

  return [
    ...routes.map((route) => ({
      url: `${siteUrl}${route}`,
    })),
    ...products.map((product) => ({
      url: `${siteUrl}/shop/${product.handle}`,
    })),
  ];
}
