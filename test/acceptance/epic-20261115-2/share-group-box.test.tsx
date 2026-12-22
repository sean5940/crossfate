// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 그룹 초대 링크 상자(UX-epic-20261115-2-03)가 두 자리 모두 group 표지 초대 링크를 내보내는지 jsdom 에서 본다. TC-005 이다.
 *
 * 두 자리는 그룹 화면의 초대 링크(`GroupInviteLink`, 화면 07)와 결과 화면 그룹 자리에서 그룹을 막 만든 상태(`GroupArea` 의 05 created)다.
 * fortune-calendar 그룹 픽스처의 그룹 아이디(`GROUP_IDS.G`)를 쓴다. 그룹 만들기 응답은 `fetch` 대역이 낸다.
 * 골든 대조는 `expect.soft` 라서 표지 단언이 먼저 어긋나도 한 번에 드러난다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GroupInviteLink } from "@/components/fortune-calendar/GroupInviteLink";
import { GROUP_AREA_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { captureOutgoingShares } from "@/test-support/share-capture";

import { GROUP_IDS } from "../../../integration_test/acceptance/fortune-calendar/support/groups";
import { React, found, installIntersectionObserverStub, resetFixtureWorld } from "../epic-20261104/support/shared";
import { takeMarker } from "../global-reach-10k/support/share-url";
import { expectTaggedPress, shareButtonMethod, type ShareMethodName } from "./support/expect-tag";
import { expectGoldenHas, expectGoldenMatch } from "./support/golden";
import { buttonsOf, createShareWorld, pressEachButton, removeNavigatorShare, renderSpot, resetShareWorld, settleEffects, type ShareSpot } from "./support/share-world";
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

const INVITE_BOX = "ux.epic_20261115_2.03.invite_box";
const SHARE_BUTTON = "ux.epic_20261115_2.03.share_button";
const COPY_BUTTON = "ux.epic_20261115_2.03.copy_button";

/** 자리마다 상자 안에서 읽는 초대 링크 Key 다. */
const INVITE_LINK_KEY: Record<"group_page" | "group_result_area", string> = {
  group_page: "ux.fortune_calendar.07.invite_link",
  group_result_area: "ux.fortune_calendar.05.invite_link",
};

const SPOT_LABEL: Record<"group_page" | "group_result_area", string> = {
  group_page: "그룹 화면(07)",
  group_result_area: "결과 화면 그룹 자리(05 created)",
};

/**
 * 그룹 화면(07)의 상자를 그 화면처럼 `surface` 를 넘겨 그린다(ADR-0076 2.6).
 * `renderSpot("group_page")` 는 `surface` 없이 그려 표지가 붙지 않는 갈래다. 상자의 props 타입에는 아직 이 칸이 없어 타입을 넓힌다.
 */
async function renderMarkedGroupBox(): Promise<{ container: HTMLElement }> {
  const props = { invitePath: `/ko/group/${GROUP_IDS.G}/join`, label: GROUP_AREA_MESSAGES_KO.inviteLinkLabel, surface: "group" };
  const { container } = render(React.createElement(GroupInviteLink as Parameters<typeof React.createElement>[0], props as never));
  await settleEffects();
  return { container };
}

beforeEach(async () => {
  installIntersectionObserverStub();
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

describe("그룹 초대 링크 상자", () => {
  it("TC-epic-20261115-2-005 그룹 초대 링크 상자가 두 자리 모두 group 표지 초대 링크를 내보낸다", async () => {
    const spots = ["group_page", "group_result_area"] as const satisfies readonly ShareSpot[];
    for (const spot of spots) {
      expectGoldenHas(spot, true);
      expectGoldenHas(spot, false);
    }
    const { invitePath } = await import("@/server/groups/group-actions");
    const world = await createShareWorld();

    for (const spot of spots) {
      for (const navigatorShare of [true, false]) {
        const what = `${SPOT_LABEL[spot]} 초대 링크 상자(navigator.share ${navigatorShare ? "있음" : "지움"})`;
        cleanup();
        const cap = captureOutgoingShares(window);
        try {
          if (!navigatorShare) removeNavigatorShare();
          const { container } = spot === "group_page" ? await renderMarkedGroupBox() : await renderSpot(spot, world);
          const boxes = container.querySelectorAll<HTMLElement>(`[data-ux-key="${INVITE_BOX}"]`);
          expect.soft(boxes.length, `${what} 03.invite_box 수`).toBe(1);
          const box = found(boxes[0], `${what} 03.invite_box`);
          const shareButton = box.querySelector<HTMLElement>(`[data-ux-key="${SHARE_BUTTON}"]`);
          const copyButton = box.querySelector<HTMLElement>(`[data-ux-key="${COPY_BUTTON}"]`);
          const inviteLink = box.querySelector<HTMLElement>(`[data-ux-key="${INVITE_LINK_KEY[spot]}"]`);
          expect.soft(shareButton, `${what} 상자 안 03.share_button`).not.toBeNull();
          expect.soft(copyButton, `${what} 상자 안 03.copy_button`).not.toBeNull();
          expect.soft(inviteLink, `${what} 상자 안 ${INVITE_LINK_KEY[spot]}`).not.toBeNull();

          // ADR-0076 2.7: 공유 화면 넷에 드는 그룹 화면(07)만 group 표지가 붙는다. 결과 화면 그룹 자리(05)는 그대로다.
          const sent = await pressEachButton(box, cap);
          const pressed = spot === "group_page" ? takeMarker(sent, "group", what) : sent;
          expectGoldenMatch(spot, navigatorShare, pressed, what);

          const buttons = buttonsOf(box);
          expect.soft(pressed[buttons.indexOf(shareButton as HTMLElement)]?.name, `${what} 03.share_button 글`).toBe("공유");
          expect.soft(pressed[buttons.indexOf(copyButton as HTMLElement)]?.name, `${what} 03.copy_button 글`).toBe("링크 복사");
          const methods = buttons.map((button): ShareMethodName | undefined => {
            if (shareButton === null || copyButton === null) return undefined;
            if (button === shareButton) return shareButtonMethod(navigatorShare);
            return button === copyButton ? "copy" : undefined;
          });
          expectTaggedPress(pressed, methods, "group", what);

          for (const button of pressed) {
            for (const share of button.sent) {
              for (const url of share.urls) {
                expect.soft(new URL(splitTag(url).base).pathname, `${what} 「${button.name}」 링크 base 의 경로`).toBe(invitePath("ko", GROUP_IDS.G));
              }
            }
          }

          expect.soft(inviteLink?.getAttribute("href") ?? "", `${what} invite_link 의 href 에 utm_ 이 없다`).not.toContain("utm_");
          expect.soft(inviteLink?.textContent ?? "", `${what} invite_link 의 글에 utm_ 이 없다`).not.toContain("utm_");
        } finally {
          cleanup();
          cap.restore();
        }
      }
    }
  });
});
