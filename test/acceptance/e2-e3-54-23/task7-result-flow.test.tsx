// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * TASK-7 의 TC-018·028·029: 결과를 만든 뒤 진입·이벤트·GA4 차단이 한 흐름으로 이어진다.
 *
 * 머리 단언은 GA4 대역이 이벤트를 잡는지(HA)와 시기 문장(HS)·지원하는 언어 판(HL)·진입 문구(HE)다.
 * 결과는 `submitBirthForm` 으로 만든다. D1 대역(`sqliteD1`)은 jsdom 의 https 주소에서 이관 파일 경로를 못 풀어서
 * 파일 저장소 샌드박스를 쓴다(`test/acceptance/epic-20261102/ga4-privacy.test.tsx` 와 같은 방식).
 * `lib/db` 의 `store()` 가 첫 호출의 저장소를 캐시하고 파일 저장소는 불러올 때의 `process.cwd()` 아래 `.data` 를 쓰므로
 * `vi.hoisted` 에서 임시 폴더로 `chdir` 한다. 시험이 끝나면 원래 폴더로 돌아가 임시 폴더를 지운다. `apps/web/.data` 는 건드리지 않는다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { TypeKey } from "@crossfate/axes";

import type { LuckDeepEntryObservation } from "@/test-support/luck-deep-entry-flow";

import { ReactionList } from "@/components/reactions/ReactionList";
import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
import { ResultViewTracker } from "@/components/analytics/ResultViewTracker";
import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_PARAM_VALUES } from "@/lib/analytics/events";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

import { OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON, byKey } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { findAllByKey } from "../../../integration_test/acceptance/result-expectation-gap/support/html-reading";
import { assertEntryLabels, assertSupportedLocales, assertTimingSentences, once } from "../../../integration_test/acceptance/e2-e3-54-23/support/headers";
import { useReferenceNow, useSaleOpen } from "../../../integration_test/acceptance/e2-e3-54-23/support/module-holders";
import { createResult, renderResultDocument, resetResultWorld, useCreator } from "../../../integration_test/acceptance/e2-e3-54-23/support/result-world";
import { FOREIGN_SALE_COUNTRY, assertForeignSaleHead, buyButtonsOf } from "../../../integration_test/acceptance/e2-e3-54-23/support/sale-spot";
import { mountElement } from "../global-launch/support/b13-15-flow";
import {
  MEASUREMENT_ID,
  P1,
  P3,
  React,
  TIMING_SENTENCES_EXPECTED,
  TYPE_NAME_KEY,
  assertProbeAlive,
  createReactionDouble,
  epicKey,
  eventCalls,
  installGa4Probe,
  installIntersectionObserverStub,
  luckDeepFlowDouble,
  resetIntersectionObserverStub,
  seedPurchases,
  toFormBirth,
  type Ga4Probe,
  type IntersectionObserverStub,
  type ReactionDouble,
} from "./support/shared";
import {
  buildReactionFixture,
  countErrors,
  dataLayerItems,
  flush,
  installGa4Block,
  leafStrings,
  memoryTypeSeenStore,
  namedEvents,
  pinKoreanSaleContext,
  recordEvents,
  type Ga4Block,
} from "./support/task7-support";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

const sandbox = vi.hoisted(() => {
  const fs = process.getBuiltinModule("node:fs");
  const os = process.getBuiltinModule("node:os");
  const path = process.getBuiltinModule("node:path");
  const origin = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tc-e2-e3-54-23-flow-"));
  process.chdir(dir);
  return { origin, dir };
});

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/result-expectation-gap/support/english-context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/browser-context")).requestCookieModule);
vi.mock("@/server/fortune-calendar/now-source", async (o) => (await import("../../../integration_test/acceptance/e2-e3-54-23/support/module-holders")).nowSourceModuleOf(await o<object>()));
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/e2-e3-54-23/support/module-holders")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/server/purchases/purchase-store", async (o) => ({
  ...(await o<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));
vi.mock("@/lib/db", async (importOriginal) => {
  const original = await importOriginal<{ store: () => object }>();
  const inMemory = (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule.store();
  return {
    ...original,
    store: () => ({
      ...original.store(),
      findPurchase: inMemory.findPurchase,
      recordPurchase: inMemory.recordPurchase,
      markPurchaseRefunded: inMemory.markPurchaseRefunded,
      purgeExpired: inMemory.purgeExpired,
    }),
  };
});
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/app/actions", () => ({
  confirmPayment: async () => ({}),
  unlockReport: async () => undefined,
  createReading: async () => undefined,
  pickGender: async () => undefined,
  deleteMyMatch: async () => undefined,
  deleteMyReading: async () => undefined,
  createMatch: async () => undefined,
}));

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const headers = once(async () => {
  // 머리: result_section_view 1건(TASK-7)
  assertProbeAlive();
  // 머리: TIMING_SENTENCES·지원 언어 판(TASK-3), getTimingMessages 진입 문구(TASK-6)
  await assertSupportedLocales();
  await assertTimingSentences();
  await assertEntryLabels();
});

