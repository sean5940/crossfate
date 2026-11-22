// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 공유 이벤트 인수 시험이다. TC-epic-20261119-i2-005 를 다룬다(oracle: widget, observes: EVT-epic-20261119-i2-03).
 * 결과 화면에서 이미지 저장·링크 복사·기기 공유가 omikuji_share 를 grade·method 로 한 번씩 보내는지 본다.
 * 실패·취소·직접 복사 칸이 열린 경우에는 보내지 않아야 하고 저장 버튼이 처음 보이면 omikuji_share_view 가 한 번 나가야 한다.
 *
 * 버튼은 레지스트리 Key(`e.02.*`)로 찾는다. 허용 매개변수와 method 값은 analytics-spec 1절을 이 파일 안 상수로 옮겼다.
 * 앱의 표(`ANALYTICS_EVENT_PARAMS`)는 머리에서 그 상수와 견준다.
 * 직접 복사 칸은 Key 가 레지스트리 밖이라 `textarea` 개수가 0 에서 1 로 늘었는지로 본다.
 * 이벤트를 안 보내는 쪽(마·바·사)은 같은 경우의 앞에서 저장이 1건을 보내는 양성 대조를 먼저 한다.
 * 경우 열(가~자·차)은 `runSteps` 로 차례로 돌아 앞 경우가 실패해도 뒤 경우가 돈다. 경우마다 새 문서·새 세계에서 시작한다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installPlatform, installShareDouble as installFileShareDouble } from "../omikuji-draw/support/result-doubles";

import { DAY0, GRADES, T0 } from "../epic-20261119/support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
  clearAllCookies,
  freshDocument,
  ga4Total,
  installGa4,
  installIntersectionObserver,
  installNavigation,
  installRequestCounters,
  makeWorld,
  norm,
  one,
  pause,
  placeResultDoubles,
  press,
  renderResult,
  resetAnalyticsDoubles,
  resetFakeServers,
  resetWidgetWorld,
  reveal,
  runSteps,
  seed,
  until,
  userParams,
  watchGa4Fetch,
  type Ga4Double,
  type OmikujiTestWorld,
} from "../epic-20261119/support/kit";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

// 이미지 저장은 1초 뒤에 `URL.revokeObjectURL` 을 부른다. jsdom 에는 이 함수가 없어 대역을 걷은 뒤 그 타이머가 돌면 던진다.
// 그래서 파일이 도는 동안 빈 함수를 두고 마지막 타이머가 돈 뒤에 걷는다.
const hadRevoke = Object.getOwnPropertyDescriptor(URL, "revokeObjectURL") !== undefined;

beforeAll(() => {
  if (!hadRevoke) Object.defineProperty(URL, "revokeObjectURL", { configurable: true, writable: true, value: () => undefined });
});

afterAll(async () => {
  await new Promise((resolve) => setTimeout(resolve, 1_100));
  if (!hadRevoke) Reflect.deleteProperty(URL, "revokeObjectURL");
});

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  window.sessionStorage.clear();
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

const E_SAVE = "ux.epic_20261119_i2.02.save_image";
const E_SHARE = "ux.epic_20261119_i2.02.share_button";
const E_COPY = "ux.epic_20261119_i2.02.copy_link";
const E_SAVE_STATUS = "ux.epic_20261119_i2.02.save_status";

/** 이벤트 매개변수 이름과 값의 허용 표다(analytics-spec 1절). */
const SHARE_KEYS = ["grade", "method"];
const METHOD_VALUES = ["image", "link", "native"];
const GRADE = { grade: "sohyung" } as const;

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
type ValueTable = Readonly<Record<string, Readonly<Record<string, readonly string[]>> | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
const VALUES = ANALYTICS_EVENT_PARAM_VALUES as unknown as ValueTable;

/** 머리: 공유 이벤트의 매개변수 이름과 method 값 표가 이 파일의 허용 표와 같다. */
function expectHead(): void {
  expect(PARAMS.omikuji_share, "머리: ANALYTICS_EVENT_PARAMS.omikuji_share").toEqual(SHARE_KEYS);
  expect(PARAMS.omikuji_share_view, "머리: ANALYTICS_EVENT_PARAMS.omikuji_share_view").toEqual(["grade"]);
  expect([...(VALUES.omikuji_share?.method ?? [])].sort(), "머리: omikuji_share.method").toEqual(METHOD_VALUES);
}

