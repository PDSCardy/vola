import type { Metadata } from "next";
import { ProductCard } from "@/components/ProductCard";
import { getProducts, isShopifyConfigured } from "@/lib/shopify";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop Volsa under-eye patches.",
};

export default async function ShopPage() {
  const products = await getProducts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-volsa-blue">
        Shop
      </p>
      <h1 className="mt-3 font-brand text-4xl text-volsa-navy">The patches</h1>
      <p className="mt-3 max-w-xl text-base leading-7 text-volsa-ink/75">
        A short ritual in a clean box. {isShopifyConfigured()
          ? "Live products from the Volsa store."
          : "Placeholder catalog until Shopify is connected."}
      </p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
