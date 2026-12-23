// @vitest-environment node
/**
 * TC-result-expectation-gap-2-003: 사지 않음·산 뒤 열기 전·연 뒤 결과의 유료 안내 자리 안쪽 글·문구 키 차례·링크 주소·누르는 요소가 B 에서 뽑은 골든과 같고
 * 열기 전 결과는 목차·안내 문구·열어보기 버튼을 보이며 리포트 본문 문장이 없다.
 * 골든은 TASK-0a 가 B 의 worktree 에서 같은 렌더 길(대표 결과, 결과를 만든 브라우저 문맥)로 뽑았다. 지금 동작을 지키는 TC 라 green 이다.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import {
  normalizePaidSlotMarkup,
  PAID_SLOT_GOLDEN_DIR,
  paidSlotGoldenFileName,
  paidSlotInnerMarkup,
  readPaidSlotGolden,
} from "@/test-support/paid-slot-golden";
import type { PaidSlotGoldenState } from "@/test-support/paid-slot-golden";

import { parseHtml } from "../../../integration_test/acceptance/result-expectation-gap/support/html-reading";
import {
  expectEpicKeysMatch,
  PAID_SLOT,
  REPORT_AREA,
  REPORT_OPEN_BUTTON,
  REPORT_PRE_OPEN_NOTICE,
  REPORT_SECTION_BODY,
  REPORT_TOC,
} from "./support/keys";
import { byKey, loadFixtures, renderResult, resetRenderContext } from "./support/result-render";
import type { PurchaseState } from "./support/result-render";

vi.setConfig({ testTimeout: 120_000 });
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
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

/** TASK-0a 「확인 기록」 확인 3 의 B 다(`impl/TASK-0a.md`). 골든 첫 줄 sourceCommit 과 같아야 한다. */
const B = "904d30c64b2f179be1d94c77d0150bf62fd3c037";

const STATES: readonly { state: PaidSlotGoldenState; purchase: PurchaseState }[] = [
  { state: "guide_card", purchase: "none" },
  { state: "pre_open", purchase: "before-open" },
  { state: "opened", purchase: "opened" },
];
const LOCALES: readonly AppLocale[] = ["ko", "en"];

/**
 * 조각의 글·문구 키 차례·링크 주소·누르는 요소다. 공통 부품으로 바꾸면 class 와 감싸는 요소만 달라지고 글과 순서는 그대로다(ADR-0078 2.2).
 * 그래서 마크업 전체 대신 이 넷을 골든과 견준다.
 */
