// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 뽑기 패널(`OmikujiDrawPanel`)의 인수 시험이다. TC-omikuji-draw-001·002·004·006 을 다룬다(oracle: widget).
 *
 * 센서·가짜 서버·이동·누르고 있기 시간은 `support/` 도우미가 맡는다. 이 파일은 TC 원문의 단계와 기대값을 그대로 옮긴다.
 * 기대값은 `integration_test/acceptance/omikuji-draw/support/constants.ts` 의 독립 상수에서 온다.
 * 머리 단언은 그 TC 가 쓰는 고정 문구와 TASK-0a 가 채운 상수만 구현 값과 견준다.
 * 스텁 위에서는 패널이 아무것도 그리지 않으므로 요소를 못 찾아 assertion 으로 멈춘다.
 *
 * 도우미에 없는 것은 이 파일 안의 지역 함수로 둔다: `pause`·`until`(실제 시간으로 기다리기)·`openContext`·`startPanel`·`requestKeyOf`·`retryOnce`.
 * `@testing-library/user-event` 가 lockfile 에 없어서 Tab 이동은 `epic-20261102/support/keyboard.ts` 의 `pressTab` 으로 흉내 낸다.
 */

import { act, cleanup, fireEvent } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { OMIKUJI_DRAW_COPY_KO } from "@/components/omikuji/copy";
import { HOLD_DURATION_MS, SHAKE_NOISE_FLOOR, SHAKE_TARGET } from "@/components/omikuji/gauge";
import { remainingFor } from "@/server/omikuji/draw-store";
import { createMemoryDrawStore, type MemoryDrawStore } from "@/server/omikuji/memory-draw-store";
import { createSeededRandom } from "@/server/omikuji/random";

import {
  DAY0,
  DRAWS_ENDPOINT,
  DRAW_TEXT,
  GRADES,
  GRADE_NAMES,
  K,
  SHAKE_STEP,
  T0,
  needSamples,
  remainingLine,
  resultPathOf,
} from "../../../integration_test/acceptance/omikuji-draw/support/constants";
import { clockAt, found, norm, pathOf } from "../../../integration_test/acceptance/omikuji-draw/support/helpers";
import { pressTab } from "../epic-20261102/support/keyboard";
import { installMotion, sendMotion, shakeEvents, type MotionKind } from "./support/browser-doubles";
import { fakeDrawServer, type FakeDrawServer, type RecordedRequest } from "./support/fake-server";
import { installNavigation, replaceSpy } from "./support/router";
import {
  advance,
  allByKey,
  flushMount,
  gaugeValueOf,
  pressHold,
  pressSpace,
  renderPanel,
  resetOmikujiWorld,
  textOf,
  useHoldClock,
} from "./support/render";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/router")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  resetOmikujiWorld();
});

/** 가짜 타이머가 켜져 있어도 실제 시간으로 기다리려고 가짜 타이머를 놓기 전에 잡아 둔다. */
const realSetTimeout = globalThis.setTimeout;

/** 흔들기 표본 수와 진폭이다(테스트 계획 1절 「흔들기 표본 수」). */
const NEED = needSamples(SHAKE_TARGET);
const AMP = SHAKE_NOISE_FLOOR + SHAKE_STEP;

/** 실제 시간으로 `ms` 만큼 기다린다. 응답 처리와 화면 갱신이 끝나도록 `act` 안에서 기다린다. */
async function pause(ms: number): Promise<void> {
  await act(async () => {
    await new Promise<void>((resolve) => realSetTimeout(resolve, ms));
  });
}

/** 조건이 참이 될 때까지 최대 1초 기다린다. 끝내 거짓이면 거짓을 돌려주고 단언은 부른 쪽이 한다. */
async function until(predicate: () => boolean | Promise<boolean>): Promise<boolean> {
  for (let i = 0; i < 40; i += 1) {
    if (await predicate()) return true;
    await pause(25);
  }
  return predicate();
}

