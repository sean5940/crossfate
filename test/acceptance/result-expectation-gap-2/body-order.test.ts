// @vitest-environment node
/**
 * TC-result-expectation-gap-2-001: 결과 본문의 첫 요소가 운세 요약이고 유료 안내 자리가 있으면 그다음이 유료 안내 자리이며
 * 유형 덩어리는 둘 뒤에 온다. 지금 순서가 유형 먼저라 TASK-2 전에는 red 다.
 * 기대 순서는 AC 문장으로 시험이 따로 적고 `RESULT_BODY_CHILD_ORDER` 는 읽기만 한다(머리 단언).
 */
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";
import { JSDOM } from "jsdom";

import { RESULT_BODY_CHILD_ORDER } from "@/server/result-view/assemble";

import {
  expectEpicKeysMatch,
  FORTUNE_SUMMARY,
  PAID_SLOT,
  REACTION_LIST,
  RESULT_BODY,
  SECTION_LIST,
  TIMING_BLOCK,
  TYPE_BLOCK,
  TYPE_IMAGE,
  TYPE_NAME,
} from "./support/keys";
import { byKey, CONTEXTS, loadFixtures, renderResult, resetRenderContext } from "./support/result-render";

vi.setConfig({ testTimeout: 120_000 });
vi.mock("@/i18n/config", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/result-expectation-gap/support/english-context")).englishConfigModule(
    await importOriginal<typeof import("@/i18n/config")>(),
  ),
);
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("server-only", () => ({}));
vi.mock("@/server/result-view/result-reading-source", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/reading-fixture")).readingSourceModule);
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/browser-context")).requestCookieModule);
vi.mock("@/server/reactions/reaction-store", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/result-expectation-gap/support/store-swap")).reactionStoreModule(await importOriginal()),
);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/store-swap")).holderPurchaseStoreModule);
vi.mock("@/server/open-step/report-content-source", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/report-source-ids")).reportContentSourceModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/result-expectation-gap/page-render")).pageLibDbModule,
}));

afterEach(resetRenderContext);
afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** AC-result-expectation-gap-2-001 문장대로 시험이 적은 앞쪽 순서다. */
const AC_LEADING_ORDER = [FORTUNE_SUMMARY, PAID_SLOT, TYPE_BLOCK];

/**
 * `RESULT_BODY_CHILD_ORDER` 의 칸을 Key 로 옮긴다. 지금 값은 Key 전체 문자열이라 그대로 둔다. 요소 이름만 적힌 칸은 keys.md N절 Key 로 옮긴다.
 * 마지막 칸은 창작자면 반응 묶음, 다른 브라우저면 시기 특징이라(상수 주석) 시기 특징도 반응 묶음 칸으로 본다.
 */
function keyOfChildName(name: string): string {
  if (name.startsWith("ux.")) return name === TIMING_BLOCK ? REACTION_LIST : name;
  if (name === "section_list") return SECTION_LIST;
  if (name === "reaction_list") return REACTION_LIST;
  if (name === "timing_block") return REACTION_LIST;
  return `ux.result_expectation_gap.01.${name}`;
}

/** 한 렌더의 순서 위반 목록이다. 비어 있으면 통과다. */
function orderViolations(document: Document): string[] {
  const out: string[] = [];
  const bodies = byKey(document, RESULT_BODY);
  if (bodies.length !== 1) return [`result_body 수 ${bodies.length}`];
  const body = bodies[0] as Element;
  const children = Array.from(body.children).map((child) => child.getAttribute("data-ux-key") ?? `<${child.tagName.toLowerCase()}>`);
  const hasSlot = children.includes(PAID_SLOT);
  const want = AC_LEADING_ORDER.filter((key) => key !== PAID_SLOT || hasSlot);
  if (JSON.stringify(children.slice(0, want.length)) !== JSON.stringify(want)) out.push(`앞쪽 직계 자식 ${JSON.stringify(children.slice(0, want.length))} ≠ ${JSON.stringify(want)}`);
  const anchors = [FORTUNE_SUMMARY, ...(hasSlot ? [PAID_SLOT] : [])].map((key) => byKey(body, key)[0]).filter((el): el is Element => el !== undefined);
  for (const key of [TYPE_NAME, TYPE_IMAGE]) {
    const element = byKey(body, key)[0];
    if (element === undefined) {
      out.push(`${key} 없음`);
      continue;
    }
    for (const anchor of anchors) {
      // anchor 가 element 앞이면 FOLLOWING 비트가 선다
      if ((anchor.compareDocumentPosition(element) & 4) === 0) out.push(`${key} 가 ${anchor.getAttribute("data-ux-key")} 보다 앞`);
    }
  }
  const lastSlot = children.map((key) => (key === TIMING_BLOCK ? REACTION_LIST : key));
  const constantOrder = [...new Set((RESULT_BODY_CHILD_ORDER as readonly string[]).map(keyOfChildName))].filter((key) => lastSlot.includes(key));
  const keyedChildren = lastSlot.filter((key) => constantOrder.includes(key));
  if (constantOrder.length < 3) out.push(`상수 순서와 겹치는 직계 자식이 ${constantOrder.length}개뿐(상수 꼴 확인)`);
  if (JSON.stringify(keyedChildren) !== JSON.stringify(constantOrder)) out.push(`직계 자식 ${JSON.stringify(keyedChildren)} ≠ 상수 순서 ${JSON.stringify(constantOrder)}`);
  return out;
}

