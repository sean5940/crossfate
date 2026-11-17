// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * omikuji-draw 인수 테스트(jsdom 환경)가 기대는 시험 환경과 도우미가 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task*.test.tsx` 파일에 있다.
 * 보는 것 첫째: 동의 문맥 렌더·GA4 대역·결제 화면 진입점이 import 된다.
 * 보는 것 둘째: `next/font/google`·`next/navigation`·`next/headers` 대체가 선다.
 * 보는 것 셋째: 센서 문맥 넷·관찰자·캔버스·가짜 서버·내려받기·클립보드·공유 대역이 놓이고 걷힌다.
 * 보는 것 넷째: 렌더 도우미가 화면 컴포넌트 스텁 위에서도 던지지 않는다.
 * 화면이나 서버 응답 내용에 기대는 단언은 두지 않는다. 구현이 채워진 뒤에도 같은 시험이 통과해야 한다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { createMemoryDrawStore } from "@/server/omikuji/memory-draw-store";

import { createEventLog } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { DAY0, DRAWS_ENDPOINT, K, PROD_ORIGIN, T0, TOKEN_A, TOKEN_RE } from "../../../integration_test/acceptance/omikuji-draw/support/constants";
import { clockAt, rk } from "../../../integration_test/acceptance/omikuji-draw/support/helpers";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installCanvasDouble, installIntersectionObserver, installMotion, motion, reveal, resetBrowserDoubles, sendMotion, shakeEvents } from "./support/browser-doubles";
import { fakeDrawServer } from "./support/fake-server";
import { installNavigation, replaceSpy } from "./support/router";
import {
  installClipboardDouble,
  installDownloadDouble,
  installPlatform,
  installResultWorld,
  installShareDouble,
} from "./support/result-doubles";
import {
  advance,
  allByKey,
  flushMount,
  gaugeValueOf,
  installGa4,
  installGtagProbe,
  pressHold,
  pressSpace,
  renderPanel,
  renderResult,
  renderWithConsent,
  resetAnalyticsForTest,
  resetOmikujiWorld,
  textOf,
  useHoldClock,
  userParams,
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
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

afterEach(() => {
  resetOmikujiWorld();
  cleanup();
});

/** 이벤트 루프를 몇 번 돌려 준다. 가짜 타이머를 쓰지 않는 시험에서 쓴다. */
async function settleLoop(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 20));
}

type MotionHost = { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } };

describe("env: 앞 에픽 도우미 import", () => {
  it("env: 동의 문맥 렌더·GA4 대역·분석 초기화·결제 화면 진입점을 import 할 수 있다", async () => {
    const { checkoutFlowScreenElement } = await import("@/components/global-launch/__tests__/sale-screens");

    expect(typeof renderWithConsent).toBe("function");
    expect(typeof installGtagProbe).toBe("function");
    expect(typeof resetAnalyticsForTest).toBe("function");
    expect(typeof checkoutFlowScreenElement).toBe("function");
  });

  it("env: 동의 문맥으로 링크를 그리면 그 링크가 문서에 있다", () => {
    const { container } = renderWithConsent(React.createElement("a", { href: "/birth" }, "생년월일 입력"), { locale: "ko", initialConsent: "granted" });

    expect(container.querySelector("a")?.getAttribute("href")).toBe("/birth");
  });
});