/** 가짜 서버가 처음 요청에서 처리기 모듈을 불러오느라 시간이 걸리지 않도록 미리 불러 둔다. 뽑기 주소 상수도 여기서 돌려준다. */
async function warmServer(): Promise<string> {
  const { OMIKUJI_DRAWS_ENDPOINT } = await import("@/server/omikuji/handle-draw");
  return OMIKUJI_DRAWS_ENDPOINT;
}

/** 머리 단언이다. 시험 상수의 뽑기 주소가 구현의 같은 이름 상수와 글자까지 같다. */
async function expectEndpointSame(): Promise<void> {
  expect(await warmServer(), "머리: OMIKUJI_DRAWS_ENDPOINT 가 시험의 뽑기 주소 상수와 같다").toBe(DRAWS_ENDPOINT);
}

/** 이동 기록·센서 문맥을 놓고 `holdClock` 이면 누르고 있기용 가짜 타이머를 켠다. 패널을 그리기 전에 부른다. */
function openContext(kind: MotionKind, holdClock: boolean) {
  installNavigation();
  const motionDouble = installMotion(kind);
  if (holdClock) useHoldClock();
  return motionDouble;
}

/** 새 저장소·새 쿠키 단지의 가짜 서버를 놓고 `remaining={3}` 패널을 새로 그린 뒤 마운트 판정을 기다린다. */
async function startPanel(seed: number, store: MemoryDrawStore = createMemoryDrawStore()) {
  cleanup();
  const server = fakeDrawServer({ store, clock: clockAt(T0), random: createSeededRandom(seed) });
  await warmServer();
  const { container } = await renderPanel({ remaining: 3, lastResultPath: null });
  await flushMount();
  return { store, server, container };
}

/** 요청 본문 JSON 의 키 목록이다. */
function bodyKeysOf(request: RecordedRequest): string[] {
  return Object.keys(JSON.parse(request.bodyText) as Record<string, unknown>);
}

/** 요청 본문의 `requestKey` 다. 요청이 없으면 assertion 으로 멈춘다. */
function requestKeyOf(request: RecordedRequest | undefined, what: string): unknown {
  const body = JSON.parse(found(request, what).bodyText) as Record<string, unknown>;
  return body.requestKey;
}

/** 접근 가능한 이름이다. `aria-label` 이 있으면 그 값이고 없으면 안쪽 글이다. */
function accessibleNameOf(el: Element): string {
  return el.getAttribute("aria-label") ?? textOf(el);
}

