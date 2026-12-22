/**
 * e2-e3-54-23 인수 테스트가 기대값으로 쓰는 문구 상수다.
 * 시기 문장과 진입 문구는 brief 5.1·5.2절 「보이는 문구」 표에서 글자 그대로 옮겼고 구현 상수를 읽어 만들지 않는다.
 * 반응 항목 문구 가운데 epic-20261104 가 바꾸는 칸(맞다·아니다·저장됨·처리하는 중·서버 오류·오프라인 오류)만 ADR-0029 2.9 에 따라
 * `REACTION_MESSAGES_KO` 에서 읽는다.
 *
 * `assertCopyEqualsAdrConstants` 는 시기 문장 여섯과 진입 문구 둘을 구현 상수와 글자 비교한다.
 * 반응 항목 문구는 대응하는 ADR 상수 이름이 아직 없어 견주지 않는다. TC 가 화면 DOM 과 이 상수를 견준다.
 * TASK-0a 스텁에서는 구현 상수가 비어 있어 실패하는 것이 정상이다. 그래서 `env:` 테스트는 이 함수를 부르지 않는다.
 */

import { expect } from "vitest";

import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";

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

/**
 * 화면에 보일 시기 문장의 구간이다. ADR-0073 2.2 를 시험이 따로 옮긴 것이고 구현의 맞춤 함수를 부르지 않는다.
 * 제목 방향도 유형 키에서 읽지 않고 소축 점수로 계산한다. E2 는 양수가 조기라 부호를 뒤집고 0 은 만기다(ADR-0073 2.1).
 * 「만기」 제목에 early 이거나 「조기」 제목에 late 이면 가운데 문장을 보인다. E2 판정 구간 자체는 그대로다.
 */
export function shownTimingBandExpected(
  band: "early" | "mid" | "late",
  { E1, E2, E3 }: { readonly E1: number; readonly E2: number; readonly E3: number },
): "early" | "mid" | "late" {
  const opposite = (E1 - E2 + E3) / 3 >= 0 ? "early" : "late";
  return band === opposite ? "mid" : band;
}

/**
 * luck-deep 진입 문구다. ko 는 화면 명세 3절의 ko 판 가격 예시 줄이고 en 은 가격 없는 글이다.
 * ko 줄의 금액은 예시라 화면 기대값으로 쓰지 않는다. 화면의 금액은 그 접속의 `salePriceLabel` 과 견준다(테스트 계획 1절 「진입 글의 금액」).
 */
export const ENTRY_LABEL_EXPECTED = {
  ko: "10년 단위 인생 흐름 상세 보기 (1,000원)",
  en: "See your life flow in 10-year steps",
} as const;

/** luck-deep 진입 문구 틀이다. ko 의 `{price}` 자리에 그 접속의 판매가 금액 글이 들어간다(테스트 계획 1절 「문구」). */
export const ENTRY_LABEL_TEMPLATE = {
  ko: "10년 단위 인생 흐름 상세 보기 ({price})",
  en: "See your life flow in 10-year steps",
} as const;

/**
 * 진입 틀 머리 글이다. 틀에서 `{price}` 와 그것을 감싼 괄호를 빼고 양끝 공백을 다듬은 글이다(테스트 계획 1절 「문구」).
 * 진입이 없어야 하는 렌더의 HTML 에 이 글이 0번 나오는지 본다. 금액이 무엇이든 숨겨 남긴 진입을 잡는다.
 */
export const ENTRY_LABEL_HEAD = {
  ko: ENTRY_LABEL_TEMPLATE.ko.replace("({price})", "").trim(),
  en: ENTRY_LABEL_TEMPLATE.en.replace("({price})", "").trim(),
} as const;

/**
 * 틀 채우기 머리 단언이다(TC-e2-e3-54-23-017 전제). `luckDeepEntryLabel` 이 틀에 금액 글을 채우는 꼴만 본다.
 * 두 금액은 채울 글의 예이고 판매가 기대값이 아니다.
 * 파일 머리·`beforeAll`·`describe` 머리에 두지 않고 TC-e2-e3-54-23-017 시험 몸체 첫머리에서만 부른다(TASK-23 2절).
 */
export async function assertEntryTemplateFillHead(): Promise<void> {
  const { luckDeepEntryLabel } = await import("@/components/result-layout/timing-messages");
  const rows: [string, string, string][] = [
    ["luckDeepEntryLabel('ko', '1,000원')", luckDeepEntryLabel("ko", "1,000원"), ENTRY_LABEL_EXPECTED.ko],
    ["luckDeepEntryLabel('ko', '2,900원')", luckDeepEntryLabel("ko", "2,900원"), "10년 단위 인생 흐름 상세 보기 (2,900원)"],
    ["luckDeepEntryLabel('en', '2,900원')", luckDeepEntryLabel("en", "2,900원"), ENTRY_LABEL_EXPECTED.en],
    ["luckDeepEntryLabel('en', null)", luckDeepEntryLabel("en", null), ENTRY_LABEL_EXPECTED.en],
  ];
  const mismatches = rows.filter(([, actual, expected]) => actual !== expected).map(([label, actual, expected]) => `${label}: 기대 ${JSON.stringify(expected)} / 실제 ${JSON.stringify(actual)}`);

  expect(mismatches, "머리: 진입 문구 틀에 금액 글을 채운 글이 화면 명세와 다른 칸").toEqual([]);
}

export const REACTION_COPY_EXPECTED = {
  ko: {
    yes: REACTION_MESSAGES_KO.yes,
    no: REACTION_MESSAGES_KO.no,
    saved: REACTION_MESSAGES_KO.saved,
    clearHint: "같은 답을 다시 누르면 저장한 답을 지워요",
    progress: REACTION_MESSAGES_KO.processing,
    errorServer: REACTION_MESSAGES_KO.errorServer,
    errorOffline: REACTION_MESSAGES_KO.errorOffline,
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