describe("env: 모듈 대체", () => {
  it("env: next/font/google 은 apps/web 쪽 실제 파일 경로로 대체가 서고 어떤 글꼴 이름이든 붓글씨 대역 객체를 낸다", async () => {
    const font = (await import("@/node_modules/next/font/google/index.js")) as unknown as Record<string, (options: object) => { className: string; style: { fontFamily: string } }>;

    expect(font.Nanum_Pen_Script?.({ weight: "400" })).toEqual({ className: "brush", style: { fontFamily: "Brush" } });
    expect(font.Gowun_Batang?.({ weight: "400" })).toEqual({ className: "brush", style: { fontFamily: "Brush" } });
  });

  it("env: next/headers 대체는 쿠키가 비어 있는 요청 범위를 낸다", async () => {
    const { cookies, headers } = await import("@/node_modules/next/headers.js");

    expect((await cookies()).get("omikuji_token")).toBeUndefined();
    expect((await headers()).get("cookie")).toBeNull();
  });

  it("env: next/navigation 대체의 useRouter().replace 는 호출을 기록하고 location.assign 은 같은 기록 배열에 쌓인다", async () => {
    const { useRouter } = await import("@/node_modules/next/navigation.js");
    const log = createEventLog();
    const nav = installNavigation(log);

    useRouter().replace("/omikuji/result/2026-12-01/1");
    globalThis.location.assign("/birth");

    expect(replaceSpy).toHaveBeenCalledTimes(1);
    expect(nav.replaced()).toEqual(["/omikuji/result/2026-12-01/1"]);
    expect(nav.assigned()).toEqual(["/birth"]);
    expect(log.entries.map((entry) => entry.kind)).toEqual(["router.replace", "location.assign"]);
    expect(useRouter()).toBe(useRouter());
  });

  it("env: 이동 기록을 다시 시작하면 앞의 기록이 비워진다", async () => {
    const { useRouter } = await import("@/node_modules/next/navigation.js");
    installNavigation();
    useRouter().replace("/a");

    const nav = installNavigation();

    expect(nav.replaced()).toEqual([]);
    expect(nav.assigned()).toEqual([]);
  });
});

describe("env: 센서 문맥", () => {
  it("env: available-ios 문맥은 requestPermission 이 granted 를 내고 pointer coarse 가 참이다", async () => {
    const double = installMotion("available-ios");
    const Klass = (window as unknown as MotionHost).DeviceMotionEvent;

    expect(await Klass?.requestPermission?.()).toBe("granted");
    expect(double.requestPermission).toHaveBeenCalledTimes(1);
    expect(window.matchMedia("(pointer: coarse)").matches).toBe(true);
    expect(window.matchMedia("(hover: hover)").matches).toBe(false);
  });

  it("env: denied-ios 문맥은 requestPermission 이 denied 를 낸다", async () => {
    installMotion("denied-ios");
    const Klass = (window as unknown as MotionHost).DeviceMotionEvent;

    expect(await Klass?.requestPermission?.()).toBe("denied");
    expect(window.matchMedia("(pointer: coarse)").matches).toBe(true);
  });

  it("env: available-android 문맥은 DeviceMotionEvent 가 있고 requestPermission 은 없다", () => {
    const double = installMotion("available-android");
    const Klass = (window as unknown as MotionHost).DeviceMotionEvent;

    expect(Klass).toBeDefined();
    expect(Klass?.requestPermission).toBeUndefined();
    expect(double.requestPermission).toBeNull();
    expect(window.matchMedia("(pointer: coarse)").matches).toBe(true);
  });

  it("env: none 문맥은 DeviceMotionEvent 가 없고 pointer coarse 가 거짓이며 걷으면 앞 문맥으로 돌아온다", () => {
    installMotion("available-android");
    const none = installMotion("none");

    expect("DeviceMotionEvent" in window).toBe(false);
    expect(window.matchMedia("(pointer: coarse)").matches).toBe(false);
    none.restore();
    expect("DeviceMotionEvent" in window).toBe(true);
    expect(window.matchMedia("(pointer: coarse)").matches).toBe(true);
  });

  it("env: 모두 걷으면 센서 문맥이 놓이기 전으로 돌아온다", () => {
    const hadMatchMedia = typeof window.matchMedia;
    const hadMotion = "DeviceMotionEvent" in window;

    installMotion("available-ios");
    resetBrowserDoubles();

    expect(typeof window.matchMedia).toBe(hadMatchMedia);
    expect("DeviceMotionEvent" in window).toBe(hadMotion);
  });

  it("env: motion 은 가속도와 rotationRate 를 단 devicemotion 이벤트이고 rotation 기본값이 77.777 이다", () => {
    const received: Array<{ acceleration: unknown; rotationRate: unknown; type: string }> = [];
    window.addEventListener("devicemotion", (event) => received.push(event as unknown as (typeof received)[number]));

    sendMotion([motion(1, 2, 3), motion(4, 5, 6, 12)]);

    expect(received.map((event) => event.type)).toEqual(["devicemotion", "devicemotion"]);
    expect(received[0]?.acceleration).toEqual({ x: 1, y: 2, z: 3 });
    expect(received[0]?.rotationRate).toEqual({ alpha: 77.777, beta: 77.777, gamma: 77.777 });
    expect(received[1]?.rotationRate).toEqual({ alpha: 12, beta: 12, gamma: 12 });
  });

  it("env: shakeEvents 는 영 표본과 진폭 표본을 번갈아 만들고 offset 으로 이어 붙인다", () => {
    const xs = (events: Event[]) => events.map((event) => (event as unknown as { acceleration: { x: number } }).acceleration.x);

    expect(xs(shakeEvents(13.4321, 5))).toEqual([0, 13.4321, 0, 13.4321, 0]);
    expect(xs(shakeEvents(13.4321, 3, { offset: 5 }))).toEqual([13.4321, 0, 13.4321]);
  });
});

