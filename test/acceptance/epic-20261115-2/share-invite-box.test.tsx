// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 초대를 만든 브라우저의 초대 링크 상자(UX-epic-20261115-2-02 `invite`)가 match 표지 초대 링크를 내보내고 보이는 주소에는 표지가 없는지 jsdom 에서 본다. TC-004 이다.
 *
 * 초대 화면은 TC-epic-20261104-023 과 같은 쿠키 문맥(`useCreatorBrowser`)으로 앞 에픽 렌더 진입점(`invitePageElement`)을 그린다.
 * 그림 둘은 `navigator.share` 있음과 지움이다. 골든 대조는 `expect.soft` 라서 표지 단언이 먼저 어긋나도 한 번에 드러난다.
 * 골든의 단추 이름 둘은 한 링크를 여러 친구에게 보내는 화면으로 바뀌면서 새 이름으로 고쳤다. 주소는 그대로다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { captureOutgoingShares } from "@/test-support/share-capture";

import { found, resetFixtureWorld } from "../epic-20261104/support/shared";
import { expectTaggedPress, shareButtonMethod, type ShareMethodName } from "./support/expect-tag";
import { expectGoldenHas, expectGoldenMatch } from "./support/golden";
import { buttonsOf, createShareWorld, pressEachButton, removeNavigatorShare, renderSpot, resetShareWorld } from "./support/share-world";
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

const SEND_LINK_BOX = "ux.epic_20261104.06.send_link_box";
const SEND_LINK_SHARE = "ux.epic_20261104.06.send_link_share";
const SEND_LINK_COPY = "ux.epic_20261104.06.send_link_copy";
const INVITE_URL = "ux.epic_20261115_2.02.invite_url";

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

describe("초대 링크 상자", () => {
  it("TC-epic-20261115-2-004 초대를 만든 브라우저의 초대 링크 상자가 match 표지 초대 링크를 내보내고 보이는 주소에는 표지가 없다", async () => {
    expectGoldenHas("invite_owner", true);
    expectGoldenHas("invite_owner", false);
    const world = await createShareWorld();

    for (const navigatorShare of [true, false]) {
      const what = `초대 링크 상자(navigator.share ${navigatorShare ? "있음" : "지움"})`;
      cleanup();
      const cap = captureOutgoingShares(window);
      try {
        if (!navigatorShare) removeNavigatorShare();
        const { container } = await renderSpot("invite_owner", world);
        const box = found(container.querySelector<HTMLElement>(`[data-ux-key="${SEND_LINK_BOX}"]`), `${what} 06.send_link_box`);
        const shareButton = box.querySelector<HTMLElement>(`[data-ux-key="${SEND_LINK_SHARE}"]`);
        const copyButton = box.querySelector<HTMLElement>(`[data-ux-key="${SEND_LINK_COPY}"]`);
        expect.soft(shareButton, `${what} 상자 안 06.send_link_share`).not.toBeNull();
        expect.soft(copyButton, `${what} 상자 안 06.send_link_copy`).not.toBeNull();

        const pressed = await pressEachButton(box, cap);
        expectGoldenMatch("invite_owner", navigatorShare, pressed, what);

        const methods = buttonsOf(box).map((button): ShareMethodName | undefined => {
          if (shareButton === null || copyButton === null) return undefined;
          if (button === shareButton) return shareButtonMethod(navigatorShare);
          return button === copyButton ? "copy" : undefined;
        });
        expectTaggedPress(pressed, methods, "match", what);

        for (const button of pressed) {
          for (const share of button.sent) {
            for (const url of share.urls) {
              expect.soft(new URL(splitTag(url).base).pathname, `${what} 「${button.name}」 링크 base 의 경로`).toBe(`/invite/${world.inviteId}`);
            }
          }
        }

        const inviteUrl = found(container.querySelector<HTMLElement>(`[data-ux-key="${INVITE_URL}"]`), `${what} 02.invite_url`);
        expect.soft(inviteUrl.textContent ?? "", `${what} 02.invite_url 의 글에 utm_ 이 없다`).not.toContain("utm_");
        expect.soft(inviteUrl.getAttribute("href") ?? "", `${what} 02.invite_url 의 href 에 utm_ 이 없다`).not.toContain("utm_");
      } finally {
        cleanup();
        cap.restore();
      }
    }
  });
});
