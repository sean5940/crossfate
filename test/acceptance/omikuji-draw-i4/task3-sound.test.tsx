// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 소리 파일을 받는 때 인수 시험이다. TC-omikuji-draw-i4-007 을 다룬다(oracle: widget).
 * 소리를 꺼 두면 효과음 파일 요청이 0건이고 켜면 두 파일을 받으며 켠 채 뽑으면 재생이 나고
 * 켜짐이 저장돼 있으면 화면이 열릴 때 받고 늦게 오거나 거부돼도 뽑기가 끝나는지 본다.
 *
 * 머리 단언은 TASK-0a 가 채운 값(`SOUND_PREF_KEY`·`OMIKUJI_SOUND_SRC`·`stubAudio`)만 견준다.
 * 「소리 파일 요청」 은 `stubAudio` 의 `created` 가운데 경로가 두 효과음 파일인 것이다. 대역은 패널을 그리기 전에 놓는다.
 * 소리 토글과 누르고 있기 단추는 이 에픽 Key(`ux.omikuji_draw_i4.01.*`)로 찾는다. 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_SOUND_SRC, SOUND_PREF_KEY } from "@/components/omikuji/sound";
import { createSeededRandom } from "@/test-support/seeded-random";
import { HOLD_ADVANCE_MS, stubAudio } from "@/test-support/omikuji";

import { SOUND_OPEN, SOUND_PREF, SOUND_SHAKE, k4, o3 } from "./support/constants";
import { fakeServer, type FakeServer } from "./support/fake-server";
import { createEventLog, type EventLog } from "./support/ga4";
import { allByKey, pathOf } from "./support/helpers";
import {
  collectRuntimeErrors,
  flushMount,
  installMotion,
  installNavigation,
  installVibrate,
  logStubAudioPlays,
  placeStubAudio,
  pressHold,
  replaceSpy,
  resetWidgetWorld,
  useFakeClock,
  type AudioStub,
} from "./support/browser";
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

const T007 = "TC-omikuji-draw-i4-007 소리를 꺼 두면 효과음 파일 요청이 0건이고 켜면 두 파일을 받으며 켠 채 뽑으면 재생이 나고 켜짐이 저장되면 화면이 열릴 때 받고 늦게 와도 뽑기가 끝난다";
const TOGGLE = k4("01.sound_toggle");
const HOLD = k4("01.hold_draw");

/** 머리: 저장 키·소리 파일 경로가 계획 값과 같고 소리 대역을 놓을 수 있다. */
function expectHead(): void {
  expect(SOUND_PREF_KEY, "머리: SOUND_PREF_KEY").toBe(SOUND_PREF);
  expect({ ...OMIKUJI_SOUND_SRC }, "머리: OMIKUJI_SOUND_SRC").toEqual({ shake: SOUND_SHAKE, open: SOUND_OPEN });
  expect(typeof stubAudio, "머리: stubAudio").toBe("function");
}

/** 누르고 있기를 쓰는 문맥이다: 이동 기록·센서 없음·가짜 타이머. 패널을 그리기 전에 부른다. */
function openContext(log?: EventLog): void {
  installNavigation(log);
  installMotion("none");
  useFakeClock();
}

/** 새 세계의 가짜 서버를 놓고 `remaining={3}` 패널을 그린 뒤 마운트 효과를 기다린다. */
async function startPanel(): Promise<{ server: FakeServer; container: HTMLElement }> {
  const world = makeWorld("memory");
  const server = fakeServer({ world, random: createSeededRandom(7) });
  const view = await renderPanel({ remaining: 3, lastResultPath: null });
  await flushMount();
  return { server, container: view.container };
}

/** 경로가 `src` 인 기록 수다. */
function countSrc(list: readonly string[], src: string): number {
  return list.map((item) => pathOf(item)).filter((path) => path === src).length;
}

/** 소리 파일 요청(`new Audio(src)` 가운데 효과음 파일)이다. */
function soundRequests(audio: AudioStub): string[] {
  return audio.created.map((src) => pathOf(src)).filter((path) => path === SOUND_SHAKE || path === SOUND_OPEN);
}

function issueRequests(server: FakeServer): number {
  return server.requests.filter((request) => request.method === "POST" && request.path === "/api/omikuji/draws").length;
}

function soundFetches(server: FakeServer): number {
  return server.requests.filter((request) => request.path.includes("/omikuji/sound/")).length;
}

