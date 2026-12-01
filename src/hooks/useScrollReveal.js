"use client";
import { useEffect } from "react";

/**
 * Adds `data-revealed` to every element matching `selector`
 * inside `rootRef` (and also the root element itself if it has `data-reveal`)
 * once it enters the viewport.
 */
export function useScrollReveal(rootRef, selector = "[data-reveal]") {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const root = rootRef.current;
    if (!root) return;

    const els = [
      ...(root.hasAttribute?.("data-reveal") ? [root] : []),
      ...root.querySelectorAll(selector),
    ];

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute("data-revealed", "");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [rootRef, selector]);
}
