// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 뽑기 화면 소리 인수 시험이다. TC-omikuji-draw-i5-004·005 를 다룬다(oracle: widget).
 * 004 는 소리를 켜는 누름이 소리를 내지 않고 두 소리 파일을 한 번씩 받으며 켜고 꺼도 버튼 너비 클래스가 같은지 본다(baseline: green).
 * 005 는 켜짐이 저장된 방문에서 흔들기 시작과 꾹 눌러서 뽑기를 누르는 순간 소리를 풀어 두는지,
 * 두 번째 누름은 아무것도 하지 않는지, 꺼짐과 재생 거부에서는 뽑기만 끝나는지 본다. (가)~(마) 는 한 `it` 안에서 차례로 돌며 앞 항목이 실패해도 뒤 항목이 돈다.
 *
 * 파일 머리에서 견주는 것은 이 에픽 소리 대역의 성질(들리는 재생·소리 없는 재생 판정)뿐이다.
 * 구현 상수(`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`·`HOLD_ADVANCE_MS`)는 각 TC 안에서 먼저 본다.
 * 소리 대역은 패널을 그리기 전에 놓는다. 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_SOUND_SRC, SOUND_PREF_KEY } from "@/components/omikuji/sound";
import { createSeededRandom } from "@/test-support/seeded-random";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { logAudioPlays } from "../omikuji-draw-i3/support/ui";

import { SOUND_OPEN, SOUND_PREF, SOUND_SHAKE, k4, old01 } from "./support/constants";
import { fakeServer, type FakeServer } from "./support/fake-server";
import { createEventLog, type EventLog } from "./support/ga4";
import { runSteps } from "./support/helpers";
import {
  advance,
  collectRuntimeErrors,
  flushMount,
  installMotion,
  installMotionPermission,
  installNavigation,
  installSoundDouble,
  isAudible,
  isSilent,
  pressHold,
  replaceSpy,
  resetWidgetWorld,
  sendMotion,
  shakeEvents,
  useFakeClock,
  type PlayRecord,
  type SoundDouble,
  type SoundDoubleOptions,
} from "./support/browser";
import { countPath, issueRequests, one, SHAKE_AMP, SHAKE_NEED, soundFetches, soundFiles } from "./support/tc4to9";
import { pause, renderPanel, until } from "./support/ui";
import { makeWorld } from "./support/world";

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

afterEach(() => {
  resetWidgetWorld();
});

const TOGGLE = k4("01.sound_toggle");
const HOLD = k4("01.hold_draw");
const SHAKE_START = old01("shake_start");
/** 앞 증분 소리 토글 Key 다. 옛 Key 라 조각을 이어 만든다. */
const OLD_TOGGLE = ["ux.omikuji_draw_i3", "01", "sound_toggle"].join(".");

/** 너비를 정하는 클래스 판정이다(TC-004 원문 정규식). */
const WIDTH_CLASS_RE = /^(border(-\d+)?|px-\d+|py-\d+|min-w-.+|w-.+|gap-\d+|text-(xs|sm|base|lg|xl|\d+xl)|font-.+|tracking-.+)$/;

/** 파일 머리: 소리 대역의 들리는 재생·소리 없는 재생 판정이 계획 1절 정의와 같다. */
function expectSoundDoubleHead(): void {
  const record = (muted: boolean, volume: number): PlayRecord => ({ src: SOUND_SHAKE, muted, volume, seq: 1 });
  expect([isAudible(record(false, 0.6)), isAudible(record(false, 0)), isAudible(record(true, 0.6))], "머리: 들리는 재생 판정").toEqual([true, false, false]);
  expect([isSilent(record(true, 0.6)), isSilent(record(false, 0.6))], "머리: 소리 없는 재생 판정").toEqual([true, false]);
}

