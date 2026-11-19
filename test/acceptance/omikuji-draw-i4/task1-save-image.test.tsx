// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 이미지 저장 인수 시험이다. TC-omikuji-draw-i4-004 를 다룬다(oracle: widget).
 * 저장 이미지의 입력에 그 단계 수묵화 파일이 1개 들어가고 2:1 로 그려지며 저장을 마치면 omikuji_share 가 image 로 1건 나가고
 * 실패하거나 동의 전에는 나가지 않는지 본다.
 *
 * 머리 단언은 TASK-0a 가 채운 `ANALYTICS_EVENT_PARAMS.omikuji_share`·`ANALYTICS_EVENT_PARAM_VALUES.omikuji_share.method` 만 견준다.
 * 결과 화면은 `resolveOmikujiResultPage` 가 `found` 를 낸 뒤에만 그린다. 저장소는 `db: 'memory'` 만 쓴다.
 * 캔버스 대역은 `drawImage(img, ...args)` 의 그림 경로와 인자를 모은다(`recordDrawImage`).
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildShareImageSpec } from "@/components/omikuji/share-image";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";
import { loadResultView } from "@/server/omikuji/result-view";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { DAY0, GRADES, PROD_ORIGIN, SAVE_FAIL_TEXT, TOKEN_A, k4, o3, type Grade } from "./support/constants";
import { clearAllCookies, freshDocument, ga4Total, installGa4, installRequestCounters, resetAnalyticsDoubles, userParams, type Ga4Double } from "./support/ga4";
import { allByKey, expectOk, inkPathOf, leaks, pathOf, pd, textOf } from "./support/helpers";
import { drawnSizeOf, installIntersectionObserver, installNavigation, recordDrawImage, resetWidgetWorld, seedPrivateTexts } from "./support/browser";
import { pause, placeResultDoubles, press, renderResult, until } from "./support/ui";
import { makeWorld, seed, type OmikujiTestWorld } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 240_000, hookTimeout: 120_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  seedPrivateTexts();
  installResizeObserverStub();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
});

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
type ValueTable = Readonly<Record<string, Readonly<Record<string, readonly string[]>> | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
const VALUES = ANALYTICS_EVENT_PARAM_VALUES as unknown as ValueTable;

const T004 = "TC-omikuji-draw-i4-004 이미지 저장의 입력에 그 단계 수묵화 파일이 1개 들어 있고 저장을 마치면 omikuji_share 가 image 로 1건 나가며 실패하면 나가지 않는다";

/** `elementKey` 요소 하나를 낸다. 없으면 단언 실패로 멈춘다. */
function one(root: ParentNode, elementKey: string, label: string): Element {
  const list = allByKey(root, elementKey);
  expect(list, `${label} 개수`).toHaveLength(1);
  return list[0] as Element;
}

/** 결과 화면 시험이 함께 놓는 대역이다: 화면 진입 관찰자·이동 기록·저장 대역(클립보드 허용·시스템 공유 없음)·`drawImage` 기록. */
function placeSaveDoubles(options: { toBlobNull?: boolean } = {}) {
  installIntersectionObserver();
  installNavigation();
  const doubles = placeResultDoubles({ clipboard: "allow", share: "none", ...(options.toBlobNull === true ? { toBlobNull: true } : {}) });
  const draws = recordDrawImage();
  return { doubles, draws };
}

/** 이미지 명세의 수묵화 입력 경로다. 계획은 `inkSrc` 칸이라 적었고 지금 꼴은 `artSrc` 칸이라 둘 가운데 있는 값을 쓴다. */
function specInkSrc(spec: unknown): string {
  const fields = spec as { inkSrc?: unknown; artSrc?: unknown };
  return String(fields.inkSrc ?? fields.artSrc ?? "");
}

/** 동의 거부 문맥으로 바꾼다. 동의한 대역을 걷고 새 문서처럼 비운 뒤 (ㄷ) 요청 세기 대역을 놓는다. */
function swapToDeniedDocument(ga4: Ga4Double): void {
  cleanup();
  ga4.restore();
  freshDocument();
  clearAllCookies();
  installRequestCounters();
}