describe("env: 관찰자 대역", () => {
  it("env: reveal 은 그 요소를 관찰 중인 관찰자의 콜백에 isIntersecting 과 비율을 보낸다", () => {
    const double = installIntersectionObserver();
    const target = document.createElement("p");
    const other = document.createElement("p");
    const entries: Array<{ target: Element; isIntersecting: boolean; intersectionRatio: number }> = [];
    const observer = new IntersectionObserver((list) => entries.push(...(list as unknown as typeof entries)), { threshold: 0.5 });
    observer.observe(target);

    reveal(target, 0.4);
    reveal(other, 0.9);
    double.reveal(target, 0.6);

    expect(double.observed).toEqual([target]);
    expect(double.options).toEqual([{ threshold: 0.5 }]);
    expect(entries).toEqual([
      expect.objectContaining({ target, isIntersecting: true, intersectionRatio: 0.4 }),
      expect.objectContaining({ target, isIntersecting: true, intersectionRatio: 0.6 }),
    ]);
  });

  it("env: disconnect 한 요소에는 reveal 이 콜백을 부르지 않는다", () => {
    const double = installIntersectionObserver();
    const target = document.createElement("p");
    const callback = vi.fn();
    const observer = new IntersectionObserver(callback);
    observer.observe(target);
    observer.disconnect();

    double.reveal(target, 1);

    expect(callback).not.toHaveBeenCalled();
  });

  it("env: reveal 은 실제 TrackOnFirstView 를 움직여 문턱 0.5 이상일 때만 첫 한 번 이벤트를 보낸다", () => {
    const ga4 = installGa4();
    installIntersectionObserver();
    const { container } = render(
      React.createElement(TrackOnFirstView, { event: "home_view", params: { layout: "dashboard" } }, React.createElement("p", null, "본문")),
    );
    const target = container.querySelector("p");

    reveal(target as Element, 0.4);
    expect(ga4.eventsNamed("home_view")).toHaveLength(0);
    reveal(target as Element, 0.6);
    reveal(target as Element, 0.6);

    expect(ga4.eventsNamed("home_view")).toHaveLength(1);
  });
});

