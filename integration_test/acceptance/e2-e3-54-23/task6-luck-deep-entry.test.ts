// @vitest-environment node
/**
 * TASK-6 의 TC-017·019: 사지 않은 결과에는 시기 특징 바로 다음이 luck-deep 진입이다. 결제가 확인됐거나 결제할 수 없는 결과에는 그 진입이 없다.
 *
 * 머리 단언은 시기 문장(HS)·지원하는 언어 판(HL)·진입 문구(HE)·영어 켬(HEN)·Key 상수(HK)다. GA4 머리는 두지 않는다(task 2절 「파일 나누기」).
 * 국내 밖 판매 나라 머리 단언은 017·019 시험 몸체 첫머리에서 부른다.
 * 결과를 만든 브라우저에서 시기 특징 문장 요소 S 는 `02.timing_item`, 다른 브라우저에서는 `01.timing_text` 다. 「바로 다음 요소」 는 S 의 자손을 건너뛴 문서 순서상 다음 요소다.
 * 진입 목적지는 그 렌더가 그린 판매 자리 앵커 주소(`followLuckDeepEntryForTest` 의 `saleSpotHref`)와 견준다.
 * 나라와 판매 열림은 시험 진입점 입력으로 정한다. 판매 열림 모듈 대체는 쓰지 않는다. 구매 상태는 `seedPurchaseState` 로 정한다.
 */

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { foldText } from "../epic-20261102/support/tc-helpers";
import { findAllByKey, findByKey, isBefore } from "../result-expectation-gap/support/html-reading";
import { loadNarrate } from "./support/axes-access";
import { ENTRY_LABEL_EXPECTED } from "./support/copy";
import { nextElementAfter } from "./support/dom-order";
import { P1, P2, toFormBirth } from "./support/fixtures";
import { assertEntryLabels, assertSupportedLocales, assertTimingSentences, once } from "./support/headers";
import { REACTION_LIST_KEY, TYPE_NAME_KEY, assertTimingUxKeysMatch, epicKey } from "./support/keys";
import { useReferenceNow } from "./support/module-holders";
import { seedPurchaseState, type SaleStateKind } from "./support/purchase-doubles";
import { CONTEXTS, CONTEXT_LABEL, followInContext, readSaleInContext, type ContextKind } from "./support/render-in-context";
import { assertEnglishEnabled, createResult, openResultWorld, resetResultWorld } from "./support/result-world";
import { FOREIGN_SALE_COUNTRY, assertForeignSaleHead, buyButtonsOf } from "./support/sale-spot";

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

/** 시기 특징 문장 요소 S 의 Key 다. */
const SENTENCE_ELEMENT_KEY: Readonly<Record<ContextKind, string>> = { creator: epicKey("02.timing_item"), other: epicKey("01.timing_text") };

const LOCALES = ["ko", "en"] as const;

/** 판매 갈래 둘이다. 앞이 국내 판매 나라이고 뒤가 국내 밖 판매 나라다. */
const COUNTRIES = ["KR", FOREIGN_SALE_COUNTRY] as const;

interface EntrySeen {
  entryCount: number;
  isAnchor: boolean;
  href: string | null;
  nextIsEntry: boolean;
  lastInList: boolean;
  insideBlockAfterText: boolean;
  blockFollowsTypeBlock: boolean;
  text: string | null;
  hasFormParts: boolean;
  buyButtonCount: number;
  buyButtonHref: string | null;
}

/** 진입 안과 진입 자신과 조상에 `form`·`input[type=hidden]`·`button[type=submit]` 이 있는가. */
function hasFormParts(entry: Element): boolean {
  return entry.closest("form") !== null || entry.querySelector('form, input[type="hidden"], button[type="submit"]') !== null;
}

