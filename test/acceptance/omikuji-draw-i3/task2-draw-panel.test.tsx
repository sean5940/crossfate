// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 뽑기 패널 인수 시험이다. TC-omikuji-draw-i3-002·009 를 다룬다(oracle: widget).
 * 002 는 기다리는 동안 단계 이름이 없고 연결이 끊기거나 서버가 실패하면 횟수가 그대로이며 「다시 시도」 가 같은 요청 키로 1건만 나가는지 본다.
 * 009 는 흔들기·대체 조작·재시도로 받은 결과가 처음 그려질 때만 omikuji_draw 가 정한 매개변수로 1건 나가고
 * 새로고침과 동의 전에는 0건인지 본다.
 *
 * 머리 단언은 TASK-0a 가 채운 값(`OMIKUJI_DRAW_COPY_KO` 의 기다림·실패·다시 시도 문구와 `ANALYTICS_EVENT_PARAMS.omikuji_draw`)만 견준다.
 * 기다림·실패·다시 시도는 이 에픽 Key(`ux.omikuji_draw_i3.01.*`)로 찾고 그 밖 뽑기 화면 Key 는 첫 증분 값(`ux.omikuji_draw.01.*`)으로 찾는다.
 * 결과 화면은 `resolveOmikujiResultPage` 가 `found` 를 낸 뒤에만 그린다. 아직 채워지지 않은 진입점은 `renderResult` 가 단언 실패로 멈춘다.
 * 이벤트를 안 보내는 쪽(부정 단언)은 같은 `it` 안에서 동의한 문맥이 같은 조작으로 1건을 보내는 것을 먼저 본다.
 * 동의 거부 문맥은 대역 없이 실제 동의 제공자로 돌리고 GA4 요청은 (ㄱ)(ㄴ)(ㄷ) 합으로 센다.
 * 저장소는 `db: 'memory'` 만 쓴다. 누르고 있기는 가짜 타이머를 `HOLD_ADVANCE_MS` 만큼 앞당겨 채운다.
 */

import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_DRAW_COPY_KO } from "@/components/omikuji/copy";
import { SHAKE_NOISE_FLOOR, SHAKE_TARGET } from "@/components/omikuji/gauge";
import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";
import type { MemoryDrawStore } from "@/server/omikuji/memory-draw-store";
import { slipIdentifiers, slipsOf } from "@/test-support/draw-slips";
import { createSeededRandom } from "@/test-support/seeded-random";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { clearAllCookies, freshDocument, ga4Total, installRequestCounters, resetAnalyticsDoubles, viewEventCount } from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { BIRTH_TEXT, DAY0, GRADES, GRADE_NAMES, SHARE_ID_RE, WISH_TEXT, i2Key, key, legacyKey, oldKey, resultPathOf } from "./support/constants";
import { fakeServer, resetFakeServers, type FakeServer } from "./support/fake-server";
import { installGa4, userParams, type Ga4Double } from "./support/ga4";
import { allByKey, norm, textOf } from "./support/helpers";
import {
  advance,
  flushMount,
  installIntersectionObserver,
  installMotion,
  installNavigation,
  pressHold,
  replaceSpy,
  resetWidgetWorld,
  sendMotion,
  seedPrivateTexts,
  shakeEvents,
  useFakeClock,
  watchGa4Fetch,
} from "./support/browser";
import { pause, renderPanel, renderResult, resultTargetOf, until, type ResultTarget } from "./support/ui";
import { makeWorld, type OmikujiTestWorld } from "./support/world";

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

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

beforeEach(() => {
  window.sessionStorage.clear();
  seedPrivateTexts();
  installResizeObserverStub();
});

afterEach(() => {
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
});

const HOLD = key("01.hold_draw");

/** `key` 요소 하나를 낸다. 없으면 단언 실패로 멈춘다. */
function one(root: ParentNode, elementKey: string, label: string): Element {
  const list = allByKey(root, elementKey);
  expect(list, `${label} 개수`).toHaveLength(1);
  return list[0] as Element;
}

