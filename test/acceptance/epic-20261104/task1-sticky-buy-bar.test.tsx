// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 고정 구매 막대의 보임·숨김과 누름 동작을 본다. 결과 화면(03)과 궁합 화면(07)을 한 개씩 본다.
 * 막대는 안내 카드가 화면 위로 지나간 뒤에 보인다. 다음 행동이 화면에 들어오면 다시 숨는다. 눌러도 결제를 시작하지 않는다.
 *
 * - 안내 카드와 다음 행동 요소는 이 파일이 그린다. 막대는 운영 `StickyBuyBar` 를 그대로 그린다.
 * - 관찰자 대역의 `fire` 는 위치 정보를 싣지 못한다. 위로 지나간 상태는 대역이 기록한 콜백을 위치가 든 entry 로 직접 부른다.
 * - 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { premiumCheckoutPath } from "@/components/premium/checkout-path";
import { StickyBuyBar } from "@/components/premium/StickyBuyBar";

import { found, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { assertGuideCardCopy } from "../../../integration_test/acceptance/epic-20261104/support/copy-heads";
import { RESULT_COPY, epicKey, installIntersectionObserverStub, installNetworkRecorder, isInFoldedRegion, React } from "./support/shared";
import { resetIntersectionObserverStub, type IntersectionObserverStub } from "./support/observer";
import { resetNetworkRecorder } from "./support/network";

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
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 60_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

afterEach(cleanup);
afterEach(() => {
  resetIntersectionObserverStub();
  resetNetworkRecorder();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

type Screen = "03" | "07";

const SCREENS: readonly { screen: Screen; product: "luck-deep" | "match-deep"; label: string; subjectId: string }[] = [
  { screen: "03", product: "luck-deep", label: "결과 화면", subjectId: "result-1" },
  { screen: "07", product: "match-deep", label: "궁합 화면", subjectId: "match-1" },
];

const CARD_ID = "guide-card-anchor";
const NEXT_ID = "next-actions-anchor";

/** 요소 위치 칸이다. 위로 지나갔으면 top 이 0 보다 작다. */
function rectAt(top: number, bottom: number) {
  return { top, bottom, left: 0, right: 360, width: 360, height: bottom - top, x: 0, y: top };
}

/**
 * 관찰자 대역에 기록된 콜백을 위치가 든 entry 로 부른다. 그 대상을 지금 관찰하는 인스턴스에만 건다.
 * 구현이 entry 가 아니라 요소의 `getBoundingClientRect` 를 직접 읽어도 같은 위치가 나오도록 요소에도 같은 위치를 심는다.
 */
function fireWithRect(stub: IntersectionObserverStub, target: Element, entry: { isIntersecting: boolean; intersectionRatio: number; top: number; bottom: number }): void {
  const boundingClientRect = rectAt(entry.top, entry.bottom);
  target.getBoundingClientRect = () => boundingClientRect as DOMRect;
  act(() => {
    for (const instance of stub.instances) {
      if (instance.targets.has(target)) {
        instance.callback(
          [
            {
              target,
              isIntersecting: entry.isIntersecting,
              intersectionRatio: entry.intersectionRatio,
              boundingClientRect,
              intersectionRect: rectAt(0, 0),
              rootBounds: rectAt(0, 800),
            },
          ],
          instance,
        );
      }
    }
  });
}

function keyed(root: ParentNode, key: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
}

/** 막대가 그려져 있고 숨김 표시(hidden·aria-hidden·접힌 영역)가 없을 때만 보이는 것으로 본다. */
function isShown(element: Element | null): boolean {
  return element !== null && !isInFoldedRegion(element) && (element as HTMLElement).style.display !== "none";
}

function renderPage(screen: Screen, href: string): void {
  function Page() {
    return (
      <div>
        <section id={CARD_ID} data-ux-key={epicKey(`${screen}.guide_card`)}>
          <a data-ux-key={epicKey(`${screen}.guide_button`)} href={href}>
            {RESULT_COPY.ko.guideCardButton}
          </a>
        </section>
        <div id={NEXT_ID}>다음 행동</div>
        <StickyBuyBar
          screen={screen}
          href={href}
          productLine={RESULT_COPY.ko.stickyProductLine}
          buttonLabel={RESULT_COPY.ko.stickyBuyButton}
          showAfterId={CARD_ID}
          hideWhenId={NEXT_ID}
        />
      </div>
    );
  }
  render(<Page />);
}

describe("고정 구매 막대", () => {
  for (const { screen, product, label, subjectId } of SCREENS) {
    it(`TC-epic-20261104-012 ${label}의 고정 구매 막대는 안내 카드가 위로 지나간 뒤 보이고 눌러도 결제를 시작하지 않는다`, async () => {
      const head = await settle(assertGuideCardCopy);
      expect(head.ok, `결제 안내 카드 문구가 운영 상수와 같아야 한다: ${head.ok ? "" : String(head.error)}`).toBe(true);
      const stub = installIntersectionObserverStub();
      const network = installNetworkRecorder();
      const requestSubmit = vi.spyOn(HTMLFormElement.prototype, "requestSubmit").mockImplementation(() => undefined);
      const submit = vi.spyOn(HTMLFormElement.prototype, "submit").mockImplementation(() => undefined);
      const path = await settle(() => premiumCheckoutPath(product, "ko", subjectId));
      expect(path.ok, "premiumCheckoutPath 가 던지지 않아야 한다").toBe(true);
      const href = path.ok ? path.value : "";
      expect(href.endsWith(product === "luck-deep" ? `/result/${subjectId}/checkout` : `/match/${subjectId}/checkout`), `결제 화면 주소 ${href}`).toBe(true);

      renderPage(screen, href);
      const barKey = epicKey(`${screen}.sticky_buy_bar`);
      expect(isShown(keyed(document, barKey)), "처음에는 막대가 보이지 않는다").toBe(false);

      const card = found(document.getElementById(CARD_ID), "안내 카드 요소");
      fireWithRect(stub, card, { isIntersecting: false, intersectionRatio: 0, top: 600, bottom: 900 });
      expect(isShown(keyed(document, barKey)), "카드가 아직 화면 아래에 있으면 막대가 숨은 채다").toBe(false);
      fireWithRect(stub, card, { isIntersecting: false, intersectionRatio: 0, top: -300, bottom: -20 });
      const bar = found(keyed(document, barKey), `${screen}.sticky_buy_bar`);
      expect(isShown(bar), "카드가 지나간 뒤 막대가 보인다").toBe(true);

      const button = found(keyed(bar, epicKey(`${screen}.sticky_buy_button`)), `${screen}.sticky_buy_button`);
      const cardButton = found(keyed(document, epicKey(`${screen}.guide_button`)), `${screen}.guide_button`);
      expect(button.tagName, "막대 버튼 요소").toBe("A");
      expect(button.getAttribute("href"), "막대 버튼 href").toBe(cardButton.getAttribute("href"));

      let notPrevented = false;
      act(() => {
        notPrevented = fireEvent.click(button);
      });
      expect(notPrevented, "누름의 기본 이동을 막지 않는다(defaultPrevented 거짓)").toBe(true);
      expect(network.requests, "누름 뒤 네트워크 호출").toEqual([]);
      expect([requestSubmit.mock.calls.length, submit.mock.calls.length], "누름 뒤 폼 제출 호출 수").toEqual([0, 0]);

      const next = found(document.getElementById(NEXT_ID), "다음 행동 요소");
      fireWithRect(stub, next, { isIntersecting: true, intersectionRatio: 1, top: 200, bottom: 400 });
      expect(isShown(keyed(document, barKey)), "다음 행동이 들어오면 막대가 다시 숨는다").toBe(false);

      cleanup();
      resetIntersectionObserverStub();
      renderPage(screen, href);
      expect(keyed(document, barKey), "IntersectionObserver 가 없으면 막대를 그리지 않는다").toBeNull();
    });
  }
});