/** 모든 omikuji_share 의 사용자 정의 매개변수 키가 정확히 grade·method 이고 값이 허용 값 안이다. */
function expectShareShape(ga4: Ga4Double, label: string): void {
  const shares = ga4.eventsNamed("omikuji_share");
  expect(shares.length, `${label} 견줄 omikuji_share 수`).toBeGreaterThan(0);
  for (const call of shares) {
    const params = userParams(call);
    expect(Object.keys(params).sort(), `${label} omikuji_share 키`).toEqual(SHARE_KEYS);
    expect(GRADES as readonly string[], `${label} omikuji_share grade`).toContain(params.grade);
    expect(METHOD_VALUES, `${label} omikuji_share method`).toContain(params.method);
  }
}

interface Ctx {
  ga4: Ga4Double;
  world: OmikujiTestWorld;
}

/** 경우 하나를 새 문서에서 시작한다. 오늘 1회차 소흉 기록이 든 세계와 동의한 GA4 대역을 놓는다. */
async function openCtx(): Promise<Ctx> {
  cleanup();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  freshDocument();
  clearAllCookies();
  window.sessionStorage.clear();
  const ga4 = installGa4();
  installIntersectionObserver();
  installNavigation();
  const world = makeWorld("memory", T0);
  await seed(world, { grade: "sohyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  return { ga4, world };
}

/** 브라우저 대역을 놓고 결과 화면을 그린다. `extra` 는 대역을 놓은 직후 더 놓을 것이 있을 때 쓴다. */
async function show(ctx: Ctx, options: Parameters<typeof placeResultDoubles>[0] = {}, extra?: () => void) {
  cleanup();
  const doubles = placeResultDoubles(options);
  extra?.();
  const view = await renderResult(ctx.world, TOKEN_A, { day: DAY0, n: 1 });
  return { doubles, view };
}

/** 양성 대조: 같은 문맥에서 저장이 성공하면 omikuji_share 가 1건 잡힌다. 잡은 뒤 기록을 비운다. */
async function positiveControl(ctx: Ctx): Promise<void> {
  const { view } = await show(ctx);
  await press(one(view.container, E_SAVE, "양성 대조 이미지 저장 버튼"));
  await until(() => ctx.ga4.eventsNamed("omikuji_share").length >= 1);
  expect(ctx.ga4.eventsNamed("omikuji_share"), "양성 대조: 저장 성공 뒤 omikuji_share 수").toHaveLength(1);
  cleanup();
  ctx.ga4.probe.calls.length = 0;
}

describe("TC-epic-20261119-i2-005 공유 이벤트", () => {
  it("TC-epic-20261119-i2-005 이미지 저장·링크 복사·기기 공유는 omikuji_share 를 grade 와 method 두 매개변수로 한 번씩 보내고 실패·취소에는 보내지 않는다", async () => {
    expectHead();

    await runSteps([
      [
        "(가) 저장 버튼이 처음 보인다(두 번)",
        async () => {
          const ctx = await openCtx();
          const { view } = await show(ctx);
          const save = one(view.container, E_SAVE, "(가) 이미지 저장 버튼");
          reveal(save, 0.6);
          expect(ctx.ga4.eventsNamed("omikuji_share_view").map(userParams), "(가) 첫 reveal 뒤 omikuji_share_view").toEqual([GRADE]);
          reveal(save, 0.6);
          expect(ctx.ga4.eventsNamed("omikuji_share_view"), "(가) 두 번째 reveal 뒤 누적 omikuji_share_view 수").toHaveLength(1);
        },
      ],
      [
        "(나) 이미지 저장을 마친다",
        async () => {
          const ctx = await openCtx();
          const { doubles, view } = await show(ctx);
          const save = one(view.container, E_SAVE, "(나) 이미지 저장 버튼");
          expect(ctx.ga4.eventsNamed("omikuji_share"), "(나) 저장을 마치기 전 omikuji_share 수").toHaveLength(0);
          await press(save);
          await until(() => doubles.download.clicks.length >= 1 && ctx.ga4.eventsNamed("omikuji_share").length >= 1);
          expect(ctx.ga4.eventsNamed("omikuji_share").map(userParams), "(나) 저장을 마친 뒤 omikuji_share").toEqual([{ ...GRADE, method: "image" }]);
          expectShareShape(ctx.ga4, "(나)");
        },
      ],
      [
        "(다) 링크 복사를 누른다",
        async () => {
          const ctx = await openCtx();
          const { doubles, view } = await show(ctx, { clipboard: "allow" });
          await press(one(view.container, E_COPY, "(다) 링크 복사 버튼"));
          await until(() => ctx.ga4.eventsNamed("omikuji_share").length >= 1);
          expect(doubles.clipboard.writes, "(다) 클립보드 쓰기 수").toHaveLength(1);
          expect(ctx.ga4.eventsNamed("omikuji_share").map(userParams), "(다) 링크 복사 뒤 omikuji_share").toEqual([{ ...GRADE, method: "link" }]);
          expectShareShape(ctx.ga4, "(다)");
        },
      ],
      [
        "(라) 시스템 공유를 마친다",
        async () => {
          const ctx = await openCtx();
          const { doubles, view } = await show(ctx, { share: "resolve" });
          await press(one(view.container, E_SHARE, "(라) 기기 공유 버튼"));
          await until(() => ctx.ga4.eventsNamed("omikuji_share").length >= 1);
          expect(doubles.share.calls, "(라) navigator.share 호출 수").toHaveLength(1);
          expect(ctx.ga4.eventsNamed("omikuji_share").map(userParams), "(라) 기기 공유 뒤 omikuji_share").toEqual([{ ...GRADE, method: "native" }]);
          expectShareShape(ctx.ga4, "(라)");
        },
      ],
      [
        "(마) 시스템 공유를 취소한다",
        async () => {
          const ctx = await openCtx();
          await positiveControl(ctx);
          const { doubles, view } = await show(ctx, { share: "abort" });
          await press(one(view.container, E_SHARE, "(마) 기기 공유 버튼"));
          await pause(120);
          expect(doubles.share.calls, "(마) navigator.share 호출 수").toHaveLength(1);
          expect(ctx.ga4.eventsNamed("omikuji_share"), "(마) 공유 취소 뒤 omikuji_share 수").toHaveLength(0);
        },
      ],
      [
        "(바) 클립보드 쓰기가 거부돼 직접 복사 칸이 열린다",
        async () => {
          const ctx = await openCtx();
          await positiveControl(ctx);
          const { doubles, view } = await show(ctx, { clipboard: "deny" });
          expect(view.container.querySelectorAll("textarea"), "(바) 누르기 전 직접 복사 칸 수").toHaveLength(0);
          await press(one(view.container, E_COPY, "(바) 링크 복사 버튼"));
          await pause(120);
          expect(doubles.clipboard.writes, "(바) 거부된 클립보드에 쓰려 한 횟수").toHaveLength(1);
          expect(view.container.querySelectorAll("textarea"), "(바) 누른 뒤 직접 복사 칸 수").toHaveLength(1);
          expect(ctx.ga4.eventsNamed("omikuji_share"), "(바) 클립보드 거부 뒤 omikuji_share 수").toHaveLength(0);
        },
      ],
      [
        "(사) 저장이 실패한다",
        async () => {
          const ctx = await openCtx();
          await positiveControl(ctx);
          const { doubles, view } = await show(ctx, { toBlobNull: true });
          await press(one(view.container, E_SAVE, "(사) 이미지 저장 버튼"));
          await pause(120);
          expect(doubles.canvas.blobTypes.length, "(사) 저장에서 toBlob 이 불렸다").toBeGreaterThanOrEqual(1);
          expect(ctx.ga4.eventsNamed("omikuji_share"), "(사) 저장 실패 뒤 omikuji_share 수").toHaveLength(0);
          const status = one(view.container, E_SAVE_STATUS, "(사) 저장 상태 문단");
          const message = norm(status.textContent ?? "");
          expect(message.length, "(사) 저장 상태 문단의 글자 수").toBeGreaterThan(0);
          const appearances = norm(document.body.textContent ?? "").split(message).length - 1;
          expect(appearances, "(사) 저장 실패 안내가 화면에 나온 횟수").toBe(1);
          expect(document.querySelectorAll('[role="alert"]'), "(사) role=alert 요소 수").toHaveLength(0);
        },
      ],
      [
        "(아) 파일 공유를 못 받는 기기에서 내려받기로 돌아간다",
        async () => {
          const ctx = await openCtx();
          // 공유 시트는 있지만 파일을 받지 못하는 아이폰이다.
          let sheet: ReturnType<typeof installFileShareDouble> | undefined;
          const { doubles, view } = await show(ctx, {}, () => {
            installPlatform("ios");
            sheet = installFileShareDouble({ canShare: false });
          });
          await press(one(view.container, E_SAVE, "(아) 이미지 저장 버튼"));
          await until(() => doubles.download.clicks.length >= 1 && ctx.ga4.eventsNamed("omikuji_share").length >= 1);
          expect(sheet?.calls, "(아) 공유 시트 호출 수").toHaveLength(0);
          expect([doubles.download.objectUrlBlobs.length, doubles.download.clicks.length], "(아) URL.createObjectURL·앵커 클릭 수").toEqual([1, 1]);
          expect(ctx.ga4.eventsNamed("omikuji_share").map(userParams), "(아) 내려받기로 마친 뒤 omikuji_share").toEqual([{ ...GRADE, method: "image" }]);
          expectShareShape(ctx.ga4, "(아)");
        },
      ],
      [
        "(자) 같은 화면에서 저장을 한 번 더 한다",
        async () => {
          const ctx = await openCtx();
          const { view } = await show(ctx);
          await press(one(view.container, E_SAVE, "(자) 이미지 저장 버튼"));
          await until(() => ctx.ga4.eventsNamed("omikuji_share").length >= 1);
          await press(one(view.container, E_SAVE, "(자) 두 번째 이미지 저장 버튼"));
          await until(() => ctx.ga4.eventsNamed("omikuji_share").length >= 2);
          expect(ctx.ga4.eventsNamed("omikuji_share").map(userParams), "(자) 두 번 저장한 뒤 omikuji_share").toEqual([
            { ...GRADE, method: "image" },
            { ...GRADE, method: "image" },
          ]);
          expectShareShape(ctx.ga4, "(자)");
        },
      ],
      [
        "(차) 동의를 거부한 문맥에서 (가)(나)를 되풀이한다",
        async () => {
          const ctx = await openCtx();
          // 양성 대조: 동의한 문맥에서는 같은 보임이 omikuji_share_view 를 보낸다.
          const control = await show(ctx);
          reveal(one(control.view.container, E_SAVE, "양성 대조 이미지 저장 버튼"), 0.6);
          expect(ctx.ga4.eventsNamed("omikuji_share_view"), "양성 대조: 동의한 문맥의 omikuji_share_view 수").toHaveLength(1);

          cleanup();
          ctx.ga4.restore();
          resetFakeServers();
          freshDocument();
          clearAllCookies();
          installRequestCounters();
          installIntersectionObserver();
          installNavigation();
          const ga4Fetch = watchGa4Fetch();
          const doubles = placeResultDoubles();
          const denied = await renderResult(ctx.world, TOKEN_A, { day: DAY0, n: 1 }, "denied");
          const save = one(denied.container, E_SAVE, "(차) 이미지 저장 버튼");
          reveal(save, 0.6);
          reveal(save, 0.6);
          await press(save);
          await until(() => doubles.download.clicks.length >= 1);
          await pause(60);

          expect(doubles.download.clicks, "(차) 거부 문맥에서도 저장은 끝난다").toHaveLength(1);
          expect(ga4Total() + ga4Fetch.count(), "(차) GA4 요청 합").toBe(0);
        },
      ],
    ]);
  });
});
