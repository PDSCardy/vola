import type { Metadata } from "next";
import Image from "next/image";
import { aboutCopy } from "@/data/content";

export const metadata: Metadata = {
  title: "About",
  description: aboutCopy.intro,
};

export default function AboutPage() {
  return (
    <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-volsa-blue">
          About
        </p>
        <h1 className="mt-3 font-brand text-4xl text-volsa-navy">{aboutCopy.title}</h1>
        <p className="mt-5 text-base leading-7 text-volsa-ink/80">{aboutCopy.intro}</p>
        <p className="mt-4 text-base leading-7 text-volsa-ink/80">{aboutCopy.body}</p>
      </div>
      <div className="flex min-h-[360px] items-center justify-center rounded-[32px] bg-white shadow-[0_18px_50px_rgba(61,116,213,0.08)]">
        <Image
          src="/images/patches-crossed.png"
          alt="Crossed Volsa under-eye patches"
          width={1024}
          height={1024}
          className="h-auto w-[72%]"
        />
      </div>
    </div>
  );
}