describe("env: 캔버스 대역", () => {
  it("env: 2D 문맥은 fillText 글과 drawImage 의 src 를 모으고 toBlob 은 type 을 단 Blob 을 낸다", async () => {
    const canvas = installCanvasDouble();
    const element = document.createElement("canvas");
    element.width = 1080;
    element.height = 1350;
    const context = element.getContext("2d") as CanvasRenderingContext2D;
    const image = new Image();
    image.src = "/omikuji/ink/jungun.webp";

    context.font = "40px serif";
    context.fillText("중운", 10, 20);
    context.fillText("시조 첫 줄", 10, 60);
    context.drawImage(image, 0, 0);
    await image.decode();
    await document.fonts.load("40px Brush");
    const blob = await new Promise<Blob | null>((resolve) => element.toBlob(resolve, "image/png"));

    expect(canvas.fillTexts()).toEqual(["중운", "시조 첫 줄"]);
    expect(canvas.drawnSources().map((src) => new URL(src).pathname)).toEqual(["/omikuji/ink/jungun.webp"]);
    expect(canvas.canvases).toHaveLength(1);
    expect(canvas.canvases[0]?.canvas.width).toBe(1080);
    expect(blob?.type).toBe("image/png");
    expect(canvas.blobTypes).toEqual(["image/png"]);
    expect(canvas.fontLoads).toEqual(["40px Brush"]);
    expect(context.measureText("가나").width).toBeGreaterThan(0);
  });

  it("env: 같은 캔버스에서 getContext 를 다시 부르면 같은 문맥이고 2d 가 아니면 null 이다", () => {
    installCanvasDouble();
    const element = document.createElement("canvas");

    expect(element.getContext("2d")).toBe(element.getContext("2d"));
    expect(element.getContext("webgl")).toBeNull();
  });

  it("env: toBlobNull 변형은 toBlob 이 null 로 콜백을 부른다", async () => {
    installCanvasDouble({ toBlobNull: true });
    const element = document.createElement("canvas");

    const blob = await new Promise<Blob | null>((resolve) => element.toBlob(resolve, "image/png"));

    expect(blob).toBeNull();
  });

  it("env: 걷으면 getContext 와 toBlob 이 원래 프로토타입으로 돌아온다", () => {
    const original = { getContext: HTMLCanvasElement.prototype.getContext, toBlob: HTMLCanvasElement.prototype.toBlob };

    const canvas = installCanvasDouble();
    expect(HTMLCanvasElement.prototype.getContext).not.toBe(original.getContext);
    canvas.restore();

    expect(HTMLCanvasElement.prototype.getContext).toBe(original.getContext);
    expect(HTMLCanvasElement.prototype.toBlob).toBe(original.toBlob);
    expect("fonts" in document).toBe(false);
  });
});

describe("env: 가짜 서버", () => {
  it("env: 메모리 저장소로 한 번 부르면 요청이 운영 주소 기준 url·method·본문으로 기록되고 Response 가 돌아온다", async () => {
    const server = fakeDrawServer({ store: createMemoryDrawStore(), clock: clockAt(T0) });

    const response = await fetch(DRAWS_ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ requestKey: rk(1) }) });

    expect(response).toBeInstanceOf(Response);
    expect(typeof response.status).toBe("number");
    expect(server.requests).toEqual([{ url: `${PROD_ORIGIN}${DRAWS_ENDPOINT}`, method: "POST", bodyText: JSON.stringify({ requestKey: rk(1) }) }]);
  });

  it("env: 처음 가진 토큰은 token() 으로 읽히고 응답 뒤에도 토큰 꼴이 유지된다", async () => {
    const server = fakeDrawServer({ store: createMemoryDrawStore(), clock: clockAt(T0), token: TOKEN_A });
    expect(server.token()).toBe(TOKEN_A);

    await fetch(DRAWS_ENDPOINT, { method: "POST", body: JSON.stringify({ requestKey: rk(1) }) });

    expect(TOKEN_RE.test(server.token() ?? "")).toBe(true);
  });

  it("env: hold 모드는 응답을 release 가 풀 때까지 붙잡는다", async () => {
    const server = fakeDrawServer({ store: createMemoryDrawStore(), clock: clockAt(T0) });
    server.mode = "hold";
    let settled = false;

    const pending = fetch(DRAWS_ENDPOINT, { method: "POST", body: JSON.stringify({ requestKey: rk(1) }) }).then((response) => {
      settled = true;
      return response;
    });
    await vi.waitFor(() => expect(server.pending()).toBe(1));
    await settleLoop();

    expect(settled).toBe(false);
    expect(server.release()).toBe(1);
    expect(await pending).toBeInstanceOf(Response);
    expect(settled).toBe(true);
    expect(server.pending()).toBe(0);
    expect(server.requests).toHaveLength(1);
  });

  it("env: offline 모드는 처리기를 부르지 않고 Failed to fetch TypeError 로 reject 하며 요청은 기록에 남는다", async () => {
    const store = createMemoryDrawStore();
    const server = fakeDrawServer({ store, clock: clockAt(T0) });
    server.mode = "offline";

    const failure = await fetch(DRAWS_ENDPOINT, { method: "POST", body: JSON.stringify({ requestKey: rk(1) }) }).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(TypeError);
    expect((failure as Error).message).toBe("Failed to fetch");
    expect(server.requests).toHaveLength(1);
    expect(await store.listDrawRows()).toEqual([]);
  });

  it("env: 모드를 normal 로 돌리면 다시 처리기를 거친다", async () => {
    const server = fakeDrawServer({ store: createMemoryDrawStore(), clock: clockAt(T0) });
    server.mode = "offline";
    await fetch(DRAWS_ENDPOINT, { method: "POST", body: JSON.stringify({ requestKey: rk(1) }) }).catch(() => undefined);

    server.mode = "normal";
    const response = await fetch(DRAWS_ENDPOINT, { method: "POST", body: JSON.stringify({ requestKey: rk(1) }) });

    expect(response).toBeInstanceOf(Response);
    expect(server.requests).toHaveLength(2);
  });

  it("env: 걷으면 fetch 가 원래 값으로 돌아온다", () => {
    const original = globalThis.fetch;

    const server = fakeDrawServer({ store: createMemoryDrawStore() });
    expect(globalThis.fetch).not.toBe(original);
    server.restore();

    expect(globalThis.fetch).toBe(original);
  });
});

