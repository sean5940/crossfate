// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 뽑기 결과 화면을 통째로 그려 공유 이벤트를 본다. TC-global-reach-10k-017 의 뽑기 쪽이다.
 * 「이미지로 저장」 버튼은 공유 상자 밖에 있어 화면을 통째로 그려야 누를 수 있다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { customParams, eventCalls, found, installGa4, installIntersectionObserverStub, resetIntersectionObserverStub, type Ga4Probe } from "../epic-20261104/support/shared";
import { installNavigation, resetWidgetWorld } from "../omikuji-draw-i3/support/browser";
import { DAY0, PROD_ORIGIN, TOKEN_A, key } from "../omikuji-draw-i3/support/constants";
import { placeResultDoubles, press, renderResult, until } from "../omikuji-draw-i3/support/ui";
import { makeWorld, seed } from "../omikuji-draw-i3/support/world";
import { linkRow, moveTo } from "./support/share-scene";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../omikuji-draw-i3/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../omikuji-draw-i3/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../omikuji-draw-i3/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i3/support/navigation")).navigationModule,
}));
vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

let probe: Ga4Probe | null = null;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
});

afterEach(() => {
  cleanup();
  probe?.restore();
  probe = null;
  resetIntersectionObserverStub();
  vi.unstubAllEnvs();
  resetWidgetWorld();
});

describe("뽑기 결과 화면의 공유 이벤트", () => {
  it("TC-global-reach-10k-017 뽑기 결과 화면은 share_view 가 1건이고 이미지로 저장은 share_click 을 늘리지 않는다", async () => {
    const ga4 = installGa4();
    probe = ga4;
    const observer = installIntersectionObserverStub();
    installNavigation();
    const doubles = placeResultDoubles();
    const world = makeWorld("memory");
    await seed(world, { grade: "jungun", token: TOKEN_A, kstDay: DAY0, drawIndex: 2 });
    const { container } = await renderResult(world, TOKEN_A, { day: DAY0, n: 2 });
    const box = found(container.querySelector<HTMLElement>(linkRow("omikuji").boxSelector), "뽑기 공유 상자");
    const button = (element: string) => found(container.querySelector<HTMLElement>(`[data-ux-key="${key(element)}"]`), element);
    const paramsOf = (name: string) => eventCalls(ga4).filter((call) => call.name === name).map(customParams);

    for (const ratio of [0.6, 0, 0.6]) await moveTo(observer, box, ratio);
    expect.soft(paramsOf("share_view"), "share_view").toEqual([{ surface: "omikuji" }]);
    // 기존 omikuji_share_view 는 상자 밖의 저장 버튼이 보일 때 나간다. 화면 전체를 보이게 한다.
    await moveTo(observer, container, 0.6);
    expect.soft(paramsOf("omikuji_share_view"), "기존 omikuji_share_view 수").toHaveLength(1);
    expect.soft(paramsOf("share_view"), "화면 전체가 보인 뒤 share_view").toEqual([{ surface: "omikuji" }]);

    await press(button("02.copy_link"));
    expect.soft(paramsOf("omikuji_share"), "기존 omikuji_share 수").toHaveLength(1);
    const copied = [{ surface: "omikuji", method: "link" }];
    expect.soft(paramsOf("share_click"), "링크 복사 뒤").toEqual(copied);

    await press(button("02.save_image"));
    await until(() => doubles.download.clicks.length >= 1);
    expect(doubles.download.clicks, "이미지 내려받기 수").toHaveLength(1);
    expect.soft(paramsOf("share_click"), "이미지로 저장 뒤").toEqual(copied);
  });
});
