"use client";

import { useState } from "react";

import { markedShareUrl, trackShareClick } from "@/components/share/share-surface";
import { useI18n } from "@/i18n/client";
import { publicPath } from "@/i18n/public-path";
import type { ShareSurface } from "@/lib/share/share-marker";
import { tagShareUrl } from "@/lib/traffic/share-tag";

/** 공유 상자와 유형 조각의 「보내기」 가 함께 쓰는 보내기 동작이다. 같은 주소를 보내고 같은 누름 이벤트를 낸다. */
export function useLinkShare({
  path,
  surface,
  title,
  text,
}: {
  path: string;
  surface?: ShareSurface;
  title: string;
  text: string;
}): { copied: boolean; copy: () => Promise<void>; share: () => Promise<void> } {
  const { locale } = useI18n();
  const [copied, setCopied] = useState(false);

  // 받은 사람도 보낸 사람과 같은 언어로 연다.
  const url =
    typeof window === "undefined" ? "" : `${window.location.origin}${publicPath(locale, path)}`;

  // 나가는 링크에는 실제로 나간 수단의 표지를 붙인다(ADR-0034 2.1). 공유 시트가 없어 복사로 대신해도 copy 다.
  async function copy() {
    trackShareClick(surface, "copy");
    try {
      await navigator.clipboard.writeText(markedShareUrl(tagShareUrl(url, "copy"), surface));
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
    trackShareClick(surface, "native");
    try {
      await navigator.share({ title, text, url: markedShareUrl(tagShareUrl(url, "native"), surface) });
    } catch {
      // 사용자가 공유를 취소한 경우다. 아무것도 하지 않는다.
    }
  }

  return { copied, copy, share };
}