describe("env: 내려받기·클립보드·공유 대역", () => {
  it("env: 안드로이드 문맥은 사용자 에이전트에 Android 가 있고 navigator.share 가 없다", () => {
    installPlatform("android");

    expect(navigator.userAgent).toContain("Android");
    expect("share" in navigator).toBe(false);
  });

  it("env: 아이폰 문맥에 공유 대역을 놓으면 userAgent 에 iPhone 이 있고 canShare 가 참이며 share 호출이 기록된다", async () => {
    installPlatform("ios");
    const share = installShareDouble();
    const file = new File([""], "crossfate-omikuji.png", { type: "image/png" });

    await navigator.share({ files: [file] });

    expect(navigator.userAgent).toContain("iPhone");
    expect(navigator.canShare?.({ files: [file] })).toBe(true);
    expect(share.calls).toEqual([{ files: [file] }]);
  });

  it("env: abort 공유 대역은 AbortError DOMException 으로 reject 한다", async () => {
    installShareDouble({ outcome: "abort" });

    const failure = await navigator.share({ url: "https://crossfate.example/omikuji" }).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(DOMException);
    expect((failure as DOMException).name).toBe("AbortError");
  });

  it("env: 클립보드 대역은 쓴 글을 모으고 reject 변형은 시도를 모은 채 거부한다", async () => {
    const ok = installClipboardDouble();
    await navigator.clipboard.writeText("가");
    expect(ok.writes).toEqual(["가"]);
    ok.restore();

    const rejecting = installClipboardDouble({ reject: true });
    const failure = await navigator.clipboard.writeText("나").catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(DOMException);
    expect(rejecting.writes).toEqual(["나"]);
  });

  it("env: 내려받기 대역은 createObjectURL 의 Blob 과 a 요소 click 의 href·download 를 기록하고 이동하지 않는다", () => {
    const download = installDownloadDouble();
    const blob = new Blob([], { type: "image/png" });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "crossfate-omikuji.png";
    anchor.click();
    URL.revokeObjectURL(url);

    expect(download.objectUrlBlobs).toEqual([blob]);
    expect(download.clicks).toEqual([{ href: url, download: "crossfate-omikuji.png" }]);
    expect(download.revoked).toEqual([url]);
  });

  it("env: 결과 대역 한 벌을 놓으면 다섯이 함께 서고 걷으면 모두 돌아온다", () => {
    const world = installResultWorld({ platform: "android", share: {}, clipboard: {} });

    expect(world.share).not.toBeNull();
    expect(typeof URL.createObjectURL).toBe("function");
    expect(navigator.userAgent).toContain("Android");
    expect(typeof navigator.share).toBe("function");
    expect(document.createElement("canvas").getContext("2d")).not.toBeNull();
    world.restore();

    expect(typeof URL.createObjectURL).toBe("undefined");
    expect("share" in navigator).toBe(false);
    expect(navigator.userAgent).not.toContain("Android");
  });

  it("env: share 옵션이 없으면 결과 대역에 navigator.share 가 없다", () => {
    const world = installResultWorld({ platform: "android" });

    expect(world.share).toBeNull();
    expect("share" in navigator).toBe(false);
  });
});

