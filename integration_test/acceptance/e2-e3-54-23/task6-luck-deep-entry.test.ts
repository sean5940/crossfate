// @vitest-environment node
/**
 * TASK-6 의 TC-017·019: 사지 않은 결과에는 시기 특징 바로 다음이 luck-deep 진입이고 산 결과에는 그 진입이 없다.
 *
 * 머리 단언은 시기 문장(HS)·지원하는 언어 판(HL)·진입 문구(HE)·영어 켬(HEN)·Key 상수(HK)다. GA4 머리는 두지 않는다(task 2절 「파일 나누기」).
 * 결과를 만든 브라우저에서 시기 특징 문장 요소 S 는 `02.timing_item`, 다른 브라우저에서는 `01.timing_text` 다. 「바로 다음 요소」 는 S 의 자손을 건너뛴 문서 순서상 다음 요소다.
 * 진입 목적지는 링크면 `href`, 폼이면 `action` 과 숨은 칸으로 견준다. 서버 액션이 붙이는 숨은 칸 이름의 렌더 아이디는 지운 값으로 견준다.
 * 판매 열림·닫힘은 `useSaleOpen`, 구매 기록은 `seedPurchases` 로 정한다.
 */

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { foldText } from "../epic-20261102/support/tc-helpers";
import { settle, describeError } from "../open-to-unlock/support/assert-helpers";
import { findAllByKey, findByKey, isBefore } from "../result-expectation-gap/support/html-reading";
import { loadNarrate } from "./support/axes-access";
import { ENTRY_LABEL_EXPECTED } from "./support/copy";
import { nextElementAfter } from "./support/dom-order";
import { P1, toFormBirth } from "./support/fixtures";
import { assertEntryLabels, assertSupportedLocales, assertTimingSentences, once } from "./support/headers";
import { PAID_CHECKOUT_ENTRY_KEY, REACTION_LIST_KEY, TYPE_NAME_KEY, assertTimingUxKeysMatch, epicKey } from "./support/keys";
import { useReferenceNow, useSaleOpen } from "./support/module-holders";
import { seedPurchases, type PurchaseKind } from "./support/purchase-doubles";
import { CONTEXTS, CONTEXT_LABEL, readInContext, type ContextKind } from "./support/render-in-context";
import { assertEnglishEnabled, createResult, openResultWorld, resetResultWorld } from "./support/result-world";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../result-expectation-gap/support/english-context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../result-expectation-gap/support/browser-context")).requestCookieModule);
vi.mock("@/server/fortune-calendar/now-source", async (o) => (await import("./support/module-holders")).nowSourceModuleOf(await o<object>()));
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/module-holders")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async (o) => (await import("./support/module-holders")).libDbModuleOf(await o<object>()));
vi.mock("@/server/purchases/purchase-store", async (o) => ({
  ...(await o<object>()),
  ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({
  ...(await o<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/node_modules/next/server.js", async (o) => ({
  ...(await o<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/app/actions", () => ({
  confirmPayment: async () => undefined,
  unlockReport: async () => undefined,
  createReading: async () => undefined,
  pickGender: async () => undefined,
  deleteMyReading: async () => undefined,
  createMatch: async () => undefined,
}));

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const headers = once(async () => {
  // 머리: TIMING_SENTENCES·지원 언어 판(TASK-3), getTimingMessages 진입 문구(TASK-6)
  await assertSupportedLocales();
  await assertTimingSentences();
  await assertEntryLabels();
  await assertEnglishEnabled();
  await assertTimingUxKeysMatch();
});

beforeEach(() => headers());

afterEach(() => {
  resetResultWorld();
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const ENTRY_KEY = epicKey("01.luck_deep_entry");

/** 시기 특징 문장 요소 S 의 Key 다. */
const SENTENCE_ELEMENT_KEY: Readonly<Record<ContextKind, string>> = { creator: epicKey("02.timing_item"), other: epicKey("01.timing_text") };

/** 서버 액션이 붙이는 숨은 칸 이름의 렌더 아이디는 렌더마다 달라질 수 있어 지운다. */
const RENDER_ID = /«[^»]*»|_R_[A-Za-z0-9]*_|_r_[A-Za-z0-9]+_/g;

/** 진입 요소가 가리키는 이동 값이다. 폼이면 `action` 과 숨은 입력 칸, 링크면 `href` 다. */
function destinationOf(entry: Element): string[] {
  const form = entry.tagName === "FORM" ? entry : (entry.closest("form") ?? entry.querySelector("form"));
  if (form !== null) {
    const hidden = Array.from(form.querySelectorAll('input[type="hidden"]')).map((input) =>
      `${input.getAttribute("name")}=${input.getAttribute("value")}`.replace(RENDER_ID, "__ID__"),
    );
    return [`action=${form.getAttribute("action")}`, ...hidden];
  }
  const link = entry.tagName === "A" ? entry : (entry.closest("a") ?? entry.querySelector("a"));
  return [`href=${link?.getAttribute("href") ?? null}`];
}

/** `luckDeepCheckoutTarget` 이 낸 목적지를 `destinationOf` 와 같은 꼴로 옮긴다. 폼 칸은 있는지만 본다. */
function reachesTarget(destination: string[], target: { kind: "link"; href: string } | { kind: "form"; action: string; fields: Readonly<Record<string, string>> }): boolean {
  if (target.kind === "link") return destination.length === 1 && destination[0] === `href=${target.href}`;
  const fields = Object.entries(target.fields).map(([name, value]) => `${name}=${value}`.replace(RENDER_ID, "__ID__"));
  return destination[0] === `action=${target.action}` && fields.every((field) => destination.includes(field));
}

describe("TASK-6 luck-deep 진입", () => {
  it("TC-e2-e3-54-23-017 사지 않은 결과에는 시기 특징 바로 다음이 진입이고 문구가 명세와 같다", async () => {
    const { luckDeepCheckoutTarget } = await import("@/components/result-layout/luck-deep-checkout-target");
    const { luckDeepEntryLabel } = await import("@/components/result-layout/timing-messages");
    const { products } = await loadNarrate();

    await openResultWorld();
    useReferenceNow();

    const problems: string[] = [];
    for (const locale of ["ko", "en"] as const) {
      useSaleOpen(true);
      const { resultId } = await createResult({ locale, birth: toFormBirth(P1) });
      seedPurchases("none", resultId);
      const target = luckDeepCheckoutTarget(locale, resultId);
      const label = luckDeepEntryLabel(locale, products(locale)["luck-deep"].priceLabel);

      for (const kind of CONTEXTS) {
        const where = `${locale} 판매 열림 ${CONTEXT_LABEL[kind]}`;
        const seen = await readInContext(kind, locale, resultId, (document) => {
          const entries = findAllByKey(document, ENTRY_KEY);
          const entry = entries[0];
          const sentence = findByKey(document, SENTENCE_ELEMENT_KEY[kind]);
          const list = findByKey(document, REACTION_LIST_KEY);
          const block = findByKey(document, epicKey("01.timing_block"));
          const text = findByKey(document, epicKey("01.timing_text"));
          const typeName = findByKey(document, TYPE_NAME_KEY);
          const paid = findByKey(document, PAID_CHECKOUT_ENTRY_KEY);
          const destination = entry === undefined ? null : destinationOf(entry);

          return {
            entryCount: entries.length,
            nextIsEntry: entry !== undefined && sentence !== null && nextElementAfter(sentence) === entry,
            lastInList: entry !== undefined && list !== null && list.lastElementChild === entry,
            insideBlockAfterText: entry !== undefined && block !== null && text !== null && block.contains(entry) && isBefore(text, entry),
            blockFollowsTypeBlock: block !== null && typeName !== null && block.previousElementSibling?.contains(typeName) === true,
            text: entry === undefined ? null : foldText(entry.textContent),
            reachesTarget: destination !== null && reachesTarget(destination, target),
            sameAsPaidEntry: destination !== null && paid !== null && JSON.stringify(destination) === JSON.stringify(destinationOf(paid)),
          };
        });

        if (seen.entryCount !== 1) problems.push(`${where}: 01.luck_deep_entry 수 ${seen.entryCount}`);
        if (!seen.nextIsEntry) problems.push(`${where}: 시기 특징 문장 요소 바로 다음이 진입이 아니다`);
        if (kind === "creator" && !seen.lastInList) problems.push(`${where}: 진입이 reaction_list 의 마지막 자식이 아니다`);
        if (kind === "other" && !seen.insideBlockAfterText) problems.push(`${where}: 진입이 timing_block 안 timing_text 다음에 없다`);
        if (kind === "other" && !seen.blockFollowsTypeBlock) problems.push(`${where}: timing_block 이 유형 이름 덩어리의 다음 형제가 아니다`);
        if (seen.text !== label || seen.text !== ENTRY_LABEL_EXPECTED[locale]) problems.push(`${where}: 진입 문구 ${JSON.stringify(seen.text)} 기대 ${JSON.stringify(ENTRY_LABEL_EXPECTED[locale])}`);
        if (seen.text !== null && /[→·]/.test(seen.text)) problems.push(`${where}: 진입 문구에 → 나 · 가 있다`);
        if (!seen.reachesTarget) problems.push(`${where}: 진입 목적지가 luckDeepCheckoutTarget 과 다르다`);
        if (!seen.sameAsPaidEntry) problems.push(`${where}: 진입 목적지가 paid_checkout_entry 와 다르거나 그 진입이 없다`);
      }
    }

    // 판매 닫힘 영어 화면에는 진입 요소가 없다.
    useSaleOpen(false);
    const { resultId: closedId } = await createResult({ locale: "en", birth: toFormBirth(P1) });
    for (const kind of CONTEXTS) {
      const count = await readInContext(kind, "en", closedId, (document) => findAllByKey(document, ENTRY_KEY).length);
      if (count !== 0) problems.push(`en 판매 닫힘 ${CONTEXT_LABEL[kind]}: 01.luck_deep_entry 수 ${count}`);
    }

    expect(problems, "luck-deep 진입이 명세와 어긋난 렌더").toEqual([]);
  });

  it("TC-e2-e3-54-23-019 luck-deep 결제가 확인된 결과에는 시기 특징 뒤 진입이 없다", async () => {
    const { getReportView } = await import("@/server/open-step/report-view");
    const { luckDeepEntryShownFor } = await import("@/server/result-view/assemble");

    await openResultWorld();
    useReferenceNow();
    const { resultId } = await createResult({ locale: "ko", birth: toFormBirth(P1) });

    const scenarios: { kind: PurchaseKind; label: string; view: "pre_open" | "opened" | null; entryShown: boolean }[] = [
      { kind: "luck-deep-before-open", label: "가 결제 확인·열기 전", view: "pre_open", entryShown: false },
      { kind: "luck-deep-opened", label: "나 결제 확인·연 뒤", view: "opened", entryShown: false },
      { kind: "match-deep-only", label: "다 match-deep 만 결제 확인", view: null, entryShown: true },
    ];

    const problems: string[] = [];
    for (const { kind: purchase, label, view, entryShown } of scenarios) {
      const store = seedPurchases(purchase, resultId);

      if (view !== null) {
        const read = await settle(() => getReportView("luck-deep", resultId, { store }, "ko"));
        if (!read.ok) problems.push(`${label}: getReportView 가 던졌다 ${describeError(read.error)}`);
        else if (read.value.kind !== view) problems.push(`${label}: getReportView 가 ${read.value.kind} 를 냈다 기대 ${view}`);
      }

      for (const kind of CONTEXTS) {
        const where = `${label} ${CONTEXT_LABEL[kind]}`;
        const seen = await readInContext(kind, "ko", resultId, (document) => {
          const sentence = findByKey(document, SENTENCE_ELEMENT_KEY[kind]);
          const list = findByKey(document, REACTION_LIST_KEY);
          return {
            entryCount: findAllByKey(document, ENTRY_KEY).length,
            sentenceCount: findAllByKey(document, epicKey("02.timing_item_text")).length + findAllByKey(document, epicKey("01.timing_text")).length,
            hasSentenceElement: sentence !== null,
            nextKey: sentence === null ? null : (nextElementAfter(sentence)?.getAttribute("data-ux-key") ?? null),
            lastInList: sentence !== null && list !== null && list.lastElementChild === sentence,
          };
        });

        if (seen.entryCount !== (entryShown ? 1 : 0)) problems.push(`${where}: 01.luck_deep_entry 수 ${seen.entryCount} 기대 ${entryShown ? 1 : 0}`);
        if (!seen.hasSentenceElement) problems.push(`${where}: 시기 특징 문장 요소 ${SENTENCE_ELEMENT_KEY[kind]} 가 없다`);
        if (seen.sentenceCount !== 1) problems.push(`${where}: 시기 특징 문장 수 ${seen.sentenceCount}`);
        if (!entryShown && seen.nextKey === ENTRY_KEY) problems.push(`${where}: 시기 특징 문장 바로 다음이 진입이다`);
        if (!entryShown && kind === "creator" && !seen.lastInList) problems.push(`${where}: 02.timing_item 이 reaction_list 의 마지막 자식이 아니다`);
      }
    }

    // 판매 여부와 구매 여부로 진입을 보일지 정하는 판정이다. 판매 닫힘은 마지막에 고른다.
    const shown: boolean[] = [luckDeepEntryShownFor("ko", true), luckDeepEntryShownFor("ko", false)];
    useSaleOpen(false);
    shown.push(luckDeepEntryShownFor("en", false));

    expect(problems, "산 결과의 진입이 명세와 어긋난 렌더").toEqual([]);
    expect(shown, "luckDeepEntryShownFor 의 (ko, 산 결과)·(ko, 안 산 결과)·(판매 닫힘, 안 산 결과)").toEqual([false, true, false]);
  });
});
