"use client";

import { useState } from "react";
import type { JSX } from "react";

import { useI18n } from "@/i18n/client";
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";

import { card } from "./ui";

/**
 * 결과와 궁합 공유.
 *
 * 공유는 부가 기능이 아니라 제품의 축이다. 링크 복사와 기본 공유 시트를 붙였다.
 * 궁합은 생년월일을 다시 넣으면 새 궁합이 되어 다시 결제해야 하므로, 산 궁합을
 * 다시 여는 길이 이 링크뿐이라는 것을 문구로 알린다.
 */
export function ShareBar({ path, kind = "result" }: { path: string; kind?: "result" | "match" }) {
  const { locale, t: messages } = useI18n();
  const buttons = messages.share;
  const t = kind === "match" ? buttons.match : buttons;
  const [copied, setCopied] = useState(false);

  // 받은 사람도 보낸 사람과 같은 언어로 연다.
  const url =
    typeof window === "undefined" ? "" : `${window.location.origin}${publicPath(locale, path)}`;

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
    <div className={`mt-14 ${card} p-5`}>
      <div className="text-[15px] font-semibold">{t.title}</div>
      <div className="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">
        {t.note}
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={share}
          className="h-11 flex-1 rounded-full bg-[var(--color-gold)]/15 text-[14px] font-semibold text-[var(--color-gold)]"
        >
          {buttons.share}
        </button>
        <button
          type="button"
          onClick={copy}
          className="h-11 flex-1 rounded-full border border-[var(--color-line)] text-[14px] font-semibold text-[var(--color-text)]"
        >
          {copied ? buttons.copied : buttons.copy}
        </button>
      </div>
    </div>
  );
}

export type MatchShareState = "locked" | "unlocked";

export type MatchShareMethod = "kakao" | "copy" | "native";

export interface MatchShareBoxProps {
  state: MatchShareState;
  url: string;
  title: string;
}

/**
 * 궁합 화면 공유 상자 (ADR-0029 6절).
 * 스텁이라 빈 Fragment 를 그린다. 버튼과 `match_share_*` 이벤트는 구현 task 가 채운다.
 */
export function MatchShareBox(props: MatchShareBoxProps): JSX.Element {
  void props;
  return <></>;
}

/** 스텁이다. 궁합 공유 주소는 구현 task 가 채운다. */
export function matchShareUrl(origin: string, locale: AppLocale, matchId: string): string {
  void origin;
  void locale;
  void matchId;
  return "";
}
