// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 뽑기 이벤트 인수 테스트(TC-omikuji-draw-010).
 * 동의한 브라우저에서 새로 발급된 뽑기의 결과가 처음 그려질 때만 omikuji_draw 가 정한 매개변수로 1건 나가는지 본다.
 *
 * 흐름은 가짜 서버가 받는 뽑기 요청(패널) → `router.replace` 가 알려 준 경로 → 그 경로의 날짜·회차와 단지 토큰으로 결과 화면 렌더다.
 * `renderResult` 는 렌더 앞에서 `sessionStorage` 를 비워 패널이 적어 둔 새 발급 표시까지 지우므로 이 파일은 쓰지 않고
 * 같은 순서(결과 보기 → `OmikujiResult`)를 `renderDrawn` 으로 `sessionStorage` 를 그대로 둔 채 그린다.
 * 동의 전·거부 문맥은 대역 없이 실제 동의 제공자(`renderWithConsent`)로 돌리고 GA4 요청은 (ㄱ)(ㄴ)(ㄷ) 합으로 센다.
 * 머리의 `ANALYTICS_EVENT_PARAMS.omikuji_draw` 는 그 칸을 채우는 task 가 따로 있어 스텁 위에서는 거기서 먼저 실패한다.
 */

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FRESH_DRAW_KEY } from "@/components/omikuji/draw-client";
import { HOLD_DURATION_MS, SHAKE_NOISE_FLOOR, SHAKE_TARGET } from "@/components/omikuji/gauge";
import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import { trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";
import { remainingFor } from "@/server/omikuji/draw-store";
import type { DrawRecord } from "@/server/omikuji/draw-store";
import type { OmikujiDrawIndex } from "@/server/omikuji/grades";
import { createMemoryDrawStore, type MemoryDrawStore } from "@/server/omikuji/memory-draw-store";
import { createSeededRandom } from "@/server/omikuji/random";

import {
  clearAllCookies,
  freshDocument,
  ga4Total,
  installRequestCounters,
  resetAnalyticsDoubles,
  viewEventCount,
} from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { epicKey } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import {
  BIRTH_KO,
  DAY0,
  K,
  PROD_ORIGIN,
  SHAKE_STEP,
  T0,
  needSamples,
} from "../../../integration_test/acceptance/omikuji-draw/support/constants";
import { clockAt, describeError, found } from "../../../integration_test/acceptance/omikuji-draw/support/helpers";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installIntersectionObserver, installMotion, sendMotion, shakeEvents } from "./support/browser-doubles";
import { fakeDrawServer, type FakeDrawServer } from "./support/fake-server";
import { createEventLog, installNavigation, type NavigationHandle } from "./support/router";
import {
  allByKey,
  flushMount,
  installGa4,
  pressHold,
  renderPanel,
  renderWithConsent,
  resetOmikujiWorld,
  useHoldClock,
  userParams,
  type ConsentContext,
  type Ga4Double,
} from "./support/render";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/router")).navigationModule,
}));
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/render")).nextFontGoogleModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(() => {
  window.sessionStorage.clear();
  installResizeObserverStub();
});

afterEach(() => {
  resetOmikujiWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
});

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
// 인수 경로는 tsconfig 밖이라 아직 없는 이벤트 이름도 이 꼴로 부른다.
const send = trackEvent as unknown as (name: string, params: Record<string, unknown>) => void;

const TITLE = "TC-omikuji-draw-010 동의한 브라우저에서 새로 발급된 뽑기의 결과가 처음 그려질 때만 omikuji_draw 가 정한 매개변수로 1건 나간다";
/** 흔들기 진폭이다. 표본 하나가 게이지에 10.4321 을 쌓는다. */
const AMP = SHAKE_NOISE_FLOOR + SHAKE_STEP;
const NEED = needSamples(SHAKE_TARGET);
const GA4_HOSTS = ["googletagmanager.com", "google-analytics.com", "analytics.google.com"];