function holdButtonOf(container: HTMLElement, label: string): Element {
  const button = allByKey(container, HOLD)[0] ?? null;
  expect(button, `${label} 누를 old01.hold_button`).not.toBeNull();
  return button as Element;
}

// ---- TC-omikuji-draw-i3-002 ----

const T002 = "TC-omikuji-draw-i3-002 기다리는 동안 단계 이름이 없고 연결이 끊기거나 서버가 실패하면 횟수가 그대로이며 「다시 시도」 는 같은 요청 키로 1건 보낸다";

const WAITING = "뽑기를 받는 중이에요";
const FAIL_OFFLINE = "인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요.";
const FAIL_SERVER = "뽑기를 받지 못했어요. 남은 횟수는 그대로예요.";
const RETRY = "다시 시도";

/** 머리: 기다림·실패·다시 시도 문구가 구현의 같은 칸과 글자째 같다. */
function expectHead002(): void {
  expect(OMIKUJI_DRAW_COPY_KO.waiting, "머리: waiting 문구").toBe(WAITING);
  expect(OMIKUJI_DRAW_COPY_KO.failOffline, "머리: failOffline 문구").toBe(FAIL_OFFLINE);
  expect(OMIKUJI_DRAW_COPY_KO.failServer, "머리: failServer 문구").toBe(FAIL_SERVER);
  expect(OMIKUJI_DRAW_COPY_KO.retry, "머리: retry 문구").toBe(RETRY);
}

/** 누르고 있기를 쓰는 문맥이다: 이동 기록·센서 없음·가짜 타이머. 패널을 그리기 전에 부른다. */
function openContext(): void {
  installNavigation();
  installMotion("none");
  useFakeClock();
}

/** 새 세계·새 쿠키 단지의 가짜 서버를 놓고 `remaining={3}` 패널을 그린 뒤 마운트 효과를 기다린다. */
async function startPanel(seedValue: number): Promise<{ world: OmikujiTestWorld; server: FakeServer; container: HTMLElement }> {
  const world = makeWorld("memory");
  const server = fakeServer({ world, random: createSeededRandom(seedValue) });
  const view = await renderPanel({ remaining: 3, lastResultPath: null });
  await flushMount();
  return { world, server, container: view.container };
}

/** 새 쪽지(문구 2판) 등급의 한국어 이름이다(테스트 안 독립 상수). 한 글자인 「길」·「평」·「흉」 은 다른 낱말에 우연히 들어갈 수 있어 뺐다. */
const SLIP_GRADE_NAMES = ["대길", "중길", "소길", "길흉상반", "선흉후길", "소흉", "대흉"] as const;

/** 뽑기 화면에 늘 있는 소개 문구다(테스트 안 독립 상수). 등급 범위를 말하느라 등급 이름이 들어 있어 단계 이름을 찾기 전에 뺀다. */
const DRAW_INTRO =
  "하루 세 번, 산통을 흔들어 대길부터 대흉까지 열 등급 가운데 하나를 뽑아요. 결과는 등급 그림과 시조 한 수, 소망부터 건강까지 열 항목 풀이로 보여 드려요.";

/** 저장소에 남은 기록 수다(옛 행과 새 쪽지의 합). 전부 지운 수로 세므로 아직 발급 전이라 0 이어야 할 때만 부른다. */
function issuedCount(world: OmikujiTestWorld): Promise<number> {
  return world.store.purgeIssuedBefore(new Date("2100-01-01T00:00:00.000Z"));
}

/** 요청 본문의 `requestKey` 다. 요청이 없으면 undefined 다. */
function requestKeyOf(server: FakeServer, index: number): unknown {
  const text = server.requests[index]?.bodyText;
  return text === undefined ? undefined : (JSON.parse(text) as Record<string, unknown>).requestKey;
}