function slotContent(markup: string): { text: string; keys: string; links: string; controls: string } {
  const { document, close } = parseHtml(markup);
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

/** 두 문자열의 첫 차이 위치와 앞뒤 80자다. */
function firstDifference(actual: string, expected: string): string {
  let at = 0;
  while (at < actual.length && at < expected.length && actual[at] === expected[at]) at += 1;
  return `첫 차이 ${at}: 지금 「${actual.slice(Math.max(0, at - 80), at + 80)}」 / 골든 「${expected.slice(Math.max(0, at - 80), at + 80)}」`;
}

function gitObjectExists(sha: string): boolean {
  try {
    execFileSync("git", ["cat-file", "-e", `${sha}^{commit}`], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

describe("유료 안내 자리 골든", () => {
  it("TC-result-expectation-gap-2-003 사지 않음·산 뒤 열기 전·연 뒤 결과의 유료 안내 자리 안쪽 마크업이 B 에서 뽑은 골든과 같고 열기 전 결과는 목차·안내 문구·열어보기 버튼을 보이며 리포트 본문 문장이 없다", async () => {
    await expectEpicKeysMatch();

    // 머리 단언: 골든의 sourceCommit 과 ko 셋
    const goldens = new Map<string, ReturnType<typeof readPaidSlotGolden>>();
    for (const locale of LOCALES) {
      for (const { state } of STATES) {
        if (existsSync(join(PAID_SLOT_GOLDEN_DIR, paidSlotGoldenFileName(state, locale)))) goldens.set(`${state}.${locale}`, readPaidSlotGolden(state, locale));
      }
    }
    for (const state of ["guide_card", "pre_open", "opened"] as const) {
      const golden = goldens.get(`${state}.ko`);
      expect(golden, `ko 골든 ${state} 있음`).toBeDefined();
      expect((golden?.markup ?? "").length, `ko 골든 ${state} markup 길이`).toBeGreaterThan(0);
    }
    const commits = new Set(Array.from(goldens.values()).map((golden) => golden.sourceCommit));
    expect(Array.from(commits), "골든 sourceCommit(모두 같은 값)").toEqual([B]);
    expect(B, "B 꼴").toMatch(/^[0-9a-f]{40}$/);
    expect(gitObjectExists(B), `git cat-file -e ${B}`).toBe(true);

    // 머리 단언: 정규화가 거짓 통과하지 않는다
    expect(normalizePaidSlotMarkup('<a class="x" href="/y">가</a>'), "속성 순서만 다름").toBe(normalizePaidSlotMarkup('<a href="/y" class="x">가</a>'));
    expect(normalizePaidSlotMarkup('<a href="/y">가</a>'), "글자 하나 다름").not.toBe(normalizePaidSlotMarkup('<a href="/y">나</a>'));

    const { p1 } = await loadFixtures();
    let renders = 0;
    for (const locale of LOCALES) {
      let preOpenHtml = "";
      let openedSentences: string[] = [];
      for (const { state, purchase } of STATES) {
        const where = `${locale} ${state} P1 creator`;
        const { html, document, close } = await renderResult(locale, p1, purchase, "creator");
        renders += 1;
        const golden = goldens.get(`${state}.${locale}`);
        if (golden === undefined) {
          expect(byKey(document, PAID_SLOT).length, `${where} 골든이 없는 상태의 paid_slot 수`).toBe(0);
          close();
          continue;
        }
        const actual = slotContent(normalizePaidSlotMarkup(paidSlotInnerMarkup(document)));
        const expected = slotContent(normalizePaidSlotMarkup(golden.markup));
        expect(expected.text.length, `${where} 골든 글 길이`).toBeGreaterThan(0);
        for (const part of ["text", "keys", "links", "controls"] as const) {
          const same = actual[part] === expected[part];
          expect(same, `${where} 안쪽 ${part} 가 골든과 같음. ${same ? "" : firstDifference(actual[part], expected[part])}`).toBe(true);
        }

        const area = byKey(document, REPORT_AREA)[0];
        if (purchase === "before-open") {
          // HTML 문자열은 따옴표·& 를 엔티티로 쓴다. 문장 대조가 그 차이로 놓치지 않게 풀어 읽은 글도 함께 둔다.
          preOpenHtml = `${html}\n${document.documentElement.textContent ?? ""}`;
          expect(area, `${where} report_area`).toBeDefined();
          for (const key of [REPORT_TOC, REPORT_PRE_OPEN_NOTICE, REPORT_OPEN_BUTTON]) {
            expect(area === undefined ? 0 : byKey(area, key).length, `${where} report_area 안 ${key} 수`).toBeGreaterThanOrEqual(1);
          }
        }
        if (purchase === "opened") {
          expect(area, `${where} report_area`).toBeDefined();
          openedSentences = (area === undefined ? [] : byKey(area, REPORT_SECTION_BODY))
            .flatMap((body) => (body.textContent ?? "").split(/(?<=[.!?다요])\s+/))
            .map((sentence) => sentence.trim())
            .filter((sentence) => sentence.length >= 8);
        }
        close();
      }
      if (goldens.has(`opened.${locale}`) && goldens.has(`pre_open.${locale}`)) {
        expect(openedSentences.length, `${locale} 연 뒤 리포트 섹션 본문 문장 수`).toBeGreaterThan(0);
        const leaked = openedSentences.filter((sentence) => preOpenHtml.includes(sentence));
        expect(leaked, `${locale} 열기 전 HTML 에 든 리포트 본문 문장`).toEqual([]);
      }
    }
    expect(renders, "렌더 수(언어 판 2 × 상태 3)").toBe(6);
  });
});
