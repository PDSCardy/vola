"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { navLinks } from "@/data/content";
import { useCart } from "./CartProvider";

export function Header() {
  const { totalQuantity } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-vola-line/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:h-20 sm:px-6">
        <Link href="/" className="flex items-center gap-2" aria-label="Vola home">
          <Image
            src="/images/vola-logo-header.png"
            alt="Vola"
            width={148}
            height={54}
            className="h-8 w-auto sm:h-9"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-vola-ink md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-vola-blue"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="relative inline-flex h-10 items-center rounded-full border border-vola-line bg-white px-4 text-sm font-medium text-vola-navy transition hover:border-vola-sky"
          >
            Cart
            <span className="ml-2 inline-flex min-w-5 items-center justify-center rounded-full bg-vola-blue px-1.5 text-xs text-white">
              {totalQuantity}
            </span>
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-vola-line md:hidden"
            aria-expanded={open}
            aria-label="Toggle menu"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">Menu</span>
            <span className="flex flex-col gap-1.5">
              <span className="block h-0.5 w-4 bg-vola-navy" />
              <span className="block h-0.5 w-4 bg-vola-navy" />
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <nav className="border-t border-vola-line bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-1"
              >
                {link.label}
              </Link>
            ))}
            <Link href="/contact" onClick={() => setOpen(false)} className="py-1">
              Contact
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
