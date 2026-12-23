// @vitest-environment jsdom

/**
 * 뽑기 판의 상자 흐름(ADR-0069 2.2·2.3)을 본다.
 * 상자 판이면 발급 응답 시각을 기준으로 장면을 뒤집고 OPEN_AT_MS 뒤 첫 프레임에 번호를 한 번 그린 다음 결과로 간다.
 * 소리가 켜져 있으면 같은 응답 시각에 딸깍·열림 두 소리를 한꺼번에 예약한다. SVG 판도 번호를 그린 뒤 결과로 간다.
 * 장면 모듈과 WebGL2 판별만 대역으로 바꾼다. 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";

import { fakeBoxSceneModule } from "@/test-support/omikuji-box";

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
const box = vi.hoisted(() => ({ webgl2: true, module: null as ReturnType<typeof import("@/test-support/omikuji-box").fakeBoxSceneModule> | null }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("../webgl-support", () => ({ canUseWebGL2: () => box.webgl2, releaseWebGL2Canvas: () => {} }));
vi.mock("../box-3d/load", () => ({
  loadBoxScene: () => {
    if (box.module === null) throw new Error("장면 대역이 없다");
    return box.module.load();
  },
}));
vi.mock("@/lib/analytics/client", () => ({ trackEvent: () => {} }));

import { OPEN_AT_MS } from "../box-3d/proto-constants";
import { OMIKUJI_DRAW_COPY_KO } from "../copy";
import { HOLD_DURATION_MS } from "../gauge";
import { AUDIO_CLOSE_DELAY_MS, OmikujiDrawPanel } from "../OmikujiDrawPanel";
import { uxKeyE20261119I2 } from "../ux-key";

vi.setConfig({ testTimeout: 60_000 });

const RESULT_PATH = "/santong/result/2026-12-21/1";
const STICK_KEY = "ux.epic_20261220.01.stick_number";

function stubFetch() {
  const fetchMock = vi.fn(() =>
    Promise.resolve({
      status: 200,
      ok: true,
      headers: { get: () => null },
      json: async () => ({ status: "issued", kstDay: "2026-12-21", drawIndex: 1, remaining: 2, resultPath: RESULT_PATH, replay: false, visit: "first", stickNo: 17 }),
    } as unknown as Response),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function audioParam() {
  return { value: 0, setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} };
}

/** 소스 마디 start 시각을 모은다. 두 소리가 각각 한 번씩 예약되는지 본다. */
function stubAudioContext() {
  const starts: number[] = [];
  const created: unknown[] = [];
  const resume = vi.fn(async () => {});
  const close = vi.fn(async () => {});
  class FakeAudioContext {
    currentTime = 0;
    sampleRate = 8000;
    destination = {};
    resume = resume;
    close = close;
    constructor() {
      created.push(this);
    }
    createGain() {
      return { connect: () => {}, gain: audioParam() };
    }
    createOscillator() {
      return { type: "sine", connect: () => {}, frequency: audioParam(), start: (when: number) => starts.push(when), stop: () => {} };
    }
  }
  vi.stubGlobal("AudioContext", FakeAudioContext);
  return { starts, created, resume, close };
}

function stubFetchWithoutStickNo() {
  const fetchMock = vi.fn(() =>
    Promise.resolve({
      status: 200,
      ok: true,
      headers: { get: () => null },
      json: async () => ({ status: "issued", kstDay: "2026-12-21", drawIndex: 1, remaining: 2, resultPath: RESULT_PATH, replay: true, visit: "first" }),
    } as unknown as Response),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

type ShakeSample = { tilt: number; strength: number };

function shakeCalls(scene: { calls: { name: string; args: unknown[] }[] } | undefined): ShakeSample[] {
  return (scene?.calls ?? []).filter((call) => call.name === "setShake").map((call) => call.args[0] as ShakeSample);
}

async function settle() {
  await act(async () => {
    for (let i = 0; i < 10; i += 1) await Promise.resolve();
  });
}

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

function mountPanel() {
  const sound = { prepare: vi.fn(), unlock: vi.fn(), play: vi.fn() };
  const view = render(<OmikujiDrawPanel remaining={3} lastResultPath={null} copy={OMIKUJI_DRAW_COPY_KO} sound={sound} storage={null} />);
  const q = (key: string) => view.container.querySelector(`[data-ux-key="${key}"]`);
  return { ...view, sound, q };
}

async function holdToDraw(q: (key: string) => Element | null) {
  const hold = q(uxKeyE20261119I2("01", "hold_draw"));
  if (hold === null) throw new Error("꾹 눌러서 뽑기 버튼이 없다");
  fireEvent.pointerDown(hold);
  await advance(HOLD_DURATION_MS);
  await settle();
}

let markSpy: MockInstance<Performance["mark"]>;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query }));
  markSpy = vi.spyOn(performance, "mark");
  box.webgl2 = true;
  box.module = fakeBoxSceneModule();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.sessionStorage.clear();
});