interface World {
  store: MemoryDrawStore;
  server: FakeDrawServer;
  nav: NavigationHandle;
  /** 동의 문맥이면 GA4 대역이고 거부 문맥이면 null 이다. */
  ga4: Ga4Double | null;
}

interface Drawn {
  kstDay: string;
  drawIndex: OmikujiDrawIndex;
}

function isGa4Url(input: unknown): boolean {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : typeof input === "object" && input !== null && "url" in input ? String((input as { url: unknown }).url) : "";
  return GA4_HOSTS.some((host) => url.includes(host));
}

/**
 * 센서 문맥(안드로이드)·이동 기록·진입 관찰자·가짜 서버를 놓는다. 가짜 서버의 난수 시드는 5 다.
 * 거부 문맥(`granted` 거짓)은 GA4 주소로 가는 `fetch` 를 (ㄷ) 대역이 세도록 가짜 서버 앞에서 갈라 준다.
 */
function setupWorld(options: { granted: boolean }): World {
  window.sessionStorage.clear();
  const log = createEventLog();
  const nav = installNavigation(log);
  const ga4 = options.granted ? installGa4(log) : null;
  installMotion("available-android");
  installIntersectionObserver();
  if (!options.granted) installRequestCounters();
  const counted = globalThis.fetch;
  const store = createMemoryDrawStore();
  const server = fakeDrawServer({ store, clock: clockAt(T0), random: createSeededRandom(5) });
  const drawFetch = globalThis.fetch;
  if (!options.granted) {
    globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => (isGa4Url(input) ? counted(input, init) : drawFetch(input, init))) as typeof fetch;
  }
  return { store, server, nav, ga4 };
}

interface DrawOptions {
  consent?: ConsentContext;
  /** 패널을 그린 직후 뽑기 전에 할 일이다. 첫 방문 배너에서 거부를 고를 때 쓴다. */
  afterRender?: () => Promise<void>;
}

/** 패널에서 흔들기(`shake`)나 누르고 있기(`hold`)로 게이지를 채우고 `router.replace` 가 알려 준 결과 경로의 날짜·회차를 낸다. */
async function drawOnce(world: World, how: "shake" | "hold", options: DrawOptions = {}): Promise<Drawn> {
  const remaining = await remainingFor(world.store, world.server.token(), DAY0);
  const before = world.nav.replaced().length;
  const panel = await renderPanel({ remaining, ...(options.consent === undefined ? {} : { consent: options.consent }) });
  await options.afterRender?.();

  if (how === "shake") {
    const start = found(allByKey(panel.container, K.shakeStart)[0], "01.shake_start");
    await act(async () => {
      fireEvent.click(start);
    });
    await flushMount();
    sendMotion(shakeEvents(AMP, NEED + 1));
  } else {
    useHoldClock();
    const hold = found(allByKey(panel.container, K.holdButton)[0], "01.hold_button");
    pressHold(hold, HOLD_DURATION_MS * 2);
  }

  await act(async () => {
    await vi.waitFor(() => expect(world.nav.replaced(), "발급 응답 뒤 router.replace 호출 수").toHaveLength(before + 1), { timeout: 5000, interval: 10 });
  });
  vi.useRealTimers();

  const path = world.nav.replaced()[before] ?? "";
  const matched = /^\/omikuji\/result\/(\d{4}-\d{2}-\d{2})\/([123])$/.exec(path);
  expect(matched, `router.replace 인자 ${path}`).not.toBeNull();
  return { kstDay: matched?.[1] ?? "", drawIndex: Number(matched?.[2]) as OmikujiDrawIndex };
}

