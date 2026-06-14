"use client";

import { ReactNode, useEffect } from "react";
import gsap from "gsap";

export function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const context = gsap.context(() => {
      const revealNodes = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      const magneticNodes = gsap.utils.toArray<HTMLElement>(".interactive-press");
      const cleanupCallbacks: Array<() => void> = [];

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              return;
            }

            const node = entry.target as HTMLElement;
            const index = Number(node.dataset.revealIndex ?? "0");

            gsap.fromTo(
              node,
              { autoAlpha: 0, y: 18 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.72,
                delay: Math.min(index * 0.035, 0.18),
                ease: "power3.out",
                clearProps: "opacity,visibility,transform",
              }
            );

            observer.unobserve(node);
          });
        },
        { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
      );

      revealNodes.forEach((node, index) => {
        node.dataset.revealIndex = String(index);
        observer.observe(node);
      });

      magneticNodes.forEach((node) => {
        const onPointerMove = (event: PointerEvent) => {
          const bounds = node.getBoundingClientRect();
          const x = (event.clientX - bounds.left - bounds.width / 2) * 0.08;
          const y = (event.clientY - bounds.top - bounds.height / 2) * 0.08;

          gsap.to(node, {
            x,
            y,
            duration: 0.35,
            ease: "power3.out",
            overwrite: "auto",
          });
        };

        const onPointerLeave = () => {
          gsap.to(node, {
            x: 0,
            y: 0,
            duration: 0.45,
            ease: "elastic.out(1, 0.45)",
            overwrite: "auto",
          });
        };

        node.addEventListener("pointermove", onPointerMove);
        node.addEventListener("pointerleave", onPointerLeave);

        cleanupCallbacks.push(() => {
          node.removeEventListener("pointermove", onPointerMove);
          node.removeEventListener("pointerleave", onPointerLeave);
        });
      });

      return () => {
        observer.disconnect();
        cleanupCallbacks.forEach((cleanup) => cleanup());
      };
    });

    return () => context.revert();
  }, []);

  return <>{children}</>;
}
