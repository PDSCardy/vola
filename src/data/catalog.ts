export type CatalogImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type CatalogVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: {
    amount: string;
    currencyCode: string;
  };
};

export type CatalogProduct = {
  id: string;
  handle: string;
  title: string;
  description: string;
  featuredImage: CatalogImage;
  images: CatalogImage[];
  price: {
    amount: string;
    currencyCode: string;
    placeholder: boolean;
  };
  variants: CatalogVariant[];
};

/**
 * Local placeholder catalog used when Shopify env vars are missing.
 * Edit copy, images, and placeholder prices here.
 */
export const placeholderProducts: CatalogProduct[] = [
  {
    id: "placeholder-volsa-eye-masks",
    handle: "volsa-eye-masks",
    title: "Volsa Eye Masks",
    description:
      "A box of under-eye patches for the mornings after late nights. Six pairs, fragrance free, and easy to keep in a bag or on a desk.",
    featuredImage: {
      src: "/images/box-hero-cutout.png",
      alt: "Volsa Eye Masks box",
      width: 527,
      height: 809,
    },
    images: [
      {
        src: "/images/box-hero-cutout.png",
        alt: "Volsa Eye Masks box",
        width: 527,
        height: 809,
      },
      {
        src: "/images/patches-pair.png",
        alt: "A pair of Volsa under-eye patches",
        width: 766,
        height: 636,
      },
      {
        src: "/images/patches-asym.png",
        alt: "Volsa under-eye patches stacked together",
        width: 1024,
        height: 1024,
      },
      {
        src: "/images/patches-crossed.png",
        alt: "Volsa under-eye patches crossed",
        width: 1024,
        height: 1024,
      },
    ],
    price: {
      amount: "00.00",
      currencyCode: "USD",
      placeholder: true,
    },
    variants: [
      {
        id: "placeholder-volsa-eye-masks-default",
        title: "6 pairs",
        availableForSale: true,
        price: {
          amount: "00.00",
          currencyCode: "USD",
        },
      },
    ],
  },
];

export function getPlaceholderProduct(handle: string) {
  return placeholderProducts.find((product) => product.handle === handle) ?? null;
}

export function formatPrice(
  amount: string,
  currencyCode: string,
  placeholder = false,
) {
  if (placeholder) {
    return "$00.00 placeholder";
  }

  const value = Number(amount);
  if (Number.isNaN(value)) {
    return `${amount} ${currencyCode}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
  }).format(value);
}
