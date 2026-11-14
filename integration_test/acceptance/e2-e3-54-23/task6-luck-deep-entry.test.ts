// @vitest-environment node
/**
 * TASK-6 의 TC-017·019: 사지 않은 결과는 판매 자리를 그린 렌더마다 시기 특징 바로 다음이 luck-deep 진입이다. 결제가 확인됐거나 결제할 수 없는 결과에는 그 진입이 없다.
 *
 * 머리 단언은 시기 문장(HS)·지원하는 언어 판(HL)·진입 문구(HE)·영어 켬(HEN)·Key 상수(HK)다. GA4 머리는 두지 않는다(task 2절 「파일 나누기」).
 * 국내 밖 판매 나라 머리 단언은 017·019 시험 몸체 첫머리에서 부른다.
 * 틀 채우기·진입 글의 금액 머리 단언은 017 시험 몸체 첫머리에서만 부른다. 019 가 그 값 때문에 함께 빨개지지 않게 하려는 것이다(TASK-23 2절).
 * 결과를 만든 브라우저에서 시기 특징 문장 요소 S 는 `02.timing_item`, 다른 브라우저에서는 `01.timing_text` 다. 「바로 다음 요소」 는 S 의 자손을 건너뛴 문서 순서상 다음 요소다.
 * 진입 수는 「`saleSpot` 이 null 이면 0, 아니면 1」 로 본다. 사지 않은 결과라는 것만으로 1개를 기대하지 않는다(테스트 계획 1절 「판매 자리가 없는 렌더」).
 * 진입 글의 금액은 같은 접속 문맥의 `salePriceLabel` 과 견준다. 언어 판 하나의 고정 금액을 기대하지 않는다(테스트 계획 1절 「진입 글의 금액」).
 * 진입 목적지는 그 렌더가 그린 판매 자리 앵커 주소(`followLuckDeepEntryForTest` 의 `saleSpotHref`)와 견준다.
 * 나라와 판매 열림은 시험 진입점 입력으로 정한다. 판매 열림 모듈 대체는 쓰지 않는다. 구매 상태는 `seedPurchaseState` 로 정한다.
 * 렌더와 따라가기는 같은 `request-cookie` 모듈 대체(문맥)를 놓은 채 부른다(`readSaleInContext`·`followInContext`).
 *
 * epic-20261104 가 결과 화면 배치를 바꿔 아래 셋을 새 요소로 옮겼다(ADR-0029 2.1·2.3·2.9, 테스트 계획 epic-20261104 5절). 단언의 뜻은 그대로다.
 * - 국내 밖 판매 갈래의 판매 자리는 구매 버튼(`BUY_BUTTON`)에서 안내 카드의 결제 화면 진입 버튼(`guideButtonsOf`)으로 바뀌었다.
 *   판매 자리 이름은 `offer_buy_button` 에서 `checkout_section` 으로, 따라가기의 구매 버튼 주소(`buyButtonHref`, 이제 늘 null)는 판매 자리 주소(`saleSpotHref`)로 옮겼다.
 * - 다른 브라우저의 `01.timing_block` 은 유형 이름 덩어리 바로 다음에서 구획 목록(`section_list`) 바로 다음으로 옮겨 갔다.
 * - 「국내 결과에 구매 버튼을 더 그리지 않는다」(`BUY_BUTTON` 0개)는 옛 선택자 그대로 본다.
 *
 * 성별 없이 만든 결과(017 의 rB)는 뜻이 바뀐 단언이다. 옮긴 것이 아니라 기대값을 바꿨다.
 * - 이 에픽 전: 성별 없는 결과도 판매 자리(결과를 만든 브라우저의 성별 고르기)를 그린 렌더에서는 진입이 1개였다(`#gender-pick` 으로 갔다).
 * - 지금: 결제 화면이 성별 없는 결과를 결과 화면으로 되돌려 보내므로 그 결과에는 안내 카드와 진입을 그리지 않는다(epic-20261104 TASK-5 수리, 커밋 e9140b3d).
 *   결과를 만든 브라우저에는 성별 고르기만 남는다. 그래서 rB 는 여덟 조합 모두 진입 0개를 기대한다.
 * - 「둘째 결과에도 진입이 서고 결과마다 제 자리로 간다」는 성별 있는 rC(P3)로 본다.
 * - 결제 화면에서 성별을 받게 되면(다음 증분) rB 기대값을 「판매 자리를 그린 렌더마다 1개」로 되돌린다.
 */

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { foldText } from "../epic-20261102/support/tc-helpers";
import { SECTION_LIST_KEY } from "../epic-20261104/support/keys";
import { findAllByKey, findByKey, isBefore } from "../result-expectation-gap/support/html-reading";
import { ENTRY_LABEL_EXPECTED, ENTRY_LABEL_HEAD, ENTRY_LABEL_TEMPLATE, assertEntryTemplateFillHead } from "./support/copy";
import { nextElementAfter } from "./support/dom-order";
import { P1, P2, P3, toFormBirth } from "./support/fixtures";
import { assertEntryLabels, assertSupportedLocales, assertTimingSentences, once } from "./support/headers";
import { REACTION_LIST_KEY, assertTimingUxKeysMatch, epicKey } from "./support/keys";
import { useReferenceNow } from "./support/module-holders";
import { seedPurchaseState, type SaleStateKind } from "./support/purchase-doubles";
import { CONTEXTS, CONTEXT_LABEL, followInContext, readSaleInContext, type ContextKind } from "./support/render-in-context";
import { assertEnglishEnabled, createResult, openResultWorld, resetResultWorld } from "./support/result-world";
import { FOREIGN_SALE_COUNTRY, assertEntryPriceHead, assertForeignSaleHead, buyButtonsOf, guideButtonsOf } from "./support/sale-spot";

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
  vi.unstubAllEnvs();
  resetResultWorld();
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const ENTRY_KEY = epicKey("01.luck_deep_entry");
const TIMING_BLOCK_KEY = epicKey("01.timing_block");
const TIMING_TEXT_KEY = epicKey("01.timing_text");

