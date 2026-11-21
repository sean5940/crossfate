// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 공유 기준 주소 골든(`__golden__/share-urls.before.json`)을 뽑는다. epic root 가 갈라진 main 커밋(4ef657cb)에서만 돈다.
 * 이름이 `*.test.*` 가 아니라 루트 vitest 의 include 에 걸리지 않는다. `golden.vitest.config.ts` 로만 돈다.
 *
 * 그 커밋에는 이 에픽 Key(`ux.epic_20261115_2.*`)·`captureOutgoingShares`·`share-tag.ts` 가 없다. 그래서
 * - 버튼은 접근 이름(「공유」·「링크 복사」 …)과 앞 에픽 Key(`ux.epic_20261104.07.*`·`06.*`, `ux.fortune_calendar.07.*`·`05.*`)로 찾고
 * - 나간 링크는 이 파일 안 공유 대역이 모은다(`captureOutgoingShares` 와 같은 규칙: `navigator.share` 의 `url`, 클립보드 글,
 *   `Kakao.Share.sendScrap` 의 `requestUrl`, `sendDefault` 옵션 안 `webUrl`·`mobileWebUrl`·`requestUrl`).
 *
 * 항목은 자리 여섯(`result`·`match_locked`·`match_unlocked`·`invite_owner`·`group_page`·`group_result_area`) 순서이고
 * 결과·초대·그룹은 `navigator.share` 있음 그림과 지움 그림을, 궁합은 있음 그림만 담는다. 버튼은 문서 순서다.
 * 아이디는 `support/share-world.ts` 가 고정해 두 번 돌려도 같은 파일이 나온다.
 */

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { found, resetFixtureWorld } from "../epic-20261104/support/shared";
import {
  SHARE_SPOTS,
  accessibleName,
  buttonsOf,
  createShareWorld,
  pressEachButton,
  removeNavigatorShare,
  renderSpot,
  resetShareWorld,
  type SentShare,
  type ShareCapture,
  type ShareSpot,
} from "./support/share-world";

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
vi.setConfig({ testTimeout: 120_000 });

const GOLDEN_SOURCE_COMMIT = "4ef657cbdebe8f708939f708b201a9f13733f846";
const GOLDEN_FILE = "test/acceptance/epic-20261115-2/__golden__/share-urls.before.json";
const EXTRACTED_BY = "corepack pnpm exec vitest run --config test/acceptance/epic-20261115-2/golden.vitest.config.ts";

interface GoldenEntry {
  spot: ShareSpot;
  button_name: string;
  navigator_share: boolean;
  method: SentShare["method"];
  urls: string[];
}

afterEach(cleanup);
afterEach(() => {
  resetAnalyticsForTest();
  resetShareWorld();
  document.body.innerHTML = "";
});

/** 나간 링크를 모으는 이 파일 안 공유 대역이다. 놓기 전 자기 속성 설명자를 저장해 두었다가 `restore` 가 되돌린다. */
function collectShares(): ShareCapture & { restore(): void } {
  const sent: SentShare[] = [];
  const restores: (() => void)[] = [];
  const kakaoUrlKeys = new Set(["webUrl", "mobileWebUrl", "requestUrl"]);
  const collectKakaoUrls = (value: unknown, urls: string[]): string[] => {
    if (Array.isArray(value)) {
      for (const item of value) collectKakaoUrls(item, urls);
    } else if (value !== null && typeof value === "object") {
      for (const [key, inner] of Object.entries(value)) {
        if (kakaoUrlKeys.has(key) && typeof inner === "string") urls.push(inner);
        else collectKakaoUrls(inner, urls);
      }
    }
    return urls;
  };
  const override = (target: object, name: string, value: unknown): void => {
    const previous = Object.getOwnPropertyDescriptor(target, name);
    Object.defineProperty(target, name, { configurable: true, writable: true, value });
    restores.push(() => {
      if (previous === undefined) delete (target as Record<string, unknown>)[name];
      else Object.defineProperty(target, name, previous);
    });
  };

  override(window.navigator, "share", (data?: ShareData) => {
    sent.push({ method: "native", urls: typeof data?.url === "string" ? [data.url] : [] });
    return Promise.resolve();
  });
  override(window.navigator, "clipboard", {
    writeText: (text: string) => {
      sent.push({ method: "copy", urls: [text] });
      return Promise.resolve();
    },
  });
  override(window, "Kakao", {
    Share: {
      sendScrap: (options: { requestUrl?: string }) => {
        sent.push({ method: "kakao", urls: typeof options?.requestUrl === "string" ? [options.requestUrl] : [] });
      },
      sendDefault: (options: unknown) => {
        sent.push({ method: "kakao", urls: collectKakaoUrls(options, []) });
      },
    },
  });

  return {
    sent: () => sent.map((entry) => ({ method: entry.method, urls: [...entry.urls] })),
    restore: () => {
      for (const restore of restores.splice(0).reverse()) restore();
    },
  };
}