it("TC-omikuji-draw-001 권한은 「흔들기 시작」 누름 안에서만 묻고 임계값에 닿을 때만 요청이 1건 나가며 센서 값은 실리지 않는다", async () => {
  // 머리 단언
  expect(DRAW_TEXT.shakeStart, "머리: shakeStart 문구").toBe(OMIKUJI_DRAW_COPY_KO.shakeStart);
  expect(DRAW_TEXT.shakePrompt, "머리: shakePrompt 문구").toBe(OMIKUJI_DRAW_COPY_KO.shakePrompt);
  expect(SHAKE_NOISE_FLOOR > 0 && Number.isFinite(SHAKE_NOISE_FLOOR), "머리: SHAKE_NOISE_FLOOR 는 0 보다 큰 유한한 수").toBe(true);
  expect(SHAKE_TARGET > 0 && Number.isFinite(SHAKE_TARGET), "머리: SHAKE_TARGET 은 0 보다 큰 유한한 수").toBe(true);
  expect(NEED, "머리: 임계값에 닿는 데 필요한 표본 수").toBeGreaterThanOrEqual(2);
  await expectEndpointSame();

  const motionDouble = openContext("available-ios", false);
  const permission = found(motionDouble.requestPermission, "available-ios 문맥의 requestPermission 대역");
  const server = fakeDrawServer({ store: createMemoryDrawStore(), clock: clockAt(T0), random: createSeededRandom(7) });
  const { container } = await renderPanel({ remaining: 3, lastResultPath: null });
  await flushMount();

  // (1) 아무것도 누르지 않았을 때
  expect(permission.mock.calls.length, "(1) 누르기 전 권한 호출 수").toBe(0);
  const starts = allByKey(container, K.shakeStart);
  expect(starts, "(1) 01.shake_start 개수").toHaveLength(1);
  expect(allByKey(container, K.permissionNote), "(1) 01.permission_note 개수").toHaveLength(1);

  // (2) 「흔들기 시작」 누름 안에서 권한을 묻는다
  fireEvent.click(found(starts[0], "(2) 누를 01.shake_start"));
  const callsRightAfterClick = permission.mock.calls.length;
  await until(() => allByKey(container, K.shakePrompt).length > 0);
  expect(callsRightAfterClick, "(2) 누름 직후 권한 호출 수").toBe(1);
  expect(allByKey(container, K.shakePrompt), "(2) 권한 처리 뒤 01.shake_prompt 개수").toHaveLength(1);
  expect(textOf(allByKey(container, K.shakePrompt)[0]), "(2) 01.shake_prompt 글").toBe(DRAW_TEXT.shakePrompt);

  // (3) 바닥값 크기의 표본 300개는 쌓이지 않는다
  sendMotion(shakeEvents(SHAKE_NOISE_FLOOR, 300));
  await pause(30);
  expect(server.requests.length, "(3) 요청 수").toBe(0);
  expect(gaugeValueOf(container, K.gauge), "(3) 01.gauge 의 aria-valuenow").toBe(0);

  // (4) 임계값에 못 미치는 표본 NEED 개
  sendMotion(shakeEvents(AMP, NEED));
  await pause(30);
  const gaugeBefore = gaugeValueOf(container, K.gauge);
  expect(server.requests.length, "(4) 요청 수").toBe(0);
  expect(gaugeBefore !== null && gaugeBefore >= 1 && gaugeBefore < 100, `(4) aria-valuenow 는 1 이상 100 미만 (지금 ${gaugeBefore})`).toBe(true);

  // (5) 표본 2개를 더 보내면 요청이 1건이다
  sendMotion(shakeEvents(AMP, 2, { offset: NEED }));
  await until(() => server.requests.length >= 1 && replaceSpy.mock.calls.length >= 1);
  sendMotion(shakeEvents(AMP, 6, { offset: NEED + 2 }));
  await pause(30);
  expect(server.requests.length, "(5) 요청 수").toBe(1);
  const request = found(server.requests[0], "(5) 나간 요청");
  const url = new URL(request.url);
  expect(pathOf(request.url), "(5) 요청 주소의 경로").toBe(DRAWS_ENDPOINT);
  expect(url.search, "(5) 요청 주소의 쿼리").toBe("");
  expect(bodyKeysOf(request), "(5) 본문 JSON 의 키").toEqual(["requestKey"]);
  for (const needle of [String(AMP), "10.4321", "77.777", "acceleration", "rotation"]) {
    expect(request.bodyText.includes(needle), `(5) 본문에 센서 값 ${needle} 이 없다`).toBe(false);
  }
  expect(replaceSpy.mock.calls.length, "(5) replace 호출 수").toBe(1);
  expect(pathOf(String(replaceSpy.mock.calls[0]?.[0] ?? "")), "(5) replace 로 간 결과 경로").toBe(resultPathOf(DAY0, 1));
});