/** 시기 특징 문장 요소 S 의 Key 다. */
const SENTENCE_ELEMENT_KEY: Readonly<Record<ContextKind, string>> = { creator: epicKey("02.timing_item"), other: TIMING_TEXT_KEY };

const LOCALES = ["ko", "en"] as const;
type Locale = (typeof LOCALES)[number];

/** 판매 갈래 둘이다. 앞이 국내 판매 나라이고 뒤가 국내 밖 판매 나라다. */
const COUNTRIES = ["KR", FOREIGN_SALE_COUNTRY] as const;

interface EntrySeen {
  entryCount: number;
  isAnchor: boolean;
  href: string | null;
  nextIsEntry: boolean;
  lastInList: boolean;
  insideBlockAfterText: boolean;
  /** `01.timing_block` 이 구획 목록(`section_list`)의 바로 다음 형제인가(ADR-0029 2.1). 이 에픽 전에는 유형 이름 덩어리의 다음 형제였다. */
  blockFollowsSectionList: boolean;
  text: string | null;
  hasFormParts: boolean;
  buyButtonCount: number;
  /** 안내 카드의 결제 화면 진입 버튼 수와 첫 버튼의 주소다. 국내 밖 판매 갈래의 판매 자리다. */
  guideButtonCount: number;
  guideButtonHref: string | null;
  /** 렌더 HTML 에 그 로캘의 진입 틀 머리 글이 나온 수다. */
  headCount: number;
  /** `01.timing_block` 안 `01.timing_text` 수다. 덩어리가 없으면 0 이다. */
  blockTextCount: number;
  /** `01.timing_block` 안 `a` 요소 수다. 덩어리가 없으면 0 이다. */
  blockLinkCount: number;
  /** 시기 특징 문장 요소 S 의 바로 다음 요소가 `01.timing_block` 밖에 있는가. S 나 덩어리가 없으면 거짓이다. */
  nextOutsideBlock: boolean;
}

/** 진입 안과 진입 자신과 조상에 `form`·`input[type=hidden]`·`button[type=submit]` 이 있는가. */
function hasFormParts(entry: Element): boolean {
  return entry.closest("form") !== null || entry.querySelector('form, input[type="hidden"], button[type="submit"]') !== null;
}

