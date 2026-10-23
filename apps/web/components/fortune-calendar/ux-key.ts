/**
 * 운세 달력 화면의 UX Key 를 만드는 모듈의 스텁이다 (ADR-0006 6절 `ux-key.ts`). TASK-4 이후 채운다.
 * 스텁은 빈 문자열과 첫 화면 값을 돌려준다.
 * 속성 이름은 열어보기 화면과 같은 `data-ux-key` (`components/open-step/ux-key.ts` 의 `UX_KEY_ATTR`)다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import type { PeriodProduct } from "@/server/purchases/purchase-store";

export type FortuneCalendarScreen = "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09";

/** `ux.fortune_calendar.<NN>.<element>` 꼴을 낸다. */
export function fcKey(_screen: FortuneCalendarScreen, _element: string): string {
  return "";
}

export function deepScreenOf(_product: PeriodProduct): "01" | "03" | "07" {
  return "01";
}

export function checkoutScreenOf(_product: PeriodProduct): "02" | "04" | "08" {
  return "02";
}

/** group-deep 만 `open_notice` 다. */
export function openNoticeElement(_product: PeriodProduct): "anyone_opens_notice" | "open_notice" {
  return "anyone_opens_notice";
}