/** 한 렌더에서 진입과 시기 특징 문장 둘레와 구매 버튼을 읽는다. 문서 밖으로 요소를 내보내지 않는다. */
function readEntry(document: Document, kind: ContextKind): EntrySeen {
  const entry = findAllByKey(document, ENTRY_KEY)[0];
  const sentence = findByKey(document, SENTENCE_ELEMENT_KEY[kind]);
  const list = findByKey(document, REACTION_LIST_KEY);
  const block = findByKey(document, epicKey("01.timing_block"));
  const text = findByKey(document, epicKey("01.timing_text"));
  const typeName = findByKey(document, TYPE_NAME_KEY);
  const buttons = buyButtonsOf(document);

  return {
    entryCount: findAllByKey(document, ENTRY_KEY).length,
    isAnchor: entry?.tagName === "A",
    href: entry?.getAttribute("href") ?? null,
    nextIsEntry: entry !== undefined && sentence !== null && nextElementAfter(sentence) === entry,
    lastInList: entry !== undefined && list !== null && list.lastElementChild === entry,
    insideBlockAfterText: entry !== undefined && block !== null && text !== null && block.contains(entry) && isBefore(text, entry),
    blockFollowsTypeBlock: block !== null && typeName !== null && block.previousElementSibling?.contains(typeName) === true,
    text: entry === undefined ? null : foldText(entry.textContent),
    hasFormParts: entry !== undefined && hasFormParts(entry),
    buyButtonCount: buttons.length,
    buyButtonHref: buttons[0]?.getAttribute("href") ?? null,
  };
}

/** 진입이 1개인 렌더가 지켜야 하는 위치와 문구와 모양이다. 판매 갈래와 무관하다. */
function checkEntry(where: string, kind: ContextKind, label: string, expectedLabel: string, seen: EntrySeen, problems: string[]): void {
  if (seen.entryCount !== 1) problems.push(`${where}: 01.luck_deep_entry 수 ${seen.entryCount}`);
  if (!seen.nextIsEntry) problems.push(`${where}: 시기 특징 문장 요소 바로 다음이 진입이 아니다`);
  if (kind === "creator" && !seen.lastInList) problems.push(`${where}: 진입이 reaction_list 의 마지막 자식이 아니다`);
  if (kind === "other" && !seen.insideBlockAfterText) problems.push(`${where}: 진입이 timing_block 안 timing_text 다음에 없다`);
  if (kind === "other" && !seen.blockFollowsTypeBlock) problems.push(`${where}: timing_block 이 유형 이름 덩어리의 다음 형제가 아니다`);
  if (seen.text !== label || seen.text !== expectedLabel) problems.push(`${where}: 진입 문구 ${JSON.stringify(seen.text)} 기대 ${JSON.stringify(expectedLabel)}`);
  if (seen.text !== null && /[→·]/.test(seen.text)) problems.push(`${where}: 진입 문구에 → 나 · 가 있다`);
  if (!seen.isAnchor) problems.push(`${where}: 진입 요소가 a 가 아니다`);
  if (seen.hasFormParts) problems.push(`${where}: 진입 안이나 조상에 form·hidden·submit 이 있다`);
}

/** 진입 `href` 가 그 렌더가 그린 판매 자리 앵커 주소와 같은지 본다. 스텁의 null 끼리 같아 통과하지 않게 null 을 먼저 막는다. */
function checkSaleSpotHref(where: string, href: string | null, saleSpotHref: string | null | undefined, problems: string[]): void {
  if ((saleSpotHref ?? null) === null) problems.push(`${where}: saleSpotHref 가 null 이다`);
  else if (href !== saleSpotHref) problems.push(`${where}: 진입 href ${JSON.stringify(href)} 가 saleSpotHref ${JSON.stringify(saleSpotHref)} 와 다르다`);
}

type EntryObservation = Awaited<ReturnType<typeof followInContext>>;

