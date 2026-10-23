/**
 * 운세 달력 화면의 UX Key 를 만드는 모듈이다 (ADR-0006 6절 `ux-key.ts`).
 * 속성 이름은 열어보기 화면과 같은 `data-ux-key` (`components/open-step/ux-key.ts` 의 `UX_KEY_ATTR`)다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import { UX_KEY_ATTR } from "@/components/open-step/ux-key";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

export type FortuneCalendarScreen = "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09";

/** `ux.fortune_calendar.<NN>.<element>` 꼴을 낸다. */
export function fcKey(screen: FortuneCalendarScreen, element: string): string {
  return `ux.fortune_calendar.${screen}.${element}`;
}

/** 요소에 펼쳐 붙이는 `data-ux-key` 속성 객체를 낸다. */
export function fcKeyAttr(screen: FortuneCalendarScreen, element: string): Record<string, string> {
  return { [UX_KEY_ATTR]: fcKey(screen, element) };
}

export function deepScreenOf(product: PeriodProduct): "01" | "03" | "07" {
  switch (product) {
    case "week-deep":
      return "01";
    case "year-deep":
      return "03";
    case "group-deep":
      return "07";
    default: {
      const unreachable: never = product;
      return unreachable;
    }
  }
}

export function checkoutScreenOf(product: PeriodProduct): "02" | "04" | "08" {
  switch (product) {
    case "week-deep":
      return "02";
    case "year-deep":
      return "04";
    case "group-deep":
      return "08";
    default: {
      const unreachable: never = product;
      return unreachable;
    }
  }
}

/** group-deep 만 `open_notice` 다. */
export function openNoticeElement(product: PeriodProduct): "anyone_opens_notice" | "open_notice" {
  return product === "group-deep" ? "open_notice" : "anyone_opens_notice";
}
