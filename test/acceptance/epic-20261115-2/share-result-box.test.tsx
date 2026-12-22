// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 공유 상자(UX-epic-20261115-2-01)가 버튼마다 수단과 같은 표지를 단 결과 링크를 내보내는지 jsdom 에서 본다. TC-002 이다.
 *
 * 결과 화면은 앞 에픽 렌더 진입점(`resultPageElement`)을 그대로 그리고 공유 대역(`captureOutgoingShares`)이 나간 링크를 모은다.
 * 골든(`__golden__/share-urls.before.json`)은 같은 픽스처와 같은 jsdom 주소로 배포 전 커밋에서 뽑은 표지 없는 주소다.
 * 골든 대조와 버튼 이름 집합 대조는 표지 단언보다 앞에 두고 모두 `expect.soft` 라서 한 번에 드러난다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutgoingShares } from "@/test-support/share-capture";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { found, resetFixtureWorld } from "../epic-20261104/support/shared";
import { takeMarker } from "../global-reach-10k/support/share-url";
import { expectTaggedPress, shareButtonMethod, type ShareMethodName } from "./support/expect-tag";
import { expectGoldenHas, expectGoldenMatch } from "./support/golden";
import { buttonsOf, createShareWorld, pressEachButton, removeNavigatorShare, renderSpot, resetShareWorld } from "./support/share-world";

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
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const SHARE_BOX = "ux.epic_20261115_2.01.share_box";
const SHARE_BUTTON = "ux.epic_20261115_2.01.share_button";
const COPY_BUTTON = "ux.epic_20261115_2.01.copy_button";

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  resetAnalyticsForTest();
  resetShareWorld();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

describe("결과 공유 상자", () => {
  it("TC-epic-20261115-2-002 결과 공유 상자의 버튼마다 수단과 같은 표지를 단 결과 링크가 나가고 표지를 뺀 주소가 배포 전과 같다", async () => {
    expectGoldenHas("result", true);
    expectGoldenHas("result", false);
    const world = await createShareWorld();

    for (const navigatorShare of [true, false]) {
      const what = `결과 공유 상자(navigator.share ${navigatorShare ? "있음" : "지움"})`;
      cleanup();
      const cap = captureOutgoingShares(window);
      try {
        if (!navigatorShare) removeNavigatorShare();
        const { container } = await renderSpot("result", world);
        const box = found(container.querySelector<HTMLElement>(`[data-ux-key="${SHARE_BOX}"]`), `${what} 01.share_box`);
        // ADR-0076 2.7: 나간 링크에 result 표지가 하나 붙는다. 뒤의 단언은 표지를 뗀 주소로 본다.
        const pressed = takeMarker(await pressEachButton(box, cap), "result", what);
        expectGoldenMatch("result", navigatorShare, pressed, what);

        const shareButtons = box.querySelectorAll<HTMLElement>(`[data-ux-key="${SHARE_BUTTON}"]`);
        const copyButtons = box.querySelectorAll<HTMLElement>(`[data-ux-key="${COPY_BUTTON}"]`);
        expect.soft(shareButtons.length, `${what} 상자 안 01.share_button 수`).toBe(1);
        expect.soft(copyButtons.length, `${what} 상자 안 01.copy_button 수`).toBe(1);
        const buttons = buttonsOf(box);
        const shareButton = shareButtons[0] ?? null;
        const copyButton = copyButtons[0] ?? null;
        expect.soft(pressed[buttons.indexOf(shareButton as HTMLElement)]?.name, `${what} 01.share_button 글`).toBe("공유");
        expect.soft(pressed[buttons.indexOf(copyButton as HTMLElement)]?.name, `${what} 01.copy_button 글`).toBe("링크 복사");

        const methods = buttons.map((button): ShareMethodName | undefined => {
          if (shareButton === null || copyButton === null) return undefined;
          if (button === shareButton) return shareButtonMethod(navigatorShare);
          return button === copyButton ? "copy" : "kakao";
        });
        expectTaggedPress(pressed, methods, "result", what);
      } finally {
        cleanup();
        cap.restore();
      }
    }
  });
});
