import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { formatPrice } from "@/data/catalog";
import { getProduct, getProducts } from "@/lib/shopify";

type ProductPageProps = {
  params: Promise<{ handle: string }>;
};

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ handle: product.handle }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) {
    return { title: "Product" };
  }

  return {
    title: product.title,
    description: product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { handle } = await params;
  const product = await getProduct(handle);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
      <div className="grid gap-4">
        <div className="flex min-h-[420px] items-center justify-center rounded-[32px] bg-white shadow-[0_18px_50px_rgba(61,116,213,0.08)]">
          <Image
            src={product.featuredImage.src}
            alt={product.featuredImage.alt}
            width={product.featuredImage.width}
            height={product.featuredImage.height}
            className="h-[380px] w-auto object-contain"
            priority
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {product.images.slice(0, 3).map((image) => (
            <div
              key={image.src}
              className="flex aspect-square items-center justify-center rounded-3xl bg-volsa-mist"
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                className="h-[78%] w-auto object-contain"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="lg:pt-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-volsa-blue">
          Volsa
        </p>
        <h1 className="mt-3 font-brand text-4xl text-volsa-navy">{product.title}</h1>
        <p className="mt-3 text-lg text-volsa-ink">
          {formatPrice(
            product.price.amount,
            product.price.currencyCode,
            product.price.placeholder,
          )}
        </p>
        {product.price.placeholder ? (
          <p className="mt-2 text-sm text-volsa-ink/70">
            Placeholder price. Live pricing appears when Shopify is connected.
          </p>
        ) : null}
        <p className="mt-6 max-w-lg text-base leading-7 text-volsa-ink/80">
          {product.description}
        </p>
        <div className="mt-8">
          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  );
}
