import Image from "next/image";
import Link from "next/link";
import { formatPrice, type CatalogProduct } from "@/data/catalog";

export function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <Link
      href={`/shop/${product.handle}`}
      className="group overflow-hidden rounded-[28px] border border-volsa-line bg-white shadow-[0_18px_50px_rgba(61,116,213,0.08)] transition hover:-translate-y-0.5"
    >
      <div className="relative flex aspect-[4/5] items-center justify-center bg-volsa-mist">
        <Image
          src={product.featuredImage.src}
          alt={product.featuredImage.alt}
          width={product.featuredImage.width}
          height={product.featuredImage.height}
          className="h-[82%] w-auto object-contain transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="px-5 py-5">
        <h3 className="font-brand text-xl text-volsa-navy">{product.title}</h3>
        <p className="mt-1 text-sm text-volsa-ink/70">
          {formatPrice(
            product.price.amount,
            product.price.currencyCode,
            product.price.placeholder,
          )}
        </p>
      </div>
    </Link>
  );
}
