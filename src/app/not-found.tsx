import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
      <h1 className="font-brand text-4xl text-volsa-navy">Page not found</h1>
      <p className="mt-4 text-volsa-ink/75">That page is not here. Head back to the shop.</p>
      <Link
        href="/shop"
        className="mt-6 inline-flex h-12 items-center rounded-full bg-volsa-blue px-6 text-sm font-semibold text-white"
      >
        Shop Volsa
      </Link>
    </div>
  );
}