/** 한 렌더에서 진입과 시기 특징 문장 둘레와 구매 버튼을 읽는다. 문서 밖으로 요소를 내보내지 않는다. */
function readEntry(document: Document, html: string, kind: ContextKind, locale: Locale): EntrySeen {
  const entry = findAllByKey(document, ENTRY_KEY)[0];
  const sentence = findByKey(document, SENTENCE_ELEMENT_KEY[kind]);
  const list = findByKey(document, REACTION_LIST_KEY);
  const block = findByKey(document, TIMING_BLOCK_KEY);
  const text = findByKey(document, TIMING_TEXT_KEY);
  const sectionList = findByKey(document, SECTION_LIST_KEY);
  const buttons = buyButtonsOf(document);
  const guideButtons = guideButtonsOf(document);
  const next = sentence === null ? null : nextElementAfter(sentence);

  return {
    entryCount: findAllByKey(document, ENTRY_KEY).length,
    isAnchor: entry?.tagName === "A",
    href: entry?.getAttribute("href") ?? null,
    nextIsEntry: entry !== undefined && next === entry,
    lastInList: entry !== undefined && list !== null && list.lastElementChild === entry,
    insideBlockAfterText: entry !== undefined && block !== null && text !== null && block.contains(entry) && isBefore(text, entry),
    blockFollowsSectionList: block !== null && sectionList !== null && block.previousElementSibling === sectionList,
    text: entry === undefined ? null : foldText(entry.textContent),
    hasFormParts: entry !== undefined && hasFormParts(entry),
    buyButtonCount: buttons.length,
    guideButtonCount: guideButtons.length,
    guideButtonHref: guideButtons[0]?.getAttribute("href") ?? null,
    headCount: html.split(ENTRY_LABEL_HEAD[locale]).length - 1,
    blockTextCount: block === null ? 0 : block.querySelectorAll(`[data-ux-key="${TIMING_TEXT_KEY}"]`).length,
    blockLinkCount: block === null ? 0 : block.querySelectorAll("a").length,
    nextOutsideBlock: sentence !== null && block !== null && (next === null || !block.contains(next)),
  };
}

type EntryObservation = Awaited<ReturnType<typeof followInContext>>;

/** 진입 텍스트에서 한 글자가 나온 수다. */
function countChar(text: string, char: string): number {
  return text.split(char).length - 1;
}

/** 진입이 있는 렌더가 지켜야 하는 자리와 모양이다(TC-017 원문 「자리」·「목적지」 앞줄). */
function checkEntryPlace(where: string, kind: ContextKind, seen: EntrySeen, problems: string[]): void {
  if (!seen.nextIsEntry) problems.push(`${where}: 시기 특징 문장 요소 바로 다음이 진입이 아니다`);
  if (kind === "creator" && !seen.lastInList) problems.push(`${where}: 진입이 reaction_list 의 마지막 자식이 아니다`);
  if (kind === "other" && !seen.insideBlockAfterText) problems.push(`${where}: 진입이 timing_block 안 timing_text 다음에 없다`);
  if (!seen.isAnchor) problems.push(`${where}: 진입 요소가 a 가 아니다`);
  if (seen.hasFormParts) problems.push(`${where}: 진입 안이나 조상에 form·hidden·submit 이 있다`);
}

/** 진입 문구와 금액이다(TC-017 원문 「문구와 금액」). 기대 금액은 같은 접속 문맥의 `salePriceLabel` 이다. */
function checkEntryLabel(where: string, locale: Locale, seen: EntrySeen, obs: EntryObservation, fill: (locale: Locale, price: string | null) => string, problems: string[]): void {
  // 금액 글 둘: 결제 화면 가격 칸(salePriceLabel)과 진입 글 안(entryPriceLabel)
  const priceLabel = { sale: obs.salePriceLabel ?? null, entry: obs.entryPriceLabel ?? null };
  const salePrice = priceLabel.sale;
  const entryPrice = priceLabel.entry;
  const expected = fill(locale, salePrice);
  if (seen.text !== expected) problems.push(`${where}: 진입 문구 ${JSON.stringify(seen.text)} 가 luckDeepEntryLabel(${locale}, salePriceLabel ${JSON.stringify(salePrice)}) ${JSON.stringify(expected)} 와 다르다`);
  if (seen.text !== null && /[→·]/.test(seen.text)) problems.push(`${where}: 진입 문구에 → 나 · 가 있다`);

  if (locale === "en") {
    if (seen.text !== ENTRY_LABEL_EXPECTED.en) problems.push(`${where}: en 진입 문구 ${JSON.stringify(seen.text)} 기대 ${JSON.stringify(ENTRY_LABEL_EXPECTED.en)}`);
    if (entryPrice !== null) problems.push(`${where}: en 인데 entryPriceLabel ${JSON.stringify(entryPrice)}`);
    return;
  }

  if (entryPrice === null) problems.push(`${where}: ko 인데 entryPriceLabel 이 null 이다`);
  if (salePrice === null) problems.push(`${where}: ko 인데 salePriceLabel 이 null 이다`);
  if (entryPrice !== null && entryPrice !== salePrice) problems.push(`${where}: entryPriceLabel ${JSON.stringify(entryPrice)} 가 salePriceLabel ${JSON.stringify(salePrice)} 와 다르다`);
  if (entryPrice !== null) {
    const filled = ENTRY_LABEL_TEMPLATE.ko.replace("{price}", entryPrice);
    if (seen.text !== filled) problems.push(`${where}: ko 진입 문구 ${JSON.stringify(seen.text)} 가 ${JSON.stringify(filled)} 가 아니다`);
  }
  if (seen.text !== null && (countChar(seen.text, "(") !== 1 || countChar(seen.text, ")") !== 1)) problems.push(`${where}: 진입 문구의 괄호가 여는 것 하나 닫는 것 하나가 아니다 ${JSON.stringify(seen.text)}`);
}