let observer: IntersectionObserverStub;
const probes: Ga4Probe[] = [];
const doubles: ReactionDouble[] = [];
const blocks: Ga4Block[] = [];

beforeEach(() => headers());

beforeEach(() => {
  observer = installIntersectionObserverStub();
  Element.prototype.scrollIntoView = () => undefined;
});

afterEach(() => {
  cleanup();
  for (const block of blocks.splice(0)) block.restore();
  for (const probe of probes.splice(0)) probe.restore();
  for (const double of doubles.splice(0)) double.uninstall();
  resetIntersectionObserverStub();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  resetAnalyticsForTest();
  resetResultWorld();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  window.history.replaceState({}, "", "/");
  document.body.innerHTML = "";
});

afterAll(async () => {
  process.chdir(sandbox.origin);
  const fs = await import("node:fs");
  fs.rmSync(sandbox.dir, { recursive: true, force: true });
  vi.resetModules();
});

const NOW_2026_11_10 = () => new Date("2026-11-10T12:00:00+09:00");
const keyed = (key: string): Element | null => document.querySelector(`[data-ux-key="${key}"]`);

/** 결과를 만들고 그 결과를 사지 않은 창작자 문맥으로 둔다. */
async function makeOwnResult(input: typeof P1): Promise<string> {
  useReferenceNow();
  useSaleOpen(true);
  const { resultId } = await createResult({ locale: "ko", birth: toFormBirth(input) });
  seedPurchases("none", resultId);
  useCreator(resultId);
  await pinKoreanSaleContext(resultId);
  return resultId;
}

/** 누른 뒤 진행 표시가 사라질 때까지 기다린다. */
async function pressAndSettle(element: Element | null, what: string): Promise<void> {
  expect(element, `${what} 버튼`).not.toBeNull();
  if (element !== null) fireEvent.click(element);
  await flush();
  await waitFor(() => expect(keyed(epicKey("02.timing_progress")), `${what} 뒤 진행 표시`).toBeNull(), { timeout: 3000 });
  await flush();
}

