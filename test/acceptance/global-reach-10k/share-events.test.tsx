// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 공유 묶음 넷이 `share_view` 를 화면마다 한 번, `share_click` 을 누를 때마다 한 번 보내는지 본다. TC-global-reach-10k-017.
 *
 * 묶음 하나짜리 시험은 상자를 `ShareViewTracker` 로 감싸 그린다. 화면이 실제로 감쌌는지는 결과·궁합 화면을 통째로 그리는 시험이 본다.
 * 뽑기 결과 화면은 모듈 대체가 달라 `share-events-omikuji.test.ts` 가 본다.
 * 이미 있던 이벤트 수는 표지를 넘기지 않고 감싸지도 않은 판과 견준다.
 */

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { shareClickMethodOf } from "@/lib/share/share-marker";
import { captureOutgoingShares } from "@/test-support/share-capture";

import { createShareWorld, renderSpot, resetShareWorld } from "../epic-20261115-2/support/share-world";
import { customParams, eventCalls, found, installGa4, installIntersectionObserverStub, resetFixtureWorld, resetIntersectionObserverStub, type Ga4Probe } from "../epic-20261104/support/shared";
import { CLICK_METHOD, SURFACES, buttonOf, drawScene, linkRow, moveTo, pressMethod } from "./support/share-scene";
import type { Method, Surface } from "./support/share-scene";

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
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const OLD_EVENTS = ["omikuji_share_view", "omikuji_share", "match_share_box_view", "match_share_click"] as const;

const undo: (() => void)[] = [];

function closeAll(): void {
  cleanup();
  for (const step of undo.splice(0).reverse()) step();
  resetIntersectionObserverStub();
  resetAnalyticsForTest();
}

/** 공유 대역과 동의한 GA4 대역을 새로 놓는다. */
function openStage(): Ga4Probe {
  const capture = captureOutgoingShares(window);
  const probe = installGa4();
  undo.push(() => capture.restore(), () => probe.restore());
  return probe;
}

const paramsOf = (probe: Ga4Probe, name: string) => eventCalls(probe).filter((call) => call.name === name).map(customParams);

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(() => {
  closeAll();
  resetShareWorld();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

describe("공유 이벤트", () => {
  it("TC-global-reach-10k-017 네 화면의 묶음이 절반 넘게 보이면 share_view 를 화면마다 한 번만 보낸다", async () => {
    let total = 0;
    for (const surface of SURFACES) {
      const probe = openStage();
      const observer = installIntersectionObserverStub();
      const { box } = await drawScene(surface, "ko", { marked: true, tracked: true });
      await moveTo(observer, box, 0.4);
      expect.soft(paramsOf(probe, "share_view"), `${surface} 0.4 만 보임`).toEqual([]);
      for (const ratio of [0, 0.6, 0, 0.6, 0]) await moveTo(observer, box, ratio);
      expect.soft(paramsOf(probe, "share_view"), `${surface} 두 번 드나듦`).toEqual([{ surface }]);
      total += paramsOf(probe, "share_view").length;
      closeAll();
    }
    expect.soft(total, "네 화면 합").toBe(4);
  });

  for (const surface of SURFACES) {
    it(`TC-global-reach-10k-017 ${surface} 화면의 수단을 누를 때마다 share_click 이 1건이고 이미 있던 이벤트 수는 그대로다`, async () => {
      const run = async (marked: boolean) => {
        const probe = openStage();
        const observer = installIntersectionObserverStub();
        const { box } = await drawScene(surface, "ko", { marked, tracked: marked });
        await moveTo(observer, box, 0.6);
        const clicks: { method: Method; sent: ReturnType<typeof paramsOf> }[] = [];
        for (const method of linkRow(surface).methods as Method[]) {
          const before = paramsOf(probe, "share_click").length;
          await pressMethod(box, method, surface);
          clicks.push({ method, sent: paramsOf(probe, "share_click").slice(before) });
        }
        const old = Object.fromEntries(OLD_EVENTS.map((name) => [name, paramsOf(probe, name)]));
        closeAll();
        return { clicks, old };
      };
      const plain = await run(false);
      const marked = await run(true);
      expect(marked.clicks.length, "누른 수단 수").toBeGreaterThan(0);
      for (const { method, sent } of marked.clicks) expect.soft(sent, `${surface} ${method}`).toEqual([{ surface, method: CLICK_METHOD[method] }]);
      expect.soft(marked.old, `${surface} 이미 있던 이벤트`).toEqual(plain.old);
      if (surface === "match") expect.soft(plain.old.match_share_click?.length, "궁합의 match_share_click 수").toBe(3);
      if (surface === "omikuji") expect.soft(plain.old.omikuji_share?.length, "뽑기의 omikuji_share 수").toBeGreaterThan(0);
    });
  }

  it("TC-global-reach-10k-017 기기 공유가 없으면 link, 공유 시트를 닫아도 system 으로 1건을 보낸다", async () => {
    for (const surface of SURFACES) {
      for (const [what, share, method] of [
        ["기기 공유 없음", undefined, "link"],
        ["시트를 닫음", () => Promise.reject(new DOMException("닫음", "AbortError")), "system"],
      ] as const) {
        const probe = openStage();
        Object.defineProperty(navigator, "share", { configurable: true, writable: true, value: share });
        installIntersectionObserverStub();
        const { box } = await drawScene(surface, "ko", { marked: true, tracked: true });
        // 기기 공유가 없을 때 공유 버튼을 감추는 상자는 링크 복사로 본다.
        const kind: Method = share === undefined && buttonOf(box, "native") === null ? "copy" : "native";
        await pressMethod(box, kind, `${surface} ${what}`);
        expect.soft(paramsOf(probe, "share_click"), `${surface} ${what}`).toEqual([{ surface, method }]);
        closeAll();
      }
    }
  });

  it("TC-global-reach-10k-017 결과 화면과 궁합 화면을 통째로 그려도 share_view 가 화면마다 1건이다", async () => {
    const world = await createShareWorld();
    for (const [spot, surface] of [["result", "result"], ["match_locked", "match"]] as const satisfies readonly (readonly [string, Surface])[]) {
      const probe = openStage();
      const { container, observer } = await renderSpot(spot, world);
      const box = found(container.querySelector<HTMLElement>(linkRow(surface).boxSelector), `${spot} 공유 상자`);
      for (const ratio of [0.6, 0, 0.6]) await moveTo(observer, box, ratio);
      expect.soft(paramsOf(probe, "share_view"), `${spot} 화면`).toEqual([{ surface }]);
      closeAll();
    }
  });

  it("TC-global-reach-10k-017 실제로 쓴 수단을 이벤트 값으로 옮긴다", () => {
    expect.soft(shareClickMethodOf("kakao")).toBe("kakao");
    expect.soft(shareClickMethodOf("copy")).toBe("link");
    expect.soft(shareClickMethodOf("native")).toBe("system");
  });
});