const numberShownMarks = () => markSpy.mock.calls.filter((call) => call[0] === "omikuji:number-shown").length;

describe("상자 판의 뽑기 흐름", () => {
  it("응답 시각으로 장면을 한 번 뒤집고 OPEN_AT_MS 뒤 첫 프레임에 번호 하나를 그린 다음 결과로 간다", async () => {
    stubFetch();
    const { q, container } = mountPanel();
    await settle();
    await advance(1500);
    expect(q("ux.three_js_bucket.01.bucket_slot")?.getAttribute("data-render")).toBe("webgl");

    await holdToDraw(q);
    const scene = box.module?.scenes[0];
    const flips = scene?.calls.filter((call) => call.name === "playFlip") ?? [];
    expect(flips).toHaveLength(1);
    expect(flips[0]?.args[0]).toBe(17);
    const t0 = flips[0]?.args[1] as number;

    await advance(t0 + OPEN_AT_MS - 1 - performance.now());
    expect(container.querySelectorAll(`[data-ux-key="${STICK_KEY}"]`)).toHaveLength(0);
    expect(router.replace).toHaveBeenCalledTimes(0);

    await advance(40);
    const numbers = container.querySelectorAll(`[data-ux-key="${STICK_KEY}"]`);
    expect(numbers).toHaveLength(1);
    expect(numbers[0]?.textContent).toBe("산가지 17번");
    expect(numberShownMarks()).toBe(1);
    expect(router.replace.mock.calls).toEqual([[RESULT_PATH]]);
    // 상자 판은 SVG 단계 기계를 돌리지 않는다.
    expect(q(uxKeyE20261119I2("01", "bucket"))?.getAttribute("data-stage")).toBe("idle");

    await advance(5000);
    expect(numberShownMarks()).toBe(1);
    expect(router.replace).toHaveBeenCalledTimes(1);
  });

  it("소리를 켜면 그 누름에서 AudioContext 를 하나 만들어 깨우고 응답 때 두 소리만 예약하며 open 효과음 파일은 틀지 않는다", async () => {
    stubFetch();
    const audio = stubAudioContext();
    const { q, sound } = mountPanel();
    await settle();
    await advance(1500);

    const toggle = q(uxKeyE20261119I2("01", "sound_toggle"));
    if (toggle === null) throw new Error("소리 토글이 없다");
    fireEvent.click(toggle);
    expect(audio.created).toHaveLength(1);
    expect(audio.resume).toHaveBeenCalledTimes(1);

    await holdToDraw(q);
    expect(audio.starts).toHaveLength(2);
    await advance(OPEN_AT_MS + 100);
    expect(audio.starts).toHaveLength(2);
    expect(audio.created).toHaveLength(1);
    expect(sound.play.mock.calls.filter((call) => call[0] === "open")).toHaveLength(0);
  });
});