/** TC-002 한 문맥의 흐름이다. 센서 문맥마다 `it` 하나가 이 함수를 부른다. */
async function checkHoldContext(kind: "available-ios" | "none" | "denied-ios"): Promise<void> {
  // 머리 단언
  expect(DRAW_TEXT.holdButton, "머리: holdButton 문구").toBe(OMIKUJI_DRAW_COPY_KO.holdButton);
  expect(DRAW_TEXT.deniedNotice, "머리: deniedNotice 문구").toBe(OMIKUJI_DRAW_COPY_KO.deniedNotice);
  expect(DRAW_TEXT.altHint, "머리: altHint 문구").toBe(OMIKUJI_DRAW_COPY_KO.altHint);
  expect(HOLD_DURATION_MS, "머리: HOLD_DURATION_MS 는 2 이상").toBeGreaterThanOrEqual(2);
  await expectEndpointSame();

  openContext(kind, true);
  let world = await startPanel(2);

  // 렌더 직후
  const holds = allByKey(world.container, K.holdButton);
  expect(holds, `${kind}: 렌더 직후 01.hold_button 개수`).toHaveLength(1);
  expect(holds[0]?.tagName.toLowerCase(), `${kind}: 01.hold_button 요소 종류`).toBe("button");
  expect(accessibleNameOf(found(holds[0], `${kind}: 01.hold_button`)), `${kind}: 01.hold_button 의 접근 가능한 이름`).toBe(DRAW_TEXT.holdButton);
  expect(allByKey(world.container, K.altHint), `${kind}: 01.alt_hint 개수`).toHaveLength(1);
  if (kind === "none") {
    expect(allByKey(world.container, K.shakeStart), "none: 01.shake_start 개수").toHaveLength(0);
    expect(allByKey(world.container, K.permissionNote), "none: 01.permission_note 개수").toHaveLength(0);
  }
  // 거부 안내는 권한을 거부한 뒤에만 보인다. 센서가 없는 문맥과 권한을 묻기 전에는 0개다.
  expect(allByKey(world.container, K.deniedNotice), `${kind}: 권한을 묻기 전 01.denied_notice 개수`).toHaveLength(0);
  if (kind === "denied-ios") {
    fireEvent.click(found(allByKey(world.container, K.shakeStart)[0], "denied-ios: 누를 01.shake_start"));
    await until(() => allByKey(world.container, K.deniedNotice).length > 0);
    expect(allByKey(world.container, K.deniedNotice), "denied-ios: 권한 처리 뒤 01.denied_notice 개수").toHaveLength(1);
    expect(textOf(allByKey(world.container, K.deniedNotice)[0]), "denied-ios: 01.denied_notice 글").toBe(DRAW_TEXT.deniedNotice);
    expect(allByKey(world.container, K.shakeStart), "denied-ios: 거부 뒤 01.shake_start 개수").toHaveLength(0);
  }

  // (가) 다 차기 전에 떼면 요청이 0건이고 게이지가 0 이다
  let hold = found(allByKey(world.container, K.holdButton)[0], `${kind} (가) 누를 01.hold_button`);
  pressHold(hold, HOLD_DURATION_MS - 1);
  // 뗀 뒤에도 시간이 흐르게 해서 떼고도 계속 세는 구현을 잡는다.
  advance(HOLD_DURATION_MS);
  await pause(30);
  expect(world.server.requests.length, `${kind} (가) 요청 수`).toBe(0);
  expect(gaugeValueOf(world.container, K.gauge), `${kind} (가) 뗀 뒤 01.gauge 의 aria-valuenow`).toBe(0);

  // (나) 끝까지 누르면 요청이 1건이다
  hold = found(allByKey(world.container, K.holdButton)[0], `${kind} (나) 누를 01.hold_button`);
  pressHold(hold, HOLD_DURATION_MS);
  await until(() => world.server.requests.length >= 1 && replaceSpy.mock.calls.length >= 1);
  await pause(30);
  expect(world.server.requests.length, `${kind} (나) 요청 수`).toBe(1);
  expect(bodyKeysOf(found(world.server.requests[0], `${kind} (나) 나간 요청`)), `${kind} (나) 본문 JSON 의 키`).toEqual(["requestKey"]);
  expect(replaceSpy.mock.calls.length, `${kind} (나) replace 호출 수`).toBe(1);

  // (다) Tab 으로 닿아 Space 를 다 차기 전에 떼면 요청이 0건이다
  world = await startPanel(3);
  hold = found(allByKey(world.container, K.holdButton)[0], `${kind} (다) Tab 으로 닿을 01.hold_button`);
  for (let i = 0; i < 20 && document.activeElement !== hold; i += 1) pressTab();
  expect(document.activeElement === hold, `${kind} (다) Tab 으로 01.hold_button 에 닿는다`).toBe(true);
  pressSpace(hold, HOLD_DURATION_MS - 1);
  await pause(30);
  expect(world.server.requests.length, `${kind} (다) 요청 수`).toBe(0);

  // (라) Space 를 끝까지 누르면 반복 keydown 이 섞여도 요청이 1건이다
  pressSpace(hold, HOLD_DURATION_MS, { repeats: 3 });
  await until(() => world.server.requests.length >= 1);
  await pause(30);
  expect(world.server.requests.length, `${kind} (라) 요청 수`).toBe(1);
}

