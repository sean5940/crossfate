"use client";

import { useState } from "react";

import { useI18n } from "@/i18n/client";
import { publicPath } from "@/i18n/public-path";

import { card } from "./ui";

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

  // 메신저로 바로 보내는 길이 복사보다 짧다. 공유 시트가 없는 브라우저는 복사로 대신한다.
  async function share() {
    if (typeof navigator.share !== "function") {
      await copy();
      return;
    }
    try {
      await navigator.share({ title: t.title, text: t.body, url });
    } catch {
      // 공유를 취소한 경우다. 아무것도 하지 않는다.
    }
  }

  return (
    <div className={`mt-6 ${card} p-5`}>
      <p className="text-[15px] font-semibold">{t.title}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">
        {t.body}
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={share}
          className="h-11 flex-1 rounded-full bg-[var(--color-gold)]/15 text-[14px] font-semibold text-[var(--color-gold)]"
        >
          {messages.share.share}
        </button>
        <button
          type="button"
          onClick={copy}
          className="h-11 flex-1 rounded-full border border-[var(--color-line)] text-[14px] font-semibold text-[var(--color-text)]"
        >
          <span aria-live="polite">{copied ? t.copied : t.copy}</span>
        </button>
      </div>
    </div>
  );
}