/** 옛 앞 증분 Key 와 첫 증분 Key 의 기다림·실패·다시 시도 요소가 화면에 없다. */
function expectNoOldFailKeys(container: HTMLElement, label: string): void {
  for (const element of ["01.waiting_message", "01.fail_message", "01.retry_button"]) {
    expect(allByKey(container, i2Key(element)), `${label} 옛 i2 Key ${i2Key(element)} 개수`).toHaveLength(0);
    expect(allByKey(container, legacyKey(element)), `${label} 첫 증분 Key ${legacyKey(element)} 개수`).toHaveLength(0);
  }
}

/** 실패 화면을 본 뒤 「다시 시도」 를 한 번 눌러 같은 요청 키로 1건 더 나가고 발급되는지 본다. 가짜 서버는 정상 모드여야 한다. */
async function retryOnce(container: HTMLElement, server: FakeServer, world: OmikujiTestWorld, label: string): Promise<void> {
  // 가짜 타이머 아래라 타이머로 거는 자동 재전송은 시간을 앞당겨야 드러난다. 30초가 지나도 요청이 1건이어야 한다.
  advance(30_000);
  await pause(30);
  expect(server.requests, `${label} 다시 시도 전까지 나간 요청 수`).toHaveLength(1);
  const failedKey = requestKeyOf(server, 0);
  const retry = one(container, key("01.retry_button"), `${label} 누를 01.retry_button`);
  fireEvent.click(retry);
  await until(() => server.requests.length >= 2 && replaceSpy.mock.calls.length >= 1);
  await pause(30);
  expect(server.requests, `${label} 다시 시도 뒤 나간 요청 수`).toHaveLength(2);
  expect(requestKeyOf(server, 1), `${label} 다시 보낸 요청의 requestKey 가 실패한 요청과 같다`).toBe(failedKey);
  expect(await world.store.listTokenDraws(String(server.token())), `${label} 다시 시도 뒤 기록`).toHaveLength(1);
  expect(replaceSpy.mock.calls, `${label} 다시 시도 뒤 replace 호출 수`).toHaveLength(1);
}