it("TC-omikuji-draw-002 센서가 있든 없든 거부되든 누르고 있기(포인터·Space)로 요청이 1건 나가고 다 차기 전에 떼면 0건이다 (available-ios)", async () => {
  await checkHoldContext("available-ios");
});

it("TC-omikuji-draw-002 센서가 있든 없든 거부되든 누르고 있기(포인터·Space)로 요청이 1건 나가고 다 차기 전에 떼면 0건이다 (none)", async () => {
  await checkHoldContext("none");
});

it("TC-omikuji-draw-002 센서가 있든 없든 거부되든 누르고 있기(포인터·Space)로 요청이 1건 나가고 다 차기 전에 떼면 0건이다 (denied-ios)", async () => {
  await checkHoldContext("denied-ios");
});

it("TC-omikuji-draw-004 뽑기 화면의 남은 횟수가 3·2·1·0 으로 줄고 서버가 소진을 알리면 소진 안내와 오늘 마지막 결과 링크가 보인다", async () => {
  // 머리 단언
  expect(DRAW_TEXT.exhausted, "머리: exhausted 문구").toBe(OMIKUJI_DRAW_COPY_KO.exhausted);
  expect(DRAW_TEXT.lastResultLink, "머리: lastResultLink 문구").toBe(OMIKUJI_DRAW_COPY_KO.lastResultLink);
  for (const n of [0, 1, 2, 3] as const) {
    expect(remainingLine(n), `머리: 남은 횟수 ${n} 문구`).toBe(OMIKUJI_DRAW_COPY_KO.remaining(n));
  }
  await expectEndpointSame();

  openContext("none", true);
  const store = createMemoryDrawStore();
  const server = fakeDrawServer({ store, clock: clockAt(T0), random: createSeededRandom(4) });
  await warmServer();

  // (1) 단지에 토큰이 없을 때 남은 횟수는 3 이다
  const first = await remainingFor(store, null, DAY0);
  let view = await renderPanel({ remaining: first, lastResultPath: null });
  await flushMount();
  expect(textOf(allByKey(view.container, K.remaining)[0]), "(1) 토큰이 없을 때 01.remaining 글").toBe(remainingLine(3));

  // (2) 누르고 있기로 한 번씩 뽑을 때마다 남은 횟수가 하나씩 준다
  for (let drawn = 1; drawn <= 3; drawn += 1) {
    const hold = found(allByKey(view.container, K.holdButton)[0], `(2) ${drawn}번째 뽑기에 누를 01.hold_button`);
    pressHold(hold, HOLD_DURATION_MS);
    const issued = await until(async () => (await store.listDrawRows()).length === drawn && replaceSpy.mock.calls.length >= drawn);
    expect(issued, `(2) ${drawn}번째 요청이 풀려 저장소 행이 ${drawn}개가 되고 이동한다`).toBe(true);
    cleanup();
    const token = found(server.token(), `(2) ${drawn}번째 뽑기 뒤 단지의 토큰`);
    const left = await remainingFor(store, token, DAY0);
    view = await renderPanel({ remaining: left, lastResultPath: resultPathOf(DAY0, drawn) });
    await flushMount();
    expect(textOf(allByKey(view.container, K.remaining)[0]), `(2) ${drawn}번째 뽑기 뒤 01.remaining 글`).toBe(remainingLine(3 - drawn));
  }
  expect(allByKey(view.container, K.exhaustedMessage), "(2) 소진 패널의 01.exhausted_message 개수").toHaveLength(1);
  expect(textOf(allByKey(view.container, K.exhaustedMessage)[0]), "(2) 01.exhausted_message 글").toBe(DRAW_TEXT.exhausted);
  const links = allByKey(view.container, K.lastResultLink);
  expect(links, "(2) 소진 패널의 01.last_result_link 개수").toHaveLength(1);
  expect(textOf(links[0]), "(2) 01.last_result_link 글").toBe(DRAW_TEXT.lastResultLink);
  expect(pathOf(links[0]?.getAttribute("href") ?? ""), "(2) 01.last_result_link 의 href 경로").toBe(resultPathOf(DAY0, 3));
  expect(allByKey(view.container, K.gauge), "(2) 소진 패널의 01.gauge 개수").toHaveLength(0);
  expect(allByKey(view.container, K.shakeStart), "(2) 소진 패널의 01.shake_start 개수").toHaveLength(0);
  expect(allByKey(view.container, K.holdButton), "(2) 소진 패널의 01.hold_button 개수").toHaveLength(0);

  // (3) 다른 탭에서 다 쓴 뒤의 낡은 화면은 요청 한 건으로 소진 안내로 바뀐다
  cleanup();
  replaceSpy.mockClear();
  const requestsBefore = server.requests.length;
  view = await renderPanel({ remaining: 1, lastResultPath: null });
  await flushMount();
  const staleHold = found(allByKey(view.container, K.holdButton)[0], "(3) 낡은 화면에서 누를 01.hold_button");
  pressHold(staleHold, HOLD_DURATION_MS);
  await until(() => allByKey(view.container, K.exhaustedMessage).length > 0);
  await pause(30);
  expect(server.requests.length - requestsBefore, "(3) 낡은 화면에서 나간 요청 수").toBe(1);
  expect(allByKey(view.container, K.exhaustedMessage), "(3) 409 뒤 01.exhausted_message 개수").toHaveLength(1);
  const staleLinks = allByKey(view.container, K.lastResultLink);
  expect(staleLinks, "(3) 409 뒤 01.last_result_link 개수").toHaveLength(1);
  expect(pathOf(staleLinks[0]?.getAttribute("href") ?? ""), "(3) 409 뒤 01.last_result_link 의 href 경로").toBe(resultPathOf(DAY0, 3));
  expect(textOf(allByKey(view.container, K.remaining)[0]), "(3) 409 뒤 01.remaining 글").toBe(remainingLine(0));
  expect(replaceSpy.mock.calls.length, "(3) 409 뒤 replace 호출 수").toBe(0);
  expect((await store.listDrawRows()).length, "(3) 409 뒤 저장소 행 수").toBe(3);
});