/** 진입 `href` 가 그 렌더가 그린 판매 자리 앵커 주소와 같은지 본다. 스텁의 null 끼리 같아 통과하지 않게 null 을 먼저 막는다. */
function checkSaleSpotHref(where: string, href: string | null, saleSpotHref: string | null | undefined, problems: string[]): void {
  if ((saleSpotHref ?? null) === null) problems.push(`${where}: saleSpotHref 가 null 이다`);
  else if (href !== saleSpotHref) problems.push(`${where}: 진입 href ${JSON.stringify(href)} 가 saleSpotHref ${JSON.stringify(saleSpotHref)} 와 다르다`);
}

/** 판매 갈래별 판매 자리·구매 버튼 단언이다(TC-017 원문 「국내 판매 갈래」·「국내 밖 판매 갈래」). 진입이 있든 없든 모든 조합에 건다. */
function checkBranch(where: string, country: string, seen: EntrySeen, obs: EntryObservation, problems: string[], genderless = false): void {
  const saleSpot = obs.saleSpot ?? null;
  if (country !== "KR" && genderless) {
    // 성별 없는 결과는 국내 밖 접속에서도 안내 카드 대신 성별 고르기만 그린다. 진입이 없어 견줄 주소가 없다(머리 주석).
    if (saleSpot !== null && saleSpot !== "gender_select") problems.push(`${where}: 성별 없는 결과의 국내 밖 판매 saleSpot ${JSON.stringify(saleSpot)}`);
    if (seen.guideButtonCount !== 0) problems.push(`${where}: 성별 없는 결과의 안내 카드 진입 버튼 수 ${seen.guideButtonCount}`);
    return;
  }
  if (country === "KR") {
    if ((obs.buyButtonHref ?? null) !== null) problems.push(`${where}: 국내 판매 buyButtonHref ${JSON.stringify(obs.buyButtonHref)}`);
    if (seen.buyButtonCount !== 0) problems.push(`${where}: 국내 판매 BUY_BUTTON 수 ${seen.buyButtonCount}`);
    if (saleSpot !== null && saleSpot !== "checkout_section" && saleSpot !== "gender_select") problems.push(`${where}: 국내 판매 saleSpot ${JSON.stringify(saleSpot)}`);
  } else if (saleSpot !== null) {
    // 국내 밖 판매 자리는 안내 카드의 결제 화면 진입 버튼이다. 진입은 그 버튼과 같은 주소로 간다.
    if (saleSpot !== "checkout_section") problems.push(`${where}: 국내 밖 판매 saleSpot ${JSON.stringify(saleSpot)}`);
    if (seen.href === null || seen.href !== seen.guideButtonHref || seen.href !== (obs.saleSpotHref ?? null)) {
      problems.push(`${where}: 진입 href ${JSON.stringify(seen.href)} 가 안내 카드 진입 버튼 href ${JSON.stringify(seen.guideButtonHref)} 및 saleSpotHref ${JSON.stringify(obs.saleSpotHref ?? null)} 와 다르다`);
    }
  }
}

/** 진입이 있는 조합의 따라가기 단언이다(TC-017 원문 「따라가기」). */
function checkFollow(where: string, resultId: string, obs: EntryObservation, problems: string[]): void {
  if (obs.entryCount !== 1) problems.push(`${where}: 따라가기 entryCount ${obs.entryCount}`);
  if ((obs.entryHref ?? null) === null || obs.entryHref !== obs.saleSpotHref) problems.push(`${where}: entryHref ${JSON.stringify(obs.entryHref ?? null)} 가 saleSpotHref 와 다르다`);
  if (obs.entryHasForm !== false) problems.push(`${where}: entryHasForm ${String(obs.entryHasForm)}`);
  if (obs.anchor !== "checkout_section" && obs.anchor !== "gender_select" && obs.anchor !== "birth_input") problems.push(`${where}: anchor ${JSON.stringify(obs.anchor ?? null)}`);
  if ((obs.targetFound ?? null) !== null && obs.targetFound !== true) problems.push(`${where}: 같은 페이지 앵커 id 가 렌더 안에 없다`);
  if (obs.anchor === "checkout_section") {
    const checkout = obs.checkout ?? null;
    if (checkout === null) problems.push(`${where}: checkout_section 인데 checkout 이 null 이다`);
    else if (checkout.checkoutOpened !== true || checkout.productId !== "luck-deep" || checkout.targetId !== resultId || checkout.error !== null) {
      problems.push(`${where}: 결제 진입 결과 ${JSON.stringify(checkout)}`);
    }
  } else if ((obs.checkout ?? null) !== null) {
    problems.push(`${where}: checkout_section 이 아닌데 checkout 이 있다`);
  }
}

