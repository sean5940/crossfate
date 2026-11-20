// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 뽑기 패널의 소리·진동 인수 시험이다. TC-omikuji-draw-i3-014 를 다룬다(oracle: widget).
 * 소리·진동이 기본 꺼짐이고 켰을 때만 채우는 동안과 결과가 열릴 때 나며 고른 값이 새로고침 뒤에도 남고 진동이 없어도 뽑히는지 본다.
 *
 * 머리 단언은 TASK-0a 가 채운 값(`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`·`OMIKUJI_DRAW_COPY_KO.soundToggle`)만 구현과 견준다.
 * 소리 토글은 이 에픽 Key(`ux.omikuji_draw_i3.01.*`)로 찾고 누르고 있기 단추는 첫 증분 Key(`ux.omikuji_draw.01.*`)로 찾는다.
 * 옛 앞 증분 Key(`ux.omikuji_draw_i2.01.sound_toggle`)는 어느 경우에도 화면에 없어야 한다.
 * 저장소는 `db: 'memory'` 만 쓴다. 누르고 있기는 가짜 타이머를 `HOLD_ADVANCE_MS` 만큼 앞당겨 채운다.
 */

import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_DRAW_COPY_KO } from "@/components/omikuji/copy";
import { OMIKUJI_SOUND_SRC, SOUND_PREF_KEY } from "@/components/omikuji/sound";
import { createSeededRandom } from "@/server/omikuji/random";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { DAY0, i2Key, key, oldKey, resultPathOf } from "./support/constants";
import { fakeServer, type FakeServer } from "./support/fake-server";
import { allByKey, describeError, tabbable, textOf } from "./support/helpers";
import {
  createEventLog,
  flushMount,
  installAudioDouble,
  installMotion,
  installNavigation,
  installVibrate,
  pressHold,
  replaceSpy,
  resetWidgetWorld,
  useFakeClock,
} from "./support/browser";
import { logAudioPlays, renderPanel, until } from "./support/ui";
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

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  resetWidgetWorld();
});

const TITLE = "TC-omikuji-draw-i3-014 소리·진동은 기본 꺼짐이고 켰을 때만 채우는 동안과 결과가 열릴 때 나며 고른 값이 새로고침 뒤에도 남고 진동이 없어도 뽑힌다";
const TOGGLE = key("01.sound_toggle");
const HOLD = "ux.omikuji_draw_i4.01.hold_draw";

/** 머리: 저장 키·소리 자산 경로·토글 문구가 계획 값과 같다. */
function expectHead(): void {
  expect(SOUND_PREF_KEY, "머리: SOUND_PREF_KEY").toBe("omikuji:sound");
  expect({ ...OMIKUJI_SOUND_SRC }, "머리: OMIKUJI_SOUND_SRC").toEqual({ shake: "/omikuji/sound/shake.wav", open: "/omikuji/sound/open.wav" });
  expect(OMIKUJI_DRAW_COPY_KO.soundToggle, "머리: soundToggle 문구").toBe("소리·진동 켜기");
}

/** 누르고 있기를 쓰는 문맥이다: 이동 기록·센서 없음·가짜 타이머. 패널을 그리기 전에 부른다. */
function openContext(log?: ReturnType<typeof createEventLog>): void {
  installNavigation(log);
  installMotion("none");
  useFakeClock();
}

/** 새 세계의 가짜 서버를 놓고 `remaining={3}` 패널을 그린 뒤 마운트 효과를 기다린다. */
async function startPanel(seedValue: number): Promise<{ server: FakeServer; container: HTMLElement }> {
  const world = makeWorld("memory");
  const server = fakeServer({ world, random: createSeededRandom(seedValue) });
  const view = await renderPanel({ remaining: 3, lastResultPath: null });
  await flushMount();
  return { server, container: view.container };
}

/** 접근 가능한 이름이다. `aria-label` 이 있으면 그 값이고 없으면 안쪽 글이다. */
function accessibleNameOf(el: Element): string {
  return el.getAttribute("aria-label") ?? textOf(el);
}