/** 실패 화면을 본 뒤 「다시 시도」 를 한 번 눌러 같은 요청 키로 1건 더 나가고 발급되는지 본다. 가짜 서버는 정상 모드여야 한다. */
async function retryOnce(container: Element, server: FakeDrawServer, store: MemoryDrawStore, label: string): Promise<void> {
  expect(server.requests.length, `${label} 다시 시도 전까지 나간 요청 수`).toBe(1);
  const failedKey = requestKeyOf(server.requests[0], `${label} 실패한 요청`);
  fireEvent.click(found(allByKey(container, K.retryButton)[0], `${label} 누를 01.retry_button`));
  await until(() => server.requests.length >= 2 && replaceSpy.mock.calls.length >= 1);
  await pause(30);
  expect(server.requests.length, `${label} 다시 시도 뒤 나간 요청 수`).toBe(2);
  expect(requestKeyOf(server.requests[1], `${label} 다시 보낸 요청`), `${label} 다시 보낸 요청의 requestKey`).toBe(failedKey);
  expect((await store.listDrawRows()).length, `${label} 다시 시도 뒤 저장소 행 수`).toBe(1);
  expect(replaceSpy.mock.calls.length, `${label} 다시 시도 뒤 replace 호출 수`).toBe(1);
}

/** TC-006 머리 단언이다. */
async function headFailTexts(): Promise<void> {
  expect(DRAW_TEXT.waiting, "머리: waiting 문구").toBe(OMIKUJI_DRAW_COPY_KO.waiting);
  expect(DRAW_TEXT.failOffline, "머리: failOffline 문구").toBe(OMIKUJI_DRAW_COPY_KO.failOffline);
  expect(DRAW_TEXT.failServer, "머리: failServer 문구").toBe(OMIKUJI_DRAW_COPY_KO.failServer);
  expect(DRAW_TEXT.retry, "머리: retry 문구").toBe(OMIKUJI_DRAW_COPY_KO.retry);
  await expectEndpointSame();
}