/** 판매 자리가 없는 렌더의 단언이다(TC-017 원문 「판매 자리가 없는 렌더」, Q-e2-e3-54-23-08). */
function checkNoSaleSpot(where: string, seen: EntrySeen, obs: EntryObservation, problems: string[]): void {
  for (const [name, value] of [
    ["saleSpot", obs.saleSpot],
    ["saleSpotHref", obs.saleSpotHref],
    ["buyButtonHref", obs.buyButtonHref],
    ["entryHref", obs.entryHref],
    ["entryPriceLabel", obs.entryPriceLabel],
    ["anchor", obs.anchor],
    ["checkout", obs.checkout],
  ] as const) {
    if ((value ?? null) !== null) problems.push(`${where}: 판매 자리가 없어야 하는 렌더인데 ${name} ${JSON.stringify(value)}`);
  }
  if (obs.entryCount !== 0) problems.push(`${where}: 따라가기 entryCount ${obs.entryCount} 기대 0`);
  if (seen.entryCount !== 0) problems.push(`${where}: 01.luck_deep_entry 수 ${seen.entryCount} 기대 0`);
  if (seen.headCount !== 0) problems.push(`${where}: 렌더 HTML 에 진입 틀 머리 글이 ${seen.headCount}번 나온다`);
  if (seen.blockTextCount !== 1) problems.push(`${where}: timing_block 안 timing_text 수 ${seen.blockTextCount}`);
  if (seen.blockLinkCount !== 0) problems.push(`${where}: timing_block 안 a 요소 수 ${seen.blockLinkCount}`);
  if (!seen.nextOutsideBlock) problems.push(`${where}: 시기 특징 문장 요소 바로 다음 요소가 timing_block 밖에 있지 않다`);
}

