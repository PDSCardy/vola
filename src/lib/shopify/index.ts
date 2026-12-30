import {
  type CatalogProduct,
  getPlaceholderProduct,
  placeholderProducts,
} from "@/data/catalog";
import { isShopifyConfigured, shopifyFetch } from "./client";
import {
  CART_CREATE_MUTATION,
  CART_LINES_ADD_MUTATION,
  CART_LINES_REMOVE_MUTATION,
  CART_LINES_UPDATE_MUTATION,
  CART_QUERY,
  PRODUCT_BY_HANDLE_QUERY,
  PRODUCTS_QUERY,
} from "./queries";
import type { ShopifyCart, ShopifyImage } from "./types";

export { isShopifyConfigured };

type ShopifyProductNode = {
  id: string;
  handle: string;
  title: string;
  description: string;
  featuredImage: ShopifyImage | null;
  images?: { nodes: ShopifyImage[] };
  priceRange: {
    minVariantPrice: { amount: string; currencyCode: string };
  };
  variants: {
    nodes: {
      id: string;
      title: string;
      availableForSale: boolean;
      price: { amount: string; currencyCode: string };
    }[];
  };
};

function mapImage(image: ShopifyImage | null, fallbackAlt: string) {
  if (!image) {
    return {
      src: "/images/box-hero-cutout.png",
      alt: fallbackAlt,
      width: 692,
      height: 1000,
    };
  }

  return {
    src: image.url,
    alt: image.altText || fallbackAlt,
    width: image.width || 1200,
    height: image.height || 1200,
  };
}

function mapProduct(node: ShopifyProductNode): CatalogProduct {
  const featuredImage = mapImage(node.featuredImage, node.title);
  const gallery = node.images?.nodes?.length
    ? node.images.nodes.map((image) => mapImage(image, node.title))
    : [featuredImage];

  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description,
    featuredImage,
    images: gallery,
    price: {
      amount: node.priceRange.minVariantPrice.amount,
      currencyCode: node.priceRange.minVariantPrice.currencyCode,
      placeholder: false,
    },
    variants: node.variants.nodes.map((variant) => ({
      id: variant.id,
      title: variant.title,
      availableForSale: variant.availableForSale,
      price: variant.price,
    })),
  };
}

export async function getProducts(): Promise<CatalogProduct[]> {
  if (!isShopifyConfigured()) {
    return placeholderProducts;
  }

  const data = await shopifyFetch<{ products: { nodes: ShopifyProductNode[] } }>({
    query: PRODUCTS_QUERY,
    variables: { first: 24 },
  });

  return data.products.nodes.map(mapProduct);
}

export async function getProduct(handle: string): Promise<CatalogProduct | null> {
  if (!isShopifyConfigured()) {
    return getPlaceholderProduct(handle);
  }

  const data = await shopifyFetch<{ product: ShopifyProductNode | null }>({
    query: PRODUCT_BY_HANDLE_QUERY,
    variables: { handle },
  });

  return data.product ? mapProduct(data.product) : null;
}

function assertCart(cart: ShopifyCart | null, errors?: { message: string }[]) {
  if (errors?.length) {
    throw new Error(errors.map((error) => error.message).join("; "));
  }
  if (!cart) {
    throw new Error("Shopify did not return a cart.");
  }
  return cart;
}

export async function getCart(cartId: string) {
  const data = await shopifyFetch<{ cart: ShopifyCart | null }>({
    query: CART_QUERY,
    variables: { id: cartId },
    cache: "no-store",
  });
  return data.cart;
}

export async function createCart(merchandiseId: string, quantity: number) {
  const data = await shopifyFetch<{
    cartCreate: { cart: ShopifyCart | null; userErrors: { message: string }[] };
  }>({
    query: CART_CREATE_MUTATION,
    variables: {
      input: {
        lines: [{ merchandiseId, quantity }],
      },
    },
    cache: "no-store",
  });

  return assertCart(data.cartCreate.cart, data.cartCreate.userErrors);
}

export async function addCartLines(
  cartId: string,
  merchandiseId: string,
  quantity: number,
) {
  const data = await shopifyFetch<{
    cartLinesAdd: { cart: ShopifyCart | null; userErrors: { message: string }[] };
  }>({
    query: CART_LINES_ADD_MUTATION,
    variables: {
      cartId,
      lines: [{ merchandiseId, quantity }],
    },
    cache: "no-store",
  });

  return assertCart(data.cartLinesAdd.cart, data.cartLinesAdd.userErrors);
}

export async function updateCartLines(
  cartId: string,
  lineId: string,
  quantity: number,
) {
  const data = await shopifyFetch<{
    cartLinesUpdate: { cart: ShopifyCart | null; userErrors: { message: string }[] };
  }>({
    query: CART_LINES_UPDATE_MUTATION,
    variables: {
      cartId,
      lines: [{ id: lineId, quantity }],
    },
    cache: "no-store",
  });

  return assertCart(data.cartLinesUpdate.cart, data.cartLinesUpdate.userErrors);
}

export async function removeCartLines(cartId: string, lineId: string) {
  const data = await shopifyFetch<{
    cartLinesRemove: { cart: ShopifyCart | null; userErrors: { message: string }[] };
  }>({
    query: CART_LINES_REMOVE_MUTATION,
    variables: {
      cartId,
      lineIds: [lineId],
    },
    cache: "no-store",
  });

  return assertCart(data.cartLinesRemove.cart, data.cartLinesRemove.userErrors);
}
