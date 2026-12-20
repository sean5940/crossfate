// @vitest-environment node
/**
 * TC-result-expectation-gap-2-005: 결과 페이지와 응답을 늦춘 불러오는 중 표시에서 그 판의 서비스 이름 글자를 담은 요소가 정확히 1개이고
 * 결과 본문 첫 요소보다 앞의 링크·버튼·제목이 아닌 Key 단 글이며 불러오는 중 표시에는 그 결과의 유형 이름·그림·성격 설명이 없다.
 * 서비스 이름 줄은 TASK-2 가 그리므로 지금은 red 다.
 * 화면과 픽스처는 epic-20261104 인수 시험 도움(운영 제출 길로 만든 P1·P2 결과, 시험 DB)을 쓴다.
 */
import { JSDOM } from "jsdom";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import { getResultServiceName } from "@/components/result-layout/messages";

import { resetEpicContext, useCreatorBrowser, useOtherBrowser, useSalesOpenKo } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { renderStreamDocument } from "../../../integration_test/acceptance/epic-20261104/support/dom";
import { createResult, P1, P2, resetFixtureWorld, seedBoughtResult } from "../../../integration_test/acceptance/epic-20261104/support/fixtures";
import {
  expectEpicKeysMatch,
  LOADING_INDICATOR,
  LOADING_SERVICE_NAME_LINE,
  RESULT_BODY,
  RESULT_SERVICE_NAME_LINE,
  RESULT_TITLE,
  SECTION_BODY,
  SERVICE_NAME_KO,
  TYPE_BLOCK,
  TYPE_IMAGE,
  TYPE_NAME,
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
type Context = "creator" | "other";

/**
 * 직접 자식 글자 노드를 이은 글이 서비스 이름과 같은 요소다(조상을 겹쳐 세지 않는다). `head` 는 뺀다.
 * 해설 문장이 이름을 지나가며 쓴 경우(「… 교차운세 자체 해석 …」, 구획 본문 출처 문장)는 이름 표시가 아니라 세지 않는다.
 * 원문 「직접 자식 글자 노드에 name 이 든 요소」 를 문장 속 언급까지 세면 지금 본문의 출처 문장 10개 남짓이 늘 잡혀
 * 어떤 구현으로도 「정확히 1개」 가 될 수 없다(구현 문서 「판정 요약」).
 */
function elementsHoldingName(document: Document, name: string): Element[] {
  return Array.from(document.body.querySelectorAll("*")).filter((element) => {
    const own = Array.from(element.childNodes)
      .filter((node) => node.nodeType === 3)
      .map((node) => node.textContent ?? "")
      .join("")
      .replace(/\s+/g, " ")
      .trim();
    return own.includes(name) && own === name;
  });
}

/** 문장 속에서 이름을 언급하는 요소 수다. 이름 표시와 갈라 세었다는 근거로 실패 메시지에 싣는다. */
function proseMentions(document: Document, name: string): number {
  return Array.from(document.body.querySelectorAll("*")).filter((element) =>
    Array.from(element.childNodes).some((node) => node.nodeType === 3 && (node.textContent ?? "").includes(name) && (node.textContent ?? "").trim() !== name),
  ).length;
}

/** 링크·버튼·제목이 아니고 조상에 링크·버튼이 없으며 tabindex 가 없는지 본다. 어긋난 점 목록을 낸다. */
function plainTextProblems(element: Element): string[] {
  const out: string[] = [];
  if (/^(A|BUTTON|H[1-6])$/.test(element.tagName)) out.push(`태그 ${element.tagName}`);
  if (element.parentElement?.closest("a, button") != null) out.push("조상에 a·button");
  if (element.hasAttribute("tabindex")) out.push("tabindex 있음");
  return out;
}

function text(element: Element | null | undefined): string {
  return (element?.textContent ?? "").replace(/\s+/g, " ").trim();
}

async function renderPage(locale: AppLocale, resultId: string, context: Context): Promise<{ document: Document; html: string; close: () => void }> {
  if (context === "creator") useCreatorBrowser(resultId);
  else useOtherBrowser(resultId, "none");
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  const rendered = await renderStreamDocument(await resultPageElement(locale, resultId));
  const html = rendered.document.documentElement.outerHTML;
  return { document: rendered.document, html, close: rendered.close };
}

describe("서비스 이름 줄", () => {
  it("TC-result-expectation-gap-2-005 결과 페이지와 응답을 늦춘 불러오는 중 표시에서 그 판의 서비스 이름 글자를 담은 요소가 정확히 1개이고 결과 본문 첫 요소보다 앞의 링크·버튼·제목이 아닌 Key 단 글이며 불러오는 중 표시에는 그 결과의 유형 이름·그림·성격 설명이 없다", async () => {
    await expectEpicKeysMatch();
    // 머리 단언: 서비스 이름 두 판
    const names = Object.fromEntries(LOCALES.map((locale) => [locale, getResultServiceName(locale)])) as Record<AppLocale, string>;
    expect(names.ko, "getResultServiceName('ko')").toBe(SERVICE_NAME_KO);
    expect(names.en, "getResultServiceName('en') 빈 문자열 아님").not.toBe("");

    useSalesOpenKo();
    const p1 = (await createResult(P1, "ko")).resultId;
    const p2 = (await createResult(P2, "ko")).resultId;
    const { streamRouteForTest } = await import("@/test-support/epic-20261104");

    // 머리 단언: 지연이 걸린 첫 조각에 불러오는 중 표시가 있고 결과 본문이 없다
    const firstChunks = new Map<AppLocale, Document>();
    for (const locale of LOCALES) {
      const streamed = await streamRouteForTest({ route: "result", locale, subjectId: p1, storeDelayMs: 2000 });
      const first = new JSDOM(streamed.firstChunkHtml).window.document;
      expect(first.querySelectorAll(`[data-ux-key="${LOADING_INDICATOR}"]`).length, `${locale} 첫 조각 loading_indicator 수`).toBeGreaterThanOrEqual(1);
      expect(first.querySelectorAll(`[data-ux-key="${RESULT_BODY}"]`).length, `${locale} 첫 조각 result_body 수`).toBe(0);
      firstChunks.set(locale, first);
    }

    const failures: string[] = [];
    const cases: { label: string; id: string; seed: () => Promise<void> }[] = [
      { label: "P1 사지 않음", id: p1, seed: async () => undefined },
      { label: "P2 사지 않음", id: p2, seed: async () => undefined },
      { label: "P1 산 뒤 열기 전", id: p1, seed: () => seedBoughtResult(p1, null) },
      { label: "P1 연 뒤", id: p1, seed: () => seedBoughtResult(p1, new Date("2026-11-20T00:00:00Z")) },
    ];
    let renders = 0;
    for (const { label, id, seed } of cases) {
      await seed();
      for (const locale of LOCALES) {
        const name = names[locale];
        const outer: Record<Context, string> = { creator: "", other: "" };
        for (const context of ["creator", "other"] as const) {
          const where = `결과 ${locale} ${label} ${context}`;
          const { document, close } = await renderPage(locale, id, context);
          renders += 1;
          const holders = elementsHoldingName(document, name);
          const line = document.querySelector(`[data-ux-key="${RESULT_SERVICE_NAME_LINE}"]`);
          if (holders.length !== 1 || line === null || holders[0] !== line) {
            failures.push(
              `${where}: 이름 「${name}」 을 담은 요소 ${holders.length}개(${holders.map((h) => `${h.tagName}[${h.closest("[data-ux-key]")?.getAttribute("data-ux-key") ?? ""}]`).join(", ")}), 01.service_name_line ${line === null ? "없음" : "있음"}, 문장 속 언급 ${proseMentions(document, name)}개(세지 않음)`,
            );
            close();
            continue;
          }
          if (text(line) !== name) failures.push(`${where}: 이름 줄 글 「${text(line)}」`);
          const problems = plainTextProblems(line);
          if (problems.length > 0) failures.push(`${where}: ${problems.join(", ")}`);
          const body = document.querySelector(`[data-ux-key="${RESULT_BODY}"]`);
          const firstChild = body?.firstElementChild ?? null;
          const title = document.querySelector(`[data-ux-key="${RESULT_TITLE}"]`);
          if (firstChild === null || (line.compareDocumentPosition(firstChild) & 4) === 0) failures.push(`${where}: 이름 줄이 결과 본문 첫 자식보다 앞이 아님`);
          if (title === null) failures.push(`${where}: result_title 없음`);
          else if ((line.compareDocumentPosition(title) & 4) === 0) failures.push(`${where}: 이름 줄이 result_title 보다 앞이 아님`);
          if (body?.contains(line) === true) failures.push(`${where}: 이름 줄이 result_body 안`);
          outer[context] = line.outerHTML;
          close();
        }
        if (outer.creator !== "" && outer.other !== "" && outer.creator !== outer.other) failures.push(`결과 ${locale} ${label}: 두 문맥의 이름 줄 마크업이 다름`);
      }
    }

    // 불러오는 중 표시
    for (const locale of LOCALES) {
      const name = names[locale];
      const first = firstChunks.get(locale) as Document;
      const where = `불러오는 중 ${locale}`;
      const holders = elementsHoldingName(first, name);
      const line = first.querySelector(`[data-ux-key="${LOADING_SERVICE_NAME_LINE}"]`);
      if (holders.length !== 1 || line === null || holders[0] !== line) {
        failures.push(`${where}: 이름 「${name}」 을 담은 요소 ${holders.length}개, 02.service_name_line ${line === null ? "없음" : "있음"}`);
      } else {
        if (text(line) !== name) failures.push(`${where}: 이름 줄 글 「${text(line)}」`);
        const problems = plainTextProblems(line);
        if (problems.length > 0) failures.push(`${where}: ${problems.join(", ")}`);
      }
      // 유형 이름·그림·성격 설명이 첫 조각에 없다(같은 결과의 결과 페이지 렌더에서 읽은 값과 견준다)
      const { document, close } = await renderPage(locale, p1, "creator");
      const typeName = text(document.querySelector(`[data-ux-key="${TYPE_NAME}"]`));
      const typeSrc = document.querySelector(`[data-ux-key="${TYPE_IMAGE}"]`)?.getAttribute("src") ?? document.querySelector(`[data-ux-key="${TYPE_IMAGE}"] img`)?.getAttribute("src") ?? "";
      const sentences = Array.from(document.querySelectorAll(`[data-ux-key="${SECTION_BODY}"]`))
        .flatMap((body) => text(body).split(/(?<=[.!?다요])\s+/))
        .filter((sentence) => sentence.length >= 8)
        .slice(0, 20);
      close();
      // 거짓 통과 막이: 견줄 값이 비어 있으면 유출 검사가 늘 통과한다
      expect(typeName, `${where} 대조할 유형 이름 글`).not.toBe("");
      expect(typeSrc, `${where} 대조할 유형 그림 src`).not.toBe("");
      expect(sentences.length, `${where} 대조할 성격 설명 문장 수`).toBeGreaterThan(0);
      const firstHtml = `${first.documentElement.outerHTML}\n${first.documentElement.textContent ?? ""}`;
      for (const key of [TYPE_BLOCK, TYPE_NAME, TYPE_IMAGE]) {
        if (first.querySelectorAll(`[data-ux-key="${key}"]`).length !== 0) failures.push(`${where}: ${key} 가 있음`);
      }
      const leaks = [typeName, typeSrc, ...sentences].filter((value) => value !== "" && firstHtml.includes(value));
      if (leaks.length > 0) failures.push(`${where}: 결과 데이터가 먼저 나감 ${JSON.stringify(leaks.slice(0, 3))}`);
    }

    expect(renders, "결과 페이지 렌더 수").toBe(16);
    expect(failures, "화면별 서비스 이름 줄 어긋남").toEqual([]);
  });
});
