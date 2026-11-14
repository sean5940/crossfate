// @vitest-environment node
/**
 * 유료 안내 자리 안 표시가 화면을 바꾸기 전 렌더와 같은지 골든 여섯 파일로 견준다(TC-008).
 *
 * 골든은 세 구매 상태(사지 않음·열기 전·연 구매) 로캘 `ko` 로 뽑은 연속 형제 조각이다. `en` 은 유료 판매가 닫혀 골든을 두지 않는다.
 * 뽑는 코드와 규칙은 구현 문서 TASK-15.md 3절 batch 3 에 있고 파일 머리 주석에 뽑은 커밋 sha 와 선택자가 있다.
 * 새 `01.paid_slot` 의 자식 HTML 에서 결과 id 를 `__RESULT_ID__` 로 바꿔 골든과 견준다.
 * `env:` 케이스는 골든 세 파일의 모양과 `en` 골든이 없음을 본다. 구현이 없어도 통과해야 한다.
 *
 * epic-20261104 가 결과 화면의 결제 구획을 결제 화면으로 옮겼다. 사지 않음 골든(결제 진입 골든)은 결제 화면에서 다시 뽑았고(ADR-0029 2.9)
 * 사지 않음 경우는 그 결과의 결제 화면 덩어리(`04.checkout_block`)를 골든과 견준다. 유료 안내 자리가 하나라는 단언과 열기 전·연 구매 견줌은 그대로다.
 * 결제 화면의 법 고지 문구 판은 시각으로 갈려 뽑을 때와 견줄 때 같은 고정 시각(`CHECKOUT_GOLDEN_NOW`)을 넘긴다.
 */

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it, vi } from "vitest";

import { expectKeysMatchRegistry, expectLayoutMessages, expectReactionMessages, loadRepresentatives } from "../../../integration_test/acceptance/result-expectation-gap/head-checks";
import {
  CHECKOUT_BLOCK_KEY,
  CHECKOUT_GOLDEN_NOW,
  GOLDEN_RESULT_ID,
  normalizeSlotHtml,
  renderCheckoutHtml,
  renderResultHtml,
  resetRenderContext,
  useRenderContext,
} from "../../../integration_test/acceptance/result-expectation-gap/page-render";
import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { creatorContext } from "../../../integration_test/acceptance/result-expectation-gap/support/browser-context";
import { uxKey } from "../../../integration_test/acceptance/result-expectation-gap/support/copy";
import { findAllByKey, parseHtml } from "../../../integration_test/acceptance/result-expectation-gap/support/html-reading";
import { purchaseStoreFor, useStore } from "../../../integration_test/acceptance/result-expectation-gap/support/store-swap";
import type { PurchaseState } from "../../../integration_test/acceptance/result-expectation-gap/support/store-swap";

vi.setConfig({ testTimeout: 60_000 });
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/result-view/result-reading-source", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/reading-fixture")).readingSourceModule);
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/browser-context")).requestCookieModule);
vi.mock("@/server/reactions/reaction-store", async (importOriginal) => (await import("../../../integration_test/acceptance/result-expectation-gap/support/store-swap")).reactionStoreModule(await importOriginal()));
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

type GoldenState = "unpurchased" | "locked" | "opened";
type GoldenLocale = "ko";

const STATES: readonly GoldenState[] = ["unpurchased", "locked", "opened"];
const LOCALES: readonly GoldenLocale[] = ["ko"];
const PURCHASE_OF: Record<GoldenState, PurchaseState> = { unpurchased: "none", locked: "before-open", opened: "opened" };

function goldenPath(state: GoldenState, locale: GoldenLocale): string {
  return fileURLToPath(new URL(`./__golden__/paid-slot.${state}.${locale}.html`, import.meta.url));
}

function readGoldenFile(state: GoldenState, locale: GoldenLocale): string {
  const path = goldenPath(state, locale);
  expect(existsSync(path), `골든 파일 ${state} ${locale}`).toBe(true);
  return existsSync(path) ? readFileSync(path, "utf8") : "";
}

/** 머리 주석과 끝 줄바꿈을 뗀 조각이다. */
function goldenBody(state: GoldenState, locale: GoldenLocale): string {
  return readGoldenFile(state, locale).replace(/^<!--[\s\S]*?-->\n/, "").replace(/\n$/, "");
}

