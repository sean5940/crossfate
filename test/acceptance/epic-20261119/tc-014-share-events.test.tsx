// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 공유 이벤트 인수 시험이다. TC-epic-20261119-014 를 다룬다(oracle: widget, observes: EVT-epic-20261119-03·04).
 * 이미지 저장·링크 복사·기기 공유가 omikuji_share 를 grade·method 두 매개변수로 한 번씩 보내고
 * 실패·취소·직접 복사에는 보내지 않으며 저장 버튼이 보이면 omikuji_share_view 가 나가는지 본다.
 *
 * 버튼과 저장 상태 문단은 이 에픽의 새 Key 로 찾는다(레지스트리 값을 파일 안 상수로 글자째 둔다).
 * 직접 복사 칸은 레지스트리 밖 요소라 Key 로 찾지 않고 읽기 전용 `textarea` 가 열리는지로 본다.
 * 경우 아홉은 `runSteps` 한 칸씩이고 앞 칸이 실패해도 뒤 칸이 돈다. (가)(나)(자) 는 한 화면에서 이어진다.
 * 요소 찾기는 `one()` 이라 Key 가 없으면 TypeError 가 아니라 단언 실패로 멈춘다. 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installPlatform, installShareDouble as installFileShareDouble } from "../omikuji-draw/support/result-doubles";

import { DAY0, GRADES, T0 } from "./support/constants";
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
  seedPrivateTexts,
  until,
  userParams,
  watchGa4Fetch,
  type Ga4Double,
  type OmikujiTestWorld,
} from "./support/kit";

