"use client";

/**
 * 분석 동의 배너. 화면 아래에 붙는 띠이고 모달이 아니다.
 * 포커스를 옮기거나 가두지 않는다. 스크롤을 막지 않는다. 닫기 단추와 ESC 처리도 없다.
 * 띠 높이는 `--consent-banner-h` 로 알려 본문 끝 여백이 띠에 가리지 않게 한다.
 */
import { useEffect, useRef } from "react";
import { Link } from "@/components/ui/Link";

import type { ConsentMessages } from "./messages";

export interface ConsentBannerProps {
  messages: ConsentMessages;
  privacyHref: string;
  onChoose(value: "granted" | "denied"): void;
}

const KEY = "ux.epic_20261102.05";

/** 닫힐 때 포커스를 옮길지 가르려고 Provider 가 배너를 찾는 선택자 */
export const CONSENT_BANNER_SELECTOR = `[data-ux-key="${KEY}.banner"]`;

const BANNER_HEIGHT_VAR = "--consent-banner-h";

/** 허용과 거부는 같은 클래스를 쓴다. 어느 쪽도 주 행동 색을 갖지 않는다. */
const CHOICE_BUTTON_CLASS =
  "min-h-11 flex-1 rounded-md border border-[var(--color-muted)] bg-[var(--color-ink)] px-4 text-sm font-bold text-[var(--color-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold-soft)]";

export function ConsentBanner({ messages, privacyHref, onChoose }: ConsentBannerProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (section === null) return;
    const root = document.documentElement;
    const apply = (height: number) => root.style.setProperty(BANNER_HEIGHT_VAR, `${Math.round(height)}px`);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver === "undefined") {
      apply(section.getBoundingClientRect().height);
    } else {
      observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry === undefined) return;
        apply(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height);
      });
      observer.observe(section);
    }
    return () => {
      observer?.disconnect();
      root.style.removeProperty(BANNER_HEIGHT_VAR);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label={messages.regionLabel}
      data-ux-key={`${KEY}.banner`}
      data-print-hide=""
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--color-line)] bg-[var(--color-card)] px-4 py-2"
    >
      {/* 처음 온 사람의 첫 화면을 덜 가리게 글과 링크를 한 덩어리로 흘린다. 넓은 폭은 글 오른쪽에 단추를 둔다. */}
      <div className="mx-auto flex max-w-4xl flex-col gap-2 min-[840px]:flex-row min-[840px]:items-center min-[840px]:gap-6">
        <div className="text-[13px] leading-[18px] text-[var(--color-text)]">
          <p data-ux-key={`${KEY}.banner_text`} className="inline">
            {messages.text}
          </p>{" "}
          <Link
            href={privacyHref}
            prefetch={false}
            data-ux-key={`${KEY}.privacy_link`}
            className="text-[var(--color-gold-soft)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold-soft)]"
          >
            {messages.privacyLink}
          </Link>
        </div>
        <div className="flex gap-3 min-[840px]:shrink-0">
          <button
            type="button"
            data-ux-key={`${KEY}.accept_button`}
            data-sdlc-consent="accept"
            className={CHOICE_BUTTON_CLASS}
            onClick={() => onChoose("granted")}
          >
            {messages.accept}
          </button>
          <button
            type="button"
            data-ux-key={`${KEY}.reject_button`}
            data-sdlc-consent="reject"
            className={CHOICE_BUTTON_CLASS}
            onClick={() => onChoose("denied")}
          >
            {messages.reject}
          </button>
        </div>
      </div>
    </section>
  );
}
