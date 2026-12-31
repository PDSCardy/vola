import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-volsa-line bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Image
            src="/images/volsa-logo-header.png"
            alt="Volsa"
            width={148}
            height={54}
            className="h-9 w-auto"
          />
          <p className="mt-4 max-w-sm text-sm leading-6 text-volsa-ink/80">
            Under-eye patches for a fresher start. Clean, easy, and ready when you are.
          </p>
        </div>
        <div>
          <p className="font-brand text-sm font-semibold text-volsa-navy">Explore</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-volsa-ink/80">
            <Link href="/shop">Shop</Link>
            <Link href="/about">About</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
        <div>
          <p className="font-brand text-sm font-semibold text-volsa-navy">Legal</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-volsa-ink/80">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-volsa-line px-4 py-4 text-center text-xs text-volsa-ink/60">
        © 2026 Volsa. All rights reserved.
      </div>
    </footer>
  );
}