function childKeys(document: Document): string[] {
  const body = byKey(document, RESULT_BODY)[0];
  return Array.from(body?.children ?? []).map((child) => child.getAttribute("data-ux-key") ?? `<${child.tagName.toLowerCase()}>`);
}

describe("결과 본문 순서", () => {
  it("TC-result-expectation-gap-2-001 결과 본문의 첫 요소가 운세 요약이고 유료 안내 자리가 있으면 그다음이 유료 안내 자리이며 유형 덩어리는 둘 뒤에 온다", async () => {
    await expectEpicKeysMatch();
    // 머리 단언: 상수를 읽을 수 있다(값은 TASK-2 몫이라 견주지 않는다)
    expect(Array.isArray(RESULT_BODY_CHILD_ORDER), "RESULT_BODY_CHILD_ORDER 배열").toBe(true);
    expect(RESULT_BODY_CHILD_ORDER.length, "RESULT_BODY_CHILD_ORDER 길이").toBeGreaterThan(0);

    // 거짓 통과 방지: type_block 이 첫 자식인 손 조각은 판정 함수가 실패를 낸다
    const hand = new JSDOM(
      `<div data-ux-key="${RESULT_BODY}"><div data-ux-key="${TYPE_BLOCK}"><h2 data-ux-key="${TYPE_NAME}">가</h2><img data-ux-key="${TYPE_IMAGE}"></div><div data-ux-key="${FORTUNE_SUMMARY}"></div><div data-ux-key="${PAID_SLOT}"></div></div>`,
    );
    expect(orderViolations(hand.window.document).length, "손 조각(type_block 첫째)의 위반 수").toBeGreaterThan(0);
    hand.window.close();
    // 양성 대조: AC 순서 조각에서는 AC 순서·문서 위치 판정이 위반을 내지 않는다(상수 대조는 상수 값이 TASK-2 몫이라 여기서 빼고 본다)
    const good = new JSDOM(
      `<div data-ux-key="${RESULT_BODY}"><div data-ux-key="${FORTUNE_SUMMARY}"></div><div data-ux-key="${PAID_SLOT}"></div><div data-ux-key="${TYPE_BLOCK}"><h2 data-ux-key="${TYPE_NAME}">가</h2><img data-ux-key="${TYPE_IMAGE}"></div><div data-ux-key="${SECTION_LIST}"></div></div>`,
    );
    expect(orderViolations(good.window.document).filter((violation) => !violation.startsWith("직계 자식 [") && !violation.startsWith("상수 순서")), "AC 순서 조각의 AC 판정 위반").toEqual([]);
    good.window.close();

    const fixtures = await loadFixtures();
    const failures: string[] = [];
    let renders = 0;
    for (const locale of ["ko", "en"] as AppLocale[]) {
      for (const [person, resultId] of [["P1", fixtures.p1], ["P2", fixtures.p2]] as const) {
        for (const context of CONTEXTS) {
          const { document, close } = await renderResult(locale, resultId, "none", context);
          renders += 1;
          const violations = orderViolations(document);
          if (violations.length > 0) failures.push(`${locale} 사지 않음 ${person} ${context} 직계 자식 ${JSON.stringify(childKeys(document))}: ${violations.join(" / ")}`);
          close();
        }
      }
    }
    expect(renders, "렌더 수").toBe(8);
    expect(failures, "렌더별 순서 위반").toEqual([]);
  });
});