/** TC 머리: 저장 키와 소리 파일 경로가 계획 값과 같다. */
function expectSoundHead(): void {
  expect(SOUND_PREF_KEY, "머리: SOUND_PREF_KEY").toBe(SOUND_PREF);
  expect({ ...OMIKUJI_SOUND_SRC }, "머리: OMIKUJI_SOUND_SRC").toEqual({ shake: SOUND_SHAKE, open: SOUND_OPEN });
}

/** 새 세계의 가짜 서버를 놓고 `remaining={3}` 패널을 그린 뒤 마운트 효과를 기다린다. */
async function startPanel(): Promise<{ server: FakeServer; container: HTMLElement }> {
  const world = makeWorld("memory");
  const server = fakeServer({ world, random: createSeededRandom(7) });
  const view = await renderPanel({ remaining: 3, lastResultPath: null });
  await flushMount();
  return { server, container: view.container };
}

/** 마운트 뒤 소리 대역 기록을 비운다. TC-005 는 이 시점부터 센다. */
function clearSound(sound: SoundDouble): void {
  sound.playLog.length = 0;
  sound.created.length = 0;
}

function widthClasses(el: Element): string[] {
  return (el.getAttribute("class") ?? "")
    .split(/\s+/)
    .filter((name) => WIDTH_CLASS_RE.test(name))
    .sort();
}

function silentOf(log: readonly PlayRecord[], src: string): PlayRecord[] {
  return log.filter((record) => record.src === src && isSilent(record));
}

function audibleOf(log: readonly PlayRecord[], src: string): PlayRecord[] {
  return log.filter((record) => record.src === src && isAudible(record));
}

/** 이동 기록에서 `src` 의 들리는 재생이 `router.replace` 보다 앞에 있다. */
function audibleBeforeReplace(log: EventLog, src: string): boolean {
  const played = log.entries.findIndex((entry) => entry.kind === "audio.play" && entry.detail === src);
  const replaced = log.indexOf("router.replace");
  return played >= 0 && replaced >= 0 && played < replaced;
}

/** 켜짐이 저장된 방문이다. 소리 대역과 이동 기록을 놓는다. 센서 문맥은 부르는 쪽이 정한다. */
function soundOnVisit(options: SoundDoubleOptions = {}): { sound: SoundDouble; log: EventLog } {
  window.localStorage.clear();
  window.localStorage.setItem(SOUND_PREF_KEY, "on");
  const log = createEventLog();
  installNavigation(log);
  const sound = installSoundDouble(options);
  logAudioPlays(log);
  return { sound, log };
}

// ---- TC-omikuji-draw-i5-004 ----