/** 결과 화면을 그린다. `renderResult` 와 달리 `sessionStorage` 를 비우지 않는다. 새로고침은 같은 값으로 다시 부르면 된다. */
async function renderDrawn(world: World, drawn: Drawn, options: { consent?: ConsentContext; strict?: boolean } = {}) {
  const { loadResultView } = await import("@/server/omikuji/result-view");
  const { omikujiShareUrl } = await import("@/server/omikuji/paths");
  const { OmikujiResult } = await import("@/components/omikuji/OmikujiResult");

  const view = await loadResultView(world.server.token(), drawn.kstDay, drawn.drawIndex, { store: world.store, clock: clockAt(T0) });
  expect(view, `loadResultView(${drawn.kstDay}, ${drawn.drawIndex}) 결과`).not.toBeNull();
  const element = React.createElement(OmikujiResult, {
    view: view as NonNullable<typeof view>,
    shareUrl: omikujiShareUrl(PROD_ORIGIN),
    sajuHref: BIRTH_KO,
  });
  const tree = options.strict === true ? React.createElement(React.StrictMode, null, element) : element;
  return options.consent === undefined ? render(tree) : renderWithConsent(tree, { locale: "ko", initialConsent: options.consent.initial });
}

async function rowAt(world: World, drawIndex: number): Promise<DrawRecord | undefined> {
  return (await world.store.listDrawRows()).find((row) => row.drawIndex === drawIndex);
}

/** 단지 토큰·뽑기 ID·글·센서 값처럼 매개변수에 실리면 안 되는 글이다. */
async function leakProbes(world: World): Promise<string[]> {
  const probes = [world.server.token() ?? "", String(AMP), "77.777"];
  for (const row of await world.store.listDrawRows()) {
    probes.push(row.drawId);
    const verse = OMIKUJI_VERSES_KO[row.grade].find((candidate) => candidate.no === row.verseNo);
    if (verse !== undefined) probes.push(verse.chojang, verse.jungjang, verse.jongjang, verse.reading, verse.todo);
  }
  return probes.filter((probe) => probe !== "");
}

/** 거짓 통과를 막으려고 동의한 문맥에서 맞는 값을 한 번 불러 1건이 잡히는지 본다. 본 뒤 대역을 걷는다. */
function grantedControl(): { count: number; thrown: string[] } {
  const probe = installGa4();
  const thrown: string[] = [];
  try {
    send("omikuji_draw", { grade: "botong", draw_index: "1", input: "alt", visit: "first" });
  } catch (error) {
    thrown.push(describeError(error));
  }
  const count = probe.eventsNamed("omikuji_draw").length;
  probe.restore();
  return { count, thrown };
}

function expectControl(): void {
  const { count, thrown } = grantedControl();
  expect(thrown, "대역 확인: 맞는 omikuji_draw 를 부르다 던진 오류").toEqual([]);
  expect(count, "대역 확인: 동의한 문맥에서 맞는 omikuji_draw 를 한 번 부른 뒤 1건이 잡힌 수").toBe(1);
}

