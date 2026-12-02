/**
 * 광고 열기 묶음의 버튼 자리에 대신 서는 상태 띠다(확인 중·광고 없음·실패, UX-01·02).
 * 화면 상태를 정하는 일은 `RewardUnlockPanel` 이 하고 여기서는 그리기만 한다.
 * 점 셋 움직임은 `prefers-reduced-motion` 에서 멈춘다.
 */

import type { JSX } from "react";

import type { UnavailableReason } from "./unlock-state";
import { AD_UNAVAILABLE_REASON_ATTR } from "./ux-key";

const BAND_CLASS =
  "flex min-h-14 items-center gap-3 rounded-xl bg-[var(--color-gold)]/10 px-4 text-base font-bold text-[var(--color-text)] break-keep";
const DOT_CLASS = "h-2 w-2 rounded-full bg-[var(--color-gold)] animate-pulse motion-reduce:animate-none";
const ICON_CLASS = "h-4 w-4 shrink-0 text-[var(--color-gold-soft)]";

export type BandIcon = "info" | "alert" | "offline";

function BandIconSvg({ icon }: { icon: BandIcon }): JSX.Element {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={ICON_CLASS}
    >
      {icon === "info" ? (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </>
      ) : icon === "alert" ? (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4" />
          <path d="M12 16h.01" />
        </>
      ) : (
        <>
          <path d="M2 2l20 20" />
          <path d="M8.5 16.5a5 5 0 0 1 7 0" />
          <path d="M5 13a10 10 0 0 1 5.17-2.8" />
          <path d="M19 13a10 10 0 0 0-2.17-1.6" />
          <path d="M12 20h.01" />
        </>
      )}
    </svg>
  );
}

/** 서버 확인을 기다리는 동안의 띠. 점 셋이 차례로 깜박인다. */
export function CheckingBand({ uxKey, text }: { uxKey: string; text: string }): JSX.Element {
  return (
    <div data-ux-key={uxKey} role="status" className={BAND_CLASS}>
      <span aria-hidden="true" className="flex shrink-0 gap-1">
        <span className={DOT_CLASS} />
        <span className={`${DOT_CLASS} [animation-delay:200ms]`} />
        <span className={`${DOT_CLASS} [animation-delay:400ms]`} />
      </span>
      <span>{text}</span>
    </div>
  );
}

/** 광고 없음(`status`)과 실패(`alert`) 띠. 아이콘은 읽히지 않고 문장만 읽힌다. `reason` 이 있으면 못 여는 까닭을 속성으로 단다. */
export function NoticeBand(props: {
  uxKey: string;
  role: "status" | "alert";
  icon: BandIcon;
  text: string;
  reason?: UnavailableReason;
}): JSX.Element {
  const reasonAttr = props.reason === undefined ? {} : { [AD_UNAVAILABLE_REASON_ATTR]: props.reason };
  return (
    <div data-ux-key={props.uxKey} role={props.role} className={BAND_CLASS} {...reasonAttr}>
      <BandIconSvg icon={props.icon} />
      <span>{props.text}</span>
    </div>
  );
}