/** 판매 갈래별 판매 자리·구매 버튼 단언과 따라가기 단언이다(TC-017 원문 「국내 판매 갈래」·「국내 밖 판매 갈래」·「따라가기」). */
function checkBranchAndFollow(where: string, country: string, resultId: string, seen: EntrySeen, obs: EntryObservation, problems: string[]): void {
  if (country === "KR") {
    if (obs.saleSpot !== "checkout_section" && obs.saleSpot !== "gender_select") problems.push(`${where}: 국내 판매 saleSpot ${JSON.stringify(obs.saleSpot ?? null)}`);
    if ((obs.buyButtonHref ?? null) !== null) problems.push(`${where}: 국내 판매 buyButtonHref ${JSON.stringify(obs.buyButtonHref)}`);
    if (seen.buyButtonCount !== 0) problems.push(`${where}: 국내 판매 BUY_BUTTON 수 ${seen.buyButtonCount}`);
  } else {
    if ((obs.saleSpot ?? null) !== "offer_buy_button") problems.push(`${where}: 국내 밖 판매 saleSpot ${JSON.stringify(obs.saleSpot ?? null)}`);
    if (seen.buyButtonCount !== 1) problems.push(`${where}: 국내 밖 판매 BUY_BUTTON 수 ${seen.buyButtonCount}`);
    if (seen.href === null || seen.href !== seen.buyButtonHref || seen.href !== (obs.buyButtonHref ?? null)) {
      problems.push(`${where}: 진입 href ${JSON.stringify(seen.href)} 가 BUY_BUTTON href ${JSON.stringify(seen.buyButtonHref)} 및 buyButtonHref ${JSON.stringify(obs.buyButtonHref ?? null)} 와 다르다`);
    }
  }

  // 따라가기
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

describe("TASK-6 luck-deep 진입", () => {
  it("TC-e2-e3-54-23-017 사지 않은 결과에는 시기 특징 바로 다음이 진입이고 문구가 명세와 같다", async () => {
    await openResultWorld();
    useReferenceNow();
    const rA = (await createResult({ locale: "ko", birth: toFormBirth(P1) })).resultId;
    const rB = (await createResult({ locale: "ko", birth: toFormBirth(P2) })).resultId;
    await assertForeignSaleHead(rA);

    const { luckDeepEntryLabel } = await import("@/components/result-layout/timing-messages");
    const { products } = await loadNarrate();

    const problems: string[] = [];
    const hrefs = new Map<string, string | null>();
    let krCheckoutSectionCount = 0;
    for (const locale of LOCALES) {
      const label = luckDeepEntryLabel(locale, products(locale)["luck-deep"].priceLabel);
      for (const country of COUNTRIES) {
        for (const [name, resultId] of [["rA", rA], ["rB", rB]] as const) {
          for (const kind of CONTEXTS) {
            // 성별 없는 rB 를 국내 판매 접속의 다른 브라우저가 여는 렌더는 아래 별도 시험이 본다(상류 모순).
            if (name === "rB" && country === "KR" && kind === "other") continue;

            const where = `${name} ${locale} ${country} 판매 열림 ${CONTEXT_LABEL[kind]}`;
            await seedPurchaseState("none", resultId);
            const seen = await readSaleInContext(kind, { locale, country, salesOpen: true, resultId }, (document) => readEntry(document, kind));
            const obs = await followInContext(kind, { locale, resultId, country, salesOpen: true });
            hrefs.set(`${name} ${locale} ${country} ${kind}`, seen.href);

            checkEntry(where, kind, label, ENTRY_LABEL_EXPECTED[locale], seen, problems);
            checkSaleSpotHref(where, seen.href, obs.saleSpotHref, problems);
            checkBranchAndFollow(where, country, resultId, seen, obs, problems);
            if (country === "KR" && obs.anchor === "checkout_section") krCheckoutSectionCount += 1;
          }
        }

        // 같은 로캘·나라·문맥에서 rA 와 rB 의 진입은 각자 그 결과의 자리로 간다.
        for (const kind of CONTEXTS) {
          if (country === "KR" && kind === "other") continue;
          const a = hrefs.get(`rA ${locale} ${country} ${kind}`) ?? null;
          const b = hrefs.get(`rB ${locale} ${country} ${kind}`) ?? null;
          if (a === null || a === b) problems.push(`${locale} ${country} ${CONTEXT_LABEL[kind]}: rA 진입 href ${JSON.stringify(a)} 와 rB 진입 href ${JSON.stringify(b)} 가 같거나 없다`);
        }
      }
    }

    expect(krCheckoutSectionCount, "국내 판매 갈래에서 진입이 결제 구획으로 가는 결과와 로캘의 수").toBeGreaterThan(0);
    expect(problems, "luck-deep 진입이 명세와 어긋난 렌더").toEqual([]);
  });

  it("TC-e2-e3-54-23-017 성별 없는 결과 rB 를 국내 판매 접속의 다른 브라우저가 열어도 시기 특징 바로 다음에 진입이 1개다 (상류 모순: 판매 자리가 없어 0개여야 한다)", async () => {
    await openResultWorld();
    useReferenceNow();
    const rA = (await createResult({ locale: "ko", birth: toFormBirth(P1) })).resultId;
    const rB = (await createResult({ locale: "ko", birth: toFormBirth(P2) })).resultId;
    await assertForeignSaleHead(rA);

    const { luckDeepEntryLabel } = await import("@/components/result-layout/timing-messages");
    const { products } = await loadNarrate();

    const problems: string[] = [];
    for (const locale of LOCALES) {
      const label = luckDeepEntryLabel(locale, products(locale)["luck-deep"].priceLabel);
      const hrefOf: Record<string, string | null> = {};
      for (const [name, resultId] of [["rA", rA], ["rB", rB]] as const) {
        const where = `${name} ${locale} KR 판매 열림 ${CONTEXT_LABEL.other}`;
        await seedPurchaseState("none", resultId);
        const seen = await readSaleInContext("other", { locale, country: "KR", salesOpen: true, resultId }, (document) => readEntry(document, "other"));
        const obs = await followInContext("other", { locale, resultId, country: "KR", salesOpen: true });
        hrefOf[name] = seen.href;

        if (name === "rB") {
          checkEntry(where, "other", label, ENTRY_LABEL_EXPECTED[locale], seen, problems);
          checkSaleSpotHref(where, seen.href, obs.saleSpotHref, problems);
          checkBranchAndFollow(where, "KR", resultId, seen, obs, problems);
        }
      }
      if (hrefOf.rA == null || hrefOf.rA === hrefOf.rB) problems.push(`${locale} KR ${CONTEXT_LABEL.other}: rA 진입 href ${JSON.stringify(hrefOf.rA ?? null)} 와 rB 진입 href ${JSON.stringify(hrefOf.rB ?? null)} 가 같거나 없다`);
    }

    expect(problems, "성별 없는 결과를 국내 판매 접속의 다른 브라우저가 열었을 때 진입이 원문과 어긋난 렌더").toEqual([]);
  });

  it("TC-e2-e3-54-23-019 결제가 확인된 결과와 결제할 수 없는 결과에는 시기 특징 뒤 진입이 없다", async () => {
    await openResultWorld();
    useReferenceNow();
    const rid = (await createResult({ locale: "ko", birth: toFormBirth(P1) })).resultId;
    await assertForeignSaleHead(rid);

    const { luckDeepEntryLabel } = await import("@/components/result-layout/timing-messages");
    const { products } = await loadNarrate();

    interface RenderCase {
      label: string;
      state: SaleStateKind;
      locale: "ko" | "en";
      country: string;
      salesOpen: boolean;
      entryShown: boolean;
      /** `followLuckDeepEntryForTest` 도 부르는 입력인가. */
      followed: boolean;
    }

    /** `foreignButtons` 는 국내 밖 판매 갈래 렌더에서 그 구매 상태가 읽혔을 때의 구매 버튼 수다. */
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
      const entryLabel = luckDeepEntryLabel(item.locale, products(item.locale)["luck-deep"].priceLabel);
      await seedPurchaseState(item.state, rid);

      for (const kind of CONTEXTS) {
        const where = `${item.label} ${CONTEXT_LABEL[kind]}`;
        const input = { locale: item.locale, country: item.country, salesOpen: item.salesOpen, resultId: rid };
        const seen = await readSaleInContext(kind, input, (document, html) => {
          const entry = findAllByKey(document, ENTRY_KEY)[0];
          const sentence = findByKey(document, SENTENCE_ELEMENT_KEY[kind]);
          const list = findByKey(document, REACTION_LIST_KEY);
          const buttons = buyButtonsOf(document);
          const href = entry?.getAttribute("href") ?? null;
          const target = href !== null && href.startsWith("#") ? document.getElementById(href.slice(1)) : null;
          return {
            entryCount: findAllByKey(document, ENTRY_KEY).length,
            labelCount: html.split(entryLabel).length - 1,
            sentenceCount: findAllByKey(document, epicKey("02.timing_item_text")).length + findAllByKey(document, epicKey("01.timing_text")).length,
            hasSentenceElement: sentence !== null,
            nextKey: sentence === null ? null : (nextElementAfter(sentence)?.getAttribute("data-ux-key") ?? null),
            lastInList: sentence !== null && list !== null && list.lastElementChild === sentence,
            buyButtonCount: buttons.length,
            buyButtonHref: buttons[0]?.getAttribute("href") ?? null,
            href,
            hash: href !== null && href.startsWith("#"),
            targetSeparate: target !== null && entry !== undefined && target !== entry && !target.contains(entry) && !entry.contains(target),
          };
        });
        const obs = item.followed ? await followInContext(kind, { locale: item.locale, resultId: rid, country: item.country, salesOpen: item.salesOpen }) : null;

        // 상태 확인: 그 구매 기록이 그 상태로 읽혔고 판매 자리가 그려졌는가
        if (foreign && seen.buyButtonCount !== foreignButtons) problems.push(`${where}: BUY_BUTTON 수 ${seen.buyButtonCount} 기대 ${foreignButtons}`);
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
          if (seen.labelCount !== 0) problems.push(`${where}: 렌더 HTML 에 진입 문구가 ${seen.labelCount}번 나온다`);
          if (seen.nextKey === ENTRY_KEY) problems.push(`${where}: 시기 특징 문장 바로 다음이 진입이다`);
          if (kind === "creator" && !seen.lastInList) problems.push(`${where}: 02.timing_item 이 reaction_list 의 마지막 자식이 아니다`);
          if (!seen.hasSentenceElement) problems.push(`${where}: 시기 특징 문장 요소 ${SENTENCE_ELEMENT_KEY[kind]} 가 없다`);
          if (seen.sentenceCount !== 1) problems.push(`${where}: 시기 특징 문장 수 ${seen.sentenceCount}`);
        } else if (foreign) {
          if (seen.href === null || seen.href !== seen.buyButtonHref) problems.push(`${where}: 진입 href ${JSON.stringify(seen.href)} 가 BUY_BUTTON href ${JSON.stringify(seen.buyButtonHref)} 와 다르다`);
        } else {
          if (seen.buyButtonCount !== 0) problems.push(`${where}: 국내 판매 BUY_BUTTON 수 ${seen.buyButtonCount}`);
          if (seen.hash && !seen.targetSeparate) problems.push(`${where}: 진입 href ${JSON.stringify(seen.href)} 가 가리키는 요소가 렌더 안에 없거나 진입과 겹친다`);
          if (item.state === "none" && obs !== null) checkSaleSpotHref(where, seen.href, obs.saleSpotHref, problems);
        }

        // 국내 밖 판매 갈래는 진입 수가 구매 버튼 수와 같다
        if (foreign && seen.entryCount !== seen.buyButtonCount) problems.push(`${where}: 진입 수 ${seen.entryCount} 가 BUY_BUTTON 수 ${seen.buyButtonCount} 와 다르다`);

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