describe("TASK-6 luck-deep 진입", () => {
  it("TC-e2-e3-54-23-017 사지 않은 결과는 판매 자리를 그린 렌더마다 시기 특징 바로 다음이 진입이고 문구와 금액이 맞다", async () => {
    // 머리: 틀 채우기(1절 「문구」)
    await assertEntryTemplateFillHead();

    await openResultWorld();
    useReferenceNow();
    const rA = (await createResult({ locale: "ko", birth: toFormBirth(P1) })).resultId;
    const rB = (await createResult({ locale: "ko", birth: toFormBirth(P2) })).resultId;
    // rC 는 성별 있는 둘째 결과다. 성별 없는 rB 에는 이제 진입이 없어서 「둘째 결과에도 진입이 서고 결과마다 제 자리로 간다」를 rC 로 본다(머리 주석).
    const rC = (await createResult({ locale: "ko", birth: toFormBirth(P3) })).resultId;
    // 머리: 진입 글의 금액(1절 「진입 글의 금액」)과 국내 밖 판매 나라(1절 「판매 자리와 판매 갈래」)
    await assertEntryPriceHead(rA);
    await assertForeignSaleHead(rA);

    const { luckDeepEntryLabel } = await import("@/components/result-layout/timing-messages");

    interface Row {
      name: "rA" | "rB" | "rC";
      resultId: string;
      locale: Locale;
      country: string;
      kind: ContextKind;
      where: string;
      seen: EntrySeen;
      obs: EntryObservation;
    }
    const rows: Row[] = [];
    for (const locale of LOCALES) {
      for (const country of COUNTRIES) {
        for (const [name, resultId] of [["rA", rA], ["rB", rB], ["rC", rC]] as const) {
          for (const kind of CONTEXTS) {
            await seedPurchaseState("none", resultId);
            const seen = await readSaleInContext(kind, { locale, country, salesOpen: true, resultId }, (document, html) => readEntry(document, html, kind, locale));
            const obs = await followInContext(kind, { locale, resultId, country, salesOpen: true });
            rows.push({ name, resultId, locale, country, kind, where: `${name} ${locale} ${country} 판매 열림 ${CONTEXT_LABEL[kind]}`, seen, obs });
          }
        }
      }
    }
    const hasEntry = (row: Row): boolean => row.seen.entryCount > 0;

    // 먼저 단언: 따라가기가 같은 문맥으로 같은 렌더를 봤는가
    const otherRender = rows
      .filter((row) => row.obs.entryCount !== row.seen.entryCount || (row.obs.entryHref ?? null) !== row.seen.href)
      .map((row) => `${row.where}: 따라가기 entryCount ${row.obs.entryCount}·entryHref ${JSON.stringify(row.obs.entryHref ?? null)} / 렌더 진입 수 ${row.seen.entryCount}·href ${JSON.stringify(row.seen.href)}`);
    expect(otherRender, "followLuckDeepEntryForTest 가 같은 문맥의 resultPageElement 렌더와 다른 진입을 본 조합").toEqual([]);

    // 먼저 단언: 판매 자리가 있는 렌더(거짓 통과 막기)
    const rAKoWithoutSpot = rows.filter((row) => row.name === "rA" && row.locale === "ko" && (row.obs.saleSpot ?? null) === null).map((row) => row.where);
    expect(rAKoWithoutSpot, "rA 의 ko 네 조합 가운데 판매 자리가 null 인 조합").toEqual([]);
    expect(rows.filter((row) => row.locale === "en" && hasEntry(row)).length, "en 열두 조합 가운데 진입이 있는 조합 수").toBeGreaterThan(0);
    expect(rows.filter((row) => row.name === "rC" && hasEntry(row)).length, "rC 여덟 조합 가운데 진입이 있는 조합 수").toBeGreaterThan(0);
    expect(rows.filter((row) => row.country === "KR" && row.obs.anchor === "checkout_section").length, "국내 판매 갈래에서 진입이 결제 구획으로 가는 조합 수").toBeGreaterThan(0);
    // 먼저 단언: 성별 없는 결과(rB)를 만든 브라우저는 성별 고르기를 판매 자리로 그린다. 아니면 아래 「성별 고르기에는 진입이 없다」가 아무것도 보지 않는다.
    const rBCreatorWithoutPick = rows.filter((row) => row.name === "rB" && row.kind === "creator" && (row.obs.saleSpot ?? null) !== "gender_select").map((row) => row.where);
    expect(rBCreatorWithoutPick, "rB 를 만든 브라우저 네 조합 가운데 판매 자리가 성별 고르기가 아닌 조합").toEqual([]);

    const problems: string[] = [];
    for (const row of rows) {
      const { where, seen, obs } = row;
      // 진입은 안내 카드를 그린 렌더에만 있다. 성별 없는 결과(rB)는 성별 고르기를 그려도 진입이 없다(머리 주석).
      const spotExpected = (obs.saleSpot ?? null) === null || row.name === "rB" ? 0 : 1;
      if (seen.entryCount !== spotExpected) problems.push(`${where}: 01.luck_deep_entry 수 ${seen.entryCount} 기대 ${spotExpected}(saleSpot ${JSON.stringify(obs.saleSpot ?? null)})`);
      if (row.kind === "other" && !seen.blockFollowsSectionList) problems.push(`${where}: timing_block 이 구획 목록의 다음 형제가 아니다`);
      if (row.name === "rB" && row.locale === "ko" && row.country === "KR" && row.kind === "other") checkNoSaleSpot(where, seen, obs, problems);

      checkBranch(where, row.country, seen, obs, problems, row.name === "rB");
      if (!hasEntry(row)) continue;
      checkEntryPlace(where, row.kind, seen, problems);
      checkEntryLabel(where, row.locale, seen, obs, luckDeepEntryLabel, problems);
      checkSaleSpotHref(where, seen.href, obs.saleSpotHref, problems);
      checkFollow(where, row.resultId, obs, problems);
    }

    const find = (name: Row["name"], locale: Locale, country: string, kind: ContextKind): Row | undefined =>
      rows.find((row) => row.name === name && row.locale === locale && row.country === country && row.kind === kind);

    // 같은 결과·문맥에서 ko 국내와 ko 국내 밖 진입이 둘 다 있으면 두 금액 글이 다르다
    for (const name of ["rA", "rB", "rC"] as const) {
      for (const kind of CONTEXTS) {
        const domestic = find(name, "ko", "KR", kind);
        const foreign = find(name, "ko", FOREIGN_SALE_COUNTRY, kind);
        if (domestic === undefined || foreign === undefined || !hasEntry(domestic) || !hasEntry(foreign)) continue;
        if ((domestic.obs.entryPriceLabel ?? null) === (foreign.obs.entryPriceLabel ?? null)) {
          problems.push(`${name} ko ${CONTEXT_LABEL[kind]}: KR 과 ${FOREIGN_SALE_COUNTRY} 진입의 entryPriceLabel 이 ${JSON.stringify(domestic.obs.entryPriceLabel ?? null)} 로 같다`);
        }
      }
    }

    // 같은 로캘·나라·문맥에서 rA 와 둘째 결과(rB·rC)가 둘 다 진입이 있으면 각자 그 결과의 자리로 간다
    for (const locale of LOCALES) {
      for (const country of COUNTRIES) {
        for (const kind of CONTEXTS) {
          const a = find("rA", locale, country, kind);
          for (const second of ["rB", "rC"] as const) {
            const b = find(second, locale, country, kind);
            if (a === undefined || b === undefined || !hasEntry(a) || !hasEntry(b)) continue;
            if (a.seen.href === b.seen.href) problems.push(`${locale} ${country} ${CONTEXT_LABEL[kind]}: rA 와 ${second} 진입 href 가 ${JSON.stringify(a.seen.href)} 로 같다`);
          }
        }
      }
    }

    expect(problems, "luck-deep 진입이 명세와 어긋난 렌더").toEqual([]);
  });

  it("TC-e2-e3-54-23-019 결제가 확인된 결과와 결제할 수 없는 결과에는 시기 특징 뒤 진입이 없다", async () => {
    await openResultWorld();
    useReferenceNow();
    const rid = (await createResult({ locale: "ko", birth: toFormBirth(P1) })).resultId;
    await assertForeignSaleHead(rid);

    interface RenderCase {
      label: string;
      state: SaleStateKind;
      locale: Locale;
      country: string;
      salesOpen: boolean;
      entryShown: boolean;
      /** `followLuckDeepEntryForTest` 도 부르는 입력인가. */
      followed: boolean;
    }

    /** `foreignButtons` 는 국내 밖 판매 갈래 렌더에서 그 구매 상태가 읽혔을 때의 판매 자리 버튼(안내 카드의 결제 화면 진입 버튼) 수다. */
    const states: { state: SaleStateKind; name: string; entryShown: boolean; foreignButtons: number }[] = [
      { state: "none", name: "구매 없음", entryShown: true, foreignButtons: 1 },
      { state: "luck-deep-before-open", name: "가 결제 확인·열기 전", entryShown: false, foreignButtons: 0 },
      { state: "luck-deep-opened", name: "나 결제 확인·연 뒤", entryShown: false, foreignButtons: 0 },
      { state: "luck-deep-unconfirmed", name: "다 결제 확인 대기", entryShown: false, foreignButtons: 0 },
      { state: "match-deep-only", name: "아 match-deep 만 결제 확인", entryShown: true, foreignButtons: 1 },
      { state: "luck-deep-refunded", name: "자 환불됨", entryShown: true, foreignButtons: 1 },
    ];
    const cases: RenderCase[] = [];
    for (const { state, name, entryShown } of states) {
      for (const country of COUNTRIES) {
        cases.push({ label: `${name} ${country}`, state, locale: "ko", country, salesOpen: true, entryShown, followed: state === "none" });
      }
    }
    cases.push({ label: "라 구매 없음 접속 DE", state: "none", locale: "ko", country: "DE", salesOpen: true, entryShown: false, followed: true });
    cases.push({ label: "마 구매 없음 접속 GB", state: "none", locale: "ko", country: "GB", salesOpen: true, entryShown: false, followed: true });
    cases.push({ label: "바 구매 없음 en 판매 꺼짐", state: "none", locale: "en", country: "KR", salesOpen: false, entryShown: false, followed: true });

    const problems: string[] = [];
    for (const item of cases) {
      const foreign = item.country === FOREIGN_SALE_COUNTRY;
      const foreignButtons = states.find((candidate) => candidate.state === item.state)?.foreignButtons ?? 0;
      // 금액이 무엇이든 걸리게 그 로캘의 진입 틀 머리 글을 센다(테스트 계획 1절 「문구」)
      const entryHead = ENTRY_LABEL_HEAD[item.locale];
      await seedPurchaseState(item.state, rid);

      for (const kind of CONTEXTS) {
        const where = `${item.label} ${CONTEXT_LABEL[kind]}`;
        const input = { locale: item.locale, country: item.country, salesOpen: item.salesOpen, resultId: rid };
        const seen = await readSaleInContext(kind, input, (document, html) => {
          const entry = findAllByKey(document, ENTRY_KEY)[0];
          const sentence = findByKey(document, SENTENCE_ELEMENT_KEY[kind]);
          const list = findByKey(document, REACTION_LIST_KEY);
          const buttons = buyButtonsOf(document);
          const guideButtons = guideButtonsOf(document);
          const href = entry?.getAttribute("href") ?? null;
          const target = href !== null && href.startsWith("#") ? document.getElementById(href.slice(1)) : null;
          return {
            entryCount: findAllByKey(document, ENTRY_KEY).length,
            headCount: html.split(entryHead).length - 1,
            sentenceCount: findAllByKey(document, epicKey("02.timing_item_text")).length + findAllByKey(document, TIMING_TEXT_KEY).length,
            hasSentenceElement: sentence !== null,
            nextKey: sentence === null ? null : (nextElementAfter(sentence)?.getAttribute("data-ux-key") ?? null),
            lastInList: sentence !== null && list !== null && list.lastElementChild === sentence,
            buyButtonCount: buttons.length,
            guideButtonCount: guideButtons.length,
            guideButtonHref: guideButtons[0]?.getAttribute("href") ?? null,
            href,
            hash: href !== null && href.startsWith("#"),
            targetSeparate: target !== null && entry !== undefined && target !== entry && !target.contains(entry) && !entry.contains(target),
          };
        });
        // 따라가기는 렌더와 같은 문맥(request-cookie 모듈 대체)을 놓은 채 부른다
        const obs = item.followed ? await followInContext(kind, { locale: item.locale, resultId: rid, country: item.country, salesOpen: item.salesOpen }) : null;

        // 상태 확인: 그 구매 기록이 그 상태로 읽혔고 판매 자리가 그려졌는가
        if (foreign && seen.guideButtonCount !== foreignButtons) problems.push(`${where}: 안내 카드 진입 버튼 수 ${seen.guideButtonCount} 기대 ${foreignButtons}`);
        if (item.state === "none" && item.country === "KR" && item.salesOpen && obs !== null) {
          if (obs.saleSpot !== "checkout_section" && obs.saleSpot !== "gender_select") problems.push(`${where}: saleSpot ${JSON.stringify(obs.saleSpot ?? null)}`);
          if ((obs.buyButtonHref ?? null) !== null) problems.push(`${where}: buyButtonHref ${JSON.stringify(obs.buyButtonHref)}`);
        }
        if (!item.salesOpen || item.country === "DE" || item.country === "GB") {
          if (obs !== null && (obs.saleSpot ?? null) !== null) problems.push(`${where}: 판매 자리를 그리면 안 되는데 saleSpot ${JSON.stringify(obs.saleSpot)}`);
        }

        // 진입이 없어야 하는 렌더와 있어야 하는 렌더
        if (seen.entryCount !== (item.entryShown ? 1 : 0)) problems.push(`${where}: 01.luck_deep_entry 수 ${seen.entryCount} 기대 ${item.entryShown ? 1 : 0}`);
        if (!item.entryShown) {
          if (seen.headCount !== 0) problems.push(`${where}: 렌더 HTML 에 진입 틀 머리 글이 ${seen.headCount}번 나온다`);
          if (seen.nextKey === ENTRY_KEY) problems.push(`${where}: 시기 특징 문장 바로 다음이 진입이다`);
          if (kind === "creator" && !seen.lastInList) problems.push(`${where}: 02.timing_item 이 reaction_list 의 마지막 자식이 아니다`);
          if (!seen.hasSentenceElement) problems.push(`${where}: 시기 특징 문장 요소 ${SENTENCE_ELEMENT_KEY[kind]} 가 없다`);
          if (seen.sentenceCount !== 1) problems.push(`${where}: 시기 특징 문장 수 ${seen.sentenceCount}`);
        } else if (foreign) {
          if (seen.href === null || seen.href !== seen.guideButtonHref) problems.push(`${where}: 진입 href ${JSON.stringify(seen.href)} 가 안내 카드 진입 버튼 href ${JSON.stringify(seen.guideButtonHref)} 와 다르다`);
        } else {
          if (seen.buyButtonCount !== 0) problems.push(`${where}: 국내 판매 BUY_BUTTON 수 ${seen.buyButtonCount}`);
          if (seen.hash && !seen.targetSeparate) problems.push(`${where}: 진입 href ${JSON.stringify(seen.href)} 가 가리키는 요소가 렌더 안에 없거나 진입과 겹친다`);
          if (item.state === "none" && obs !== null) checkSaleSpotHref(where, seen.href, obs.saleSpotHref, problems);
        }

        // 국내 밖 판매 갈래는 진입 수가 판매 자리 버튼(안내 카드의 결제 화면 진입 버튼) 수와 같다
        if (foreign && seen.entryCount !== seen.guideButtonCount) problems.push(`${where}: 진입 수 ${seen.entryCount} 가 안내 카드 진입 버튼 수 ${seen.guideButtonCount} 와 다르다`);

        // 따라가기: 진입은 판매 자리를 그린 결과에만 있다
        if (obs !== null) {
          const expected = (obs.saleSpot ?? null) === null ? 0 : 1;
          if (obs.entryCount !== expected) problems.push(`${where}: 따라가기 entryCount ${obs.entryCount} 기대 ${expected}`);
        }
      }
    }

    expect(problems, "산 결과와 결제할 수 없는 결과의 진입이 명세와 어긋난 렌더").toEqual([]);
  });
});