vi.mock("server-only", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

// 이미지 저장은 1초 뒤에 `URL.revokeObjectURL` 을 부른다. jsdom 에는 이 함수가 없어서 내려받기 대역을 걷은 뒤 그 타이머가 돌면 던진다.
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

/** 결과(02) 화면 레지스트리 값이다. */
const E_SAVE = "ux.epic_20261119.02.save_image";
const E_SHARE = "ux.epic_20261119.02.share_button";
const E_COPY = "ux.epic_20261119.02.copy_link";
const E_SAVE_STATUS = "ux.epic_20261119.02.save_status";

const SOHYUNG = { grade: "sohyung" } as const;
const METHOD_VALUES = ["image", "link", "native"];

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
type ValueTable = Readonly<Record<string, Readonly<Record<string, readonly string[]>> | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
const VALUES = ANALYTICS_EVENT_PARAM_VALUES as unknown as ValueTable;

/** 머리: 공유 이벤트 매개변수 이름과 method 값 표가 계획 값과 같다. */
function expectHead(): void {
  expect(PARAMS.omikuji_share, "머리: ANALYTICS_EVENT_PARAMS.omikuji_share").toEqual(["grade", "method"]);
  expect(PARAMS.omikuji_share_view, "머리: ANALYTICS_EVENT_PARAMS.omikuji_share_view").toEqual(["grade"]);
  expect([...(VALUES.omikuji_share?.method ?? [])].sort(), "머리: omikuji_share.method").toEqual(METHOD_VALUES);
}

/** 모든 omikuji_share 의 사용자 정의 매개변수 키가 정확히 grade·method 이고 값이 허용 값 안이다. */
function expectShareShape(ga4: Ga4Double, label: string): void {
  const shares = ga4.eventsNamed("omikuji_share");
  expect(shares.length, `${label} 견줄 omikuji_share 수`).toBeGreaterThan(0);
  for (const call of shares) {
    const params = userParams(call);
    expect(Object.keys(params).sort(), `${label} omikuji_share 키`).toEqual(["grade", "method"]);
    expect(GRADES as readonly string[], `${label} omikuji_share grade`).toContain(params.grade);
    expect(METHOD_VALUES, `${label} omikuji_share method`).toContain(params.method);
  }
}

/** 동의 거부 문맥으로 바꾼다. 동의한 대역을 걷고 새 문서처럼 비운 뒤 요청 세기 대역을 놓는다. 가짜 서버도 걷어 `fetch` 를 되돌린다. */
function swapToDeniedDocument(ga4: Ga4Double): void {
  cleanup();
  ga4.restore();
  resetFakeServers();
  freshDocument();
  clearAllCookies();
  installRequestCounters();
}

/** 결과 화면 문맥이다: 화면 진입 관찰자·이동 기록. */
function openResultContext(): void {
  installIntersectionObserver();
  installNavigation();
}

/** 소흉 기록 하나를 오늘 1회차로 둔 세계다. */
async function sohyungWorld(): Promise<OmikujiTestWorld> {
  const world = makeWorld("memory", T0);
  await seed(world, { grade: "sohyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  return world;
}

/** 화면 전체 글에서 `needle` 이 나온 횟수다. */
function textCount(needle: string): number {
  return norm(document.body.textContent ?? "").split(needle).length - 1;
}

describe("TC-epic-20261119-014 공유 이벤트", () => {
  it("TC-epic-20261119-014 이미지 저장·링크 복사·기기 공유는 omikuji_share 를 grade 와 method 두 매개변수로 한 번씩 보내고 실패·취소에는 보내지 않으며 저장·공유 버튼이 보이면 omikuji_share_view 가 나간다", async () => {
    expectHead();
    const ga4 = installGa4();
    openResultContext();
    const world = await sohyungWorld();

    /** 새 렌더에서 시작한다. 앞 경우의 화면과 기록을 비우고 대역을 새로 놓는다. */
    async function freshView(options: Parameters<typeof placeResultDoubles>[0] = {}) {
      cleanup();
      ga4.probe.calls.length = 0;
      const doubles = placeResultDoubles(options);
      const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
      return { doubles, view };
    }

    let shared: Awaited<ReturnType<typeof freshView>> | null = null;

    await runSteps([
      [
        "(가) 저장 버튼이 처음 보인다",
        async () => {
          shared = await freshView();
          const save = one(shared.view.container, E_SAVE, "(가) 저장 버튼");
          reveal(save, 0.6);
          expect(ga4.eventsNamed("omikuji_share_view").map(userParams), "(가) 첫 reveal 뒤 omikuji_share_view").toEqual([SOHYUNG]);
          reveal(save, 0.6);
          expect(ga4.eventsNamed("omikuji_share_view"), "(가) 두 번째 reveal 뒤 누적 omikuji_share_view 수").toHaveLength(1);
        },
      ],
      [
        "(나) 이미지 저장을 마친다",
        async () => {
          expect(shared, "(나) (가) 의 화면").not.toBeNull();
          const { view, doubles } = shared as NonNullable<typeof shared>;
          expect(ga4.eventsNamed("omikuji_share"), "(나) 저장을 마치기 전 omikuji_share 수").toHaveLength(0);
          await press(one(view.container, E_SAVE, "(나) 저장 버튼"));
          await until(() => doubles.download.clicks.length >= 1 && ga4.eventsNamed("omikuji_share").length >= 1);
          expect(ga4.eventsNamed("omikuji_share").map(userParams), "(나) 저장을 마친 뒤 omikuji_share").toEqual([{ ...SOHYUNG, method: "image" }]);
          expectShareShape(ga4, "(나)");
        },
      ],
      [
        "(자) 같은 화면에서 한 번 더 저장한다",
        async () => {
          expect(shared, "(자) (가) 의 화면").not.toBeNull();
          const { view } = shared as NonNullable<typeof shared>;
          await press(one(view.container, E_SAVE, "(자) 저장 버튼"));
          await until(() => ga4.eventsNamed("omikuji_share").length >= 2);
          expect(ga4.eventsNamed("omikuji_share").map(userParams), "(자) 두 번 저장한 뒤 omikuji_share").toEqual([
            { ...SOHYUNG, method: "image" },
            { ...SOHYUNG, method: "image" },
          ]);
          expectShareShape(ga4, "(자)");
        },
      ],
      [
        "(다) 링크 복사",
        async () => {
          const { doubles, view } = await freshView({ clipboard: "allow" });
          await press(one(view.container, E_COPY, "(다) 링크 복사 버튼"));
          await until(() => ga4.eventsNamed("omikuji_share").length >= 1);
          expect(doubles.clipboard.writes, "(다) 클립보드 쓰기 수").toHaveLength(1);
          expect(ga4.eventsNamed("omikuji_share").map(userParams), "(다) 링크 복사 뒤 omikuji_share").toEqual([{ ...SOHYUNG, method: "link" }]);
          expectShareShape(ga4, "(다)");
        },
      ],
      [
        "(라) 시스템 공유",
        async () => {
          const { doubles, view } = await freshView({ share: "resolve" });
          await press(one(view.container, E_SHARE, "(라) 공유 버튼"));
          await until(() => ga4.eventsNamed("omikuji_share").length >= 1);
          expect(doubles.share.calls, "(라) navigator.share 호출 수").toHaveLength(1);
          expect(ga4.eventsNamed("omikuji_share").map(userParams), "(라) 기기 공유 뒤 omikuji_share").toEqual([{ ...SOHYUNG, method: "native" }]);
          expectShareShape(ga4, "(라)");
        },
      ],
      [
        "(마) 공유 시트를 닫는다",
        async () => {
          const { doubles, view } = await freshView({ share: "abort" });
          await press(one(view.container, E_SHARE, "(마) 공유 버튼"));
          await pause(120);
          expect(doubles.share.calls, "(마) navigator.share 호출 수").toHaveLength(1);
          expect(ga4.eventsNamed("omikuji_share"), "(마) 공유 취소 뒤 omikuji_share 수").toHaveLength(0);
        },
      ],
      [
        "(바) 클립보드 쓰기가 거부된다",
        async () => {
          const { doubles, view } = await freshView({ clipboard: "deny" });
          expect(view.container.querySelectorAll("textarea"), "(바) 누르기 전 직접 복사 칸 수").toHaveLength(0);
          await press(one(view.container, E_COPY, "(바) 링크 복사 버튼"));
          await pause(120);
          expect(doubles.clipboard.writes, "(바) 거부된 클립보드에 쓰려 한 횟수").toHaveLength(1);
          const fields = view.container.querySelectorAll("textarea");
          expect(fields, "(바) 직접 복사 칸 수").toHaveLength(1);
          expect((fields[0] as HTMLTextAreaElement | undefined)?.readOnly, "(바) 직접 복사 칸 읽기 전용").toBe(true);
          expect(ga4.eventsNamed("omikuji_share"), "(바) 클립보드 거부 뒤 omikuji_share 수").toHaveLength(0);
        },
      ],
      [
        "(사) 저장 실패",
        async () => {
          const { doubles, view } = await freshView({ toBlobNull: true });
          await press(one(view.container, E_SAVE, "(사) 저장 버튼"));
          await pause(120);
          expect(doubles.canvas.blobTypes.length, "(사) 저장에서 toBlob 이 불렸다").toBeGreaterThanOrEqual(1);
          expect(ga4.eventsNamed("omikuji_share"), "(사) 저장 실패 뒤 omikuji_share 수").toHaveLength(0);
          const status = one(view.container, E_SAVE_STATUS, "(사) 저장 상태 문단");
          const message = norm(status.textContent ?? "");
          expect(message, "(사) 저장 상태 문단의 실패 안내 글").not.toBe("");
          expect(textCount(message), "(사) 화면 전체에서 실패 안내가 나온 횟수").toBe(1);
          expect(document.querySelectorAll('[role="alert"]'), "(사) role=alert 요소 수").toHaveLength(0);
        },
      ],
      [
        "(아) 공유 시트가 파일을 못 받는 기기에서 저장",
        async () => {
          cleanup();
          ga4.probe.calls.length = 0;
          const doubles = placeResultDoubles();
          installPlatform("ios");
          const sheet = installFileShareDouble({ canShare: false });
          const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
          await press(one(view.container, E_SAVE, "(아) 저장 버튼"));
          await until(() => doubles.download.clicks.length >= 1 && ga4.eventsNamed("omikuji_share").length >= 1);
          expect(sheet.calls, "(아) 공유 시트 호출 수").toHaveLength(0);
          expect([doubles.download.objectUrlBlobs.length, doubles.download.clicks.length], "(아) URL.createObjectURL·앵커 클릭 수").toEqual([1, 1]);
          expect(ga4.eventsNamed("omikuji_share").map(userParams), "(아) 내려받기로 마친 뒤 omikuji_share").toEqual([{ ...SOHYUNG, method: "image" }]);
          expectShareShape(ga4, "(아)");
        },
      ],
      [
        "(차) 동의 거부 문맥",
        async () => {
          // 양성 대조: 동의한 문맥에서는 같은 보임이 omikuji_share_view 를 보낸다.
          const control = await freshView();
          reveal(one(control.view.container, E_SAVE, "양성 대조 저장 버튼"), 0.6);
          expect(ga4.eventsNamed("omikuji_share_view"), "양성 대조: 동의한 문맥의 omikuji_share_view 수").toHaveLength(1);

          swapToDeniedDocument(ga4);
          openResultContext();
          const doubles = placeResultDoubles();
          const ga4Fetch = watchGa4Fetch();
          const denied = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, "denied");
          const save = one(denied.container, E_SAVE, "(차) 저장 버튼");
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