/** `elementKey` 요소 하나를 낸다. 없으면 단언 실패로 멈춘다. */
function one(root: ParentNode, elementKey: string, label: string): Element {
  const list = allByKey(root, elementKey);
  expect(list, `${label} 개수`).toHaveLength(1);
  return list[0] as Element;
}

/** 소리 토글 하나가 button 인지 보고 그 요소를 낸다. 옛 Key 는 0개다. */
function toggleOf(container: HTMLElement, label: string): Element {
  const toggle = one(container, TOGGLE, `${label} 01.sound_toggle`);
  expect(toggle.tagName, `${label} 01.sound_toggle 요소`).toBe("BUTTON");
  expect(allByKey(container, o3("01.sound_toggle")), `${label} 옛 Key ${o3("01.sound_toggle")} 개수`).toHaveLength(0);
  return toggle;
}

/** 누르고 있기로 한 번 뽑고 `router.replace` 가 불릴 때까지 기다린다. */
async function holdDraw(container: HTMLElement, label: string): Promise<void> {
  pressHold(one(container, HOLD, `${label} 01.hold_draw`), HOLD_ADVANCE_MS);
  await until(() => replaceSpy.mock.calls.length >= 1);
}

describe("TC-omikuji-draw-i4-007 소리 파일을 받는 때", () => {
  it(`${T007} — (가) 저장소가 빈 브라우저에서는 렌더 직후와 뽑기 내내 소리 파일 요청과 재생과 진동이 없다`, async () => {
    expectHead();
    window.localStorage.clear();
    openContext();
    const audio = placeStubAudio();
    const vibration = installVibrate();
    const { server, container } = await startPanel();

    expect(toggleOf(container, "(가)").getAttribute("aria-pressed"), "(가) aria-pressed").toBe("false");
    expect(soundRequests(audio), "(가) 렌더 직후 소리 파일 요청").toEqual([]);
    await holdDraw(container, "(가)");

    expect(soundRequests(audio), "(가) 뽑기 내내 소리 파일 요청").toEqual([]);
    expect(audio.plays, "(가) play 기록").toEqual([]);
    expect(soundFetches(server), "(가) 가짜 서버가 받은 /omikuji/sound/ 요청").toBe(0);
    expect(vibration.calls, "(가) navigator.vibrate 호출").toHaveLength(0);
    expect(issueRequests(server), "(가) 발급 요청").toBe(1);
    expect(replaceSpy, "(가) router.replace").toHaveBeenCalledTimes(1);
  });

  it(`${T007} — (나) 켜는 누름에 두 파일을 한 번씩 받고 켠 채 뽑으면 채우는 동안 흔들기 소리와 결과가 열리기 전 펴는 소리가 난다`, async () => {
    expectHead();
    window.localStorage.clear();
    const log = createEventLog();
    openContext(log);
    const audio = placeStubAudio();
    logStubAudioPlays(log);
    installVibrate();
    const { server, container } = await startPanel();

    fireEvent.click(toggleOf(container, "(나)"));
    expect([countSrc(audio.created, SOUND_SHAKE), countSrc(audio.created, SOUND_OPEN)], "(나) 클릭 직후 두 소리 파일 요청 수").toEqual([1, 1]);
    expect(toggleOf(container, "(나) 켠 뒤").getAttribute("aria-pressed"), "(나) 켠 뒤 aria-pressed").toBe("true");
    expect(window.localStorage.getItem(SOUND_PREF_KEY), "(나) 저장된 값").toBe("on");
    const playsAtClick = audio.plays.length;

    server.net = "hold";
    pressHold(one(container, HOLD, "(나) 01.hold_draw"), HOLD_ADVANCE_MS);
    await until(() => server.pending() === 1);
    const whileHeld = audio.plays.slice(playsAtClick).map((src) => pathOf(src));
    const playsAtRelease = audio.plays.length;
    server.release();
    await until(() => replaceSpy.mock.calls.length >= 1);
    const afterRelease = audio.plays.slice(playsAtRelease).map((src) => pathOf(src));

    expect(whileHeld, "(나) 클릭 뒤부터 가짜 서버가 응답을 보류한 시점까지의 재생").toContain(SOUND_SHAKE);
    expect(afterRelease, "(나) 응답을 푼 뒤부터 이동까지의 재생").toContain(SOUND_OPEN);
    const openAt = log.entries.findLastIndex((entry) => entry.kind === "audio.play" && entry.detail === SOUND_OPEN);
    expect(openAt, "(나) 펴는 소리 기록 위치").toBeGreaterThanOrEqual(0);
    expect(openAt, "(나) 펴는 소리가 router.replace 보다 앞이다").toBeLessThan(log.indexOf("router.replace"));
    expect([countSrc(audio.created, SOUND_SHAKE), countSrc(audio.created, SOUND_OPEN)], "(나) 뽑은 뒤에도 두 소리 파일 요청 수").toEqual([1, 1]);
    expect(issueRequests(server), "(나) 발급 요청").toBe(1);
  });

  it(`${T007} — (다) 켜짐이 저장돼 있으면 누르지 않아도 화면이 열릴 때 두 파일을 받는다`, async () => {
    expectHead();
    window.localStorage.clear();
    window.localStorage.setItem(SOUND_PREF_KEY, "on");
    openContext();
    const audio = placeStubAudio();
    const { container } = await startPanel();

    expect([countSrc(audio.created, SOUND_SHAKE), countSrc(audio.created, SOUND_OPEN)], "(다) 마운트 뒤 두 소리 파일 요청 수").toEqual([1, 1]);
    expect(toggleOf(container, "(다)").getAttribute("aria-pressed"), "(다) aria-pressed").toBe("true");
  });

  it(`${T007} — (라) 켰다가 끄고 뽑으면 재생과 진동이 없고 저장 값이 지워진다`, async () => {
    expectHead();
    window.localStorage.clear();
    openContext();
    const audio = placeStubAudio();
    const vibration = installVibrate();
    const { container } = await startPanel();

    fireEvent.click(toggleOf(container, "(라) 켜기"));
    fireEvent.click(toggleOf(container, "(라) 끄기"));
    const playsBefore = audio.plays.length;
    await holdDraw(container, "(라)");

    expect(audio.plays.slice(playsBefore), "(라) 끈 뒤 뽑을 때의 재생").toEqual([]);
    expect(vibration.calls, "(라) navigator.vibrate 호출").toHaveLength(0);
    expect(window.localStorage.getItem(SOUND_PREF_KEY), "(라) 저장된 값").toBeNull();
    expect(toggleOf(container, "(라) 끈 뒤").getAttribute("aria-pressed"), "(라) 끈 뒤 aria-pressed").toBe("false");
  });

  it(`${T007} — (마) 소리 재생이 끝나지 않거나 거부돼도 오류 없이 뽑기가 끝나고 소리 실패 안내가 없다`, async () => {
    expectHead();
    for (const [label, options] of [
      ["(마) 늦게 오는 문맥", { delay: true }],
      ["(마) 거부 문맥", { reject: true }],
    ] as const) {
      window.localStorage.clear();
      openContext();
      placeStubAudio(options);
      const runtime = collectRuntimeErrors();
      const { server, container } = await startPanel();

      fireEvent.click(toggleOf(container, label));
      await holdDraw(container, label);
      await pause(30);

      expect(runtime.errors, `${label} 모은 오류: ${runtime.errors.map((text) => text.slice(0, 120)).join(" | ")}`).toEqual([]);
      expect(issueRequests(server), `${label} 발급 요청`).toBe(1);
      expect(replaceSpy, `${label} router.replace`).toHaveBeenCalledTimes(1);
      const alerts = [...document.querySelectorAll('[role="alert"]')].filter((el) => /소리|재생|불러오지/.test(el.textContent ?? ""));
      expect(alerts, `${label} 소리 실패·지연을 알리는 role=alert 요소`).toHaveLength(0);
      cleanup();
      resetWidgetWorld();
    }
  });

  it(`${T007} — (바) 문서 어디에도 효과음 파일을 받는 link preload·audio·source 요소가 없다`, async () => {
    expectHead();
    window.localStorage.clear();
    window.localStorage.setItem(SOUND_PREF_KEY, "on");
    openContext();
    placeStubAudio();
    await startPanel();

    const doc = new DOMParser().parseFromString(document.documentElement.outerHTML, "text/html");
    const tags = [...doc.querySelectorAll('link[rel="preload"], audio, source')].filter((el) => `${el.getAttribute("src") ?? ""} ${el.getAttribute("href") ?? ""}`.includes("/omikuji/sound/"));
    expect(tags.map((el) => el.outerHTML), "(바) 효과음 파일을 가리키는 link preload·audio·source").toEqual([]);
    expect(document.querySelectorAll(`[data-ux-key="${o3("01.sound_toggle")}"]`), `(바) 옛 Key ${o3("01.sound_toggle")} 개수`).toHaveLength(0);
  });
});