describe("뽑기 이벤트", () => {
  it(`${TITLE} (동의한 문맥에서 첫 뽑기·새로고침·두 번째·세 번째)`, async () => {
    expect(FRESH_DRAW_KEY, "머리: FRESH_DRAW_KEY").toBe("omikuji:fresh");
    expect(PARAMS.omikuji_draw, "머리: ANALYTICS_EVENT_PARAMS.omikuji_draw").toEqual(["grade", "draw_index", "input", "visit"]);
    expectControl();

    const world = setupWorld({ granted: true });
    const ga4 = found(world.ga4, "GA4 대역");
    const drawEvents = () => ga4.eventsNamed("omikuji_draw");

    // (가) 흔들기로 첫 뽑기를 받는다. 패널 단계에서는 이벤트가 없다.
    const first = await drawOnce(world, "shake");
    expect(drawEvents(), "(가) 패널 단계 omikuji_draw 수").toHaveLength(0);
    cleanup();
    await renderDrawn(world, first);
    const row1 = await rowAt(world, 1);
    expect(drawEvents(), "(가) 결과 첫 렌더 뒤 omikuji_draw 수").toHaveLength(1);
    expect(userParams(drawEvents()[0]), "(가) omikuji_draw 매개변수").toEqual({ grade: row1?.grade, draw_index: "1", input: "shake", visit: "first" });
    cleanup();
    await renderDrawn(world, first);
    expect(drawEvents(), "(가) 새로고침 뒤 omikuji_draw 수").toHaveLength(1);
    cleanup();

    // (나) 누르고 있기로 두 번째 뽑기를 받는다.
    const second = await drawOnce(world, "hold");
    expect(drawEvents(), "(나) 패널 단계에서 omikuji_draw 수").toHaveLength(1);
    cleanup();
    await renderDrawn(world, second);
    const row2 = await rowAt(world, 2);
    expect(drawEvents(), "(나) 결과 첫 렌더 뒤 omikuji_draw 수").toHaveLength(2);
    expect(userParams(drawEvents()[1]), "(나) omikuji_draw 매개변수").toEqual({ grade: row2?.grade, draw_index: "2", input: "alt", visit: "repeat" });
    cleanup();

    // (다) 세 번째 뽑기를 흔들기로 받고 StrictMode 로 감싸 그린다.
    const third = await drawOnce(world, "shake");
    cleanup();
    await renderDrawn(world, third, { strict: true });
    expect(drawEvents(), "(다) StrictMode 렌더 뒤 omikuji_draw 수").toHaveLength(3);
    const row3 = await rowAt(world, 3);
    expect(userParams(drawEvents()[2]), "(다) omikuji_draw 매개변수").toEqual({ grade: row3?.grade, draw_index: "3", input: "shake", visit: "repeat" });

    // 매개변수 값에 토큰·뽑기 ID·글·센서 값이 없다.
    const probes = await leakProbes(world);
    const leaked: string[] = [];
    for (const event of drawEvents()) {
      for (const [key, value] of Object.entries(userParams(event))) {
        for (const probe of probes) {
          if (String(value) === probe || String(value).includes(probe)) leaked.push(`${key}=${String(value)} 에 ${probe.slice(0, 12)}`);
        }
      }
    }
    expect(leaked, "omikuji_draw 매개변수 값에 담긴 비공개 글").toEqual([]);
  });

  it(`${TITLE} (동의를 거부한 문맥)`, async () => {
    expect(FRESH_DRAW_KEY, "머리: FRESH_DRAW_KEY").toBe("omikuji:fresh");
    expectControl();
    freshDocument();
    clearAllCookies();

    const world = setupWorld({ granted: false });
    const consent: ConsentContext = { initial: "denied" };
    const first = await drawOnce(world, "shake", { consent });
    cleanup();
    await renderDrawn(world, first, { consent });
    cleanup();
    await renderDrawn(world, first, { consent });

    expect(await world.store.listDrawRows(), "발급된 행 수").toHaveLength(1);
    expect(ga4Total(), "GA4 요청 합").toBe(0);
    expect(viewEventCount("omikuji_draw"), "dataLayer 의 omikuji_draw 항목 수").toBe(0);
  });

  it(`${TITLE} (저장된 선택이 없는 첫 방문에서 거부)`, async () => {
    expect(FRESH_DRAW_KEY, "머리: FRESH_DRAW_KEY").toBe("omikuji:fresh");
    expectControl();
    freshDocument();
    clearAllCookies();

    const world = setupWorld({ granted: false });
    const firstVisit: ConsentContext = { initial: null };
    const first = await drawOnce(world, "shake", {
      consent: firstVisit,
      afterRender: async () => {
        const reject = allByKey(document, epicKey("05.reject_button"));
        expect(reject, "거부 단추 수").toHaveLength(1);
        await act(async () => {
          fireEvent.click(found(reject[0], "거부 단추"));
        });
        await flushMount();
      },
    });
    cleanup();
    // 거부한 선택은 저장돼 다음 화면에서는 거부 상태로 읽힌다.
    await renderDrawn(world, first, { consent: { initial: "denied" } });

    expect(await world.store.listDrawRows(), "발급된 행 수").toHaveLength(1);
    expect(ga4Total(), "GA4 요청 합").toBe(0);
    expect(viewEventCount("omikuji_draw"), "dataLayer 의 omikuji_draw 항목 수").toBe(0);
  });
});
