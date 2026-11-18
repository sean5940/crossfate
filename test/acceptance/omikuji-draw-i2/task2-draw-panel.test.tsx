// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 뽑기 패널 인수 시험이다. TC-omikuji-draw-i2-002·012 를 다룬다(oracle: widget).
 * 002 는 기다리는 동안 단계 이름이 없고 연결이 끊기거나 서버가 실패하면 횟수가 그대로이며 「다시 시도」 가 같은 요청 키로 1건만 나가는지,
 * 012 는 소리·진동이 기본 꺼짐이고 켰을 때만 채우는 동안과 결과가 열릴 때 나며 고른 값이 새로고침 뒤에도 남는지 본다.
 *
 * 머리 단언은 TASK-0a 가 채운 값(`OMIKUJI_DRAW_COPY_KO`·`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`)만 구현과 견준다.
 * 기다림·실패·다시 시도·소리 토글은 이 에픽 Key(`ux.omikuji_draw_i2.01.*`)로 찾고 그 밖 뽑기 화면 Key 는 앞 증분 값(`ux.omikuji_draw.01.*`)으로 찾는다.
 * 저장소는 `db: 'memory'` 만 쓴다. 누르고 있기는 가짜 타이머를 `HOLD_ADVANCE_MS` 만큼 앞당겨 채운다.
 */

import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_DRAW_COPY_KO } from "@/components/omikuji/copy";
import { OMIKUJI_SOUND_SRC, SOUND_PREF_KEY } from "@/components/omikuji/sound";
import type { MemoryDrawStore } from "@/server/omikuji/memory-draw-store";
import { createSeededRandom } from "@/server/omikuji/random";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { DAY0, GRADES, GRADE_NAMES, key, oldKey, resultPathOf } from "./support/constants";
import { fakeServer, type FakeServer } from "./support/fake-server";
import { norm } from "./support/helpers";
import {
  advance,
  createEventLog,
  flushMount,
  installAudioDouble,
  installNavigation,
  installMotion,
  installVibrate,
  pressHold,
  replaceSpy,
  resetWidgetWorld,
  useFakeClock,
} from "./support/browser";
import { allByKey, describeError, logAudioPlays, pause, renderPanel, resetTask2Doubles, tabbable, textOf, until } from "./support/task2";
import { makeWorld, type OmikujiTestWorld } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  resetTask2Doubles();
  resetWidgetWorld();
});

const HOLD = oldKey("01.hold_button");

