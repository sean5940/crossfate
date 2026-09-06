"use client";

import { useState } from "react";

/** 초대 링크를 복사해 상대에게 보낸다. */
export function InviteLink({ readingId }: { readingId: string }) {
  const [copied, setCopied] = useState(false);

  const url =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}/invite/${readingId}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드를 못 쓰면 주소창에서 직접 복사하면 된다.
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
      <p className="text-[15px] font-semibold">상대에게 보낼 링크</p>
      <p className="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">
        이 링크를 받은 사람이 생일을 넣으면 두 사람의 결과가 한 화면에 나란히
        나옵니다.
      </p>
      <button
        type="button"
        onClick={copy}
        className="mt-4 h-11 w-full rounded-full bg-[var(--color-gold)]/15 text-[14px] font-semibold text-[var(--color-gold)]"
      >
        {copied ? "복사했어요" : "초대 링크 복사"}
      </button>
    </div>
  );
}