describe("꾹 누르는 동안의 상자 흔들림", () => {
  it("상자 판에서 꾹 누르는 동안 게이지만큼 장면을 흔들고 떼면 흔들림을 0 으로 돌린다", async () => {
    const { q } = mountPanel();
    await settle();
    await advance(1500);
    expect(q("ux.three_js_bucket.01.bucket_slot")?.getAttribute("data-render")).toBe("webgl");
    const scene = box.module?.scenes[0];
    const before = shakeCalls(scene).length;

    const hold = q(uxKeyE20261119I2("01", "hold_draw"));
    if (hold === null) throw new Error("꾹 눌러서 뽑기 버튼이 없다");
    fireEvent.pointerDown(hold);
    await advance(HOLD_DURATION_MS / 2);
    const during = shakeCalls(scene).slice(before);
    expect(during.some((sample) => sample.strength > 0 && sample.tilt !== 0)).toBe(true);
    expect(during.every((sample) => sample.strength >= 0 && sample.strength <= 1)).toBe(true);

    fireEvent.pointerUp(hold);
    await settle();
    expect(shakeCalls(scene).at(-1)).toEqual({ tilt: 0, strength: 0 });
  });

  it("꾹 눌러 확정하면 뒤집기 전에 흔들림을 0 으로 돌린다", async () => {
    stubFetch();
    const { q } = mountPanel();
    await settle();
    await advance(1500);
    await holdToDraw(q);
    const calls = box.module?.scenes[0]?.calls ?? [];
    const flipAt = calls.findIndex((call) => call.name === "playFlip");
    expect(flipAt).toBeGreaterThan(-1);
    const shakesBeforeFlip = calls.slice(0, flipAt).filter((call) => call.name === "setShake");
    expect(shakesBeforeFlip.some((call) => (call.args[0] as ShakeSample).strength > 0)).toBe(true);
    expect(shakesBeforeFlip.at(-1)?.args[0]).toEqual({ tilt: 0, strength: 0 });
  });

  it("SVG 판에서는 꾹 눌러 확정하면 정한 흔들림 각도로 통을 흔든다", async () => {
    box.webgl2 = false;
    stubFetch();
    const { q } = mountPanel();
    await settle();
    await holdToDraw(q);
    const bucket = q(uxKeyE20261119I2("01", "bucket")) as HTMLElement | null;
    expect(bucket?.getAttribute("data-stage")).toBe("shake");
    expect(bucket?.style.getPropertyValue("--shake-angle")).toBe("8deg");
  });
});

describe("상자 판인데 번호가 없는 발급 응답", () => {
  it("SVG 상자를 보이고 단계 기계로 이어 가 결과로 간다", async () => {
    stubFetchWithoutStickNo();
    const { q } = mountPanel();
    await settle();
    await advance(1500);
    expect(q("ux.three_js_bucket.01.bucket_slot")?.getAttribute("data-render")).toBe("webgl");

    await holdToDraw(q);
    const bucket = q(uxKeyE20261119I2("01", "bucket"));
    expect(bucket?.closest("[hidden]")).toBeNull();
    expect(q("ux.epic_20261220.01.box_scene")?.hasAttribute("hidden")).toBe(true);
    expect(box.module?.scenes[0]?.calls.some((call) => call.name === "playFlip")).toBe(false);

    for (let i = 0; i < 20; i += 1) await advance(250);
    expect(router.replace.mock.calls).toEqual([[RESULT_PATH]]);
  });
});

describe("상자 판 소리 문맥 닫기", () => {
  it("결과로 옮길 때는 닫지 않고 판이 사라진 뒤 열림 소리가 끝날 만큼 기다려 한 번 닫는다", async () => {
    stubFetch();
    const audio = stubAudioContext();
    const { q, unmount } = mountPanel();
    await settle();
    await advance(1500);
    const toggle = q(uxKeyE20261119I2("01", "sound_toggle"));
    if (toggle === null) throw new Error("소리 토글이 없다");
    fireEvent.click(toggle);

    await holdToDraw(q);
    await advance(OPEN_AT_MS + 100);
    expect(router.replace).toHaveBeenCalledTimes(1);
    expect(audio.close).toHaveBeenCalledTimes(0);

    unmount();
    expect(audio.close).toHaveBeenCalledTimes(0);
    await advance(AUDIO_CLOSE_DELAY_MS - 1);
    expect(audio.close).toHaveBeenCalledTimes(0);
    await advance(1);
    expect(audio.close).toHaveBeenCalledTimes(1);
    await advance(5000);
    expect(audio.close).toHaveBeenCalledTimes(1);
  });
});