describe("env: 렌더·시간·GA4 도우미", () => {
  it("env: renderPanel 은 센서 없는 문맥에서 던지지 않고 allByKey 는 배열을 낸다", async () => {
    // jsdom 에는 matchMedia 가 없어서 센서 문맥을 먼저 놓는다.
    installMotion("none");
    const { container } = await renderPanel({ remaining: 3 });

    expect(Array.isArray(allByKey(container, K.holdButton))).toBe(true);
    expect(gaugeValueOf(container, K.gauge) === null || Number.isFinite(gaugeValueOf(container, K.gauge))).toBe(true);
  });

  it("env: renderResult 는 결과 보기가 null 이면 컴포넌트에 null 을 넘기지 않고 단언으로 멈춘다", async () => {
    await expect(renderResult({ store: createMemoryDrawStore(), token: null, kstDay: DAY0, drawIndex: 1 })).rejects.toThrow(/loadResultView/);
  });

  it("env: installGa4 는 granted 문맥의 이벤트를 모으고 log 에 gtag 항목으로도 쌓는다", () => {
    const log = createEventLog();
    const ga4 = installGa4(log);

    (window as unknown as { gtag: (...args: unknown[]) => void }).gtag("event", "home_view", { layout: "dashboard", page_location: "https://crossfate.example/" });

    expect(ga4.events()).toHaveLength(1);
    expect(ga4.eventsNamed("home_view")).toHaveLength(1);
    expect(userParams(ga4.eventsNamed("home_view")[0])).toEqual({ layout: "dashboard" });
    expect(log.entries.map((entry) => entry.kind)).toEqual(["gtag.home_view"]);
    expect(userParams(undefined)).toEqual({});
  });

  it("env: 누르고 있기 도우미는 pointerdown 과 pointerup 을 보내고 시간을 가짜 타이머로 옮긴다", async () => {
    useHoldClock();
    const button = document.createElement("button");
    document.body.append(button);
    const seen: string[] = [];
    let timerFired = false;
    button.addEventListener("pointerdown", () => {
      seen.push("down");
      setTimeout(() => {
        timerFired = true;
      }, 1500);
    });
    button.addEventListener("pointerup", () => seen.push("up"));

    pressHold(button, 1499, { release: false });
    expect(timerFired).toBe(false);
    advance(1);
    expect(timerFired).toBe(true);
    pressHold(button, 0);
    await flushMount();

    expect(seen).toEqual(["down", "down", "up"]);
  });

  it("env: Space 누르고 있기 도우미는 keydown 과 repeat keydown 과 keyup 을 보낸다", () => {
    useHoldClock();
    const button = document.createElement("button");
    document.body.append(button);
    const seen: string[] = [];
    button.addEventListener("keydown", (event) => seen.push(`${event.repeat ? "repeat" : "down"}:${event.key}`));
    button.addEventListener("keyup", (event) => seen.push(`up:${event.key}`));

    pressSpace(button, 10, { repeats: 3 });

    expect(seen).toEqual(["down: ", "repeat: ", "repeat: ", "repeat: ", "up: "]);
  });

  it("env: gaugeValueOf 는 aria-valuenow 를 숫자로 읽고 textOf 는 공백을 접는다", () => {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = `<div data-ux-key="${K.gauge}" role="progressbar" aria-valuenow="42"></div><p data-ux-key="${K.remaining}">  오늘   남은\n뽑기 3번 </p>`;

    expect(gaugeValueOf(wrapper, K.gauge)).toBe(42);
    expect(gaugeValueOf(wrapper, K.shakePrompt)).toBeNull();
    expect(textOf(allByKey(wrapper, K.remaining)[0])).toBe("오늘 남은 뽑기 3번");
    expect(textOf(null)).toBe("");
  });
});
