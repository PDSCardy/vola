import { NextResponse } from "next/server";
import {
  isShopifyConfigured,
  removeCartLines,
  updateCartLines,
} from "@/lib/shopify";
import { toCartState } from "@/lib/shopify/cart-state";

export async function PATCH(request: Request) {
  if (!isShopifyConfigured()) {
    return NextResponse.json({ error: "Shopify is not configured." }, { status: 400 });
  }

  const body = (await request.json()) as {
    cartId?: string;
    lineId?: string;
    quantity?: number;
  };

  if (!body.cartId || !body.lineId || typeof body.quantity !== "number") {
    return NextResponse.json({ error: "Missing cart line details." }, { status: 400 });
  }

  const cart =
    body.quantity <= 0
      ? await removeCartLines(body.cartId, body.lineId)
      : await updateCartLines(body.cartId, body.lineId, body.quantity);

  return NextResponse.json(toCartState(cart));
}

export async function DELETE(request: Request) {
  if (!isShopifyConfigured()) {
    return NextResponse.json({ error: "Shopify is not configured." }, { status: 400 });
  }

  const body = (await request.json()) as {
    cartId?: string;
    lineId?: string;
  };

  if (!body.cartId || !body.lineId) {
    return NextResponse.json({ error: "Missing cart line details." }, { status: 400 });
  }

  const cart = await removeCartLines(body.cartId, body.lineId);
  return NextResponse.json(toCartState(cart));
}
