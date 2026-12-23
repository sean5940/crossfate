// @vitest-environment node
/**
 * 유료 안내 자리 안 표시가 화면을 바꾸기 전 렌더와 같은지 골든 여섯 파일로 견준다(TC-008).
 *
 * 골든은 세 구매 상태(사지 않음·열기 전·연 구매) 로캘 `ko` 로 뽑은 연속 형제 조각이다. `en` 은 유료 판매가 닫혀 골든을 두지 않는다.
 * 뽑는 규칙은 구현 문서 TASK-22.md 6절에 있다. 그 기준 커밋은 `git merge-base origin/main origin/epic/result-expectation-gap` 였고
 * 열기 전·연 구매 골든은 epic-20261104 와 main 을 합친 렌더에서 같은 규칙으로 다시 뽑았다. 파일 머리 주석에 뽑은 커밋 sha 와 선택자가 있다.
 * 새 `01.paid_slot` 의 자식 HTML 에서 `paid_checkout_entry` Key 속성 하나만 지우고 결과 id 를 `__RESULT_ID__` 로 바꾼 뒤 글·문구 키 차례·링크 주소·누르는 요소를 골든과 견준다.
 * 사지 않음 상태는 epic-20261104 뒤 골든 대신 결제 안내 카드 모양과 결제 화면 주소로 본다(시험 안 「CR 대기」 주석).
 * `env:` 케이스는 골든 세 파일의 모양과 `en` 골든이 없음을 본다. 구현이 없어도 통과해야 한다.
 */

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it, vi } from "vitest";

