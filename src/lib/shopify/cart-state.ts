import type { ShopifyCart } from "./types";

export function toCartState(cart: ShopifyCart) {
  return {
    mode: "shopify" as const,
    cartId: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    subtotal: cart.cost.subtotalAmount.amount,
    currencyCode: cart.cost.subtotalAmount.currencyCode,
    lines: cart.lines.nodes.map((line) => ({
      id: line.id,
      merchandiseId: line.merchandise.id,
      handle: line.merchandise.product.handle,
      title: line.merchandise.product.title,
      variantTitle: line.merchandise.title,
      quantity: line.quantity,
      image:
        line.merchandise.product.featuredImage?.url || "/images/box-hero-cutout.png",
      price: line.merchandise.price.amount,
      currencyCode: line.merchandise.price.currencyCode,
      placeholder: false,
    })),
  };
}
