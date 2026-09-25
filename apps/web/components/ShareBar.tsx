"use client";

import { useState } from "react";

import { useI18n } from "@/i18n/client";
import { localePath } from "@/i18n/config";

/**
 * 결과 공유.
 *
 * 공유는 부가 기능이 아니라 제품의 축이다. 지금은 링크 복사와 기본 공유
 * 시트만 붙였고, 동적 이미지 생성은 다음 단계에서 얹는다.
 */
export function ShareBar({ readingId }: { readingId: string }) {
  const { locale, t: messages } = useI18n();
  const t = messages.share;
  const [copied, setCopied] = useState(false);

  // 받은 사람도 보낸 사람과 같은 언어로 연다.
  const url =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}${localePath(locale, `/result/${readingId}`)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 권한이 없으면 조용히 넘어간다. 주소창에서 직접 복사하면 된다.
    }
  }

  async function share() {
    if (!navigator.share) {
      await copy();
      return;
    }
    try {
      await navigator.share({
        title: t.shareTitle,
        text: t.shareText,
        url,
      });
    } catch {
      // 사용자가 공유를 취소한 경우다. 아무것도 하지 않는다.
    }
  }

  return (
    <div className="mt-14 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
      <p className="text-[15px] font-semibold">{t.title}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">
        {t.note}
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={share}
          className="h-11 flex-1 rounded-full bg-[var(--color-gold)]/15 text-[14px] font-semibold text-[var(--color-gold)]"
        >
          {t.share}
        </button>
        <button
          type="button"
          onClick={copy}
          className="h-11 flex-1 rounded-full border border-[var(--color-line)] text-[14px] font-semibold text-[var(--color-text)]"
        >
          {copied ? t.copied : t.copy}
        </button>
      </div>
    </div>
  );
}
