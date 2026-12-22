// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * 뽑기 입구와 신년 운세 입구를 단 한국어 첫 화면이 그 두 링크 말고는 변경 전 기준과 같은지 보는 인수 시험이다. TC-ko-omikuji-2026-11-002 를 본다(oracle: widget).
 *
 * 머리 단언은 기준 파일 성질만 본다(sourceCommit 40자 hex, ko 카드 3·en 카드 2, ko 의 CARD_PERSONAL → /birth).
 * 입구 요소·이벤트처럼 다른 task 가 채울 값은 머리에서 견주지 않는다(plan-qa-07).
 * 기준 덤프와 지금 덤프는 같은 대체(결과 수 null, 그룹 단계 열림, 영어 켬)로 뽑는다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { homePageElement } from "@/components/home/home-page-element";

import { dumpHomeBaseline, readHomeBaseline } from "./home-baseline";
import { BIRTH, CARD_PERSONAL, OMIKUJI, allByKey, classWords } from "./support/constants";
import { ancestorChain, entryParts } from "./support/dom";

/** newyear-screens 에픽이 첫 화면 서비스 이름 아래에 더한 신년 운세 입구의 주소다. */
const NEWYEAR = "/newyear";

vi.setConfig({ testTimeout: 120_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/server/home/reading-count", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getHomeReadingCount: async () => null,
}));

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

/** 기준 파일 머리 단언이다(테스트 계획 1절 공통 규칙). */
function assertBaselineHead(): void {
  const baseline = readHomeBaseline();
  expect(baseline.sourceCommit, "sourceCommit 은 40자 소문자 hex").toMatch(/^[0-9a-f]{40}$/);
  expect(baseline.locales.ko.cards, "ko 카드 3개").toHaveLength(3);
  expect(baseline.locales.en.cards, "en 카드 2개").toHaveLength(2);
  expect(
    baseline.locales.ko.cards.some((card) => card.key === CARD_PERSONAL && card.href === BIRTH),
    "ko 카드에 CARD_PERSONAL → /birth",
  ).toBe(true);
}

/** 다중집합 차이 `a - b` 다. */
function multisetMinus(a: readonly string[], b: readonly string[]): string[] {
  const left = [...b];
  const rest: string[] = [];
  for (const item of a) {
    const at = left.indexOf(item);
    if (at >= 0) left.splice(at, 1);
    else rest.push(item);
  }
  return rest;
}

describe("TC-ko-omikuji-2026-11-002 기준과 같은 첫 화면", () => {
  it("TC-ko-omikuji-2026-11-002 입구를 단 한국어 첫 화면의 기능 줄 셋과 주 행동은 변경 전 기준과 글자·링크 대상이 같고 링크 목록에는 신년 운세 입구 /newyear 와 /omikuji 만 하나씩 늘며 입구는 채운 버튼 꼴이 아니다", async () => {
    assertBaselineHead();
    const now = await dumpHomeBaseline("ko");
    const base = readHomeBaseline().locales.ko;

    // (1) 기능 줄 셋
    expect(now.cards, "기능 줄은 순서까지 기준과 같다").toEqual(base.cards);
    expect(now.cards.find((card) => card.key === CARD_PERSONAL)?.href, "CARD_PERSONAL href").toBe(BIRTH);
    // (2) 결과 수 줄
    expect(now.readingCountPresent, "결과 수 줄 유무").toBe(base.readingCountPresent);
    // (3) 링크 목록
    expect(multisetMinus(now.links, base.links).sort(), "늘어난 링크는 /newyear 와 /omikuji 하나씩").toEqual([NEWYEAR, OMIKUJI]);
    expect(multisetMinus(base.links, now.links), "없어지거나 바뀐 링크 0").toEqual([]);

    // (4) 입구는 채운 버튼 꼴이 아니다
    const { container } = render(await homePageElement("ko"));
    const parts = entryParts(container);
    expect(parts.entry, "입구 링크").not.toBeNull();
    expect(parts.group, "입구 묶음(LEAD 와 ENTRY 를 함께 담는 조상)").not.toBeNull();
    if (parts.entry === null || parts.group === null) return;
    const words = ancestorChain(parts.entry, parts.group).flatMap(classWords);
    const filled = words.filter((word) => word.startsWith("bg-") || word.startsWith("border") || word.startsWith("shadow") || word === "rounded-full");
    expect(filled, "입구 링크부터 입구 묶음까지 채움·테두리·그림자 낱말").toEqual([]);
    const personal = allByKey(container, CARD_PERSONAL)[0] ?? null;
    expect(personal, "CARD_PERSONAL 요소").not.toBeNull();
    expect(parts.entry.getAttribute("class") ?? "", "입구 클래스는 CARD_PERSONAL 클래스와 다르다").not.toBe(personal?.getAttribute("class") ?? "");
  });
});
