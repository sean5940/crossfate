// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * omikuji-draw-i4 인수 테스트(jsdom 환경)가 기대는 시험 환경과 브라우저 대역이 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task*.test.tsx` 파일에 있다.
 * 보는 것 첫째: 동의 문맥 렌더·GA4 대역·분석 초기화를 import 할 수 있다.
 * 보는 것 둘째: `next/navigation` 대체와 jsdom 에서 막히는 `sqliteD1` 대체가 서고 시험 세계가 메모리·파일로 선다.
 * 보는 것 셋째: `stubAudio`·`IntersectionObserver`·`localStorage`·`sessionStorage`·캔버스·`navigator.clipboard`·`navigator.vibrate` 대역을 놓고 걷을 수 있다.
 * 화면이나 서버 응답 내용에 기대는 단언은 두지 않는다. 구현이 채워진 뒤에도 같은 시험이 통과해야 한다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { DAY0, PROD_ORIGIN, rk } from "./support/constants";
import { fakeServer } from "./support/fake-server";
import { createEventLog, installGa4, installGtagProbe, renderWithConsent, resetAnalyticsForTest } from "./support/ga4";
import {
  collectRuntimeErrors,
  createMemoryStorage,
  drawnSizeOf,
  installCanvasDouble,
  installClipboardDouble,
  installIntersectionObserver,
  installNavigation,
  installThrowingStorage,
  installVibrate,
  logStubAudioPlays,
  placeStubAudio,
  recordDrawImage,
  replaceSpy,
  resetBrowserDoubles,
  resetWidgetWorld,
  reveal,
} from "./support/browser";
import { makeWorld, seed } from "./support/world";

import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";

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

describe("env: 앞 에픽 도우미 import", () => {
  it("env: 동의 문맥 렌더·GA4 대역·분석 초기화를 import 할 수 있고 동의 문맥으로 그린 링크가 문서에 있다", () => {
    expect(typeof installGtagProbe).toBe("function");
    expect(typeof resetAnalyticsForTest).toBe("function");

    const { container } = renderWithConsent(React.createElement("a", { href: "/birth" }, "생년월일 입력"), { locale: "ko", initialConsent: "granted" });

    expect(container.querySelector("a")?.getAttribute("href")).toBe("/birth");
  });

  it("env: installGa4 는 granted 문맥의 이벤트를 모은다", () => {
    const ga4 = installGa4();

    (window as unknown as { gtag: (...args: unknown[]) => void }).gtag("event", "home_view", { layout: "dashboard" });

    expect(ga4.eventsNamed("home_view")).toHaveLength(1);
  });
});

describe("env: 모듈 대체와 시험 세계", () => {
  it("env: next/navigation 대체의 useRouter 는 replace 호출을 기록한다", async () => {
    const { useRouter } = await import("@/node_modules/next/navigation.js");
    const nav = installNavigation();

    useRouter().replace(`/omikuji/result/${DAY0}/1`);

    expect(replaceSpy).toHaveBeenCalledTimes(1);
    expect(nav.replaced()).toEqual([`/omikuji/result/${DAY0}/1`]);
  });

  it("env: 시험 세계는 jsdom 에서 메모리와 파일로 서고 sqlite 는 node 전용이라는 오류가 난다", async () => {
    const memory = makeWorld("memory");
    await seed(memory, { grade: "soun" });

    expect(await memory.store.listDrawRows()).toHaveLength(1);
    expect(makeWorld("file").store).toBeDefined();
    expect(() => makeWorld("sqlite")).toThrow(/node 환경 전용/);
  });

  it("env: 가짜 서버로 발급 요청을 보내면 기록되고 걷으면 fetch 가 돌아온다", async () => {
    const original = globalThis.fetch;
    const server = fakeServer({ world: makeWorld("memory") });

    await fetch(`${PROD_ORIGIN}/api/omikuji/draws`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ requestKey: rk(1) }) });

    expect(server.requests.map((request) => `${request.method} ${request.path}`)).toEqual(["POST /api/omikuji/draws"]);
    server.restore();
    expect(globalThis.fetch).toBe(original);
  });
});

describe("env: 소리 대역", () => {
  it("env: placeStubAudio 는 new Audio 와 play 의 src 를 쌓고 걷으면 Audio 가 놓이기 전으로 돌아온다", async () => {
    const before = (globalThis as { Audio?: unknown }).Audio;
    const audio = placeStubAudio();

    const el = new Audio("/omikuji/sound/shake.wav");
    await el.play();

    expect(audio.created).toEqual(["/omikuji/sound/shake.wav"]);
    expect(audio.plays).toEqual(["/omikuji/sound/shake.wav"]);
    resetBrowserDoubles();
    expect((globalThis as { Audio?: unknown }).Audio).toBe(before);
  });

  it("env: 늦게 오는 문맥의 play 는 끝나지 않고 거부 문맥의 play 는 NotAllowedError 로 거부된다", async () => {
    placeStubAudio({ delay: true });
    let settled = false;
    void new Audio("/omikuji/sound/open.wav").play().then(() => {
      settled = true;
    });
    await Promise.resolve();
    expect(settled).toBe(false);
    resetBrowserDoubles();

    placeStubAudio({ reject: true });
    const failure = await new Audio("/omikuji/sound/open.wav").play().catch((error: unknown) => error);

    expect((failure as DOMException).name).toBe("NotAllowedError");
  });

  it("env: logStubAudioPlays 는 재생을 이벤트 기록에도 audio.play 로 쌓는다", async () => {
    placeStubAudio();
    const log = createEventLog();
    logStubAudioPlays(log);

    await new Audio("/omikuji/sound/open.wav").play();

    expect(log.entries.map((entry) => [entry.kind, entry.detail])).toEqual([["audio.play", "/omikuji/sound/open.wav"]]);
  });
});

