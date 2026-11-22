"use client";

/**
 * 뽑기 링크 공유 상자다 (ADR-0042 2.5·6절, UX-omikuji-draw-i3-02 share_box).
 *
 * 한 줄 글은 `displayShareUrl(url)` 이고 복사·공유·직접 복사 칸은 전체 주소를 쓴다.
 * 복사에 성공하면 2초 동안 완료 글을 보이고 `omikuji_share`(link)를 보낸다.
 * 클립보드가 없거나 거절하면 이벤트 없이 읽기 전용 칸을 열어 주소 전체를 선택해 둔다.
 * 「공유」 는 시스템 공유가 있으면 한 번 부르고 없으면 「링크 복사」 와 같게 처리한다.
 */

import { useEffect, useRef, useState } from "react";
import type { JSX } from "react";

import { trackEvent } from "@/lib/analytics/client";
import type { OmikujiGrade } from "@/server/omikuji/grades";
import { displayShareUrl } from "@/server/omikuji/paths";

import { CALM_URL_LINE, CALM_WRAP } from "./calm";
import type { OmikujiResultCopy } from "./copy";
import { canNativeShare, copyShareUrl, nativeShare, shareImageFile } from "./share-actions";
import { useShareImage } from "./share-image-context";
import { uxKeyE20261119I2, uxKeyI3 } from "./ux-key";

/** 레지스트리에 없어 앞 증분 Key 를 그대로 쓰는 요소(상자·주소 줄·직접 복사 칸)다. */
const key = (element: string) => uxKeyI3("02", element);

const COPY_DONE_MS = 2000;

export interface OmikujiShareBoxProps {
  url: string;
  grade: OmikujiGrade;
  copy: OmikujiResultCopy;
  nav?: Navigator;
}

const buttonClass = `flex min-h-11 flex-1 items-center justify-center rounded-full border border-[var(--color-line)] px-4 text-sm font-semibold text-[var(--color-text)] ${CALM_WRAP}`;

export function OmikujiShareBox(props: OmikujiShareBoxProps): JSX.Element {
  const { url, grade, copy, nav } = props;
  const image = useShareImage();
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const field = useRef<HTMLTextAreaElement | null>(null);
  const sharing = useRef(false);

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  // 직접 복사 칸이 열린 직후 포커스를 주고 주소 전체를 선택한다.
  useEffect(() => {
    if (!manual) return;
    field.current?.focus();
    field.current?.select();
  }, [manual]);

  const copyLink = async () => {
    const outcome = await copyShareUrl(url, nav);
    if (outcome === "copied") {
      setManual(false);
      setCopied(true);
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), COPY_DONE_MS);
      trackEvent("omikuji_share", { grade, method: "link" });
    } else {
      setManual(true);
    }
  };

  const share = async () => {
    if (!canNativeShare(nav)) {
      await copyLink();
      return;
    }
    // 공유 시트가 열려 있는 동안 다시 누르면 InvalidStateError 가 나 허위 복사로 번지므로 막는다.
    if (sharing.current) return;
    sharing.current = true;
    try {
      const blob = image.ready();
      const outcome = await nativeShare({ url, file: blob === null ? null : shareImageFile(blob) }, nav);
      if (outcome === "shared") trackEvent("omikuji_share", { grade, method: "native" });
      else if (outcome === "failed") await copyLink();
    } finally {
      sharing.current = false;
    }
  };

  return (
    <div data-ux-key={key("share_box")} className="flex flex-col gap-3 rounded-xl border border-[var(--color-line)] p-4">
      <p className={`text-sm font-semibold ${CALM_WRAP}`}>{copy.shareBoxLabel}</p>
      <p data-ux-key={key("share_url")} className={`${CALM_URL_LINE} text-xs text-[var(--color-muted)]`}>
        {displayShareUrl(url)}
      </p>
      <div className="flex gap-2">
        <button type="button" data-ux-key={uxKeyE20261119I2("02", "share_button")} onClick={share} className={buttonClass}>
          {copy.shareButton}
        </button>
        <button type="button" data-ux-key={uxKeyE20261119I2("02", "copy_link")} onClick={copyLink} className={buttonClass}>
          {copied ? copy.copyDone : copy.copyButton}
        </button>
      </div>
      {manual && (
        <>
          <p data-ux-key={key("copy_manual_note")} role="status" className={`${CALM_WRAP} text-xs leading-relaxed text-[var(--color-muted)]`}>
            {copy.copyManualNote}
          </p>
          <textarea
            ref={field}
            data-ux-key={key("copy_manual_field")}
            readOnly
            rows={3}
            aria-label={copy.copyManualFieldLabel}
            value={url}
            className="w-full resize-none rounded-md border border-[var(--color-line)] bg-transparent p-2 text-xs"
          />
        </>
      )}
    </div>
  );
}
