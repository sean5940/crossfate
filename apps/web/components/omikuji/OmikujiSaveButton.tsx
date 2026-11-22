"use client";

/**
 * 결과 이미지 저장 버튼이다 (ADR-0042 2.5·6절, UX-omikuji-draw-i3-02 save_image·save_status).
 *
 * 버튼이 처음 보이면 `omikuji_share_view` 를 한 번 보내고 이미지를 미리 그려 둔다. 눌렀을 때 바로 저장 시트가 뜨게 하려는 것이다.
 * iOS 는 사용자 동작 밖에서 시작한 파일 저장과 공유를 막는다.
 * 저장하면 안내와 `omikuji_share`(image)를 낸다. 저장 창을 닫으면 아무것도 내지 않는다.
 * 이미지 만들기나 저장이 실패하면 저장 상태 문단에 안내를 쓰고 이벤트는 내지 않는다.
 * 저장 상태 문단은 평소에도 DOM 에 있다. 위 간격 `mt-2` 는 문구가 있을 때만 줘서 비었을 때는 높이를 차지하지 않게 한다.
 */

import { useEffect, useState } from "react";
import type { JSX } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { trackEvent } from "@/lib/analytics/client";
import type { OmikujiGrade } from "@/server/omikuji/grades";

import { CALM_WRAP } from "./calm";
import type { OmikujiResultCopy } from "./copy";
import { saveShareImage } from "./share-image";
import { useShareImage } from "./share-image-context";
import { uxKeyE20261119I2 } from "./ux-key";

type SaveState = "idle" | "busy" | "done" | "failed";

export function OmikujiSaveButton(props: {
  grade: OmikujiGrade;
  copy: OmikujiResultCopy;
  save?: typeof saveShareImage;
}): JSX.Element {
  const { grade, copy, save = saveShareImage } = props;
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
          className={`flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--color-gold)] px-6 text-base font-bold text-[var(--color-card)] ${CALM_WRAP} aria-disabled:opacity-60`}
        >
          {busy ? copy.saveBusy : copy.saveButton}
        </button>
      </TrackOnFirstView>
      <p className={`mt-2 ${CALM_WRAP} text-xs leading-relaxed text-[var(--color-muted)]`}>{copy.saveNote}</p>
      <p
        data-ux-key={uxKeyE20261119I2("02", "save_status")}
        aria-live="polite"
        className={statusText === null ? `min-h-0 ${CALM_WRAP} text-sm font-semibold` : `mt-2 ${CALM_WRAP} text-sm font-semibold`}
      >
        {statusText}
      </p>
    </div>
  );
}