describe("env: 화면 조건·저장소·캔버스·클립보드·진동 대역", () => {
  it("env: IntersectionObserver 대역은 관찰 중인 요소에 reveal 을 보내고 걷으면 놓이기 전으로 돌아온다", () => {
    const before = (window as { IntersectionObserver?: unknown }).IntersectionObserver;
    installIntersectionObserver();
    const target = document.createElement("p");
    const ratios: number[] = [];
    new IntersectionObserver((list) => ratios.push(...list.map((entry) => entry.intersectionRatio))).observe(target);

    reveal(target, 0.6);
    expect(ratios).toEqual([0.6]);
    resetBrowserDoubles();

    expect((window as { IntersectionObserver?: unknown }).IntersectionObserver).toBe(before);
  });

  it("env: localStorage 와 sessionStorage 를 던지는 저장소로 바꾸면 던지고 걷으면 다시 쓸 수 있으며 메모리 저장소 대역은 쓴 값을 읽는다", () => {
    installThrowingStorage("localStorage");
    installThrowingStorage("sessionStorage");
    expect(() => window.localStorage.getItem("x")).toThrow();
    expect(() => window.sessionStorage.setItem("x", "1")).toThrow();
    resetBrowserDoubles();

    window.localStorage.setItem("x", "1");
    window.sessionStorage.setItem("y", "2");
    expect([window.localStorage.getItem("x"), window.sessionStorage.getItem("y")]).toEqual(["1", "2"]);
    expect(createMemoryStorage({ a: "1" }).getItem("a")).toBe("1");
  });

  it("env: 캔버스 대역 위의 drawImage 기록은 그림 경로와 인자를 모으고 그린 크기를 꺼내며 걷으면 getContext 가 돌아온다", () => {
    const before = HTMLCanvasElement.prototype.getContext;
    installCanvasDouble();
    const draws = recordDrawImage();
    const context = document.createElement("canvas").getContext("2d") as CanvasRenderingContext2D;

    context.drawImage({ src: "/omikuji/ink/daeun.webp" } as unknown as CanvasImageSource, 10, 20, 800, 400);
    context.drawImage({ src: "/omikuji/ink/soun.webp" } as unknown as CanvasImageSource, 0, 0);

    expect(draws.calls).toEqual([
      { src: "/omikuji/ink/daeun.webp", args: [10, 20, 800, 400] },
      { src: "/omikuji/ink/soun.webp", args: [0, 0] },
    ]);
    expect(draws.calls.map(drawnSizeOf)).toEqual([{ dw: 800, dh: 400 }, null]);
    expect(drawnSizeOf({ src: "", args: [0, 0, 100, 100, 1, 2, 600, 300] })).toEqual({ dw: 600, dh: 300 });
    resetBrowserDoubles();
    expect(HTMLCanvasElement.prototype.getContext).toBe(before);
  });

  it("env: 클립보드 대역은 쓴 글을 쌓고 없음 문맥은 navigator.clipboard 를 지우며 걷으면 돌아온다", async () => {
    const before = navigator.clipboard;
    const allow = installClipboardDouble();
    await navigator.clipboard.writeText("가");
    expect(allow.writes).toEqual(["가"]);
    resetBrowserDoubles();

    installClipboardDouble({ mode: "none" });
    expect(navigator.clipboard).toBeUndefined();
    resetBrowserDoubles();

    expect(navigator.clipboard).toBe(before);
  });

  it("env: 진동 대역은 인자를 쌓고 걷으면 navigator.vibrate 가 놓이기 전으로 돌아온다", () => {
    const before = "vibrate" in navigator;
    const vibration = installVibrate();
    navigator.vibrate([60, 40, 60]);
    expect(vibration.calls).toEqual([[60, 40, 60]]);
    resetBrowserDoubles();

    expect("vibrate" in navigator).toBe(before);
  });

  it("env: collectRuntimeErrors 는 console.error 를 모으되 act 경고는 빼고 걷으면 console.error 가 돌아온다", () => {
    const before = console.error;
    const runtime = collectRuntimeErrors();

    console.error("소리 대역 오류");
    console.error("Warning: An update to X inside a test was not wrapped in act(...)");

    expect(runtime.errors).toEqual(["소리 대역 오류"]);
    resetBrowserDoubles();
    expect(console.error).toBe(before);
  });
});