describe("TC-omikuji-draw-i3-002 기다림과 실패와 다시 시도", () => {
  it(`${T002} (응답 대기)`, async () => {
    expectHead002();
    openContext();
    const { server, container } = await startPanel(2);
    server.net = "hold";

    pressHold(holdButtonOf(container, "(가)"), HOLD_ADVANCE_MS);
    await until(() => server.pending() === 1);

    const waiting = allByKey(container, key("01.waiting_message"));
    expect(waiting, "(가) 응답 전 01.waiting_message 개수").toHaveLength(1);
    expect(textOf(waiting[0]), "(가) 01.waiting_message 글").toBe(WAITING);
    expect(waiting[0]?.getAttribute("role"), "(가) 01.waiting_message 의 role").toBe("status");
    const pieces = norm(container.textContent ?? "").split(DRAW_INTRO);
    expect(pieces, "(가) 뽑기 소개는 한 번만 나온다").toHaveLength(2);
    const screen = pieces.join(" ");
    for (const grade of GRADES) expect(screen.includes(GRADE_NAMES[grade]), `(가) 기다리는 동안 화면 글에 단계 이름 ${GRADE_NAMES[grade]} 이 없다`).toBe(false);
    for (const name of SLIP_GRADE_NAMES) expect(screen.includes(name), `(가) 기다리는 동안 화면 글에 쪽지 등급 이름 ${name} 이 없다`).toBe(false);
    expect(allByKey(container, key("02.grade_name")), "(가) 02.grade_name 개수").toHaveLength(0);
    expect(server.requests, "(가) 나간 요청 수").toHaveLength(1);
    expectNoOldFailKeys(container, "(가)");

    server.release();
    await pause(30);
  });

  it(`${T002} (연결 끊김)`, async () => {
    expectHead002();
    openContext();
    const { world, server, container } = await startPanel(2);
    server.net = "offline";

    pressHold(holdButtonOf(container, "(나)"), HOLD_ADVANCE_MS);
    await until(() => allByKey(container, key("01.fail_message")).length > 0);

    const failures = allByKey(container, key("01.fail_message"));
    expect(failures, "(나) 끊긴 뒤 01.fail_message 개수").toHaveLength(1);
    expect(textOf(failures[0]), "(나) 01.fail_message 글").toBe(FAIL_OFFLINE);
    expect(failures[0]?.getAttribute("role"), "(나) 01.fail_message 의 role").toBe("alert");
    expect(allByKey(container, key("01.retry_button")), "(나) 01.retry_button 개수").toHaveLength(1);
    expect(textOf(allByKey(container, oldKey("01.remaining"))[0]), "(나) 끊긴 뒤 old01.remaining 글").toBe("오늘 남은 뽑기 3번");
    expect(await issuedCount(world), "(나) 끊긴 뒤 기록 수").toBe(0);
    expectNoOldFailKeys(container, "(나)");

    server.net = "normal";
    await retryOnce(container, server, world, "(나)");
  });

  it(`${T002} (서버 실패)`, async () => {
    expectHead002();
    openContext();
    const { world, server, container } = await startPanel(2);
    (world.store as MemoryDrawStore).failNext("issueSlip");

    pressHold(holdButtonOf(container, "(다)"), HOLD_ADVANCE_MS);
    await until(() => allByKey(container, key("01.fail_message")).length > 0);

    const failures = allByKey(container, key("01.fail_message"));
    expect(failures, "(다) 서버가 실패한 뒤 01.fail_message 개수").toHaveLength(1);
    expect(textOf(failures[0]), "(다) 01.fail_message 글").toBe(FAIL_SERVER);
    expect(textOf(allByKey(container, oldKey("01.remaining"))[0]), "(다) 서버가 실패한 뒤 old01.remaining 글").toBe("오늘 남은 뽑기 3번");
    expect(await issuedCount(world), "(다) 서버가 실패한 뒤 기록 수").toBe(0);
    expectNoOldFailKeys(container, "(다)");

    await retryOnce(container, server, world, "(다)");
  });
});

// ---- TC-omikuji-draw-i3-009 ----

const T009 = "TC-omikuji-draw-i3-009 흔들기·대체 조작·재시도로 받은 결과가 처음 그려질 때만 omikuji_draw 가 정한 매개변수로 1건 나가고 새로고침과 동의 전에는 0건이다";

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;

/** 흔들기 표본 수와 진폭이다. 표본 하나가 게이지에 쌓는 값 10.4321 은 테스트 안 독립 상수다. */
const SHAKE_STEP = 10.4321;
const NEED = Math.ceil(SHAKE_TARGET / SHAKE_STEP);
const AMP = SHAKE_NOISE_FLOOR + SHAKE_STEP;

/** 머리: 뽑기 이벤트의 매개변수 이름이 구현의 같은 칸과 글자째 같다. */
function expectHead009(): void {
  expect(PARAMS.omikuji_draw, "머리: ANALYTICS_EVENT_PARAMS.omikuji_draw").toEqual(["grade", "draw_index", "input", "visit", "render"]);
}

/** 동의 거부 문맥으로 바꾼다. 동의한 대역을 걷고 새 문서처럼 비운 뒤 (ㄷ) 요청 세기 대역을 놓는다. 가짜 서버도 걷어 `fetch` 를 되돌린다. */
function swapToDeniedDocument(ga4: Ga4Double): void {
  cleanup();
  ga4.restore();
  resetFakeServers();
  freshDocument();
  clearAllCookies();
  installRequestCounters();
}

/** 흔들기·누르고 있기를 쓰는 문맥이다: 안드로이드 센서·이동 기록·가짜 타이머·화면 진입 관찰자. */
function openDrawContext(): void {
  installNavigation();
  installMotion("available-android");
  installIntersectionObserver();
  useFakeClock();
}

