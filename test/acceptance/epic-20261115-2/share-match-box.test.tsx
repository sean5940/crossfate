// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 궁합 보내기 상자(UX-epic-20261115-2-02)의 세 수단이 match 표지 링크를 내보내고 보이는 주소와 GA4 이벤트는 그대로인지 jsdom 에서 본다. TC-003 이다.
 *
 * 잠긴 궁합과 연 궁합은 앞 에픽 렌더 진입점(`lockedMatchPageElement`)을 `navigator.share` 있음으로 그린다. 연 궁합은 같은 궁합에 구매를 시드한 뒤 다시 그린 것이다.
 * 공유 대역(`captureOutgoingShares`)과 GA4 대역(동의 허용)과 관찰자 대역을 쓴다.
 * 골든 대조는 `expect.soft` 라서 표지 단언이 먼저 어긋나도 한 번에 드러난다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { act, cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { matchShareUrl } from "@/components/ShareBar";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { captureOutgoingShares } from "@/test-support/share-capture";

import { assertGa4HeadAlive, customParams, eventCalls, found, installGa4, resetFixtureWorld, type Ga4Probe } from "../epic-20261104/support/shared";
import { expectKakaoWithoutUtm, takeMarker } from "../global-reach-10k/support/share-url";
import { expectTaggedPress } from "./support/expect-tag";
import { expectGoldenHas, expectGoldenMatch } from "./support/golden";
import { buttonsOf, createShareWorld, pressEachButton, renderSpot, resetShareWorld } from "./support/share-world";
import { splitTag } from "./support/split-tag";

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

const SHARE_BOX = "ux.epic_20261104.07.share_box";
const SHARE_URL = "ux.epic_20261115_2.02.share_url";
const SHARE_KEYS = ["ux.epic_20261104.07.share_kakao", "ux.epic_20261104.07.share_copy", "ux.epic_20261104.07.share_native"];

const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  for (const probe of probes.splice(0).reverse()) probe.restore();
  resetAnalyticsForTest();
  resetShareWorld();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

describe("궁합 보내기 상자", () => {
  it("TC-epic-20261115-2-003 궁합 보내기 상자의 세 수단이 match 표지 링크를 내보내고 보이는 주소와 GA4 이벤트는 그대로다", async () => {
    assertGa4HeadAlive();
    expectGoldenHas("match_locked", true);
    expectGoldenHas("match_unlocked", true);
    const world = await createShareWorld();

    for (const state of ["locked", "unlocked"] as const) {
      const spot = state === "locked" ? "match_locked" : "match_unlocked";
      const what = `${state === "locked" ? "잠긴" : "연"} 궁합 보내기 상자`;
      cleanup();
      for (const earlier of probes.splice(0).reverse()) earlier.restore();
      const probe = installGa4();
      probes.push(probe);
      const cap = captureOutgoingShares(window);
      try {
        const { container, observer } = await renderSpot(spot, world);
        const box = found(container.querySelector<HTMLElement>(`[data-ux-key="${SHARE_BOX}"]`), `${what} 07.share_box`);

        const watching = observer.instances.filter((instance) => Array.from(instance.targets).some((target) => target === box || target.contains(box) || box.contains(target)));
        found(Array.from(watching[0]?.targets ?? [])[0], `${what} 관찰 대상`);
        // share_view 관찰자(ADR-0076 2.6)가 함께 있을 수 있어 상자를 보는 관찰 대상 모두에 넣는다.
        const targets = new Set(watching.flatMap((instance) => Array.from(instance.targets)));
        act(() => {
          for (const target of targets) observer.fire(target, { isIntersecting: true, intersectionRatio: 0.6 });
        });

        const keyed = SHARE_KEYS.map((key) => box.querySelector<HTMLElement>(`[data-ux-key="${key}"]`));
        expect.soft(keyed.map((element) => element !== null), `${what} 07.share_kakao·07.share_copy·07.share_native 가 상자 안에 있다`).toEqual([true, true, true]);
        expect.soft(buttonsOf(box), `${what} 버튼 문서 순서가 카카오톡·복사·기기 공유`).toEqual(keyed);

        // ADR-0076 2.4·2.7: 나간 링크에 match 표지가 하나 붙고 카카오 링크에는 utm 이 없다. 뒤의 단언은 표지를 뗀 주소로 본다.
        const pressed = takeMarker(await pressEachButton(box, cap), "match", what);
        expectGoldenMatch(spot, true, pressed, what);
        expect.soft(pressed.map((button) => button.sent.map((share) => share.method)), `${what} 버튼마다 나간 수단`).toEqual([["kakao"], ["copy"], ["native"]]);
        expectKakaoWithoutUtm(pressed, what);
        expectTaggedPress(pressed.slice(1), ["copy", "native"], "match", what);

        const expectedBase = matchShareUrl(window.location.origin, "ko", world.matchId);
        for (const button of pressed) {
          for (const share of button.sent) {
            for (const url of share.urls) expect.soft(splitTag(url).base, `${what} 「${button.name}」 링크 base 가 matchShareUrl 과 같다`).toBe(expectedBase);
          }
        }

        const shareUrl = found(box.querySelector<HTMLElement>(`[data-ux-key="${SHARE_URL}"]`), `${what} 02.share_url`);
        expect.soft(shareUrl.textContent ?? "", `${what} 02.share_url 의 글에 utm_ 이 없다`).not.toContain("utm_");
        expect.soft(shareUrl.getAttribute("href") ?? "", `${what} 02.share_url 의 href 에 utm_ 이 없다`).not.toContain("utm_");

        const views = eventCalls(probe).filter((call) => call.name === "match_share_box_view");
        expect.soft(views, `${what} match_share_box_view 수`).toHaveLength(1);
        expect.soft(views.map((call) => customParams(call)), `${what} match_share_box_view 의 사용자 정의 매개변수`).toEqual([{ state }]);
        const clicks = eventCalls(probe).filter((call) => call.name === "match_share_click");
        expect.soft(clicks, `${what} match_share_click 수`).toHaveLength(3);
        for (const [index, click] of clicks.entries()) {
          expect.soft(Object.keys(customParams(click)).sort(), `${what} ${index + 1}번째 match_share_click 의 사용자 정의 매개변수 키`).toEqual(["method", "state"]);
          expect.soft(customParams(click).method, `${what} ${index + 1}번째 match_share_click 의 method 가 나간 method 와 같다`).toBe(pressed[index]?.sent[0]?.method);
        }
        for (const call of [...views, ...clicks]) {
          expect.soft(JSON.stringify(customParams(call)), `${what} ${call.name} 의 매개변수 값에 utm_ 이 없다`).not.toContain("utm_");
        }
      } finally {
        cleanup();
        cap.restore();
      }
    }
  });
});
