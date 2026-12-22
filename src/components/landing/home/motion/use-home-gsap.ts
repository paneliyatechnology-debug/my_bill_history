"use client";

import { useEffect, type RefObject } from "react";

/**
 * Registers lightweight, scroll-triggered GSAP animations across the home landing page.
 * Dynamically imports GSAP + ScrollTrigger after mount so SSR and initial hydration stay fast.
 */
export function useHomeGsap(scopeRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const scopeEl = scopeRef.current;
    if (!scopeEl || typeof window === "undefined") return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let cancelled = false;
    let revertFn: (() => void) | undefined;

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);

      if (cancelled || !scopeRef.current) return;
      gsap.registerPlugin(ScrollTrigger);

      const ctx = gsap.context(() => {
        // 1. Above-the-fold Hero stagger (transform-only so text never hides on LCP)
        const heroEls = gsap.utils.toArray<HTMLElement>("[data-gsap='hero-stagger']");
        if (heroEls.length > 0) {
          gsap.fromTo(
            heroEls,
            { y: 10 },
            {
              y: 0,
              duration: 0.22,
              stagger: 0.025,
              ease: "power3.out",
              clearProps: "transform",
            }
          );
        }

        // 2. Subtle continuous float for Hero 3D dashboard & FAQ 3D illustration
        gsap.utils.toArray<HTMLElement>("[data-gsap='float']").forEach((el) => {
          gsap.to(el, {
            y: -7,
            duration: 1.5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-gsap='float-slow']").forEach((el) => {
          gsap.to(el, {
            y: -5,
            duration: 1.75,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
        });

        // 3. Light single-block scroll reveals
        gsap.utils.toArray<HTMLElement>("[data-gsap='reveal']").forEach((el) => {
          gsap.from(el, {
            y: 16,
            opacity: 0,
            duration: 0.22,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 97%",
              once: true,
            },
          });
        });

        // 4. Staggered card & icon groups
        gsap.utils
          .toArray<HTMLElement>("[data-gsap='stagger-group']")
          .forEach((group) => {
            const items = group.querySelectorAll<HTMLElement>(
              "[data-gsap='stagger-item']"
            );
            if (items.length === 0) return;

            gsap.from(items, {
              y: 12,
              opacity: 0,
              duration: 0.2,
              stagger: 0.025,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: group,
                start: "top 97%",
                once: true,
              },
            });
          });

        // 4b. Feature Bento Cards (spring slide + pop)
        gsap.utils
          .toArray<HTMLElement>("[data-gsap='feature-grid']")
          .forEach((grid) => {
            const cards = grid.querySelectorAll<HTMLElement>(
              "[data-gsap='feature-card']"
            );
            if (cards.length === 0) return;

            gsap.from(cards, {
              y: 18,
              scale: 0.96,
              opacity: 0,
              duration: 0.26,
              stagger: 0.055,
              ease: "back.out(1.2)",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: grid,
                start: "top 95%",
                once: true,
              },
            });
          });

        // 5. Metric counters (5L+, 1Cr+, 7-Day, 99.9%)
        gsap.utils.toArray<HTMLElement>("[data-gsap='counter']").forEach((el) => {
          const target = Number(el.dataset.target || "0");
          const start = Number(el.dataset.start || "0");
          const decimals = Number(el.dataset.decimals || "0");
          const suffix = el.dataset.suffix || "";
          const state = { val: start };

          gsap.to(state, {
            val: target,
            duration: 0.45,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 97%",
              once: true,
            },
            onUpdate: () => {
              el.textContent =
                (decimals > 0
                  ? state.val.toFixed(decimals)
                  : Math.round(state.val).toString()) + suffix;
            },
          });
        });

        // 7. Subtle directional reveals on desktop (safe vertical fallback on mobile/tablet)
        const isDesktop = window.innerWidth >= 1024;
        gsap.utils.toArray<HTMLElement>("[data-gsap='slide-left']").forEach((el) => {
          gsap.from(el, {
            x: isDesktop ? -20 : 0,
            y: isDesktop ? 6 : 14,
            opacity: 0,
            duration: 0.26,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 95%",
              once: true,
            },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-gsap='slide-right']").forEach((el) => {
          gsap.from(el, {
            x: isDesktop ? 20 : 0,
            y: isDesktop ? 6 : 14,
            opacity: 0,
            duration: 0.26,
            ease: "power2.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 95%",
              once: true,
            },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-gsap='scale-pop']").forEach((el) => {
          gsap.from(el, {
            scale: 0.96,
            y: 12,
            opacity: 0,
            duration: 0.24,
            ease: "back.out(1.2)",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 96%",
              once: true,
            },
          });
        });
      }, scopeEl);

      revertFn = () => ctx.revert();
    })();

    return () => {
      cancelled = true;
      revertFn?.();
    };
  }, [scopeRef]);
}
