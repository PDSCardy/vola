"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { homeCopy } from "@/data/content";

gsap.registerPlugin(ScrollTrigger);

export function HeroBox() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      root.classList.add("hero-reduced");
      return;
    }

    const compact = window.innerWidth < 768;
    const settleA = compact
      ? { xPercent: -108, yPercent: -108 }
      : { xPercent: -128, yPercent: -118 };
    const settleB = compact
      ? { xPercent: 8, yPercent: -100 }
      : { xPercent: 28, yPercent: -108 };

    const ctx = gsap.context(() => {
      const lid = root.querySelector(".box-lid");
      const patchA = root.querySelector(".hero-patch-a");
      const patchB = root.querySelector(".hero-patch-b");
      const copyStart = root.querySelector(".hero-copy-start");
      const copyFinal = root.querySelector(".hero-copy-final");
      const box = root.querySelector(".box-3d");
      const cue = root.querySelector(".hero-cue");

      gsap.set(lid, { rotateX: 90 });
      gsap.set(patchA, {
        xPercent: -50,
        yPercent: 42,
        z: 18,
        scale: 0.72,
        rotate: -8,
        opacity: 0,
      });
      gsap.set(patchB, {
        xPercent: -50,
        yPercent: 48,
        z: 22,
        scale: 0.7,
        rotate: 10,
        opacity: 0,
      });
      gsap.set(copyFinal, { opacity: 0, y: 16 });

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.55,
        },
      });

      timeline
        .to(cue, { opacity: 0, duration: 0.12 }, 0)
        .to(box, { rotateY: -20, rotateX: -22, duration: 0.28 }, 0)
        .to(lid, { rotateX: -108, duration: 0.38 }, 0.12)
        .to(copyStart, { opacity: 0, y: -12, duration: 0.16 }, 0.28)
        .to(
          patchA,
          { opacity: 1, yPercent: -18, scale: 0.9, duration: 0.22 },
          0.4,
        )
        .to(
          patchB,
          { opacity: 1, yPercent: -8, scale: 0.88, duration: 0.22 },
          0.46,
        )
        .to(
          patchA,
          {
            xPercent: settleA.xPercent,
            yPercent: settleA.yPercent,
            z: 80,
            rotate: -18,
            scale: 1,
            duration: 0.28,
          },
          0.62,
        )
        .to(
          patchB,
          {
            xPercent: settleB.xPercent,
            yPercent: settleB.yPercent,
            z: 90,
            rotate: 16,
            scale: 1,
            duration: 0.28,
          },
          0.64,
        )
        .to(copyFinal, { opacity: 1, y: 0, duration: 0.18 }, 0.74)
        .to(box, { rotateY: -24, duration: 0.2 }, 0.78);
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="hero-scroll relative">
      <div className="hero-pin">
        <div className="mx-auto grid h-full max-w-6xl items-center gap-6 px-4 pb-8 pt-6 sm:px-6 lg:grid-cols-[1fr_1.05fr]">
          <div className="relative z-10 max-w-xl">
            <div className="hero-copy-start">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-volsa-blue">
                {homeCopy.heroKicker}
              </p>
              <h1 className="mt-3 font-brand text-4xl leading-tight text-volsa-navy sm:text-6xl">
                {homeCopy.heroTitle}
              </h1>
              <p className="mt-4 max-w-md text-base leading-7 text-volsa-ink/80 sm:text-lg">
                {homeCopy.heroBody}
              </p>
            </div>
            <div className="hero-copy-final absolute inset-x-0 top-0">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-volsa-blue">
                Fresh start
              </p>
              <h2 className="mt-3 font-brand text-4xl leading-tight text-volsa-navy sm:text-6xl">
                Open. Place. Go.
              </h2>
              <p className="mt-4 max-w-md text-base leading-7 text-volsa-ink/80 sm:text-lg">
                Two patches rise out of the box and the day can start feeling lighter.
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-flex h-12 items-center rounded-full bg-volsa-blue px-6 text-sm font-semibold text-white"
              >
                {homeCopy.heroCta}
              </Link>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="box-scene">
              <div className="box-shadow" />
              <div className="box-3d">
                <div className="box-face box-back" />
                <div className="box-face box-left" />
                <div className="box-face box-right" />
                <div className="box-face box-bottom" />
                <div className="box-cavity" />
                <div className="box-face box-front" />
                <Image
                  src="/images/patch-pair-single-1.png"
                  alt=""
                  width={520}
                  height={280}
                  className="hero-patch hero-patch-a"
                  priority
                />
                <Image
                  src="/images/patch-pair-single-2.png"
                  alt=""
                  width={520}
                  height={280}
                  className="hero-patch hero-patch-b"
                  priority
                />
                <div className="box-lid-hinge">
                  <div className="box-lid">
                    <div className="box-lid-face box-lid-top" />
                    <div className="box-lid-face box-lid-under" />
                    <div className="box-lid-face box-lid-flap" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="hero-cue pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 text-xs font-medium uppercase tracking-[0.24em] text-volsa-ink/50">
          Scroll to open
        </p>
      </div>
    </section>
  );
}
