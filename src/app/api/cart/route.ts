import { NextResponse } from "next/server";
import {
  addCartLines,
  createCart,
  getCart,
  isShopifyConfigured,
} from "@/lib/shopify";
import { toCartState } from "@/lib/shopify/cart-state";

export async function GET(request: Request) {
  if (!isShopifyConfigured()) {
    return NextResponse.json({ error: "Shopify is not configured." }, { status: 400 });
  }

  const cartId = new URL(request.url).searchParams.get("cartId");
  if (!cartId) {
    return NextResponse.json({ error: "Missing cartId." }, { status: 400 });
  }

  const cart = await getCart(cartId);
  if (!cart) {
    return NextResponse.json({ error: "Cart not found." }, { status: 404 });
  }

  return NextResponse.json(toCartState(cart));
}

export async function POST(request: Request) {
  if (!isShopifyConfigured()) {
    return NextResponse.json({ error: "Shopify is not configured." }, { status: 400 });
  }

  const body = (await request.json()) as {
    cartId?: string | null;
    merchandiseId?: string;
    quantity?: number;
  };

  if (!body.merchandiseId) {
    return NextResponse.json({ error: "Missing merchandiseId." }, { status: 400 });
  }

  const quantity = body.quantity && body.quantity > 0 ? body.quantity : 1;
  const cart = body.cartId
    ? await addCartLines(body.cartId, body.merchandiseId, quantity)
    : await createCart(body.merchandiseId, quantity);

  return NextResponse.json(toCartState(cart));
}