/** 이 커밋에는 새 Key 가 없어 앞 에픽 Key 와 접근 이름으로 상자를 찾는다. */
function boxAtBase(spot: ShareSpot, container: HTMLElement): HTMLElement {
  const byKey = (key: string): HTMLElement | null => container.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
  switch (spot) {
    case "result": {
      // 결과 공유 상자: 「공유」 버튼 줄의 부모가 상자다. 「공유」 가 화면에 하나뿐이어야 한다.
      const shares = buttonsOf(container).filter((button) => accessibleName(button) === "공유");
      expect(shares, "결과 화면의 「공유」 버튼 수").toHaveLength(1);
      return found(shares[0]?.parentElement?.parentElement, "결과 공유 상자");
    }
    case "match_locked":
    case "match_unlocked":
      return found(byKey("ux.epic_20261104.07.share_box"), "궁합 보내기 상자 07.share_box");
    case "invite_owner":
      return found(byKey("ux.epic_20261104.06.send_link_box"), "초대 링크 상자 06.send_link_box");
    case "group_page":
      return found(byKey("ux.fortune_calendar.07.invite_link")?.parentElement, "그룹 화면 초대 링크 상자");
    case "group_result_area":
      return found(byKey("ux.fortune_calendar.05.invite_link")?.parentElement, "결과 화면 그룹 자리 초대 링크 상자");
  }
}

/** 그림 하나를 그려 버튼을 모두 누르고 항목을 낸다. */
async function extractFigure(spot: ShareSpot, navigatorShare: boolean): Promise<GoldenEntry[]> {
  await resetFixtureWorld();
  const world = await createShareWorld();
  const cap = collectShares();
  try {
    if (!navigatorShare) removeNavigatorShare();
    const { container } = await renderSpot(spot, world);
    const pressed = await pressEachButton(boxAtBase(spot, container), cap);
    expect(pressed.length, `${spot} 상자 안 버튼 수`).toBeGreaterThan(0);
    return pressed.map((button) => {
      expect(button.sent, `${spot}(navigator.share ${navigatorShare}) 「${button.name}」 를 누른 뒤 나간 링크 수`).toHaveLength(1);
      const [share] = button.sent as [SentShare];
      expect(share.urls.length, `${spot} 「${button.name}」 의 링크 수`).toBeGreaterThan(0);
      return { spot, button_name: button.name, navigator_share: navigatorShare, method: share.method, urls: share.urls };
    });
  } finally {
    cleanup();
    cap.restore();
    resetShareWorld();
  }
}

describe("공유 기준 주소 골든", () => {
  it("share-urls.before", async () => {
    const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    expect(head, "골든은 epic root 가 갈라진 main 커밋에서만 뽑는다").toBe(GOLDEN_SOURCE_COMMIT);

    const entries: GoldenEntry[] = [];
    for (const spot of SHARE_SPOTS) {
      const figures = spot === "match_locked" || spot === "match_unlocked" ? [true] : [true, false];
      for (const navigatorShare of figures) entries.push(...(await extractFigure(spot, navigatorShare)));
    }

    for (const spot of SHARE_SPOTS) {
      expect(entries.filter((entry) => entry.spot === spot).length, `${spot} 항목 수`).toBeGreaterThan(0);
    }
    expect(entries.flatMap((entry) => entry.urls).filter((url) => url.includes("utm_")), "골든 커밋은 표지를 붙이지 않는다").toEqual([]);

    const body = { source_commit: head, extracted_by: EXTRACTED_BY, entries };
    writeFileSync(join(process.cwd(), GOLDEN_FILE), `${JSON.stringify(body, null, 2)}\n`);
  });
});
