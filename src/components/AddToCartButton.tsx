"use client";

import { useState } from "react";
import type { CatalogProduct } from "@/data/catalog";
import { useCart } from "./CartProvider";

export function AddToCartButton({ product }: { product: CatalogProduct }) {
  const { addItem } = useCart();
  const [status, setStatus] = useState<"idle" | "adding" | "added">("idle");
  const variant = product.variants[0];

  async function onClick() {
    if (!variant) return;
    setStatus("adding");
    try {
      await addItem({
        merchandiseId: variant.id,
        handle: product.handle,
        title: product.title,
        variantTitle: variant.title,
        image: product.featuredImage.src,
        price: variant.price.amount,
        currencyCode: variant.price.currencyCode,
        placeholder: product.price.placeholder,
      });
      setStatus("added");
      window.setTimeout(() => setStatus("idle"), 1600);
    } catch {
      setStatus("idle");
    }
  }

  return (
    <button
      type="button"
      onClick={() => void onClick()}
      disabled={!variant?.availableForSale || status === "adding"}
      className="inline-flex h-12 items-center justify-center rounded-full bg-volsa-blue px-6 text-sm font-semibold text-white transition hover:bg-[#3266c2] disabled:opacity-60"
    >
      {status === "added" ? "Added" : status === "adding" ? "Adding..." : "Add to cart"}
    </button>
  );
}
