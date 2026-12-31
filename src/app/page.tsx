import Image from "next/image";
import Link from "next/link";
import { HeroBox } from "@/components/home/HeroBox";
import { NewsletterForm } from "@/components/NewsletterForm";
import { ProductCard } from "@/components/ProductCard";
import { faqs, homeCopy } from "@/data/content";
import { getProducts } from "@/lib/shopify";

export default async function HomePage() {
  const products = await getProducts();
  const featured = products[0];

  return (
    <>
      <HeroBox />

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-volsa-blue">
          Why Volsa
        </p>
        <h2 className="mt-3 max-w-xl font-brand text-3xl text-volsa-navy sm:text-4xl">
          {homeCopy.benefitsTitle}
        </h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {homeCopy.benefits.map((benefit) => (
            <article
              key={benefit.title}
              className="rounded-[28px] border border-volsa-line bg-white p-6 shadow-[0_16px_40px_rgba(61,116,213,0.06)]"
            >
              <h3 className="font-brand text-2xl text-volsa-navy">{benefit.title}</h3>
              <p className="mt-3 text-sm leading-6 text-volsa-ink/75">{benefit.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white/70 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-volsa-blue">
              Ritual
            </p>
            <h2 className="mt-3 font-brand text-3xl text-volsa-navy sm:text-4xl">
              {homeCopy.howTitle}
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {homeCopy.howSteps.map((step) => (
                <article key={step.step}>
                  <p className="text-xs font-semibold tracking-[0.2em] text-volsa-sky">
                    {step.step}
                  </p>
                  <h3 className="mt-1 font-brand text-xl text-volsa-navy">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-volsa-ink/75">{step.body}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="relative flex min-h-[320px] items-center justify-center rounded-[32px] bg-volsa-mist">
            <Image
              src="/images/patches-pair.png"
              alt="A pair of Volsa under-eye patches"
              width={766}
              height={636}
              className="h-auto w-[78%]"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2">
        <div className="relative flex min-h-[380px] items-center justify-center rounded-[32px] bg-white shadow-[0_18px_50px_rgba(61,116,213,0.08)]">
          <Image
            src="/images/box-hero-cutout.png"
            alt="Volsa Eye Masks box"
            width={527}
            height={809}
            className="h-[340px] w-auto"
          />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-volsa-blue">
            Shop
          </p>
          <h2 className="mt-3 font-brand text-3xl text-volsa-navy sm:text-4xl">
            {homeCopy.featureTitle}
          </h2>
          <p className="mt-4 max-w-md text-base leading-7 text-volsa-ink/80">
            {homeCopy.featureBody}
          </p>
          <div className="mt-8 max-w-sm">
            {featured ? <ProductCard product={featured} /> : null}
          </div>
        </div>
      </section>

      <section className="bg-volsa-navy py-20 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-volsa-sky">
              Brand
            </p>
            <h2 className="mt-3 font-brand text-3xl sm:text-4xl">{homeCopy.storyTitle}</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-white/80">
              {homeCopy.storyBody}
            </p>
            <Link
              href="/about"
              className="mt-6 inline-flex h-12 items-center rounded-full bg-white px-6 text-sm font-semibold text-volsa-navy"
            >
              Read the story
            </Link>
          </div>
          <div className="flex justify-center">
            <Image
              src="/images/patches-scattered.png"
              alt="Scattered Volsa under-eye patches"
              width={869}
              height={894}
              className="h-auto w-[86%]"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-brand text-3xl text-volsa-navy sm:text-4xl">
            {homeCopy.faqTitle}
          </h2>
          <Link href="/faq" className="text-sm font-semibold text-volsa-blue">
            See all
          </Link>
        </div>
        <div className="mt-8 divide-y divide-volsa-line rounded-[28px] border border-volsa-line bg-white">
          {faqs.slice(0, 3).map((item) => (
            <details key={item.question} className="px-6 py-5">
              <summary className="cursor-pointer font-brand text-lg text-volsa-navy">
                {item.question}
              </summary>
              <p className="mt-3 text-sm leading-6 text-volsa-ink/75">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-[32px] bg-volsa-cloud px-6 py-10 sm:px-10">
          <h2 className="font-brand text-3xl text-volsa-navy">{homeCopy.newsletterTitle}</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-volsa-ink/75">
            {homeCopy.newsletterBody}
          </p>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
