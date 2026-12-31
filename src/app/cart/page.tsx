"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/data/catalog";
import { useCart } from "@/components/CartProvider";

export default function CartPage() {
  const { lines, mode, checkoutUrl, subtotal, currencyCode, updateItem, removeItem } =
    useCart();

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="font-brand text-4xl text-volsa-navy">Cart</h1>
      {lines.length === 0 ? (
        <div className="mt-8 rounded-[28px] border border-volsa-line bg-white p-8">
          <p className="text-volsa-ink/80">Your cart is empty.</p>
          <Link
            href="/shop"
            className="mt-5 inline-flex h-12 items-center rounded-full bg-volsa-blue px-6 text-sm font-semibold text-white"
          >
            Shop the patches
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {lines.map((line) => (
            <article
              key={line.id}
              className="flex flex-col gap-4 rounded-[28px] border border-volsa-line bg-white p-4 sm:flex-row sm:items-center"
            >
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-volsa-mist">
                <Image
                  src={line.image}
                  alt={line.title}
                  width={96}
                  height={96}
                  className="h-20 w-auto object-contain"
                />
              </div>
              <div className="flex-1">
                <h2 className="font-brand text-xl text-volsa-navy">{line.title}</h2>
                <p className="text-sm text-volsa-ink/70">{line.variantTitle}</p>
                <p className="mt-1 text-sm">
                  {formatPrice(line.price, line.currencyCode, line.placeholder)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label className="sr-only" htmlFor={`qty-${line.id}`}>
                  Quantity
                </label>
                <input
                  id={`qty-${line.id}`}
                  type="number"
                  min={1}
                  value={line.quantity}
                  onChange={(event) =>
                    void updateItem(line.id, Number(event.target.value) || 1)
                  }
                  className="h-10 w-16 rounded-full border border-volsa-line px-3 text-center"
                />
                <button
                  type="button"
                  onClick={() => void removeItem(line.id)}
                  className="text-sm font-medium text-volsa-blue"
                >
                  Remove
                </button>
              </div>
            </article>
          ))}

          <div className="rounded-[28px] border border-volsa-line bg-white p-6">
            <div className="flex items-center justify-between">
              <p className="font-brand text-xl text-volsa-navy">Subtotal</p>
              <p>{formatPrice(subtotal, currencyCode, mode === "local")}</p>
            </div>
            {mode === "shopify" && checkoutUrl ? (
              <a
                href={checkoutUrl}
                className="mt-5 inline-flex h-12 items-center rounded-full bg-volsa-blue px-6 text-sm font-semibold text-white"
              >
                Checkout
              </a>
            ) : (
              <p className="mt-4 text-sm leading-6 text-volsa-ink/75">
                Checkout opens on Shopify once the store is connected. This cart is
                using local placeholder data for now.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
