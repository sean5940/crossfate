"use client";

/**
 * 결과 이미지 저장 버튼이다 (ADR-0042 2.5·6절, UX-omikuji-draw-i3-02 save_image·save_status).
 *
 * 버튼이 처음 보이면 `omikuji_share_view` 를 한 번 보내고 이미지를 미리 그려 둔다. 눌렀을 때 바로 저장 시트가 뜨게 하려는 것이다.
 * iOS 는 사용자 동작 밖에서 시작한 파일 저장과 공유를 막는다.
 * 저장하면 안내와 `omikuji_share`(image)를 낸다. 저장 창을 닫으면 아무것도 내지 않는다.
 * 이미지 만들기나 저장이 실패하면 저장 상태 문단에 안내를 쓰고 이벤트는 내지 않는다.
 * 저장 영역은 「버튼 → 저장 상태 문단 → 저장 안내」 순서다(ADR-0048 2.1~2.3).
 * 부모는 자식 사이 간격을 두지 않고 문단과 안내가 각자 위 여백만 가진다. 문단이 비면 자식도 여백도 0 이라
 * 버튼과 안내 사이가 8px 한 칸이고 문구가 차면 문단 앞뒤가 8px 씩 두 칸이다.
 * 저장 상태 문단은 평소에도 DOM 에 있다(`aria-live` 영역이라 문구가 들어오기 전에 읽는 프로그램이 안다).
 * 글이 있는 요소에는 `CALM_WRAP` 을 붙여 좁은 화면에서 넘치지 않게 한다.
 */

import { useEffect, useState } from "react";
import type { JSX } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { trackEvent } from "@/lib/analytics/client";
import type { OmikujiAnyGrade } from "@/server/omikuji/grades";

import { CALM_OUTLINE, CALM_PRIMARY, CALM_WRAP } from "./calm";
import type { OmikujiResultCopy } from "./copy";
import { SAVE_NOTE_MARGIN_CLASS, saveStatusMarginClass } from "./save-gap";
import { saveShareImage } from "./share-image";
import { useShareImage } from "./share-image-context";
import { uxKeyE20261119I2, uxKeyI6 } from "./ux-key";

type SaveState = "idle" | "busy" | "done" | "failed";

/** 저장 버튼 꼴이다. 옛 판은 주 버튼, 쪽지 판은 본편 길이 주 행동이라 테두리 버튼이다(UX-epic-20261220-02). */
export type OmikujiSaveVariant = "primary" | "outline";

const SAVE_BUTTON_CLASS: Readonly<Record<OmikujiSaveVariant, string>> = {
  primary: CALM_PRIMARY,
  outline: `${CALM_OUTLINE} w-full bg-[var(--color-card)]`,
};

export function OmikujiSaveButton(props: {
  grade: OmikujiAnyGrade;
  copy: OmikujiResultCopy;
  save?: typeof saveShareImage;
  variant?: OmikujiSaveVariant;
}): JSX.Element {
  const { grade, copy, save = saveShareImage, variant = "primary" } = props;
  const image = useShareImage();
  const [state, setState] = useState<SaveState>("idle");
  const [node, setNode] = useState<Element | null>(null);

  // 버튼이 처음 보이면 이미지를 미리 그린다. 실패는 누른 뒤에 다시 시도하니 여기서는 삼킨다.
  useEffect(() => {
    if (node === null || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      image.ensure().catch(() => undefined);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, image]);

  const onClick = async () => {
    if (state === "busy") return;
    setState("busy");
    try {
      const blob = await image.ensure();
      const outcome = await save(blob);
      if (outcome === "saved") {
        setState("done");
        trackEvent("omikuji_share", { grade, method: "image" });
      } else {
        setState("idle");
      }
    } catch {
      setState("failed");
    }
  };

  const busy = state === "busy";
  const statusText = state === "done" ? copy.saveDone : state === "failed" ? copy.saveFailed : null;
  return (
    <div aria-busy={busy} className="flex flex-col">
      <TrackOnFirstView event="omikuji_share_view" params={{ grade }}>
        <button
          ref={setNode}
          type="button"
          data-ux-key={uxKeyE20261119I2("02", "save_image")}
          aria-disabled={busy}
          onClick={onClick}
          className={`${SAVE_BUTTON_CLASS[variant]} ${CALM_WRAP} aria-disabled:bg-[var(--color-ink-soft)] aria-disabled:text-[var(--color-muted)]`}
        >
          {busy ? copy.saveBusy : copy.saveButton}
        </button>
      </TrackOnFirstView>
      <p
        data-ux-key={uxKeyE20261119I2("02", "save_status")}
        aria-live="polite"
        className={`${saveStatusMarginClass(statusText !== null)} ${CALM_WRAP} text-sm font-semibold`.trim()}
      >
        {statusText}
      </p>
      <p
        data-ux-key={uxKeyI6("02", "save_note")}
        className={`${SAVE_NOTE_MARGIN_CLASS} ${CALM_WRAP} text-xs leading-relaxed text-[var(--color-muted)]`}
      >
        {copy.saveNote}
      </p>
    </div>
  );
}