describe("TC-omikuji-draw-i5-004 소리 토글", () => {
  it("TC-omikuji-draw-i5-004 소리를 켜는 누름은 소리를 내지 않고 두 소리 파일을 한 번씩 받으며 켜기 전후 버튼의 너비를 정하는 클래스가 같다", async () => {
    expectSoundDoubleHead();
    expectSoundHead();
    window.localStorage.clear();
    installNavigation();
    installMotion("none");
    useFakeClock();
    const sound = installSoundDouble();
    const { container } = await startPanel();

    // (1) 꺼짐
    const off = one(container, TOGGLE, "(1) i4.01.sound_toggle");
    expect(off.tagName, "(1) 토글 요소").toBe("BUTTON");
    expect(off.getAttribute("aria-pressed"), "(1) aria-pressed").toBe("false");
    expect(soundFiles(sound.created), "(1) 소리 파일 요청").toEqual([]);
    expect(sound.playLog, "(1) 재생 기록").toEqual([]);
    const offClasses = widthClasses(off);

    // (2) 켠다
    const playsBefore = sound.playLog.length;
    fireEvent.click(off);
    const on = one(container, TOGGLE, "(2) i4.01.sound_toggle");
    expect(on.getAttribute("aria-pressed"), "(2) aria-pressed").toBe("true");
    expect(window.localStorage.getItem(SOUND_PREF_KEY), "(2) 저장된 값").toBe("on");
    expect([countPath(sound.created, SOUND_SHAKE), countPath(sound.created, SOUND_OPEN)], "(2) 두 소리 파일 요청 수").toEqual([1, 1]);
    expect(sound.playLog.slice(playsBefore).filter(isAudible), "(2) 켜는 누름 안의 들리는 재생").toEqual([]);
    const onClasses = widthClasses(on);
    expect(onClasses, "(2) 켜기 전후 너비 클래스").toEqual(offClasses);
    for (const [label, classes] of [["꺼짐", offClasses], ["켜짐", onClasses]] as const) {
      expect(classes, `(2) ${label} 클래스에 border-2`).not.toContain("border-2");
      expect(classes, `(2) ${label} 클래스에 px-4`).toContain("px-4");
    }

    // (3) 다시 끈다
    fireEvent.click(on);
    const offAgain = one(container, TOGGLE, "(3) i4.01.sound_toggle");
    expect(offAgain.getAttribute("aria-pressed"), "(3) aria-pressed").toBe("false");
    expect(window.localStorage.getItem(SOUND_PREF_KEY), "(3) 저장된 값").toBeNull();
    expect(widthClasses(offAgain), "(3) 끈 뒤 너비 클래스").toEqual(offClasses);
    expect([countPath(sound.created, SOUND_SHAKE), countPath(sound.created, SOUND_OPEN)], "(3) 끈 뒤에도 두 소리 파일 요청 수").toEqual([1, 1]);
    expect(document.querySelectorAll(`[data-ux-key="${OLD_TOGGLE}"]`), "(3) 앞 증분 소리 토글 Key 요소 수").toHaveLength(0);
  });
});

// ---- TC-omikuji-draw-i5-005 ----

const T005 = "TC-omikuji-draw-i5-005 소리가 켜져 있으면 누르는 순간 소리를 풀어 두어 첫 효과음이 거부되지 않고 두 번째 누름은 아무것도 하지 않으며 꺼져 있으면 아무것도 하지 않는다";

/** TC-005 머리: 소리 상수와 누르고 있기 시간이 계획 값과 같은 꼴이다. */
function expectHead005(): void {
  expectSoundDoubleHead();
  expectSoundHead();
  expect(typeof HOLD_ADVANCE_MS === "number" && HOLD_ADVANCE_MS > 0, `머리: HOLD_ADVANCE_MS(${HOLD_ADVANCE_MS})`).toBe(true);
}

