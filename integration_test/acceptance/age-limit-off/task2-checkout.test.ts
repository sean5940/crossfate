// @vitest-environment node
/**
 * TC-age-limit-off-007 개인 결과 결제 화면 넷에 같은 미성년자 결제 취소 안내가 구매 버튼 앞에 한 번씩 있다(TASK-2).
 *
 * 결과 둘(만 10세 `rc`, 만 30세 `ra`)은 기존 결과 저장 메서드로 바로 넣는다(입력 거절 경로를 거치지 않아 TASK-1 에 기대지 않는다).
 * 머리 단언은 TASK-0a 가 채운 `AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice`·`MINOR_CANCEL_NOTICE_KO`, 골든 `luck-deep-checkout-before.ko.json`,
 * 그리고 이 TC 의 구현 task(TASK-2) 몫인 `periodCheckoutMinorNotice` 를 견준다. 마지막 것은 TASK-2 전에는 이 머리에서 red 다(INDEX 「TC 와 파일 배치」).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MINOR_CANCEL_NOTICE_KO, periodCheckoutMinorNotice } from "@/components/checkout/minor-notice";
import { periodCheckoutScreenElement } from "@/components/fortune-calendar/__tests__/period-screens";
import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";
import { ageOnKst } from "@/server/age-gate/age";
import { createFreeResultForTest } from "@/test-support/locale-flows";

import { renderStreamDocument, type StreamDocument } from "../epic-20261102/support/tc-helpers";
import luckDeepBefore from "./__golden__/luck-deep-checkout-before.ko.json";
import { GOLDEN_SOURCE_COMMIT } from "./__golden__/golden-write";
import { AGES_AT_T0, BIRTHS, T0, newWorld } from "./support/world";
import { byKey, fold, follows, occurrences } from "./support/text";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/world-db")).worldHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/world-db")).worldDbModule }));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => ({}) }));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const PAY_BUTTON = { "luck-deep": "ux.open_to_unlock.04.pay_button", "year-deep": "ux.fortune_calendar.04.pay_button" } as const;

const opened: StreamDocument[] = [];

beforeEach(() => {
  vi.unstubAllEnvs();
  newWorld();
});
afterEach(() => {
  for (const doc of opened.splice(0)) doc.close();
  vi.unstubAllEnvs();
});

interface ScreenView {
  noticeCount: number;
  noticeText: string | null;
  beforePayButton: boolean;
  bodyCount: number;
  siblings: { before: number; after: number } | null;
}

async function view(product: "luck-deep" | "year-deep", subjectId: string): Promise<ScreenView> {
  const element =
    product === "luck-deep"
      ? checkoutScreenElement({ product, subjectId, locale: "ko", phase: "idle" })
      : periodCheckoutScreenElement({ product, subjectId, locale: "ko", now: T0() });
  const rendered = await renderStreamDocument(element);
  opened.push(rendered);
  const doc = rendered.document;
  const notices = byKey(doc, AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice);
  const notice = notices[0];
  const pay = byKey(doc, PAY_BUTTON[product])[0];
  expect(pay, `${product} 결제 버튼(${PAY_BUTTON[product]})`).toBeDefined();
  let siblings: ScreenView["siblings"] = null;
  if (notice !== undefined) {
    const all = Array.from(notice.parentElement?.children ?? []);
    const at = all.indexOf(notice);
    siblings = { before: at, after: all.length - at - 1 };
  }
  return {
    noticeCount: notices.length,
    noticeText: notice === undefined ? null : fold(notice.textContent),
    beforePayButton: notice !== undefined && pay !== undefined && follows(notice, pay),
    bodyCount: occurrences(fold(doc.body.textContent), MINOR_CANCEL_NOTICE_KO),
    siblings,
  };
}

describe("TC-age-limit-off-007 결제 화면 미성년자 결제 취소 안내", () => {
  it("TC-age-limit-off-007 만 10세·만 30세 결과의 luck-deep·year-deep 결제 화면 넷에 같은 안내가 결제 버튼 앞에 한 번씩 있다", async () => {
    expect(AGE_LIMIT_OFF_UX_KEYS.minorCancelNotice).toBe("ux.age_limit_off.03.minor_cancel_notice");
    expect(luckDeepBefore.source_commit, "luck-deep-checkout-before.ko.json 의 source_commit").toBe(GOLDEN_SOURCE_COMMIT);
    expect(occurrences(luckDeepBefore.body_text, MINOR_CANCEL_NOTICE_KO), "골든 luck-deep 결제 화면 본문의 안내 등장 수").toBe(1);
    expect(ageOnKst(BIRTHS.B10, T0())).toBe(AGES_AT_T0.B10);
    expect(ageOnKst(BIRTHS.B30, T0())).toBe(AGES_AT_T0.B30);
    expect(periodCheckoutMinorNotice("year-deep"), "periodCheckoutMinorNotice('year-deep')").toBe(MINOR_CANCEL_NOTICE_KO);
    expect(periodCheckoutMinorNotice("week-deep"), "periodCheckoutMinorNotice('week-deep')").toBeNull();
    expect(periodCheckoutMinorNotice("group-deep"), "periodCheckoutMinorNotice('group-deep')").toBeNull();

    const rc = (await createFreeResultForTest({ birthDate: BIRTHS.B10, birthTime: "08:30", locale: "ko", gender: "male" })).resultId;
    const ra = (await createFreeResultForTest({ birthDate: BIRTHS.B30, birthTime: "08:30", locale: "ko", gender: "male" })).resultId;

    const texts: string[] = [];
    for (const product of ["luck-deep", "year-deep"] as const) {
      const child = await view(product, rc);
      const adult = await view(product, ra);
      for (const [who, screen] of [["rc", child], ["ra", adult]] as const) {
        expect(
          { count: screen.noticeCount, text: screen.noticeText, beforePayButton: screen.beforePayButton, bodyCount: screen.bodyCount },
          `${product} ${who} 화면의 안내`,
        ).toEqual({ count: 1, text: MINOR_CANCEL_NOTICE_KO, beforePayButton: true, bodyCount: 1 });
        texts.push(screen.noticeText ?? "");
      }
      expect({ text: child.noticeText, siblings: child.siblings }, `${product} rc·ra 화면이 결과 나이로 갈리지 않는다`).toEqual({
        text: adult.noticeText,
        siblings: adult.siblings,
      });
    }
    expect(new Set(texts).size, "네 화면의 안내 텍스트가 서로 같다").toBe(1);
    expect(texts[0]).toContain("법정대리인");
    expect(texts[0]).toContain("취소");
  });
});