/** 누르고 있기를 쓰는 문맥이다: 이동 기록·센서 없음·가짜 타이머. 패널을 그리기 전에 부른다. */
function openContext(log?: ReturnType<typeof createEventLog>): void {
  installNavigation(log);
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

/** 요청 본문의 `requestKey` 다. 요청이 없으면 undefined 다. */
function requestKeyOf(server: FakeServer, index: number): unknown {
  const text = server.requests[index]?.bodyText;
  return text === undefined ? undefined : (JSON.parse(text) as Record<string, unknown>).requestKey;
}

/** 접근 가능한 이름이다. `aria-label` 이 있으면 그 값이고 없으면 안쪽 글이다. */
function accessibleNameOf(el: Element): string {
  return el.getAttribute("aria-label") ?? textOf(el);
}

function holdButtonOf(container: HTMLElement, label: string): Element {
  const button = allByKey(container, HOLD)[0] ?? null;
  expect(button, `${label} 누를 01.hold_button`).not.toBeNull();
  return button as Element;
}

// ---- TC-omikuji-draw-i2-002 ----

const T002 = "TC-omikuji-draw-i2-002 기다리는 동안 단계 이름이 없고 연결이 끊기거나 서버가 실패하면 횟수가 그대로이며 「다시 시도」 는 같은 요청 키로 1건 보낸다";

/** 머리 단언이다. 기다림·실패·다시 시도 문구가 구현의 같은 칸과 글자째 같다. */
function expectHead002(): void {
  expect(OMIKUJI_DRAW_COPY_KO.waiting, "머리: waiting 문구").toBe("뽑기를 받는 중이에요");
  expect(OMIKUJI_DRAW_COPY_KO.failOffline, "머리: failOffline 문구").toBe("인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요.");
  expect(OMIKUJI_DRAW_COPY_KO.failServer, "머리: failServer 문구").toBe("뽑기를 받지 못했어요. 남은 횟수는 그대로예요.");
  expect(OMIKUJI_DRAW_COPY_KO.retry, "머리: retry 문구").toBe("다시 시도");
}

/** 옛 기다림·실패·다시 시도 Key 가 화면에 없다. */
function expectNoOldFailKeys(container: HTMLElement, label: string): void {
  for (const element of ["01.waiting_message", "01.fail_message", "01.retry_button"]) {
    expect(allByKey(container, oldKey(element)), `${label} 옛 Key ${oldKey(element)} 개수`).toHaveLength(0);
  }
}

/** 실패 화면을 본 뒤 「다시 시도」 를 한 번 눌러 같은 요청 키로 1건 더 나가고 발급되는지 본다. 가짜 서버는 정상 모드여야 한다. */
async function retryOnce(container: HTMLElement, server: FakeServer, world: OmikujiTestWorld, label: string): Promise<void> {
  // 가짜 타이머 아래라 타이머로 거는 자동 재전송은 시간을 앞당겨야 드러난다. 30초를 흘려도 요청이 1건이어야 한다.
  advance(30_000);
  await pause(30);
  expect(server.requests, `${label} 다시 시도 전까지 나간 요청 수`).toHaveLength(1);
  const failedKey = requestKeyOf(server, 0);
  const retry = allByKey(container, key("01.retry_button"))[0] ?? null;
  expect(retry, `${label} 누를 01.retry_button`).not.toBeNull();
  fireEvent.click(retry as Element);
  await until(() => server.requests.length >= 2 && replaceSpy.mock.calls.length >= 1);
  await pause(30);
  expect(server.requests, `${label} 다시 시도 뒤 나간 요청 수`).toHaveLength(2);
  expect(requestKeyOf(server, 1), `${label} 다시 보낸 요청의 requestKey 가 실패한 요청과 같다`).toBe(failedKey);
  expect(await world.store.listDrawRows(), `${label} 다시 시도 뒤 행`).toHaveLength(1);
  expect(replaceSpy.mock.calls, `${label} 다시 시도 뒤 replace 호출 수`).toHaveLength(1);
}

describe("TC-omikuji-draw-i2-002 기다림과 실패와 다시 시도", () => {
  it(`${T002} (응답 대기)`, async () => {
    expectHead002();
    openContext();
    const { server, container } = await startPanel(2);
    server.net = "hold";

    pressHold(holdButtonOf(container, "(가)"), HOLD_ADVANCE_MS);
    await until(() => server.pending() === 1);

    const waiting = allByKey(container, key("01.waiting_message"));
    expect(waiting, "(가) 응답 전 01.waiting_message 개수").toHaveLength(1);
    expect(textOf(waiting[0]), "(가) 01.waiting_message 글").toBe(OMIKUJI_DRAW_COPY_KO.waiting);
    expect(waiting[0]?.getAttribute("role"), "(가) 01.waiting_message 의 role").toBe("status");
    const screen = norm(container.textContent ?? "");
    for (const grade of GRADES) expect(screen.includes(GRADE_NAMES[grade]), `(가) 기다리는 동안 화면 글에 단계 이름 ${GRADE_NAMES[grade]} 이 없다`).toBe(false);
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
    expect(textOf(failures[0]), "(나) 01.fail_message 글").toBe(OMIKUJI_DRAW_COPY_KO.failOffline);
    expect(failures[0]?.getAttribute("role"), "(나) 01.fail_message 의 role").toBe("alert");
    expect(allByKey(container, key("01.retry_button")), "(나) 01.retry_button 개수").toHaveLength(1);
    expect(textOf(allByKey(container, oldKey("01.remaining"))[0]), "(나) 끊긴 뒤 old01.remaining 글").toBe("오늘 남은 뽑기 3번");
    expect(await world.store.listDrawRows(), "(나) 끊긴 뒤 행").toHaveLength(0);
    expectNoOldFailKeys(container, "(나)");

    server.net = "normal";
    await retryOnce(container, server, world, "(나)");
  });

  it(`${T002} (서버 실패)`, async () => {
    expectHead002();
    openContext();
    const { world, server, container } = await startPanel(2);
    (world.store as MemoryDrawStore).failNext("issueDraw");

    pressHold(holdButtonOf(container, "(다)"), HOLD_ADVANCE_MS);
    await until(() => allByKey(container, key("01.fail_message")).length > 0);

    const failures = allByKey(container, key("01.fail_message"));
    expect(failures, "(다) 서버가 실패한 뒤 01.fail_message 개수").toHaveLength(1);
    expect(textOf(failures[0]), "(다) 01.fail_message 글").toBe(OMIKUJI_DRAW_COPY_KO.failServer);
    expect(textOf(allByKey(container, oldKey("01.remaining"))[0]), "(다) 서버가 실패한 뒤 old01.remaining 글").toBe("오늘 남은 뽑기 3번");
    expect(await world.store.listDrawRows(), "(다) 서버가 실패한 뒤 행").toHaveLength(0);
    expectNoOldFailKeys(container, "(다)");

    await retryOnce(container, server, world, "(다)");
  });
});

// ---- TC-omikuji-draw-i2-012 ----

const T012 = "TC-omikuji-draw-i2-012 소리·진동은 기본 꺼짐이고 켰을 때만 채우는 동안과 결과가 열릴 때 나며 고른 값이 새로고침 뒤에도 남는다";
const TOGGLE = key("01.sound_toggle");

/** 머리 단언이다. 저장 키·소리 자산 경로·토글 문구가 구현의 같은 칸과 글자째 같다. */
function expectHead012(): void {
  expect(SOUND_PREF_KEY, "머리: SOUND_PREF_KEY").toBe("omikuji:sound");
  expect({ ...OMIKUJI_SOUND_SRC }, "머리: OMIKUJI_SOUND_SRC").toEqual({ shake: "/omikuji/sound/shake.mp3", open: "/omikuji/sound/open.mp3" });
  expect(OMIKUJI_DRAW_COPY_KO.soundToggle, "머리: soundToggle 문구").toBe("소리·진동 켜기");
}

/** 소리 토글 하나가 button 이고 이름이 「소리·진동 켜기」 인지 보고 그 요소를 낸다. */
function toggleOf(container: HTMLElement, label: string): Element {
  const toggles = allByKey(container, TOGGLE);
  expect(toggles, `${label} 01.sound_toggle 개수`).toHaveLength(1);
  const toggle = toggles[0] as Element;
  expect(toggle.tagName, `${label} 01.sound_toggle 요소`).toBe("BUTTON");
  expect(accessibleNameOf(toggle), `${label} 01.sound_toggle 의 접근 가능한 이름`).toBe("소리·진동 켜기");
  return toggle;
}

describe("TC-omikuji-draw-i2-012 소리와 진동", () => {
  it(`${T012} (가) 처음에는 꺼져 있고 뽑는 동안 소리도 진동도 나지 않는다`, async () => {
    expectHead012();
    window.localStorage.clear();
    openContext();
    const audio = installAudioDouble();
    const vibration = installVibrate();
    const { server, container } = await startPanel(12);

    expect(toggleOf(container, "(가)").getAttribute("aria-pressed"), "(가) aria-pressed").toBe("false");
    pressHold(holdButtonOf(container, "(가)"), HOLD_ADVANCE_MS);
    await until(() => replaceSpy.mock.calls.length >= 1);

    expect(audio.plays, "(가) 뽑기 내내 play 기록(소리 없는 재생 포함)").toHaveLength(0);
    expect(vibration.calls, "(가) navigator.vibrate 호출").toHaveLength(0);
    expect(server.requests, "(가) 발급 요청").toHaveLength(1);
  });

  it(`${T012} (나) 켜면 채우는 동안 마른 산가지 소리가 나고 결과가 열리기 직전에 종이 소리가 나며 진동도 난다`, async () => {
    expectHead012();
    window.localStorage.clear();
    const log = createEventLog();
    openContext(log);
    const audio = installAudioDouble();
    logAudioPlays(log);
    const vibration = installVibrate();
    const { server, container } = await startPanel(12);

    const toggle = toggleOf(container, "(나)");
    expect(tabbable(toggle), "(나) 01.sound_toggle 이 키보드로 닿는다").toBe(true);
    (toggle as HTMLElement).focus();
    expect(document.activeElement === toggle, "(나) focus() 뒤 활성 요소").toBe(true);
    fireEvent.click(toggle);
    expect(toggleOf(container, "(나) 누른 뒤").getAttribute("aria-pressed"), "(나) 누른 뒤 aria-pressed").toBe("true");
    expect(window.localStorage.getItem(SOUND_PREF_KEY), "(나) 저장된 값").toBe("on");

    server.net = "hold";
    pressHold(holdButtonOf(container, "(나)"), HOLD_ADVANCE_MS);
    await until(() => server.pending() === 1);
    const beforeRequest = audio.audible().map((play) => play.src);
    const heardBefore = audio.audible().length;
    server.release();
    await until(() => replaceSpy.mock.calls.length >= 1);
    const afterRequest = audio.audible().slice(heardBefore).map((play) => play.src);

    expect(beforeRequest, "(나) 요청 전 구간의 들리는 재생").toContain(OMIKUJI_SOUND_SRC.shake);
    expect(afterRequest, "(나) 요청 뒤 구간의 들리는 재생").toContain(OMIKUJI_SOUND_SRC.open);
    const openAt = log.entries.findLastIndex((entry) => entry.kind === "audio.play" && entry.detail === OMIKUJI_SOUND_SRC.open);
    expect(openAt, "(나) 종이 소리 기록 위치").toBeGreaterThanOrEqual(0);
    expect(openAt, "(나) 종이 소리가 router.replace 보다 앞이다").toBeLessThan(log.indexOf("router.replace"));
    expect(vibration.calls.length, "(나) navigator.vibrate 호출 수").toBeGreaterThanOrEqual(1);
    expect(server.requests, "(나) 발급 요청").toHaveLength(1);
  });

  it(`${T012} (다) 새로고침 뒤에도 켜짐이 남고 다시 누르면 꺼지며 저장 값이 지워진다`, async () => {
    expectHead012();
    window.localStorage.clear();
    openContext();
    installAudioDouble();
    installVibrate();
    let view = await renderPanel({ remaining: 3, lastResultPath: null });
    await flushMount();
    fireEvent.click(toggleOf(view.container, "(다)"));
    expect(window.localStorage.getItem(SOUND_PREF_KEY), "(다) 켠 뒤 저장된 값").toBe("on");

    cleanup();
    view = await renderPanel({ remaining: 3, lastResultPath: null });
    await flushMount();
    expect(toggleOf(view.container, "(다) 새로고침 뒤").getAttribute("aria-pressed"), "(다) 새로고침 뒤 aria-pressed").toBe("true");

    fireEvent.click(toggleOf(view.container, "(다) 새로고침 뒤"));
    expect(toggleOf(view.container, "(다) 끈 뒤").getAttribute("aria-pressed"), "(다) 끈 뒤 aria-pressed").toBe("false");
    expect(window.localStorage.getItem(SOUND_PREF_KEY), "(다) 끈 뒤 저장된 값").toBeNull();
  });

  it(`${T012} (라) 진동이 없는 기기에서 켜짐으로 뽑아도 오류 없이 소리만 난다`, async () => {
    expectHead012();
    window.localStorage.setItem(SOUND_PREF_KEY, "on");
    openContext();
    const audio = installAudioDouble();
    installVibrate({ supported: false });
    const errors: string[] = [];
    const errorSpy = vi.spyOn(console, "error").mockImplementation((...args: unknown[]) => {
      const text = args.map(String).join(" ");
      // 시험 도구가 내는 act 경고는 화면 오류가 아니라서 센 오류에서 뺀다.
      if (!/not wrapped in act|inside a test was not/.test(text)) errors.push(text);
    });
    let server: FakeServer | null = null;
    try {
      const started = await startPanel(12);
      server = started.server;
      pressHold(holdButtonOf(started.container, "(라)"), HOLD_ADVANCE_MS);
      await until(() => replaceSpy.mock.calls.length >= 1);
    } catch (error) {
      errors.push(describeError(error));
    } finally {
      errorSpy.mockRestore();
    }

    expect(errors, "(라) 렌더 중 난 오류").toEqual([]);
    expect(audio.audible().length, "(라) 들리는 재생 수").toBeGreaterThanOrEqual(1);
    expect(server?.requests, "(라) 발급 요청").toHaveLength(1);
  });

  it(`${T012} (마) 소진 상태에는 소리 토글이 없고 남은 횟수가 있으면 있다`, async () => {
    expectHead012();
    window.localStorage.clear();
    openContext();

    const open = await renderPanel({ remaining: 3, lastResultPath: null });
    await flushMount();
    expect(allByKey(open.container, TOGGLE), "(마) 남은 횟수 3 의 01.sound_toggle 개수").toHaveLength(1);

    cleanup();
    const spent = await renderPanel({ remaining: 0, lastResultPath: resultPathOf(DAY0, 3) });
    await flushMount();
    expect(allByKey(spent.container, TOGGLE), "(마) 소진 상태의 01.sound_toggle 개수").toHaveLength(0);
  });
});