describe("TC-omikuji-draw-i5-005 누르는 순간 소리 풀기", () => {
  // red-first 판정은 TC 안의 모든 테스트가 assertion 실패여야 통과라 (가)~(마) 를 한 `it` 으로 묶고 항목 사이에 렌더를 정리한다.
  it(`${T005} (가)(나)(다)(라)(마)`, async () => {
    await runSteps(
      [
        ["(가)", tc005Ka],
        ["(나)", tc005Na],
        ["(다)", tc005Da],
        ["(라)", tc005Ra],
        ["(마)", tc005Ma],
      ],
      resetWidgetWorld,
    );
  });

  async function tc005Ka(): Promise<void> {
    expectHead005();
    const { sound, log } = soundOnVisit({ iosRule: true });
    const permission = installMotionPermission();
    useFakeClock();
    const { server, container } = await startPanel();
    clearSound(sound);

    fireEvent.click(one(container, SHAKE_START, "(가) old01.shake_start"));
    // 권한을 풀기 전이다. 누름 처리기가 돌아온 직후의 기록이다.
    expect(permission.calls(), "(가) 누른 직후 requestPermission 호출 수").toBe(1);
    const atPress = sound.playLog.slice();
    expect([silentOf(atPress, SOUND_SHAKE).length >= 1, silentOf(atPress, SOUND_OPEN).length >= 1], "(가) 권한 전 두 파일의 소리 없는 재생이 있다").toEqual([true, true]);
    expect(atPress.filter(isAudible), "(가) 권한 전 들리는 재생").toEqual([]);

    permission.grant();
    await flushMount();
    server.net = "hold";
    sendMotion(shakeEvents(SHAKE_AMP, SHAKE_NEED + 2));
    expect(await until(() => server.pending() === 1), "(가) 게이지가 차서 발급 요청이 나간다").toBe(true);
    const shakes = audibleOf(sound.playLog, SOUND_SHAKE);
    expect(shakes.length, "(가) 흔들기 소리의 들리는 재생 수").toBeGreaterThanOrEqual(1);
    const firstShake = shakes[0] as PlayRecord;
    expect(firstShake.rejected, "(가) 첫 흔들기 소리가 거부되지 않는다").toBeUndefined();
    const silentSeq = Math.max(...silentOf(atPress, SOUND_SHAKE).map((r) => r.seq), ...silentOf(atPress, SOUND_OPEN).map((r) => r.seq));
    expect(firstShake.seq, "(가) 첫 흔들기 소리는 두 소리 없는 재생 뒤다").toBeGreaterThan(silentSeq);

    server.release();
    expect(await until(() => replaceSpy.mock.calls.length >= 1), "(가) 응답을 푼 뒤 router.replace").toBe(true);
    const opens = audibleOf(sound.playLog, SOUND_OPEN);
    expect(opens.length, "(가) 펴는 소리의 들리는 재생 수").toBeGreaterThanOrEqual(1);
    expect(opens[0]?.rejected, "(가) 펴는 소리가 거부되지 않는다").toBeUndefined();
    expect(audibleBeforeReplace(log, SOUND_OPEN), "(가) 펴는 소리가 router.replace 보다 앞이다").toBe(true);
    expect(sound.playLog.filter((record) => record.rejected === true), "(가) 거부된 재생").toEqual([]);
  }

  async function tc005Na(): Promise<void> {
    expectHead005();
    const { sound, log } = soundOnVisit({ iosRule: true });
    installMotion("none");
    useFakeClock();
    const { server, container } = await startPanel();
    clearSound(sound);
    const hold = one(container, HOLD, "(나) i4.01.hold_draw");

    fireEvent.pointerDown(hold);
    const atPress = sound.playLog.slice();
    expect([silentOf(atPress, SOUND_SHAKE).length >= 1, silentOf(atPress, SOUND_OPEN).length >= 1], "(나) 누른 직후 두 파일의 소리 없는 재생이 있다").toEqual([true, true]);
    expect(atPress.filter(isAudible), "(나) 누른 직후 들리는 재생").toEqual([]);

    server.net = "hold";
    advance(HOLD_ADVANCE_MS);
    fireEvent.pointerUp(hold);
    expect(await until(() => server.pending() === 1), "(나) 게이지가 차서 발급 요청이 나간다").toBe(true);
    const shakes = audibleOf(sound.playLog, SOUND_SHAKE);
    expect(shakes.length, "(나) 흔들기 소리의 들리는 재생 수").toBeGreaterThanOrEqual(1);
    expect(shakes[0]?.rejected, "(나) 첫 흔들기 소리가 거부되지 않는다").toBeUndefined();

    server.release();
    expect(await until(() => replaceSpy.mock.calls.length >= 1), "(나) 응답을 푼 뒤 router.replace").toBe(true);
    expect(audibleOf(sound.playLog, SOUND_OPEN).length, "(나) 펴는 소리의 들리는 재생 수").toBeGreaterThanOrEqual(1);
    expect(audibleBeforeReplace(log, SOUND_OPEN), "(나) 펴는 소리가 router.replace 보다 앞이다").toBe(true);
    expect(sound.playLog.filter((record) => record.rejected === true), "(나) 거부된 재생").toEqual([]);
  }

  async function tc005Da(): Promise<void> {
    expectHead005();
    const { sound } = soundOnVisit({ iosRule: true });
    installMotion("none");
    useFakeClock();
    const { container } = await startPanel();
    clearSound(sound);
    const hold = one(container, HOLD, "(다) i4.01.hold_draw");

    // 첫 누름을 중간에 놓아 취소한다. 이 누름에서 두 요소가 풀린다.
    fireEvent.pointerDown(hold);
    expect([silentOf(sound.playLog, SOUND_SHAKE).length >= 1, silentOf(sound.playLog, SOUND_OPEN).length >= 1], "(다) 첫 누름에서 두 파일이 풀린다").toEqual([true, true]);
    advance(Math.floor(HOLD_ADVANCE_MS / 2));
    fireEvent.pointerUp(hold);
    const afterCancel = sound.playLog.length;

    fireEvent.pointerDown(one(container, HOLD, "(다) 다시 누를 i4.01.hold_draw"));
    expect(sound.playLog.length, `(다) 두 번째 누름 직후 재생 기록 수(늘어난 기록: ${JSON.stringify(sound.playLog.slice(afterCancel))})`).toBe(afterCancel);
  }

  async function tc005Ra(): Promise<void> {
    expectHead005();
    window.localStorage.clear();
    installNavigation();
    const sound = installSoundDouble({ iosRule: true });
    const permission = installMotionPermission();
    useFakeClock();
    const { server, container } = await startPanel();
    clearSound(sound);

    // 흔들기 시작을 누르고 권한을 풀어 한 번 뽑는다.
    fireEvent.click(one(container, SHAKE_START, "(라) old01.shake_start"));
    expect(permission.calls(), "(라) 꺼짐에서도 센서 권한 요청").toBe(1);
    permission.grant();
    await flushMount();
    sendMotion(shakeEvents(SHAKE_AMP, SHAKE_NEED + 2));
    expect(await until(() => replaceSpy.mock.calls.length >= 1), "(라) 흔들기로 뽑은 뒤 router.replace").toBe(true);
    expect(issueRequests(server), "(라) 흔들기 뽑기 요청 수").toBe(1);

    // 새 렌더에서 꾹 눌러서 한 번 뽑는다.
    cleanup();
    const second = await renderPanel({ remaining: 3, lastResultPath: null });
    await flushMount();
    pressHold(one(second.container, HOLD, "(라) i4.01.hold_draw"), HOLD_ADVANCE_MS);
    expect(await until(() => replaceSpy.mock.calls.length >= 2), "(라) 꾹 눌러 뽑은 뒤 router.replace").toBe(true);
    expect(issueRequests(server), "(라) 두 뽑기 요청 수").toBe(2);

    expect(sound.playLog, "(라) 재생 기록").toEqual([]);
    expect(soundFiles(sound.created), "(라) 소리 파일 요청").toEqual([]);
    expect(soundFetches(server), "(라) 가짜 서버가 받은 /omikuji/sound/ 요청").toBe(0);
  }

  async function tc005Ma(): Promise<void> {
    expectHead005();
    const { sound } = soundOnVisit({ rejectAll: true });
    installMotion("none");
    useFakeClock();
    const runtime = collectRuntimeErrors();
    const { server, container } = await startPanel();
    clearSound(sound);

    pressHold(one(container, HOLD, "(마) i4.01.hold_draw"), HOLD_ADVANCE_MS);
    expect(await until(() => replaceSpy.mock.calls.length >= 1), "(마) 뽑은 뒤 router.replace").toBe(true);
    await pause(30);

    expect(sound.playLog.some((record) => record.rejected === true), "(마) 대역이 재생을 거부했다").toBe(true);
    expect(issueRequests(server), "(마) 뽑기 요청 수").toBe(1);
    expect(replaceSpy, "(마) router.replace").toHaveBeenCalledTimes(1);
    expect(runtime.errors, `(마) 모은 오류: ${runtime.errors.map((text) => text.slice(0, 120)).join(" | ")}`).toEqual([]);
    expect(document.querySelectorAll('[role="alert"]'), "(마) 화면 전체의 role=alert 요소 수").toHaveLength(0);
  }
});