import { expectKeysMatchRegistry, expectLayoutMessages, expectReactionMessages, loadRepresentatives } from "../../../integration_test/acceptance/result-expectation-gap/head-checks";
import {
  GOLDEN_RESULT_ID,
  normalizeSlotHtml,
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
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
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
// 사지 않은 결과 유료 안내 자리의 결제 안내 카드와 그 버튼 Key 다(Product epics/epic-20261104/ux/keys.md 46·48줄)
const GUIDE_CARD_KEY = "ux.epic_20261104.03.guide_card";
const GUIDE_BUTTON_KEY = "ux.epic_20261104.03.guide_button";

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

/**
 * 조각의 글·문구 키 차례·링크 주소·누르는 요소다. 공통 부품으로 바꾸면 class 와 감싸는 요소만 달라지고 글과 순서는 그대로다(ADR-0078 2.2).
 * 그래서 마크업 전체 대신 이 넷을 골든과 견준다.
 */
function slotContent(html: string): { text: string; keys: string; links: string; controls: string } {
  const { document, close } = parseHtml(html);
  const content = {
    text: (document.body.textContent ?? "").replace(/\s+/g, " ").trim(),
    keys: Array.from(document.querySelectorAll("[data-ux-key]"), (node) => node.getAttribute("data-ux-key")).join("\n"),
    links: Array.from(document.querySelectorAll("a[href]"), (node) => node.getAttribute("href")).join("\n"),
    controls: Array.from(document.querySelectorAll("a, button, input, form, summary"), (node) =>
      [node.localName, node.getAttribute("type"), node.hasAttribute("disabled") ? "disabled" : "", node.getAttribute("data-ux-key")].join(" "),
    ).join("\n"),
  };
  close();
  return content;
}

/** 두 문자열의 첫 차이 위치와 앞뒤 40자다. */
function firstDifference(got: string, want: string): string {
  let at = 0;
  while (at < got.length && at < want.length && got[at] === want[at]) at += 1;
  return `첫 차이 ${at}: 지금 「${got.slice(Math.max(0, at - 40), at + 40)}」 / 골든 「${want.slice(Math.max(0, at - 40), at + 40)}」`;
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
        const raw = slots[0]?.innerHTML ?? "";
        // 옛 결제 진입 Key 속성(`01.paid_checkout_entry`)은 결과 화면의 결제 구획과 함께 걷혔다(ADR-0029 2.1 의 3).
        // result-expectation-gap 판은 사지 않음 1개를 봤지만 이제 모든 상태에서 0개다. 결제 진입은 아래 사지 않음 갈래가 새 Key 로 본다.
        const entryAttributes = raw.split(`data-ux-key="${uxKey("01.paid_checkout_entry")}"`).length - 1;
        expect(entryAttributes, `${state} ${locale} 조각의 paid_checkout_entry 속성 수`).toBe(0);
        if (state === "unpurchased") {
          // CR 대기: 사지 않음 조각을 바꾸기 전 골든(결제 구획 `#paywall` 과 결제 폼)과 견주던 것을 새 승인 동작으로 바꾼다.
          // epic-20261104 가 결과 화면의 결제 구획을 걷고 자리 안을 결제 안내 카드 하나로 바꿨고(Product decisions/adr/0029 2.1 의 3·2.3,
          // UXDR-0022 Negative) 결제 진입 골든은 결제 화면 쪽으로 옮겨 간다(ADR-0029 2.9). 「바뀌기 전과 같다」 는 AC-result-expectation-gap-007 이
          // CR 대상이다(epics/epic-20261104/test-plan.md N절 3). 대체 AC: AC-epic-20261104-009(카드에 결제 칸이 없다)·010(카드 버튼이 그 결과의 결제 화면을 연다).
          // 골든 파일은 그대로 두고(위 env 케이스가 모양을 본다) 이 상태는 지금 렌더에서 다시 뽑지 않는다.
          const slot = slots[0];
          const cards = slot === undefined ? [] : findAllByKey(slot, GUIDE_CARD_KEY);
          const buttons = slot === undefined ? [] : findAllByKey(slot, GUIDE_BUTTON_KEY);
          const payFields = slot === undefined ? -1 : slot.querySelectorAll('form, input, button[type="submit"]').length;
          if (cards.length !== 1) mismatches.push(`${state} ${locale}: 결제 안내 카드 수 ${cards.length}`);
          if (payFields !== 0) mismatches.push(`${state} ${locale}: 자리 안 결제 칸(form·input·submit) 수 ${payFields}`);
          if (buttons.length !== 1 || cards[0]?.contains(buttons[0] ?? null) !== true) mismatches.push(`${state} ${locale}: 카드 안 결제 진입 수 ${buttons.length}`);
          // premiumCheckoutPath('luck-deep', 'ko', id) = 한국어 공개 경로 `/result/<id>/checkout`(ADR-0029 2.3)
          const href = buttons[0]?.getAttribute("href") ?? null;
          if (href !== `/result/${resultId}/checkout`) mismatches.push(`${state} ${locale}: 결제 진입 주소 ${JSON.stringify(href)}`);
          close();
          continue;
        }
        const got = normalizeSlotHtml(raw, resultId);
        close();
        const head = readGoldenFile(state, locale).match(/^<!--[\s\S]*?-->/)?.[0] ?? "";
        expect(head.match(/뽑은 커밋 sha: ([0-9a-f]{40})/)?.[1] ?? "", `${state} ${locale} 골든 머리 주석의 커밋 sha`).not.toBe("");
        const want = goldenBody(state, locale);
        const gotContent = slotContent(got);
        const wantContent = slotContent(want);
        for (const part of ["text", "keys", "links", "controls"] as const) {
          if (gotContent[part] !== wantContent[part]) mismatches.push(`${state} ${locale} ${part}: ${firstDifference(gotContent[part], wantContent[part])}`);
        }
        compared ??= { got: gotContent.text, want: wantContent.text };
      }
    }

    expect(mismatches, "골든과 다른 경우").toEqual([]);
    // 견줌이 빈 비교가 아님: 골든 한 글자를 바꾼 사본은 렌더 결과와 달라야 한다
    expect(compared?.want.length ?? 0).toBeGreaterThan(0);
    expect(compared?.want.replace(/.$/s, "#")).not.toBe(compared?.got);
  });
});