/**
 * 뽑기 패널에서 한 번 뽑아 `router.replace` 로 간 결과 주소를 날짜·회차로 낸다. 패널은 지우고 낸다.
 * `via` 가 `'shake'` 면 흔들기 시작 뒤 표본을 보내 채우고 `'hold'` 면 누르고 있기로 채운다.
 */
async function drawViaPanel(input: { via: "shake" | "hold"; remaining: number; lastResultPath: string | null; consent?: "denied" }): Promise<ResultTarget> {
  const before = replaceSpy.mock.calls.length;
  const panel = await renderPanel({ remaining: input.remaining, lastResultPath: input.lastResultPath, ...(input.consent === undefined ? {} : { consent: input.consent }) });
  await flushMount();
  if (input.via === "shake") {
    fireEvent.click(one(panel.container, oldKey("01.shake_start"), "누를 old01.shake_start"));
    await flushMount();
    sendMotion(shakeEvents(AMP, NEED + 2));
  } else {
    pressHold(one(panel.container, HOLD, "누를 old01.hold_button"), HOLD_ADVANCE_MS);
  }
  const moved = await until(() => replaceSpy.mock.calls.length > before);
  expect(moved, "발급 응답을 받은 뒤 router.replace 가 불린다").toBe(true);
  const target = resultTargetOf(String(replaceSpy.mock.calls.at(-1)?.[0]));
  expect(target, "router.replace 로 간 결과 주소 꼴").not.toBeNull();
  cleanup();
  return target as ResultTarget;
}

/**
 * `omikuji_draw` 매개변수 값이 토큰·뽑기 ID·공유 ID·시조·풀이·진폭·미리 넣어 둔 생년월일·소원 글 어느 것과도 같지 않고 담지도 않는다.
 * `token` 은 가짜 서버가 발급 응답으로 단지에 넣은 실제 토큰(`server.token()`)이다. 비어 있으면 아무 값도 견주지 못하므로 먼저 막는다.
 */
async function expectNoIdentifiers(ga4: Ga4Double, world: OmikujiTestWorld, token: string | null): Promise<void> {
  expect(token === null || token === "", "발급 응답으로 단지에 든 토큰이 비어 있다").toBe(false);
  const slips = await slipsOf(world.store, token as string);
  expect(slips.length, "견줄 쪽지가 있다").toBeGreaterThanOrEqual(1);
  const shareIds = (await world.store.listShareRows()).map((row) => row.shareId);
  expect(shareIds.length, "공유 ID 가 붙어 있다").toBeGreaterThanOrEqual(1);
  for (const id of shareIds) expect(id, "공유 ID 꼴").toMatch(SHARE_ID_RE);
  const needles = [token as string, String(AMP), BIRTH_TEXT, WISH_TEXT, ...shareIds];
  for (const slip of slips) needles.push(...slipIdentifiers(slip));
  const values = ga4.eventsNamed("omikuji_draw").flatMap((call) => Object.values(userParams(call)).map(String));
  for (const value of values) {
    for (const needle of needles) {
      expect(value === needle || value.includes(needle), `omikuji_draw 매개변수 값 ${value} 이 ${needle} 와 같거나 담지 않는다`).toBe(false);
    }
  }
}