describe("TASK-7 결과 흐름", () => {
  it("TC-e2-e3-54-23-018 두 진입이 같은 결제 구획으로 가고 그 구획이 그려지면 checkout_view 가 1건 나간다", async () => {
    useReferenceNow();
    useSaleOpen(true);
    const rA = (await createResult({ locale: "ko", birth: toFormBirth(P1) })).resultId;
    const rB = (await createResult({ locale: "ko", birth: toFormBirth(P3) })).resultId;
    await assertForeignSaleHead(rA);
    const { resultPageElement } = await import("@/components/global-launch/__tests__/sale-screens");
    const { getPurchaseStore } = await import("@/server/purchases/purchase-store");
    const { followLuckDeepEntryForTest } = await import("@/test-support/luck-deep-entry-flow");
    const problems: string[] = [];
    // paidEntryHref 는 같은 렌더의 유료 안내 자리 결제 진입(BUY_BUTTON) 주소다. 옛 판은 OfferArea 구매 버튼이라
    // obs.buyButtonHref 로 읽었다. epic-20261104 가 그 버튼을 걷고 결제 안내 카드 버튼으로 옮겨(ADR-0029 2.1 의 3·2.3·2.9,
    // 테스트 계획 5절 「진입 Key 만 새 Key 로」) 도우미의 buyButtonHref 는 늘 null 이다. 그래서 그린 문서에서 카드 버튼을 읽는다.
    const followed: Array<{ where: string; country: string; resultId: string; obs: LuckDeepEntryObservation; paidEntryHref: string | null; events: ReturnType<typeof eventCalls> }> = [];

    for (const country of ["KR", FOREIGN_SALE_COUNTRY] as const) {
      for (const [label, resultId] of [["rA", rA], ["rB", rB]] as const) {
        const where = `${country} ${label}`;
        seedPurchases("none", resultId);
        useCreator(resultId);

        // 진입을 따라가지 않고 결과 화면만 그려 난 checkout_view 수를 센다(기준이 아니라 출력만 남긴다)
        cleanup();
        const renderProbe = installGa4Probe();
        probes.push(renderProbe);
        await mountElement(() => resultPageElement({ locale: "ko", country, salesOpen: true, store: getPurchaseStore(), id: resultId }), `${where} 결과 화면`);
        await flush();
        const renderedViews = eventCalls(renderProbe).filter((call) => call.name === "checkout_view").length;
        console.log(`TC-018 ${where} 진입을 따라가지 않은 렌더의 checkout_view ${renderedViews}건`);
        renderProbe.restore();
        const paidEntries = buyButtonsOf(document);
        const paidEntryHref = paidEntries.length === 1 ? (paidEntries[0]?.getAttribute("href") ?? null) : null;
        if (country === FOREIGN_SALE_COUNTRY && paidEntries.length !== 1) problems.push(`${where}: 유료 안내 자리 결제 진입 수 ${paidEntries.length}`);

        cleanup();
        const followProbe = installGa4Probe();
        probes.push(followProbe);
        const obs = await followLuckDeepEntryForTest({ locale: "ko", resultId, country, salesOpen: true });
        await flush();
        followed.push({ where, country, resultId, obs, paidEntryHref, events: eventCalls(followProbe) });
        followProbe.restore();
      }
    }

    const koreanCheckoutResults = followed.filter((row) => row.country === "KR" && row.obs.anchor === "checkout_section").length;
    expect(koreanCheckoutResults, "국내 판매 갈래에서 진입이 결제 구획으로 가는 결과의 수").toBeGreaterThan(0);

    for (const { where, country, resultId, obs, paidEntryHref, events } of followed) {
      if (obs.saleSpotHref === null) problems.push(`${where}: 판매 자리 앵커 주소가 null 이다`);
      if (obs.entryHref !== obs.saleSpotHref) problems.push(`${where}: 진입 href ${JSON.stringify(obs.entryHref)} 가 판매 자리 앵커 주소 ${JSON.stringify(obs.saleSpotHref)} 와 다르다`);
      if (country === FOREIGN_SALE_COUNTRY) {
        if (paidEntryHref === null) problems.push(`${where}: 구매 버튼 href 가 null 이다`);
        if (obs.entryHref !== paidEntryHref) problems.push(`${where}: 진입 href ${JSON.stringify(obs.entryHref)} 가 구매 버튼 href ${JSON.stringify(paidEntryHref)} 와 다르다`);
      } else if (obs.buyButtonHref !== null) {
        problems.push(`${where}: 국내 판매인데 구매 버튼 href ${JSON.stringify(obs.buyButtonHref)} 가 있다`);
      }

      const views = events.filter((call) => call.name === "checkout_view");
      if (obs.anchor === "checkout_section") {
        if (views.length !== 1) problems.push(`${where}: checkout_view ${views.length}건`);
        const viewParams = JSON.stringify(Object.fromEntries(Object.entries(views[0]?.params ?? {}).filter(([key]) => !["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"].includes(key))));
        if (views.length === 1 && viewParams !== JSON.stringify({ product: "luck-deep" })) problems.push(`${where}: checkout_view 매개변수 ${viewParams}`);
        if ((obs.checkout?.productId ?? null) !== "luck-deep") problems.push(`${where}: checkout.productId ${JSON.stringify(obs.checkout?.productId ?? null)}`);
        if ((obs.checkout?.targetId ?? null) !== resultId) problems.push(`${where}: checkout.targetId ${JSON.stringify(obs.checkout?.targetId ?? null)} 가 그 결과 아이디가 아니다`);
      } else if (views.length !== 0) {
        problems.push(`${where}: 결제 구획이 아닌 앵커(${String(obs.anchor)})인데 checkout_view ${views.length}건`);
      }

      const others = events.filter((call) => !["checkout_view", "result_view", "result_section_view"].includes(call.name));
      if (others.length > 0) problems.push(`${where}: 허용 밖 이벤트 ${others.map((call) => call.name).join(",")}`);
    }

    expect(problems, "luck-deep 진입이 어긋난 곳").toEqual([]);
  });

  it("TC-e2-e3-54-23-028 결과 보기부터 구매 버튼까지 보낸 이벤트 매개변수에 출생 입력과 결과 아이디가 없다", async () => {
    const rid = await makeOwnResult(P1);
    const fixture = await buildReactionFixture(P1);
    const typeKey = fixture.reading.typeKey as TypeKey;
    expect(typeKey, "결과 읽기의 typeKey 칸").toBeDefined();

    window.history.replaceState({}, "", `/result/${rid}`);
    const probe = installGa4Probe();
    probes.push(probe);
    const events = recordEvents();
    const { followLuckDeepEntryForTest } = await import("@/test-support/luck-deep-entry-flow");
    const double = createReactionDouble({
      store: createMemoryReactionStore(),
      cookie: () => null,
      creators: { isCreator: async () => true },
      readings: { reading: async () => ({ ...fixture.reading, resultId: rid }) },
    });
    doubles.push(double);

    // (1) 결과 보기 추적
    render(<ResultViewTracker typeKey={typeKey} store={memoryTypeSeenStore({}).store} now={NOW_2026_11_10} />);
    await flush();

    // (2) 시기 특징 문장이 처음 보임
    render(
      <TrackOnFirstView event="result_section_view" params={{ section: "timing" }}>
        <p data-ux-key={epicKey("01.timing_text")}>{fixture.timingItem.text}</p>
      </TrackOnFirstView>,
    );
    await flush();
    const target = observer.observed.at(-1);
    expect(target, "처음 보임 추적이 관찰하는 대상").toBeDefined();
    if (target !== undefined) observer.fire(target, { isIntersecting: true, intersectionRatio: 1 });
    await flush();

    // (3) 시기 항목 맞다 저장
    render(<ReactionList resultId={rid} items={fixture.items} saved={{}} messages={REACTION_MESSAGES_KO} timingItem={fixture.timingItem} />);
    await pressAndSettle(keyed(epicKey("02.timing_yes")), "02.timing_yes");

    // (4) 결과를 만든 브라우저 문맥을 놓은 채 진입을 따라가 결제 화면 열기(성별 있는 P1 이라 판매 자리가 있다)
    useCreator(rid);
    await followLuckDeepEntryForTest({ locale: "ko", resultId: rid, country: "KR", salesOpen: true });

    // (5) 결제 화면에서 결제 버튼 누름
    const flow = luckDeepFlowDouble(rid);
    const root = await mountElement(() => flow.element(), "결제 화면");
    fireEvent.click(found(byKey(root, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
    fireEvent.click(found(byKey(root, OTU_PAY_BUTTON), "결제 버튼"));
    await waitFor(() => expect(flow.opener.calls, "결제창 열기 수").toHaveLength(1));

    const problems: string[] = [];
    const missing = ["result_view", "result_section_view", "trait_feedback", "checkout_view", "purchase_button_click"].filter((name) => namedEvents(events, name).length === 0);
    if (missing.length > 0) problems.push(`나가지 않은 이벤트: ${missing.join(", ")}`);

    for (const event of events) {
      const allowedKeys = (ANALYTICS_EVENT_PARAMS as Record<string, readonly string[]>)[event.name] ?? [];
      for (const [key, value] of Object.entries(event.params)) {
        if (!allowedKeys.includes(key)) problems.push(`${event.name}: 허용 밖 매개변수 키 ${key}`);
        const allowedValues = (ANALYTICS_PARAM_VALUES as Record<string, readonly string[]>)[key] ?? [];
        if (!allowedValues.includes(String(value))) problems.push(`${event.name}: ${key} 값 ${JSON.stringify(value)} 가 허용 값 밖이다`);
      }
    }

    const collected = [...events.flatMap((event) => leafStrings(event.allParams)), ...leafStrings(dataLayerItems())];
    const forbidden = ["1990-05-17", "19900517", "1990.05.17", "1990/05/17", "08:30", "0830", "male", "남", "남성", "M", "Seoul", "서울", rid];
    for (const value of forbidden) {
      if (collected.includes(value)) problems.push(`매개변수 값이 금지 값 ${JSON.stringify(value)} 와 같다`);
      if (value.length >= 4 && collected.some((text) => text.includes(value))) problems.push(`매개변수 값이 금지 값 ${JSON.stringify(value)} 를 담았다`);
    }

    expect(problems, "이벤트 매개변수가 어긋난 곳").toEqual([]);
  });

  it("TC-e2-e3-54-23-029 GA4 를 막아도 결과·반응 저장·진입이 동작하고 오류가 없다", async () => {
    const rid = await makeOwnResult(P1);
    const fixture = await buildReactionFixture(P1);
    const typeKey = fixture.reading.typeKey as TypeKey;
    expect(typeKey, "결과 읽기의 typeKey 칸").toBeDefined();

    resetAnalyticsForTest();
    const probe = installGtagProbe({ consent: "granted", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
    probes.push(probe);
    const double = createReactionDouble({
      store: createMemoryReactionStore(),
      cookie: () => null,
      creators: { isCreator: async () => true },
      readings: { reading: async () => ({ ...fixture.reading, resultId: rid }) },
    });
    doubles.push(double);
    const block = installGa4Block();
    blocks.push(block);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const errors = countErrors(consoleError);
    const { followLuckDeepEntryForTest } = await import("@/test-support/luck-deep-entry-flow");

    try {
      const problems: string[] = [];

      const rendered = await renderResultDocument("ko", rid);
      try {
        const sentences = findAllByKey(rendered.document, epicKey("02.timing_item_text")).map((element) => element.textContent ?? "");
        if (sentences.length !== 1 || !Object.values(TIMING_SENTENCES_EXPECTED.ko).includes(sentences[0] as never)) problems.push(`서버 렌더의 시기 특징 문장 ${JSON.stringify(sentences)}`);
        if (findAllByKey(rendered.document, TYPE_NAME_KEY).length === 0) problems.push("서버 렌더에 TYPE_NAME_KEY 요소가 없다");
      } finally {
        rendered.close();
      }

      render(<ResultViewTracker typeKey={typeKey} store={memoryTypeSeenStore({}).store} now={NOW_2026_11_10} />);
      render(
        <TrackOnFirstView event="result_section_view" params={{ section: "timing" }}>
          <p data-ux-key={epicKey("01.timing_text")}>{fixture.timingItem.text}</p>
        </TrackOnFirstView>,
      );
      await flush();
      const target = observer.observed.at(-1);
      if (target === undefined) problems.push("처음 보임 추적이 대상을 관찰하지 않는다");
      else observer.fire(target, { isIntersecting: true, intersectionRatio: 1 });
      await flush();

      render(<ReactionList resultId={rid} items={fixture.items} saved={{}} messages={REACTION_MESSAGES_KO} timingItem={fixture.timingItem} />);
      await pressAndSettle(keyed(epicKey("02.timing_yes")), "02.timing_yes");
      if (keyed(epicKey("02.timing_saved")) === null) problems.push("누른 뒤 02.timing_saved 가 안 보인다");
      if (keyed(epicKey("02.timing_yes"))?.getAttribute("aria-pressed") !== "true") problems.push("누른 뒤 02.timing_yes 가 aria-pressed true 가 아니다");
      if (keyed(epicKey("02.timing_error")) !== null) problems.push("02.timing_error 가 보인다");
      if (document.querySelectorAll('[role="alert"]').length !== 0) problems.push(`role=alert 요소 ${document.querySelectorAll('[role="alert"]').length}개`);

      // 결과를 만든 브라우저 문맥을 놓은 채 진입을 따라간다(성별 있는 P1 이라 판매 자리가 있다)
      useCreator(rid);
      const observed = await followLuckDeepEntryForTest({ locale: "ko", resultId: rid, country: "KR", salesOpen: true });
      if (observed.entryCount !== 1) problems.push(`진입 수 ${observed.entryCount}`);
      if (observed.saleSpot === null) problems.push("판매 자리가 null 이다");
      if (observed.entryHref !== observed.saleSpotHref) problems.push(`진입 href ${JSON.stringify(observed.entryHref)} 가 판매 자리 앵커 주소 ${JSON.stringify(observed.saleSpotHref)} 와 다르다`);
      if (observed.targetFound !== null && observed.targetFound !== true) problems.push("같은 페이지 앵커의 id 를 같은 렌더에서 못 찾았다");
      if (observed.checkout !== null) {
        if (observed.checkout.checkoutOpened !== true) problems.push(`결제 진입 checkoutOpened ${String(observed.checkout.checkoutOpened)}`);
        if (observed.checkout.productId !== "luck-deep") problems.push(`결제 진입 productId ${JSON.stringify(observed.checkout.productId)}`);
        if (observed.checkout.error !== null) problems.push(`결제 진입 error ${JSON.stringify(observed.checkout.error)}`);
      }
      await flush();

      if (errors.consoleErrors() !== 0) problems.push(`console.error ${errors.consoleErrors()}번`);
      if (errors.windowErrors() !== 0) problems.push(`window error ${errors.windowErrors()}건`);
      if (errors.unhandledRejections() !== 0) problems.push(`unhandledrejection ${errors.unhandledRejections()}건`);

      expect(problems, "GA4 를 막았을 때 어긋난 곳").toEqual([]);
    } finally {
      errors.restore();
    }
  });
});