/** 옛 앞 증분 소리 토글 Key 가 화면에 없다. */
function expectNoI2Toggle(container: HTMLElement, label: string): void {
  expect(allByKey(container, i2Key("01.sound_toggle")), `${label} 옛 i2 Key 개수`).toHaveLength(0);
}

/** 소리 토글 하나가 button 이고 이름이 「소리·진동 켜기」 인지 보고 그 요소를 낸다. */
function toggleOf(container: HTMLElement, label: string): Element {
  const toggles = allByKey(container, TOGGLE);
  expect(toggles, `${label} 01.sound_toggle 개수`).toHaveLength(1);
  const toggle = toggles[0] as Element;
  expect(toggle.tagName, `${label} 01.sound_toggle 요소`).toBe("BUTTON");
  expect(toggle.getAttribute("type"), `${label} 01.sound_toggle 의 type`).toBe("button");
  expect(accessibleNameOf(toggle), `${label} 01.sound_toggle 의 접근 가능한 이름`).toBe("소리·진동 켜기");
  expectNoI2Toggle(container, label);
  return toggle;
}

function holdButtonOf(container: HTMLElement, label: string): Element {
  const button = allByKey(container, HOLD)[0] ?? null;
  expect(button, `${label} 누를 01.hold_button`).not.toBeNull();
  return button as Element;
}

describe("TC-omikuji-draw-i3-014 소리와 진동", () => {
  it(`${TITLE} — (가) 처음에는 꺼져 있고 뽑는 동안 소리도 진동도 나지 않는다`, async () => {
    expectHead();
    window.localStorage.clear();
    openContext();
    const audio = installAudioDouble();
    const vibration = installVibrate();
    const { server, container } = await startPanel(14);

    expect(toggleOf(container, "(가)").getAttribute("aria-pressed"), "(가) aria-pressed").toBe("false");
    pressHold(holdButtonOf(container, "(가)"), HOLD_ADVANCE_MS);
    await until(() => replaceSpy.mock.calls.length >= 1);

    expect(audio.plays, "(가) 뽑기 내내 play 기록(소리 없는 재생 포함)").toHaveLength(0);
    expect(vibration.calls, "(가) navigator.vibrate 호출").toHaveLength(0);
    expect(server.requests, "(가) 발급 요청").toHaveLength(1);
  });

  it(`${TITLE} — (나) 켜면 채우는 동안 마른 산가지 소리가 나고 결과가 열리기 직전에 종이 소리가 나며 진동도 난다`, async () => {
    expectHead();
    window.localStorage.clear();
    const log = createEventLog();
    openContext(log);
    const audio = installAudioDouble();
    logAudioPlays(log);
    const vibration = installVibrate();
    const { server, container } = await startPanel(14);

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

  it(`${TITLE} — (다) 새로고침 뒤에도 켜짐이 남고 다시 누르면 꺼지며 저장 값이 지워진다`, async () => {
    expectHead();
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

  it(`${TITLE} — (라) 진동이 없는 기기에서 켜짐으로 뽑아도 오류 없이 소리만 난다`, async () => {
    expectHead();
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
    let container: HTMLElement | null = null;
    try {
      const started = await startPanel(14);
      server = started.server;
      container = started.container;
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
    expectNoI2Toggle(container as HTMLElement, "(라)");
  });

  it(`${TITLE} — (마) 소진 상태에는 소리 토글이 없고 남은 횟수가 있으면 있다`, async () => {
    expectHead();
    window.localStorage.clear();
    openContext();

    const open = await renderPanel({ remaining: 3, lastResultPath: null });
    await flushMount();
    expect(allByKey(open.container, TOGGLE), "(마) 남은 횟수 3 의 01.sound_toggle 개수").toHaveLength(1);
    expectNoI2Toggle(open.container, "(마) 남은 횟수 3");

    cleanup();
    const spent = await renderPanel({ remaining: 0, lastResultPath: resultPathOf(DAY0, 3) });
    await flushMount();
    expect(allByKey(spent.container, TOGGLE), "(마) 소진 상태의 01.sound_toggle 개수").toHaveLength(0);
    expectNoI2Toggle(spent.container, "(마) 소진 상태");
  });
});
