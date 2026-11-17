"use client";

/**
 * 뽑기 링크 공유 상자다 (ADR-0035 2.7·6절, UX-omikuji-draw-02).
 *
 * DESIGN.md 링크 상자 꼴로 이름, 한 줄 주소, 「공유」·「링크 복사」 버튼 한 쌍 순이다.
 * 「공유」 는 저장 이미지가 이미 만들어져 있으면 그 파일도 함께 넘기고 만들어지기를 기다리지 않는다.
 */

import { useEffect, useRef, useState, type JSX } from "react";

import { LINK_BOX_CLASS, LINK_LINE_CLASS } from "@/components/fortune-calendar/link-box";
import { trackEvent } from "@/lib/analytics/client";
import type { OmikujiGrade } from "@/server/omikuji/grades";
import { displayShareUrl } from "@/server/omikuji/paths";

import type { OmikujiResultCopy } from "./copy";

const UX = "ux.omikuji_draw.02.";

const BUTTON_BASE =
  "h-11 flex-1 touch-manipulation rounded-full text-[14px] font-semibold transition-transform active:scale-[0.98] motion-reduce:transition-none";

const COPIED_MS = 2000;

export function OmikujiShareBox(props: {
  url: string;
  grade: OmikujiGrade;
  copy: OmikujiResultCopy;
  imageReady?: () => Promise<Blob> | null;
}): JSX.Element {
  const { url, grade, copy, imageReady } = props;
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // 클립보드를 못 쓰면 위의 주소를 길게 눌러 복사하면 된다.
      return;
    }
    setCopied(true);
    trackEvent("omikuji_share", { grade, method: "link" });
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
  }

  async function share() {
    if (typeof navigator.share !== "function") {
      await copyLink();
      return;
    }
    // 이미 끝난 이미지만 싣는다. 기다리면 공유 시트가 누름 처리에서 멀어져 iOS 에서 열리지 않는다.
    const pending = imageReady?.() ?? null;
    const blob = pending === null ? null : await Promise.race([pending, Promise.resolve(null)]).catch(() => null);
    const files = blob === null ? null : [new File([blob], "crossfate-omikuji.png", { type: "image/png" })];
    const data: ShareData = files !== null && navigator.canShare?.({ files }) ? { files, url } : { url };
    try {
      await navigator.share(data);
    } catch {
      // 공유 시트를 닫았거나 공유가 실패했다. 이벤트를 보내지 않는다.
      return;
    }
    trackEvent("omikuji_share", { grade, method: "native" });
  }

  return (
    <div data-ux-key={`${UX}share_box`} className={LINK_BOX_CLASS}>
      <p className="text-[14px] font-semibold">{copy.shareBoxLabel}</p>
      <p data-ux-key={`${UX}share_url`} className={LINK_LINE_CLASS}>
        {displayShareUrl(url)}
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          data-ux-key={`${UX}native_share`}
          onClick={share}
          className={`${BUTTON_BASE} bg-[var(--color-gold)]/15 text-[var(--color-gold-soft)]`}
        >
          {copy.shareButton}
        </button>
        <button
          type="button"
          data-ux-key={`${UX}copy_link`}
          onClick={copyLink}
          className={`${BUTTON_BASE} border border-[var(--color-line)] text-[var(--color-text)]`}
        >
          <span aria-live="polite">{copied ? copy.copyDone : copy.copyButton}</span>
        </button>
      </div>
    </div>
  );
}
