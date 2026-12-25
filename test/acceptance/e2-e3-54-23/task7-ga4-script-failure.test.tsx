// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * TASK-7 의 TC-030: gtag.js 를 불러오지 못해도 동의 문맥 안의 결과 화면 요소가 동작하고 오류가 없다(`baseline: green`).
 *
 * 스텁 위에서 처음부터 통과해야 한다. GA4 대역은 놓지 않는다. 실제 `AnalyticsLoader` 가 넣은 `script` 요소에 `error` 를 보낸다.
 * 그래서 GA4 대역이 이벤트를 잡는지 보는 머리 단언도 두지 않는다. 그 단언은 대역을 놓는 `task7-result-flow.test.tsx` 몫이다.
 * 결과는 `createResult` 로 만든다. D1 대역(`sqliteD1`)은 jsdom 의 https 주소에서 이관 파일 경로를 못 풀어서 파일 저장소 샌드박스를 쓴다
 * (`task7-result-flow.test.tsx` 와 같다. `process.cwd()` 아래 `.data` 를 쓰므로 `vi.hoisted` 에서 임시 폴더로 `chdir` 한다).
 */

import { fireEvent } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { TypeKey } from "@crossfate/axes";

import { ReactionList } from "@/components/reactions/ReactionList";
import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
import { ResultViewTracker } from "@/components/analytics/ResultViewTracker";
import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

import { useReferenceNow } from "../../../integration_test/acceptance/e2-e3-54-23/support/module-holders";
import { createResult, resetResultWorld } from "../../../integration_test/acceptance/e2-e3-54-23/support/result-world";
import { clearAllCookies, countGa4Scripts, freshDocument } from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { renderWithConsent } from "../epic-20261102/support/consent-render";
import {
  P1,
  React,
  createReactionDouble,
  epicKey,
  installIntersectionObserverStub,
  resetIntersectionObserverStub,
  toFormBirth,
  type IntersectionObserverStub,
  type ReactionDouble,
} from "./support/shared";
import { buildReactionFixture, countErrors, flush, keyed, memoryTypeSeenStore, pressAndSettle } from "./support/task7-support";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

const sandbox = vi.hoisted(() => {
  const fs = process.getBuiltinModule("node:fs");
  const os = process.getBuiltinModule("node:os");
  const path = process.getBuiltinModule("node:path");
  const origin = process.cwd();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tc-e2-e3-54-23-script-failure-"));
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

let observer: IntersectionObserverStub;
const doubles: ReactionDouble[] = [];

beforeEach(() => {
  observer = installIntersectionObserverStub();
  Element.prototype.scrollIntoView = () => undefined;
});

afterEach(() => {
  freshDocument();
  clearAllCookies();
  for (const double of doubles.splice(0)) double.uninstall();
  resetIntersectionObserverStub();
  Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  resetAnalyticsForTest();
  resetResultWorld();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  document.body.innerHTML = "";
});

afterAll(async () => {
  process.chdir(sandbox.origin);
  const fs = await import("node:fs");
  fs.rmSync(sandbox.dir, { recursive: true, force: true });
  vi.resetModules();
});

const NOW_2026_11_10 = () => new Date("2026-11-10T12:00:00+09:00");

describe("TASK-7 gtag.js 불러오기 실패", () => {
  it("TC-e2-e3-54-23-030 gtag.js 를 불러오지 못해도 동의 문맥 안 결과 화면 요소가 동작하고 오류가 없다", async () => {
    useReferenceNow();
    const { resultId: rid } = await createResult({ locale: "ko", birth: toFormBirth(P1) });
    const fixture = await buildReactionFixture(P1);
    const typeKey = fixture.reading.typeKey as TypeKey;
    expect(typeKey, "결과 읽기의 typeKey 칸").toBeDefined();

    const double = createReactionDouble({
      store: createMemoryReactionStore(),
      cookie: () => null,
      creators: { isCreator: async () => true },
      readings: { reading: async () => ({ ...fixture.reading, resultId: rid }) },
    });
    doubles.push(double);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const errors = countErrors(consoleError);

    try {
      const rendered = renderWithConsent(
        <>
          <ResultViewTracker typeKey={typeKey} store={memoryTypeSeenStore({}).store} now={NOW_2026_11_10} />
          <TrackOnFirstView event="result_section_view" params={{ section: "timing" }}>
            <p data-ux-key={epicKey("01.timing_text")}>{fixture.timingItem.text}</p>
          </TrackOnFirstView>
          <ReactionList resultId={rid} items={fixture.items} saved={{}} messages={REACTION_MESSAGES_KO} timingItem={fixture.timingItem} />
        </>,
        { locale: "ko", initialConsent: "granted" },
      );
      await flush();

      // 불러오기를 실제로 시도했는지 먼저 본다
      expect(countGa4Scripts(), "gtag.js 불러오기 시도").toBe(1);
      const script = document.querySelector('script[src^="https://www.googletagmanager.com/gtag/js"]');
      expect(script, "gtag.js script 요소").not.toBeNull();
      if (script !== null) fireEvent.error(script);
      await flush();

      const problems: string[] = [];
      const shown = (keyed(epicKey("01.timing_text"))?.textContent ?? "").trim();
      if (shown !== fixture.timingItem.text.trim()) problems.push(`오류 이벤트 뒤 시기 특징 문장 ${JSON.stringify(shown)}`);

      // 처음 보임 추적이 구현되기 전에는 관찰 대상이 없다. 이 시험은 관찰 여부가 아니라 불러오기 실패 뒤의 동작만 본다
      const target = observer.observed.at(-1);
      if (target !== undefined) observer.fire(target, { isIntersecting: true, intersectionRatio: 1 });
      await flush();

      await pressAndSettle(keyed(epicKey("02.timing_yes")), "02.timing_yes");
      if (keyed(epicKey("02.timing_saved")) === null) problems.push("누른 뒤 02.timing_saved 가 안 보인다");
      if (keyed(epicKey("02.timing_yes"))?.getAttribute("aria-pressed") !== "true") problems.push("누른 뒤 02.timing_yes 가 aria-pressed true 가 아니다");
      if (keyed(epicKey("02.timing_error")) !== null) problems.push("02.timing_error 가 보인다");
      if (document.querySelectorAll('[role="alert"]').length !== 0) problems.push(`role=alert 요소 ${document.querySelectorAll('[role="alert"]').length}개`);

      rendered.unmount();
      await flush();

      if (errors.consoleErrors() !== 0) problems.push(`console.error ${errors.consoleErrors()}번`);
      if (errors.windowErrors() !== 0) problems.push(`window error ${errors.windowErrors()}건`);
      if (errors.unhandledRejections() !== 0) problems.push(`unhandledrejection ${errors.unhandledRejections()}건`);

      expect(problems, "gtag.js 불러오기 실패 뒤 어긋난 곳").toEqual([]);
    } finally {
      errors.restore();
    }
  });
});
