/**
 * epic-20261102 인수 테스트가 함께 쓰는 입력 픽스처와 시계 도우미다.
 *
 * - 생년월일 픽스처는 TC 가 입력 칸에 넣는 값이다. 금지 문자열은 TC-026 이 주소·쿠키·GA4 요청에 새지 않았는지 찾는 값이다.
 * - 시계는 `Date` 만 가짜로 바꾼다. `setTimeout` 같은 타이머는 실제 그대로 돌아야 지연 대역과 결제 흐름이 끝난다(테스트 계획 1절 「시각」).
 */

import { vi } from "vitest";

import type { BirthFixtureInput } from "@/components/start-intent/birth-flow";

/** 생년월일 입력 픽스처다. 나머지 칸(성별·이름)은 채우지 않는다. */
export const BIRTH_FIXTURE = {
  birthDate: "1990-05-17",
  birthTime: "08:30",
  birthPlace: "Seoul",
} as const satisfies BirthFixtureInput;

/** 주소·쿠키·GA4 요청에 들어가면 안 되는 문자열이다. 날짜는 흔한 표기 셋을 모두 둔다. */
export const BIRTH_FORBIDDEN_STRINGS = ["1990-05-17", "19900517", "1990.05.17", "08:30", "Seoul", "08%3A30", "08%3a30", "1990%2D05%2D17", "1990%2d05%2d17", "1990%2E05%2E17", "1990%2e05%2e17"] as const;

/** 기준 시각이다. 한국 시각 2026-11-02 10:00 이다. */
export const NOW_ISO = "2026-11-02T10:00:00+09:00";

/** 호출마다 새 `Date` 를 낸다. 같은 객체를 돌려주면 한 TC 가 바꾼 값이 다른 TC 로 샌다. */
export const NOW = (): Date => new Date(NOW_ISO);

/** GA4 측정 ID 픽스처다. 실제 값이 아니다. */
export const MEASUREMENT_ID = "G-TEST1234";

/** 사이트 원점이다. jsdom 주소와 쿠키 `Domain` 이 이 값을 따른다. */
export const SITE_ORIGIN = "https://crossfate.app";

/** `Date` 만 기준 시각으로 고정한다. 타이머는 건드리지 않는다. */
export function useFixedNow(): void {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW());
}

/** `useFixedNow` 로 바꾼 시계를 되돌린다. */
export function restoreClock(): void {
  vi.useRealTimers();
}
