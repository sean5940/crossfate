// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * TC-009: 표지 판에서도 결과 화면과 결제 구획의 GA4 이벤트가 앞 에픽(e2-e3-54-23) 정의 그대로 나간다.
 *
 * 이 에픽은 GA4 이벤트를 바꾸지 않아서 쓰자마자 통과해야 하는 기준선(`baseline: green`)이다.
 * GA4 대역과 결과 만들기 준비는 e2-e3-54-23 시험(`task7-events.test.tsx`·`task7-result-flow.test.tsx`)의 지원 모듈을 그대로 다시 쓴다.
 * 결과는 파일 저장소 샌드박스에 만든다. `lib/db` 의 `store()` 가 첫 호출의 저장소를 캐시하고
 * 파일 저장소는 불러올 때의 `process.cwd()` 아래 `.data` 를 쓰므로 `vi.hoisted` 에서 임시 폴더로 `chdir` 한다.
 * 시험이 끝나면 원래 폴더로 돌아가 임시 폴더를 지운다. `apps/web/.data` 는 건드리지 않는다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { TypeKey } from "@crossfate/axes";

import type { LuckDeepEntryObservation } from "@/test-support/luck-deep-entry-flow";

import { ResultViewTracker } from "@/components/analytics/ResultViewTracker";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { SMOKE_RUN_HEADER, SMOKE_TOKEN_HEADER } from "@/server/smoke-marker/marker";

import { useReferenceNow, useSaleOpen } from "../../../integration_test/acceptance/e2-e3-54-23/support/module-holders";
import { createResult, resetResultWorld, useCreator } from "../../../integration_test/acceptance/e2-e3-54-23/support/result-world";
import {
  P1,
  P3,
  React,
  customParams,
  eventCalls,
  installGa4Probe,
  installIntersectionObserverStub,
  loadNarrate,
  resetIntersectionObserverStub,
  seedPurchases,
  toFormBirth,
  type Ga4Probe,
} from "../e2-e3-54-23/support/shared";
import { flush, memoryTypeSeenStore, pinKoreanSaleContext } from "../e2-e3-54-23/support/task7-support";

const sandbox = vi.hoisted(() => {
  const fs = process.getBuiltinModule("node:fs");
  const os = process.getBuiltinModule("node:os");
  const path = process.getBuiltinModule("node:path");
  const origin = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tc-scripts-smoke-mjs-db-ga4-"));
  process.chdir(dir);
  return { origin, dir };
});

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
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

const probes: Ga4Probe[] = [];

beforeEach(() => {
  installIntersectionObserverStub();
  Element.prototype.scrollIntoView = () => undefined;
});

afterEach(() => {
  cleanup();
  for (const probe of probes.splice(0)) probe.restore();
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

/** 결과를 만들고 그 결과를 사지 않은 창작자 문맥으로 둔다. */
async function makeOwnResult(input: typeof P1): Promise<string> {
  const { resultId } = await createResult({ locale: "ko", birth: toFormBirth(input) });
  seedPurchases("none", resultId);
  useCreator(resultId);
  await pinKoreanSaleContext(resultId);
  return resultId;
}

/** 이벤트 이름과 매개변수 전체를 소문자 글 하나로 만든다. 표지 이름이 새어 나갔는지 찾을 때 쓴다. */
const eventsText = (probe: Ga4Probe): string =>
  JSON.stringify(eventCalls(probe).map((call) => ({ name: call.name, params: call.params }))).toLowerCase();

describe("표지 판의 GA4 이벤트", () => {
  it("TC-scripts-smoke-mjs-db-009 표지 판에서도 결과 화면·결제 구획의 기존 GA4 이벤트가 앞 에픽 정의 그대로 나간다", async () => {
    const { TYPE_KEYS } = await loadNarrate();
    const key = TYPE_KEYS[0] as TypeKey;
    const forbidden = ["smoke", SMOKE_TOKEN_HEADER.toLowerCase(), SMOKE_RUN_HEADER.toLowerCase()];

    window.history.replaceState({}, "", "/result/r-1");
    const viewProbe = installGa4Probe();
    probes.push(viewProbe);
    render(<ResultViewTracker typeKey={key} store={memoryTypeSeenStore({}).store} now={() => new Date("2026-11-10T12:00:00+09:00")} />);
    await flush();
    const resultViews = eventCalls(viewProbe).filter((call) => call.name === "result_view");
    expect(resultViews, "첫 렌더 뒤 result_view 수").toHaveLength(1);
    expect(customParams(resultViews[0] as NonNullable<(typeof resultViews)[number]>), "result_view 의 매개변수").toEqual({
      type_key: key,
      type_changed: "false",
    });
    const viewText = eventsText(viewProbe);
    cleanup();
    viewProbe.restore();
    resetAnalyticsForTest();

    useReferenceNow();
    useSaleOpen(true);
    const { followLuckDeepEntryForTest } = await import("@/test-support/luck-deep-entry-flow");
    const followed: Array<{ obs: LuckDeepEntryObservation; calls: ReturnType<typeof eventCalls>; text: string }> = [];
    for (const input of [P1, P3]) {
      const resultId = await makeOwnResult(input);
      cleanup();
      const probe = installGa4Probe();
      probes.push(probe);
      const obs = await followLuckDeepEntryForTest({ locale: "ko", resultId, country: "KR", salesOpen: true });
      await flush();
      followed.push({ obs, calls: eventCalls(probe), text: eventsText(probe) });
      probe.restore();
    }
    const checkout = followed.find((row) => row.obs.anchor === "checkout_section");
    expect(checkout, "진입이 결제 구획으로 가는 결과").toBeDefined();
    const checkoutViews = (checkout?.calls ?? []).filter((call) => call.name === "checkout_view");
    expect(checkoutViews, "결제 구획에서 나간 checkout_view 수").toHaveLength(1);
    expect(customParams(checkoutViews[0] as NonNullable<(typeof checkoutViews)[number]>), "checkout_view 의 매개변수").toEqual({
      product: "luck-deep",
    });

    for (const word of forbidden) {
      expect(viewText.includes(word), `결과 보기 이벤트에 표지 글 ${word} 가 있는가`).toBe(false);
      expect((checkout?.text ?? "").includes(word), `결제 진입 이벤트에 표지 글 ${word} 가 있는가`).toBe(false);
    }
  });
});
