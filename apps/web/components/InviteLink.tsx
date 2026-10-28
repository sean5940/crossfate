"use client";

import { useState } from "react";

import { useI18n } from "@/i18n/client";
import { publicPath } from "@/i18n/public-path";

/** 초대 링크를 복사해 상대에게 보낸다. */
export function InviteLink({ readingId }: { readingId: string }) {
  const { locale, t: messages } = useI18n();
  const t = messages.inviteLink;
  const [copied, setCopied] = useState(false);

  // 초대받은 사람도 초대한 사람과 같은 언어로 연다.
  const url =
    typeof window === "undefined"
      ? ""
      : `${window.location.origin}${publicPath(locale, `/invite/${readingId}`)}`;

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
      <p className="text-[15px] font-semibold">{t.title}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">
        {t.body}
      </p>
      <button
        type="button"
        onClick={copy}
        className="mt-4 h-11 w-full rounded-full bg-[var(--color-gold)]/15 text-[14px] font-semibold text-[var(--color-gold)]"
      >
        {copied ? t.copied : t.copy}
      </button>
    </div>
  );
}
