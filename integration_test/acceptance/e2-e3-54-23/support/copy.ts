/**
 * e2-e3-54-23 인수 테스트가 기대값으로 쓰는 문구 상수다.
 * 값은 brief 5.1·5.2절 「보이는 문구」 표에서 글자 그대로 옮겼다. 구현 상수를 읽어 만들지 않는다.
 *
 * `assertCopyEqualsAdrConstants` 는 시기 문장 여섯과 진입 문구 둘을 구현 상수와 글자 비교한다.
 * 반응 항목 문구는 대응하는 ADR 상수 이름이 아직 없어 견주지 않는다. TC 가 화면 DOM 과 이 상수를 견준다.
 * TASK-0a 스텁에서는 구현 상수가 비어 있어 실패하는 것이 정상이다. 그래서 `env:` 테스트는 이 함수를 부르지 않는다.
 */

import { expect } from "vitest";

import { loadNarrate } from "./axes-access";

export { flattenCopyStrings } from "../../epic-20261102/support/copy";

export const TIMING_SENTENCES_EXPECTED = {
  ko: {
    early: "일찍 피는 편이에요. 이른 시기에 시작한 일이 길게 힘이 돼요.",
    mid: "한창때 피는 편이에요. 경험이 쌓인 중반에 흐름이 크게 열려요.",
    late: "늦게 피는 편이에요. 천천히 쌓은 것이 뒤로 갈수록 빛을 봐요.",
  },
  en: {
    early: "You tend to bloom early. What you start early keeps carrying you for a long time.",
    mid: "You tend to bloom in your prime. Things open up once experience has built up.",
    late: "You tend to bloom late. What you build slowly shines brighter over time.",
  },
} as const;

/** luck-deep 진입 문구다. ko 는 가격이 붙은 전체 글이고 en 은 가격 없는 글이다. */
export const ENTRY_LABEL_EXPECTED = {
  ko: "10년 단위 인생 흐름 상세 보기 (1,000원)",
  en: "See your life flow in 10-year steps",
} as const;

export const REACTION_COPY_EXPECTED = {
  ko: {
    yes: "맞다",
    no: "아니다",
    saved: "저장됨",
    clearHint: "같은 답을 다시 누르면 저장한 답을 지워요",
    progress: "처리하는 중…",
    errorServer: "처리하지 못했어요. 다시 눌러 주세요.",
    errorOffline: "인터넷에 연결되어 있지 않아 처리하지 못했어요. 연결을 확인하고 다시 눌러 주세요.",
  },
  en: {
    yes: "That's me",
    no: "Not me",
    saved: "Saved",
    clearHint: "Tap the same answer again to remove it",
    progress: "Processing…",
    errorServer: "We couldn't process that. Please tap again.",
    errorOffline: "You're offline, so we couldn't process that. Check your connection and tap again.",
  },
} as const;

/** 문구 상수 전부다. 빈 문자열을 세는 `env:` 테스트가 쓴다. */
export const ALL_COPY = {
  TIMING_SENTENCES_EXPECTED,
  ENTRY_LABEL_EXPECTED,
  REACTION_COPY_EXPECTED,
} as const;

/**
 * 이 파일의 상수와 구현 상수가 글자 그대로 같은지 단언한다.
 * 어긋난 칸을 `칸: 기대 / 실제` 로 모아 한 번에 보여 준다.
 * 진입 문구의 `{price}` 틀은 `luckDeepEntryLabel` 이 채운 값으로 견준다.
 */
export async function assertCopyEqualsAdrConstants(): Promise<void> {
  const narrate = await loadNarrate();
  const { luckDeepEntryLabel } = await import("@/components/result-layout/timing-messages");
  const mismatches: string[] = [];
  const same = (label: string, expected: string, actual: string | undefined): void => {
    if (expected !== actual) mismatches.push(`${label}: 기대 ${JSON.stringify(expected)} / 실제 ${JSON.stringify(actual)}`);
  };

  for (const locale of ["ko", "en"] as const) {
    for (const band of ["early", "mid", "late"] as const) {
      same(`TIMING_SENTENCES.${locale}.${band}`, TIMING_SENTENCES_EXPECTED[locale][band], narrate.TIMING_SENTENCES[locale][band]);
    }
  }

  const koPrice = narrate.products("ko")["luck-deep"].priceLabel;
  same("luckDeepEntryLabel(ko, 가격)", ENTRY_LABEL_EXPECTED.ko, luckDeepEntryLabel("ko", koPrice));
  same("luckDeepEntryLabel(en, null)", ENTRY_LABEL_EXPECTED.en, luckDeepEntryLabel("en", null));

  expect(mismatches, "문구 상수가 구현 상수와 다른 칸").toEqual([]);
}
