"use client";

/**
 * 링크 한 줄 아래에 붙는 공유·복사 버튼 한 쌍이다.
 * 그룹 주소·초대 링크가 글자 링크로만 있으면 길게 눌러 복사해야 해서 결과 공유(ShareBar)와 같은 모양의 버튼을 붙인다.
 * 경로만 받아 누르는 순간 지금 주소의 origin 을 붙인다. 서버에서 그려도 서버와 브라우저가 같은 글을 낸다.
 */

import { useState, type JSX } from "react";

import { shareUxKey } from "@/components/share-ux-key";
import { markedShareUrl, trackShareClick } from "@/components/share/share-surface";
import type { ShareSurface } from "@/lib/share/share-marker";
import { tagShareUrl } from "@/lib/traffic/share-tag";

import { LINK_ACTION_MESSAGES_KO, type LinkActionMessages } from "./group-messages";

export interface LinkActionsProps {
  path: string;
  /** 공유 시트 제목·본문. 초대 링크와 그룹 주소가 서로 다른 글을 쓴다. */
  shareText: string;
  messages?: LinkActionMessages;
  /** 공유 링크에 붙일 화면 표지(ADR-0076 2.4). 있으면 누를 때 `share_click` 도 보낸다. */
  surface?: ShareSurface;
}

const BUTTON_BASE = "h-11 flex-1 touch-manipulation rounded-full text-[14px] font-semibold transition-transform active:scale-[0.98] motion-reduce:transition-none";

export function LinkActions({ path, shareText, messages = LINK_ACTION_MESSAGES_KO, surface }: LinkActionsProps): JSX.Element {
  const [copied, setCopied] = useState(false);

  const fullUrl = () => new URL(path, window.location.origin).toString();

  // 나가는 링크에는 실제로 나간 수단의 표지를 붙인다(ADR-0034 2.1). 그룹 들어오기 경로만 group 표지가 붙고 다른 경로는 그대로다.
  // 공유 시트가 없어 복사로 대신해도 copy 다.
  async function copy() {
    trackShareClick(surface, "copy");
    try {
      await navigator.clipboard.writeText(markedShareUrl(tagShareUrl(fullUrl(), "copy"), surface));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 권한이 없으면 조용히 넘어간다. 위의 링크를 길게 눌러 복사하면 된다.
    }
  }

  async function share() {
    if (typeof navigator.share !== "function") {
      await copy();
      return;
    }
    trackShareClick(surface, "native");
    try {
      await navigator.share({
        title: messages.shareTitle,
        text: shareText,
        url: markedShareUrl(tagShareUrl(fullUrl(), "native"), surface),
      });
    } catch {
      // 공유를 취소한 경우다. 아무것도 하지 않는다.
    }
  }

  return (
    <div className="mt-3 flex gap-2">
      <button
        type="button"
        data-ux-key={shareUxKey("03", "share_button")}
        onClick={share}
        className={`${BUTTON_BASE} bg-[var(--color-gold)]/15 text-[var(--color-gold)]`}
      >
        {messages.share}
      </button>
      <button
        type="button"
        data-ux-key={shareUxKey("03", "copy_button")}
        onClick={copy}
        className={`${BUTTON_BASE} border border-[var(--color-line)] text-[var(--color-text)]`}
      >
        <span aria-live="polite">{copied ? messages.copied : messages.copy}</span>
      </button>
    </div>
  );
}