describe("SVG 판의 뽑기 흐름", () => {
  it("WebGL2 가 없어도 번호 하나를 그리고 표지를 한 번 남긴 뒤 결과로 간다", async () => {
    box.webgl2 = false;
    stubFetch();
    const { q, container } = mountPanel();
    await settle();
    expect(q("ux.three_js_bucket.01.bucket_slot")?.getAttribute("data-render")).toBe("fallback");

    await holdToDraw(q);
    // act 안에서는 단계마다 거는 타이머가 act 가 끝나야 걸리므로 잘게 나눠 옮긴다.
    for (let i = 0; i < 20; i += 1) await advance(250);

    const numbers = container.querySelectorAll(`[data-ux-key="${STICK_KEY}"]`);
    expect(numbers).toHaveLength(1);
    expect(numbers[0]?.textContent).toBe("산가지 17번");
    expect(numberShownMarks()).toBe(1);
    expect(router.replace.mock.calls).toEqual([[RESULT_PATH]]);
  });
});

describe("화면 상태별 산통 대체 글", () => {
  const altOf = (q: (key: string) => Element | null) => q("ux.epic_20261220.01.fallback_box")?.getAttribute("aria-label");

  it("기본에서 꾹 눌러 응답을 기다리면 멈춘 산통으로 바뀌고 뽑기가 실패하면 다시 세워 둔 산통이 된다", async () => {
    box.webgl2 = false;
    let fail: (reason: Error) => void = () => {};
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((_resolve, reject) => void (fail = reject))));
    const { q } = mountPanel();
    await settle();
    expect(altOf(q)).toBe(OMIKUJI_DRAW_COPY_KO.boxAlt.idle);

    await holdToDraw(q);
    expect(altOf(q)).toBe(OMIKUJI_DRAW_COPY_KO.boxAlt.waiting);

    fail(new TypeError("연결이 끊겼다"));
    await settle();
    for (let i = 0; i < 20; i += 1) await advance(250);
    expect(altOf(q)).toBe(OMIKUJI_DRAW_COPY_KO.boxAlt.failed);
  });

  it("오늘 횟수를 다 썼으면 쉬고 있는 산통이다", async () => {
    box.webgl2 = false;
    const { container } = render(
      <OmikujiDrawPanel remaining={0} lastResultPath={RESULT_PATH} copy={OMIKUJI_DRAW_COPY_KO} sound={{ prepare: vi.fn(), unlock: vi.fn(), play: vi.fn() }} storage={null} />,
    );
    await settle();
    expect(altOf((key) => container.querySelector(`[data-ux-key="${key}"]`))).toBe(OMIKUJI_DRAW_COPY_KO.boxAlt.exhausted);
  });
});

describe("뽑기 화면 차례", () => {
  it("상자 칸·소원 안내·게이지·꾹 눌러서 뽑기·소리 안내·오락 안내 차례로 그린다", () => {
    box.webgl2 = false;
    const { container } = mountPanel();
    const order = [
      "ux.three_js_bucket.01.bucket_slot",
      "ux.omikuji_draw.01.wish_hint",
      uxKeyE20261119I2("01", "gauge"),
      "ux.omikuji_draw.01.alt_hint",
      uxKeyE20261119I2("01", "hold_draw"),
      "ux.omikuji_shake_sound_haptics.01.feedback_note",
      "ux.epic_20261220.01.notice",
    ];
    const seen = Array.from(container.querySelectorAll("[data-ux-key]"))
      .map((el) => el.getAttribute("data-ux-key"))
      .filter((key): key is string => key !== null && order.includes(key));
    expect(seen).toEqual(order);
    expect(container.querySelector('[data-ux-key="ux.omikuji_shake_sound_haptics.01.feedback_note"]')?.textContent).toBe(OMIKUJI_DRAW_COPY_KO.soundNote);
    expect(container.querySelector('[data-ux-key="ux.epic_20261220.01.notice"]')?.textContent).toBe(OMIKUJI_DRAW_COPY_KO.entertainmentNote);
    const gauge = container.querySelector(`[data-ux-key="${uxKeyE20261119I2("01", "gauge")}"]`);
    expect(gauge?.getAttribute("role")).toBe("progressbar");
    expect(gauge?.className).toContain("h-3");
  });
});
