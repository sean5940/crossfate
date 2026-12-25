"use client";

/**
 * 뽑기 링크 공유 상자다 (ADR-0042 2.5·6절, UX-omikuji-draw-i3-02 share_box).
 *
 * 한 줄 글은 `displayShareUrl(url)` 이고 복사·공유·직접 복사 칸은 전체 주소를 쓴다.
 * 복사에 성공하면 2초 동안 완료 글을 보이고 `omikuji_share`(link)를 보낸다.
 * 클립보드가 없거나 거절하면 이벤트 없이 읽기 전용 칸을 열어 주소 전체를 선택해 둔다.
 * 「공유」 는 시스템 공유가 있으면 한 번 부르고 없으면 「링크 복사」 와 같게 처리한다.
 *
 * `surface` 를 받으면 위의 모든 주소에 화면 표지를 붙이고 `share_view`·`share_click` 을 보낸다(ADR-0076 2.4·2.6).
 * `share_click` 은 누름마다 1건이다. 시트를 부를 때 system 을 보내므로 닫거나 실패해도 system 이다. 시트가 없어 복사로 대신하면 link 다.
 */

import { useEffect, useRef, useState } from "react";
import type { JSX } from "react";

import { KR_CAPTION, KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { markedShareUrl, trackShareClick } from "@/components/share/share-surface";
import { ShareViewTracker } from "@/components/share/ShareViewTracker";
import { trackEvent } from "@/lib/analytics/client";
import type { OmikujiAnyGrade } from "@/server/omikuji/grades";
import { displayShareUrl } from "@/server/omikuji/paths";

import type { OmikujiActionCopy } from "./client-texts";
import { canNativeShare, copyShareUrl, nativeShare, shareImageFile } from "./share-actions";
import { useShareImage } from "./share-image-context";
import { uxKeyE20261119I2, uxKeyI3 } from "./ux-key";

/** 레지스트리에 없어 앞 증분 Key 를 그대로 쓰는 요소(상자·주소 줄·직접 복사 칸)다. */
const key = (element: string) => uxKeyI3("02", element);

const COPY_DONE_MS = 2000;

export interface OmikujiShareBoxProps {
  url: string;
  grade: OmikujiAnyGrade;
  copy: OmikujiActionCopy;
  nav?: Navigator;
  /** 공유 링크에 붙일 화면 표지(ADR-0076 6절). */
  surface?: "omikuji";
  /** 주소에 화면 표지가 이미 있으면 참이다. 이벤트만 `surface` 로 보내고 주소는 그대로 쓴다. */
  isMarked?: boolean;
  /** 기기 공유 시트에 주소와 함께 보낼 글이다. 없으면 보내지 않는다. */
  shareText?: string;
}

const buttonClass = `${KR_SECONDARY_BUTTON} min-w-0 flex-1`;

export function OmikujiShareBox(props: OmikujiShareBoxProps): JSX.Element {
  const { grade, copy, nav, surface } = props;
  const url = props.isMarked === true ? props.url : markedShareUrl(props.url, surface);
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

  const writeLink = async () => {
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

  const copyLink = async () => {
    trackShareClick(surface, "copy");
    await writeLink();
  };

  const share = async () => {
    if (!canNativeShare(nav)) {
      await copyLink();
      return;
    }
    // 공유 시트가 열려 있는 동안 다시 누르면 InvalidStateError 가 나 허위 복사로 번지므로 막는다.
    if (sharing.current) return;
    sharing.current = true;
    trackShareClick(surface, "native");
    try {
      const blob = image.ready();
      const outcome = await nativeShare({ url, file: blob === null ? null : shareImageFile(blob, image.fileName), text: props.shareText }, nav);
      if (outcome === "failed") {
        // 이 누름은 시트를 부를 때 이미 셌다. 대신하는 복사는 다시 세지 않는다.
        await writeLink();
        return;
      }
      if (outcome === "shared") trackEvent("omikuji_share", { grade, method: "native" });
    } finally {
      sharing.current = false;
    }
  };

  const box = (
    <div data-ux-key={key("share_box")} className="flex flex-col gap-3 border-2 border-(--kr-seam-line) p-5">
      <p className={KR_LABEL}>{copy.shareBoxLabel}</p>
      <p data-ux-key={key("share_url")} className={`truncate ${KR_CAPTION} text-(--kr-text-muted)`}>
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
          <p data-ux-key={key("copy_manual_note")} role="status" className={KR_CAPTION}>
            {copy.copyManualNote}
          </p>
          <textarea
            ref={field}
            data-ux-key={key("copy_manual_field")}
            readOnly
            rows={3}
            aria-label={copy.copyManualFieldLabel}
            value={url}
            className="w-full resize-none rounded-[4px] border-[1.5px] border-(--kr-text) bg-transparent p-3 text-[16px] leading-[26px]"
          />
        </>
      )}
    </div>
  );
  return surface === undefined ? box : <ShareViewTracker surface={surface}>{box}</ShareViewTracker>;
}
