"use client";

/**
 * 결과 이미지 저장 버튼이다 (ADR-0035 2.7·6절, UX-omikuji-draw-02).
 *
 * 버튼이 화면에 가까워지면 이미지를 한 번 미리 그려 두고 누를 때 그 결과를 쓴다.
 * iOS 공유 시트는 누름 처리 안에서 불러야 열리므로 누른 뒤 기다리는 시간을 줄이려는 것이다.
 */

import { useEffect, useRef, useState, type JSX } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { trackEvent } from "@/lib/analytics/client";
import type { OmikujiGrade } from "@/server/omikuji/grades";

import { buttonPrimary } from "../ui";
import type { OmikujiResultCopy } from "./copy";
import { createShareImageSlot, renderShareImage, saveShareImage, type ShareImageSlot, type ShareImageSpec } from "./share-image";

const UX = "ux.omikuji_draw.02.";

type SaveState = "idle" | "busy" | "done" | "failed";

/** 느낌표 원이다. 장식이라 읽지 않는다. */
function AlertIcon(): JSX.Element {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0 text-[var(--color-split)]" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M8 1.5a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13M8 4.75v3.5M8 11.25h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function OmikujiSaveButton(props: {
  spec: ShareImageSpec;
  grade: OmikujiGrade;
  copy: OmikujiResultCopy;
  /** 링크 상자와 이미지 한 장을 나눠 쓸 때 넘긴다. 없으면 이 버튼이 자기 칸을 만든다. */
  slot?: ShareImageSlot;
}): JSX.Element {
  const { spec, grade, copy } = props;
  const [ownSlot] = useState(() => createShareImageSlot(() => renderShareImage(spec)));
  const slot = props.slot ?? ownSlot;
  const [state, setState] = useState<SaveState>("idle");
  // 다시 그려지기 전에 두 번 눌러도 저장을 한 번만 한다.
  const busy = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prefetch = () => void slot.ensure().catch(() => undefined);
    const button = buttonRef.current;
    if (button === null || typeof IntersectionObserver === "undefined") {
      prefetch();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        prefetch();
      },
      { rootMargin: "200px" },
    );
    observer.observe(button);
    return () => observer.disconnect();
  }, [slot]);

  async function save() {
    if (busy.current) return;
    busy.current = true;
    setState("busy");
    try {
      const outcome = await saveShareImage(await slot.ensure());
      if (outcome === "saved") {
        setState("done");
        trackEvent("omikuji_share", { grade, method: "image" });
      } else {
        setState("idle");
      }
    } catch {
      setState("failed");
    } finally {
      busy.current = false;
    }
  }

  const failed = state === "failed";
  const status = state === "done" ? copy.saveDone : failed ? copy.saveFailed : "";

  return (
    <div className="flex flex-col gap-3">
      <TrackOnFirstView event="omikuji_share_view" params={{ grade }}>
        <button
          ref={buttonRef}
          type="button"
          data-ux-key={`${UX}save_image`}
          onClick={save}
          disabled={state === "busy"}
          className={`${buttonPrimary} w-full break-keep px-5`}
        >
          {state === "busy" ? copy.saveBusy : copy.saveButton}
        </button>
      </TrackOnFirstView>
      <div
        role={failed ? "alert" : undefined}
        className={failed ? "flex gap-2 rounded-xl bg-[var(--color-ink-soft)] p-3 text-sm font-bold leading-relaxed" : "text-sm leading-relaxed"}
      >
        {failed && <AlertIcon />}
        <p data-ux-key={`${UX}save_status`} aria-live="polite">
          {status}
        </p>
      </div>
      <p className="text-sm leading-relaxed text-[var(--color-muted)]">{copy.saveNote}</p>
    </div>
  );
}
