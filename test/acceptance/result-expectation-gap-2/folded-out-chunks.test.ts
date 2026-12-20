// @vitest-environment node
/**
 * TC-result-expectation-gap-2-006: 사지 않음·산 뒤 열기 전·연 뒤 결과를 언어 판과 문맥마다 처음 렌더하면
 * 접힘 밖에 보이는 본문 덩어리가 5개 이하다(AC-result-expectation-gap-2-006, ADR-0054 2.4).
 *
 * 셈은 ADR-0054 6절 시험 도우미 `countFoldedOutChunks` 하나로 한다. 이 파일은 셈을 다시 짓지 않고 import 한다.
 * 머리 단언은 손으로 만든 HTML 조각으로 셈이 거짓 통과하지 않는지 먼저 본다.
 * 화면과 픽스처는 epic-20261104 인수 시험 도움(운영 제출 길로 만든 P1 결과, 시험 DB)을 쓴다. `ko` 는 판매가 켜진 판, `en` 은 지금 판 그대로다.
 */
import { JSDOM } from "jsdom";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import { countFoldedOutChunks } from "@/test-support/folded-out-chunks";
import type { FoldedOutChunk } from "@/test-support/folded-out-chunks";

import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { resetEpicContext, useCreatorBrowser, useOtherBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { renderStreamDocument } from "../../../integration_test/acceptance/epic-20261104/support/dom";
import { createResult, P1, resetFixtureWorld, seedBoughtResult } from "../../../integration_test/acceptance/epic-20261104/support/fixtures";
import {
  FORTUNE_SUMMARY,
  RESULT_BODY,
  RESULT_SERVICE_NAME_LINE,
  RESULT_TITLE,
  SECTION_BODY,
  SECTION_LIST,
  SECTION_TOGGLE,
} from "./support/keys";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.setConfig({ testTimeout: 180_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});
beforeEach(async () => {
  await resetFixtureWorld();
});
afterEach(resetEpicContext);

const LOCALES: readonly AppLocale[] = ["ko", "en"];
const CONTEXTS = ["creator", "other"] as const;
type Context = (typeof CONTEXTS)[number];
const MAX_CHUNKS = 5;
const GROUP_HEADING = "ux.epic_20261104.03.section_group_heading";

/** 손으로 만든 HTML 조각을 문서로 읽는다. */
function fragment(html: string): Document {
  return new JSDOM(`<!doctype html><html><body>${html}</body></html>`).window.document;
}

function keyed(key: string, inner = "", attrs = ""): string {
  return `<div data-ux-key="${key}"${attrs === "" ? "" : ` ${attrs}`}>${inner}</div>`;
}

function describeChunks(chunks: readonly FoldedOutChunk[]): string {
  return chunks.map((chunk) => `${chunk.key}(${chunk.kind})`).join(", ");
}

async function renderPage(locale: AppLocale, resultId: string, context: Context): Promise<{ document: Document; close: () => void }> {
  if (context === "creator") useCreatorBrowser(resultId);
  else useOtherBrowser(resultId, "none");
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  const rendered = await settle(async () => renderStreamDocument(await resultPageElement(locale, resultId)));
  expect(rendered.ok, rendered.ok ? "" : `${locale} ${context} 렌더: ${describeError(rendered.error)}`).toBe(true);
  if (!rendered.ok) throw rendered.error;
  return rendered.value;
}

describe("접힘 밖 덩어리 수", () => {
  it("TC-result-expectation-gap-2-006 사지 않음·산 뒤 열기 전·연 뒤 결과를 언어 판과 문맥마다 처음 렌더하면 접힘 밖에 보이는 본문 덩어리가 5개 이하다", async () => {
    // 머리 단언(거짓 통과 방지): 직계 자식 여섯(section_list 제외)인 result_body 조각에 6 을 낸다.
    const six = fragment(keyed(RESULT_BODY, Array.from({ length: 6 }, (_, i) => keyed(`ux.test.chunk_${i}`)).join("")));
    expect(countFoldedOutChunks(six), "직계 자식 여섯 조각의 셈").toHaveLength(6);

    // 머리 단언: section_list 안 hidden 없는 section_body 하나와 hidden 있는 둘 가운데 열린 하나만 센다.
    const sections = fragment(
      keyed(RESULT_BODY, keyed(SECTION_LIST, keyed(SECTION_BODY) + keyed(SECTION_BODY, "", "hidden") + keyed(SECTION_BODY, "", "hidden"))),
    );
    expect(countFoldedOutChunks(sections), "열린 구획 본문 하나와 닫힌 둘 조각의 셈").toEqual([{ key: SECTION_BODY, kind: "open_section_body" }]);

    // 머리 단언: result_body 밖의 서비스 이름 줄·h1·버튼 아래 한 줄 안내와 안쪽의 접힌 구획 제목·묶음 소제목은 세지 않는다.
    const outside = fragment(
      keyed(RESULT_SERVICE_NAME_LINE, "교차운세") +
        `<h1 data-ux-key="${RESULT_TITLE}">제목</h1>` +
        `<button type="button">열기</button><p>버튼 아래 한 줄 안내</p>` +
        keyed(
          RESULT_BODY,
          keyed(FORTUNE_SUMMARY) +
            keyed(
              SECTION_LIST,
              `<h3 data-ux-key="${GROUP_HEADING}">묶음 소제목</h3>` +
                `<button type="button" data-ux-key="${SECTION_TOGGLE}">구획 제목</button>` +
                keyed(SECTION_BODY, "", "hidden"),
            ),
        ),
    );
    expect(countFoldedOutChunks(outside), "결과 본문 밖 요소·구획 제목·묶음 소제목이 있는 조각의 셈").toEqual([{ key: FORTUNE_SUMMARY, kind: "direct_child" }]);

    // 머리 단언: result_body 가 없거나 둘이면 던진다.
    expect(() => countFoldedOutChunks(fragment(keyed(FORTUNE_SUMMARY))), "result_body 없는 조각").toThrow();
    expect(() => countFoldedOutChunks(fragment(keyed(RESULT_BODY) + keyed(RESULT_BODY))), "result_body 둘인 조각").toThrow();

    useSalesOpenKo();
    const p1 = (await createResult(P1, "ko")).resultId;
    const states: { label: string; seed: () => Promise<void> }[] = [
      { label: "사지 않음", seed: async () => undefined },
      { label: "산 뒤 열기 전", seed: () => seedBoughtResult(p1, null) },
      { label: "연 뒤", seed: () => seedBoughtResult(p1, new Date("2026-11-20T00:00:00Z")) },
    ];

    const lines: string[] = [];
    const over: string[] = [];
    const wrongFirst: string[] = [];
    let renders = 0;
    for (const { label, seed } of states) {
      await seed();
      for (const locale of LOCALES) {
        for (const context of CONTEXTS) {
          const where = `${label} ${locale} ${context}`;
          const { document, close } = await renderPage(locale, p1, context);
          const counted = await settle(() => countFoldedOutChunks(document));
          close();
          expect(counted.ok, counted.ok ? "" : `${where} 셈: ${describeError(counted.error)}`).toBe(true);
          if (!counted.ok) continue;
          renders += 1;
          const chunks = counted.value;
          const line = `${where}: ${chunks.length}개 [${describeChunks(chunks)}]`;
          lines.push(line);
          if (chunks.length > MAX_CHUNKS) over.push(line);
          if (chunks[0]?.key !== FORTUNE_SUMMARY) wrongFirst.push(line);
        }
      }
    }
    console.log(`TC-006 렌더별 접힘 밖 덩어리\n${lines.join("\n")}`);

    expect(renders, "렌더 수(구매 상태 셋 × 언어 판 둘 × 문맥 둘)").toBe(12);
    // 6 이상인 렌더가 나오면 화면을 줄이지 않는다(ADR-0054 2.4 상류 확인 요청 「결과 본문 안 덩어리가 여섯」).
    expect(over, `접힘 밖 덩어리가 ${MAX_CHUNKS}개를 넘는 렌더(렌더별 목록)\n${lines.join("\n")}`).toEqual([]);
    expect(wrongFirst, `목록 첫 항목이 ${FORTUNE_SUMMARY} 가 아닌 렌더(렌더별 목록)\n${lines.join("\n")}`).toEqual([]);
  });
});
