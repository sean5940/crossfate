"use client";

import { useEffect, useState, type RefObject } from "react";

import { showStickyBuy } from "@/lib/stickyBuy";

interface Props {
  /** 눌렀을 때 스크롤해 갈 결제 구획. */
  targetRef: RefObject<HTMLElement | null>;
  name: string;
  price: string;
}

/**
 * 결과를 내리는 동안 화면 아래에 떠 있는 결제 바.
 * 누르면 결제 구획으로 스크롤한다. 구획이 보이거나 지나갔으면 숨긴다.
 * 처음 그릴 때는 숨긴 상태라 서버와 브라우저의 첫 화면이 같다.
 */
export function StickyBuyBar({ targetRef, name, price }: Props) {
  const [scroll, setScroll] = useState({ y: 0, height: 0 });
  const [intersecting, setIntersecting] = useState(false);
  const [above, setAbove] = useState(false);

  useEffect(() => {
    const update = () => setScroll({ y: window.scrollY, height: window.innerHeight });
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      setIntersecting(entry.isIntersecting);
      setAbove(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetRef]);

  const visible = showStickyBuy({
    scrollY: scroll.y,
    viewportHeight: scroll.height,
    paywallIntersecting: intersecting,
    paywallAbove: above,
  });

  function goToPaywall() {
    const target = targetRef.current;
    if (!target) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    target.focus({ preventScroll: true });
  }

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-gold)]/40 bg-[var(--color-ink-soft)]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(0,0,0,0.45)] backdrop-blur transition-[opacity,transform,visibility] duration-200 motion-reduce:transition-none ${
        visible ? "translate-y-0 opacity-100" : "invisible translate-y-full opacity-0"
      }`}
    >
      <div className="mx-auto max-w-2xl px-6 py-3 sm:px-8">
        <button
          type="button"
          onClick={goToPaywall}
          className="flex h-14 w-full touch-manipulation items-center justify-between gap-3 rounded-full bg-[var(--color-gold)] px-6 text-[var(--color-ink)] transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold-soft)]"
        >
          <span className="min-w-0 truncate break-keep text-base font-semibold">{name}</span>
          <span className="flex shrink-0 items-center gap-1.5 text-base font-bold">
            {price}
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
      </div>
    </div>
  );
}