/** 단계 `g` 의 기록 하나를 둔 새 세계다. */
async function worldOf(g: Grade): Promise<{ world: OmikujiTestWorld; rec: Awaited<ReturnType<typeof seed>> }> {
  const world = makeWorld("memory");
  const rec = await seed(world, { grade: g, token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  return { world, rec };
}

describe("TC-omikuji-draw-i4-004 이미지 저장", () => {
  it(T004, async () => {
    expect(PARAMS.omikuji_share, "머리: ANALYTICS_EVENT_PARAMS.omikuji_share").toEqual(["grade", "method"]);
    expect([...(VALUES.omikuji_share?.method ?? [])].sort(), "머리: omikuji_share.method").toEqual(["image", "link", "native"]);

    for (const g of GRADES) {
      const ga4 = installGa4();
      const { doubles, draws } = placeSaveDoubles();
      const { world, rec } = await worldOf(g);

      // (1) 이미지 명세
      const view = await expectOk(() => loadResultView(TOKEN_A, DAY0, 1, pd(world, TOKEN_A)), `${g} (1) loadResultView`);
      expect(view, `${g} (1) 결과 보기`).not.toBeNull();
      const spec = await expectOk(() => buildShareImageSpec(view as NonNullable<typeof view>), `${g} (1) buildShareImageSpec`);
      expect(pathOf(specInkSrc(spec)), `${g} (1) 이미지 명세의 수묵화 경로`).toBe(inkPathOf(g));
      for (const needle of [...leaks(rec), DAY0]) expect(JSON.stringify(spec).includes(needle), `${g} (1) 이미지 명세에 ${needle} 이 새지 않는다`).toBe(false);

      // (2) 저장을 마친다
      const screen = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
      const save = one(screen.container, k4("02.save_image"), `${g} (2) 02.save_image`);
      expect(ga4.eventsNamed("omikuji_share"), `${g} (2) 저장 마침 전 omikuji_share 수`).toHaveLength(0);
      await press(save);
      await until(() => doubles.download.clicks.length >= 1 && ga4.eventsNamed("omikuji_share").length >= 1);
      const inks = draws.calls.filter((call) => call.src === inkPathOf(g));
      expect(inks, `${g} (2) 수묵화 drawImage 기록 수`).toHaveLength(1);
      const size = drawnSizeOf(inks[0] as NonNullable<(typeof inks)[number]>);
      if (size !== null) expect(Math.abs(size.dw / size.dh - 2), `${g} (2) 그린 수묵화의 dw / dh 와 2 의 차(${size.dw}×${size.dh})`).toBeLessThanOrEqual(0.01);
      const shares = ga4.eventsNamed("omikuji_share");
      expect(shares, `${g} (2) 저장 마침 뒤 omikuji_share 수`).toHaveLength(1);
      expect(userParams(shares[0]), `${g} (2) omikuji_share 매개변수`).toEqual({ grade: g, method: "image" });
      expect(allByKey(screen.container, o3("02.save_image")), `${g} (2) 옛 Key ${o3("02.save_image")} 개수`).toHaveLength(0);

      if (g === "junghyung") {
        // (3) 캔버스 toBlob 이 null 을 내는 새 렌더에서 저장을 누른다
        cleanup();
        const failed = placeSaveDoubles({ toBlobNull: true });
        const sharesBefore = ga4.eventsNamed("omikuji_share").length;
        const failedScreen = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
        await press(one(failedScreen.container, k4("02.save_image"), "(3) 02.save_image"));
        await until(() => textOf(allByKey(failedScreen.container, "ux.omikuji_draw_i5.02.save_status")[0]) !== "");
        await pause(60);
        expect(ga4.eventsNamed("omikuji_share").length - sharesBefore, "(3) 저장 실패 뒤 늘어난 omikuji_share 수").toBe(0);
        expect(textOf(allByKey(failedScreen.container, "ux.omikuji_draw_i5.02.save_status")[0]), "(3) 02.save_status 글").toBe(SAVE_FAIL_TEXT);
        expect(failed.draws.calls.filter((call) => call.src === inkPathOf(g)).length, "(3) 실패 문맥의 수묵화 drawImage 기록 수").toBeLessThanOrEqual(1);
        expect(failed.doubles.download.objectUrlBlobs, "(3) URL.createObjectURL 호출 수").toHaveLength(0);

        // (4) 동의 거부 문맥에서 (2) 를 되풀이한다
        swapToDeniedDocument(ga4);
        const denied = placeSaveDoubles();
        const deniedScreen = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, "denied");
        await press(one(deniedScreen.container, k4("02.save_image"), "(4) 02.save_image"));
        await until(() => denied.doubles.download.clicks.length >= 1);
        await pause(60);
        expect(denied.doubles.download.clicks, "(4) 거부 문맥에서도 저장은 끝난다").toHaveLength(1);
        expect(ga4Total(), "(4) GA4 요청 합").toBe(0);
      }

      resetWidgetWorld();
      resetAnalyticsDoubles();
      freshDocument();
      clearAllCookies();
      seedPrivateTexts();
    }
  });
});