const TITLE_006 = "TC-omikuji-draw-006 기다리는 동안 단계 이름이 없고 연결이 끊기거나 서버가 실패하면 횟수가 그대로이며 「다시 시도」 는 같은 요청 키로 1건 보낸다";

it(`${TITLE_006} (응답 대기)`, async () => {
  await headFailTexts();
  openContext("none", true);
  const world = await startPanel(6);
  world.server.mode = "hold";

  const hold = found(allByKey(world.container, K.holdButton)[0], "(가) 누를 01.hold_button");
  pressHold(hold, HOLD_DURATION_MS);
  await until(() => world.server.pending() === 1);

  const waiting = allByKey(world.container, K.waitingMessage);
  expect(waiting, "(가) 응답 전 01.waiting_message 개수").toHaveLength(1);
  expect(textOf(waiting[0]), "(가) 01.waiting_message 글").toBe(DRAW_TEXT.waiting);
  expect(waiting[0]?.getAttribute("role"), "(가) 01.waiting_message 의 role").toBe("status");
  const screenText = norm(world.container.textContent ?? "");
  for (const grade of GRADES) {
    expect(screenText.includes(GRADE_NAMES[grade]), `(가) 기다리는 동안 화면 글에 단계 이름 ${GRADE_NAMES[grade]} 이 없다`).toBe(false);
  }
  expect(allByKey(world.container, K.gradeName), "(가) 기다리는 동안 02.grade_name 개수").toHaveLength(0);
  expect(world.server.requests.length, "(가) 나간 요청 수").toBe(1);

  world.server.release();
  await pause(30);
});

it(`${TITLE_006} (연결 끊김)`, async () => {
  await headFailTexts();
  openContext("none", true);
  const world = await startPanel(6);
  world.server.mode = "offline";

  const hold = found(allByKey(world.container, K.holdButton)[0], "(나) 누를 01.hold_button");
  pressHold(hold, HOLD_DURATION_MS);
  await until(() => allByKey(world.container, K.failMessage).length > 0);

  const failures = allByKey(world.container, K.failMessage);
  expect(failures, "(나) 끊긴 뒤 01.fail_message 개수").toHaveLength(1);
  expect(textOf(failures[0]), "(나) 01.fail_message 글").toBe(DRAW_TEXT.failOffline);
  expect(failures[0]?.getAttribute("role"), "(나) 01.fail_message 의 role").toBe("alert");
  expect(allByKey(world.container, K.retryButton), "(나) 01.retry_button 개수").toHaveLength(1);
  expect(textOf(allByKey(world.container, K.remaining)[0]), "(나) 끊긴 뒤 01.remaining 글").toBe(remainingLine(3));
  expect((await world.store.listDrawRows()).length, "(나) 끊긴 뒤 저장소 행 수").toBe(0);

  world.server.mode = "normal";
  await retryOnce(world.container, world.server, world.store, "(나)");
});

it(`${TITLE_006} (서버 실패)`, async () => {
  await headFailTexts();
  openContext("none", true);
  const store = createMemoryDrawStore();
  store.failNext("issueDraw");
  const world = await startPanel(6, store);

  const hold = found(allByKey(world.container, K.holdButton)[0], "(다) 누를 01.hold_button");
  pressHold(hold, HOLD_DURATION_MS);
  await until(() => allByKey(world.container, K.failMessage).length > 0);

  const failures = allByKey(world.container, K.failMessage);
  expect(failures, "(다) 서버가 실패한 뒤 01.fail_message 개수").toHaveLength(1);
  expect(textOf(failures[0]), "(다) 01.fail_message 글").toBe(DRAW_TEXT.failServer);
  expect(textOf(allByKey(world.container, K.remaining)[0]), "(다) 서버가 실패한 뒤 01.remaining 글").toBe(remainingLine(3));
  expect((await store.listDrawRows()).length, "(다) 서버가 실패한 뒤 저장소 행 수").toBe(0);

  await retryOnce(world.container, world.server, store, "(다)");
});