describe("골든 모양", () => {
  it("env: ko 골든 세 파일이 있고 비지 않았다. 머리 주석에 sha 와 갈라진 main 커밋과 선택자와 결과 id 가 있다. 열기 전·연 구매 조각에 열기 키가 있고 사지 않음 조각에 폼이 있다. en 골든 파일은 없다", () => {
    for (const state of STATES) {
      expect(existsSync(fileURLToPath(new URL(`./__golden__/paid-slot.${state}.en.html`, import.meta.url))), `${state} en 골든 파일 없음`).toBe(false);
    }
    for (const locale of LOCALES) {
      for (const state of STATES) {
        const text = readGoldenFile(state, locale);
        const head = text.match(/^<!--[\s\S]*?-->/)?.[0] ?? "";
        const body = goldenBody(state, locale);

        expect(body.length, `${state} ${locale} 본문 길이`).toBeGreaterThan(0);
        expect(head, `${state} ${locale} 머리 주석`).toMatch(/뽑은 커밋 sha: [0-9a-f]{40}/);
        expect(head).toMatch(/epic root 가 갈라진 main 커밋: [0-9a-f]{40}/);
        expect(head).toMatch(/선택자: \S+/);
        expect(head).toMatch(/결과 id: \S+/);
        if (state === "unpurchased") expect(body).toContain("<form");
        else expect(body).toContain("ux.open_to_unlock.01.");
      }
    }
  });
});

describe("유료 안내 자리 골든", () => {
  it("TC-result-expectation-gap-008 유료 안내 자리 안 표시가 바꾸기 전 렌더와 같다", async () => {
    await expectKeysMatchRegistry();
    for (const locale of ["ko", "en"] as const) {
      await expectLayoutMessages(locale);
      await expectReactionMessages(locale);
    }
    const { R_MAIN } = await loadRepresentatives();
    const resultId = R_MAIN ?? GOLDEN_RESULT_ID;
    const slotKey = uxKey("01.paid_slot");
    const mismatches: string[] = [];
    let compared: { got: string; want: string } | null = null;

    for (const locale of LOCALES) {
      for (const state of STATES) {
        useStore(purchaseStoreFor(PURCHASE_OF[state], resultId));
        useRenderContext(creatorContext(resultId), resultId);
        const rendered = await settle(() => renderResultHtml(locale, resultId));
        expect(rendered.ok, rendered.ok ? "" : `${state} ${locale} 렌더: ${describeError(rendered.error)}`).toBe(true);
        const { document, close } = parseHtml(rendered.ok ? rendered.value : "");
        const slots = findAllByKey(document, slotKey);
        expect(slots.length, `${state} ${locale} 의 01.paid_slot 요소 수`).toBe(1);
        let got = normalizeSlotHtml(slots[0]?.innerHTML ?? "", resultId);
        close();
        if (state === "unpurchased") {
          // 결제 구획은 결제 화면으로 옮겨 갔다. 사지 않음은 그 결과의 결제 화면 덩어리를 결제 진입 골든과 견준다.
          const checkoutRendered = await settle(() => renderCheckoutHtml(locale, resultId, CHECKOUT_GOLDEN_NOW()));
          expect(checkoutRendered.ok, checkoutRendered.ok ? "" : `${state} ${locale} 결제 화면 렌더: ${describeError(checkoutRendered.error)}`).toBe(true);
          const checkout = parseHtml(checkoutRendered.ok ? checkoutRendered.value : "");
          const blocks = findAllByKey(checkout.document, CHECKOUT_BLOCK_KEY);
          expect(blocks.length, `${state} ${locale} 결제 화면의 04.checkout_block 요소 수`).toBe(1);
          got = normalizeSlotHtml(blocks[0]?.outerHTML ?? "", resultId);
          checkout.close();
        }
        const want = goldenBody(state, locale);
        if (got !== want) mismatches.push(`${state} ${locale}`);
        compared ??= { got, want };
      }
    }

    expect(mismatches, "골든과 다른 경우").toEqual([]);
    // 견줌이 빈 비교가 아님: 골든 한 글자를 바꾼 사본은 렌더 결과와 달라야 한다
    expect(compared?.want.length ?? 0).toBeGreaterThan(0);
    expect(compared?.want.replace(/.$/s, "#")).not.toBe(compared?.got);
  });
});