describe("TC-omikuji-draw-i3-009 omikuji_draw", () => {
  it(`${T009} (가) 흔들기로 첫 뽑기를 하면 결과가 처음 그려질 때 1건이고 새로고침에는 늘지 않는다`, async () => {
    expectHead009();
    const ga4 = installGa4();
    openDrawContext();
    const world = makeWorld("memory");
    const server = fakeServer({ world, random: createSeededRandom(5) });

    const target = await drawViaPanel({ via: "shake", remaining: 3, lastResultPath: null });
    expect(ga4.eventsNamed("omikuji_draw"), "(가) 패널 단계의 omikuji_draw 수").toHaveLength(0);

    await renderResult(world, server.token(), target);
    await flushMount();
    const row = await world.store.findSlipByDay(String(server.token()), DAY0, 1);
    expect(row, "(가) 저장소 쪽지").not.toBeNull();
    const first = ga4.eventsNamed("omikuji_draw");
    expect(first, "(가) 결과 첫 렌더 뒤 omikuji_draw 수").toHaveLength(1);
    expect(userParams(first[0]), "(가) omikuji_draw 매개변수").toEqual({ grade: row?.grade, draw_index: "1", input: "shake", visit: "first", render: expect.any(String) });

    cleanup();
    await renderResult(world, server.token(), target);
    await flushMount();
    expect(ga4.eventsNamed("omikuji_draw"), "(가) 새로고침 렌더 뒤 누적 omikuji_draw 수").toHaveLength(1);
    await expectNoIdentifiers(ga4, world, server.token());
  });

  it(`${T009} (나) 같은 날 누르고 있기로 둘째 뽑기를 하면 결과가 처음 그려질 때 input alt·visit repeat 로 1건 나간다`, async () => {
    expectHead009();
    const ga4 = installGa4();
    openDrawContext();
    const world = makeWorld("memory");
    const server = fakeServer({ world, random: createSeededRandom(5) });

    // 원문대로 (가) 의 세계를 이어 쓴다: 첫 뽑기의 결과가 처음 그려져 1건이 쌓인 뒤 같은 날 둘째 뽑기를 한다.
    const firstTarget = await drawViaPanel({ via: "shake", remaining: 3, lastResultPath: null });
    await renderResult(world, server.token(), firstTarget);
    await flushMount();
    expect(ga4.eventsNamed("omikuji_draw"), "(나) 첫 뽑기 결과 첫 렌더 뒤 누적 omikuji_draw 수").toHaveLength(1);
    cleanup();

    const target =await drawViaPanel({ via: "hold", remaining: 2, lastResultPath: resultPathOf(DAY0, 1) });
    await renderResult(world, server.token(), target);
    await flushMount();

    const second = await world.store.findSlipByDay(String(server.token()), DAY0, 2);
    expect(second, "(나) 둘째 뽑기 쪽지").not.toBeNull();
    const events = ga4.eventsNamed("omikuji_draw");
    expect(events, "(나) 둘째 결과 첫 렌더 뒤 누적 omikuji_draw 수").toHaveLength(2);
    expect(userParams(events[1]), "(나) 둘째 omikuji_draw 매개변수").toEqual({ grade: second?.grade, draw_index: "2", input: "alt", visit: "repeat", render: expect.any(String) });
    await expectNoIdentifiers(ga4, world, server.token());
  });

  it(`${T009} (다) 응답이 끊겨 다시 시도로 받은 결과도 처음 그려질 때 1건 나간다`, async () => {
    expectHead009();
    const ga4 = installGa4();
    openDrawContext();
    const world = makeWorld("memory");
    const server = fakeServer({ world, random: createSeededRandom(5) });

    // 원문대로 (가)(나) 의 세계를 이어 쓴다: 앞 두 뽑기의 결과가 처음 그려져 2건이 쌓인 뒤 셋째 뽑기에서 응답이 끊긴다.
    const firstTarget = await drawViaPanel({ via: "shake", remaining: 3, lastResultPath: null });
    await renderResult(world, server.token(), firstTarget);
    await flushMount();
    expect(ga4.eventsNamed("omikuji_draw"), "(다) 첫 뽑기 결과 첫 렌더 뒤 누적 omikuji_draw 수").toHaveLength(1);
    cleanup();
    const secondTarget = await drawViaPanel({ via: "hold", remaining: 2, lastResultPath: resultPathOf(DAY0, 1) });
    await renderResult(world, server.token(), secondTarget);
    await flushMount();
    expect(ga4.eventsNamed("omikuji_draw"), "(다) 둘째 뽑기 결과 첫 렌더 뒤 누적 omikuji_draw 수").toHaveLength(2);
    cleanup();

    server.net = "drop";
    const sent = server.requests.length;
    const panel = await renderPanel({ remaining: 1, lastResultPath: resultPathOf(DAY0, 2) });
    await flushMount();
    pressHold(one(panel.container, HOLD, "(다) 누를 old01.hold_button"), HOLD_ADVANCE_MS);
    await until(() => allByKey(panel.container, key("01.fail_message")).length > 0);
    expect(ga4.eventsNamed("omikuji_draw"), "(다) 응답이 끊긴 패널 단계의 누적 omikuji_draw 수").toHaveLength(2);

    one(panel.container, key("01.fail_message"), "(다) 끊긴 뒤 01.fail_message");
    server.net = "normal";
    const replaced = replaceSpy.mock.calls.length;
    fireEvent.click(one(panel.container, key("01.retry_button"), "(다) 누를 01.retry_button"));
    await until(() => replaceSpy.mock.calls.length > replaced);
    expect(server.requests.length - sent, "(다) 셋째 뽑기에서 나간 발급 요청 수").toBe(2);
    expect(requestKeyOf(server, sent + 1), "(다) 다시 보낸 요청의 requestKey 가 끊긴 요청과 같다").toBe(requestKeyOf(server, sent));
    expect((await world.store.listTokenDraws(String(server.token()))).map((row) => row.drawIndex).sort(), "(다) 회차마다 기록이 하나씩이다").toEqual([1, 2, 3]);
    const target = resultTargetOf(String(replaceSpy.mock.calls.at(-1)?.[0]));
    expect(target, "(다) router.replace 로 간 결과 주소 꼴").not.toBeNull();
    cleanup();

    await renderResult(world, server.token(), target as ResultTarget);
    await flushMount();
    const third = await world.store.findSlipByDay(String(server.token()), DAY0, 3);
    expect(third, "(다) 셋째 뽑기 쪽지").not.toBeNull();
    const events = ga4.eventsNamed("omikuji_draw");
    expect(events, "(다) 셋째 결과 첫 렌더 뒤 누적 omikuji_draw 수").toHaveLength(3);
    expect(userParams(events[2]), "(다) 셋째 omikuji_draw 매개변수").toEqual({ grade: third?.grade, draw_index: "3", input: "alt", visit: "repeat", render: expect.any(String) });
    await expectNoIdentifiers(ga4, world, server.token());
  });

  it(`${T009} (라) 동의를 거부한 문맥에서는 같은 뽑기에도 GA4 요청이 0건이고 동의한 문맥에서는 1건이다`, async () => {
    expectHead009();
    const ga4 = installGa4();
    openDrawContext();

    // 양성 대조: 동의한 문맥에서는 같은 조작이 1건을 보낸다.
    const controlWorld = makeWorld("memory");
    const controlServer = fakeServer({ world: controlWorld, random: createSeededRandom(5) });
    const controlTarget = await drawViaPanel({ via: "shake", remaining: 3, lastResultPath: null });
    await renderResult(controlWorld, controlServer.token(), controlTarget);
    await flushMount();
    expect(ga4.eventsNamed("omikuji_draw"), "양성 대조: 동의한 문맥의 omikuji_draw 수").toHaveLength(1);

    swapToDeniedDocument(ga4);
    const world = makeWorld("memory");
    const server = fakeServer({ world, random: createSeededRandom(5) });
    // 가짜 서버가 요청 세기 대역의 fetch 를 덮으므로 GA4 주소로 가는 fetch 는 그 위에서 따로 센다.
    const ga4Fetch = watchGa4Fetch();
    const target = await drawViaPanel({ via: "shake", remaining: 3, lastResultPath: null, consent: "denied" });
    await renderResult(world, server.token(), target, "denied");
    await flushMount();
    await pause(60);

    expect(await world.store.listTokenDraws(String(server.token())), "(라) 거부 문맥에서 발급된 기록").toHaveLength(1);
    expect(ga4Total() + ga4Fetch.count(), "(라) GA4 요청 합").toBe(0);
    expect(viewEventCount("omikuji_draw"), "(라) dataLayer 의 omikuji_draw 항목 수").toBe(0);
  });
});
