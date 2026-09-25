"use client";

import { useState } from "react";

/**
 * 결과 공유.
 *
 * 공유는 부가 기능이 아니라 제품의 축이다. 지금은 링크 복사와 기본 공유
 * 시트만 붙였고, 동적 이미지 생성은 다음 단계에서 얹는다.
 */
export function ShareBar({ readingId }: { readingId: string }) {
  const [copied, setCopied] = useState(false);

  const url =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}/result/${readingId}`;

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
        title: "교차운세 결과",
        text: "생일 하나로 본 내 운세예요. 궁합도 볼 수 있어요.",
        url,
      });
    } catch {
      // 사용자가 공유를 취소한 경우다. 아무것도 하지 않는다.
    }
  }

  return (
    <div className="mt-14 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
      <p className="text-[15px] font-semibold">결과 공유하기</p>
      <p className="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">
        링크에 생년월일이 들어 있지 않아서 그대로 보내도 괜찮아요.
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={share}
          className="h-11 flex-1 rounded-full bg-[var(--color-gold)]/15 text-[14px] font-semibold text-[var(--color-gold)]"
        >
          공유
        </button>
        <button
          type="button"
          onClick={copy}
          className="h-11 flex-1 rounded-full border border-[var(--color-line)] text-[14px] font-semibold text-[var(--color-text)]"
        >
          {copied ? "복사했어요" : "링크 복사"}
        </button>
      </div>
    </div>
  );
}
