// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * omikuji-draw-i3 인수 테스트(jsdom 환경)가 기대는 시험 환경과 브라우저 대역이 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task*.test.tsx` 파일에 있다.
 * 보는 것 첫째: 광고 모드 대역·동의 문맥 렌더·GA4 대역·분석 초기화를 import 할 수 있다.
 * 보는 것 둘째: `next/font`·`next/navigation`·`next/headers` 대체와 jsdom 에서 막히는 `sqliteD1` 대체가 선다.
 * 보는 것 셋째: `IntersectionObserver`·`matchMedia`·저장소·오디오·진동·클립보드·시스템 공유·내려받기·캔버스 대역을 놓고 걷을 수 있다.
 * 보는 것 넷째: 광고 요청 감시와 가짜 서버와 가짜 타이머 도우미가 jsdom 에서 약속대로 움직인다.
 * 화면이나 서버 응답 내용에 기대는 단언은 두지 않는다. 구현이 채워진 뒤에도 같은 시험이 통과해야 한다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";

import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import { AD_HOST_RE, DAY0, PROD_ORIGIN, T0, TOKEN_A, resultPathOf } from "./support/constants";
import { fakeServer } from "./support/fake-server";
import { createEventLog, installGa4, installGtagProbe, renderWithConsent, resetAnalyticsForTest, userParams } from "./support/ga4";
import { rk } from "./support/helpers";
import { holder, resetHolder } from "./support/modules";
import {
  advance,
  createMemoryStorage,
  createThrowingStorage,
  flushMount,
  installAdWatch,
  installAudioDouble,
  installCanvasDouble,
  installClipboardDouble,
  installDownloadDouble,
  installIntersectionObserver,
  installMatchMedia,
  installMotion,
  installNavigation,
  installShareDouble,
  installThrowingStorage,
  installVibrate,
  isAudible,
  navigationModule,
  pressHold,
  pushSpy,
  replaceSpy,
  resetBrowserDoubles,
  resetWidgetWorld,
  reveal,
  useFakeClock,
} from "./support/browser";
import { makeWorld, seed } from "./support/world";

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
  resetHolder();
  resetWidgetWorld();
});

describe("env: 앞 에픽 도우미 import", () => {
  it("env: 광고 모드 대역·동의 문맥 렌더·GA4 대역·분석 초기화를 import 할 수 있다", async () => {
    const { stubMonetizationMode } = await import("@/test-support/omikuji");

    expect(typeof stubMonetizationMode).toBe("function");
    expect(typeof renderWithConsent).toBe("function");
    expect(typeof installGtagProbe).toBe("function");
    expect(typeof resetAnalyticsForTest).toBe("function");
  });

  it("env: stubMonetizationMode('ad') 는 광고 모드를 켜고 돌려준 함수를 부르면 앞 값으로 돌아온다", async () => {
    const { stubMonetizationMode } = await import("@/test-support/omikuji");
    const before = process.env.MONETIZATION_MODE;

    const restore = stubMonetizationMode("ad");
    expect(process.env.MONETIZATION_MODE).toBe("ad");
    restore();

    expect(process.env.MONETIZATION_MODE).toBe(before);
  });

  it("env: 동의 문맥으로 링크를 그리면 그 링크가 문서에 있다", () => {
    const { container } = renderWithConsent(React.createElement("a", { href: "/birth" }, "생년월일 입력"), { locale: "ko", initialConsent: "granted" });

    expect(container.querySelector("a")?.getAttribute("href")).toBe("/birth");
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
});

describe("env: 모듈 대체", () => {
  it("env: 시험 세계는 jsdom 에서 메모리와 파일로 서고 sqlite 는 node 전용이라는 오류가 난다", () => {
    expect(makeWorld("memory").store).toBeDefined();
    expect(makeWorld("file").store).toBeDefined();
    expect(() => makeWorld("sqlite")).toThrow(/node 환경 전용/);
  });

  it("env: 시험 세계의 HOLD_ADVANCE_MS 는 양수다", async () => {
    const { HOLD_ADVANCE_MS } = await import("@/test-support/omikuji");

    expect(HOLD_ADVANCE_MS).toBeGreaterThan(0);
  });

  it("env: next/font/local 대체는 어떤 글꼴 이름이든 붓글씨 대역 객체를 낸다", async () => {
    const font = (await import("@/node_modules/next/font/local/index.js")) as unknown as Record<string, (options: object) => unknown>;

    expect(font.default?.({ src: "./x.woff2" })).toEqual({ className: "brush", style: { fontFamily: "Brush" } });
  });

  it("env: next/headers 대체는 홀더에 토큰을 두면 omikuji_token 쿠키를 낸다", async () => {
    const { cookies } = await import("@/node_modules/next/headers.js");
    holder.token = TOKEN_A;

    expect((await cookies()).get("omikuji_token")?.value).toBe(TOKEN_A);
  });

  it("env: next/navigation 대체의 useRouter 는 replace·push 호출과 location.assign 을 기록하고 navigated 가 셋을 모은다", async () => {
    const { useRouter } = await import("@/node_modules/next/navigation.js");
    const log = createEventLog();
    const nav = installNavigation(log);

    useRouter().replace(resultPathOf(DAY0, 1));
    useRouter().push("/birth");
    globalThis.location.assign("/pay");

    expect(replaceSpy).toHaveBeenCalledTimes(1);
    expect(pushSpy).toHaveBeenCalledTimes(1);
    expect(nav.replaced()).toEqual([resultPathOf(DAY0, 1)]);
    expect(nav.pushed()).toEqual(["/birth"]);
    expect(nav.assigned()).toEqual(["/pay"]);
    expect(nav.navigated()).toEqual([resultPathOf(DAY0, 1), "/birth", "/pay"]);
    expect(log.entries.map((entry) => entry.kind)).toEqual(["router.replace", "router.push", "location.assign"]);
    expect(useRouter()).toBe(useRouter());
    expect(navigationModule.useRouter()).toBe(useRouter());
  });

  it("env: 이동 기록을 다시 시작하면 앞의 기록이 비워진다", async () => {
    const { useRouter } = await import("@/node_modules/next/navigation.js");
    installNavigation();
    useRouter().replace("/a");
    useRouter().push("/b");

    const nav = installNavigation();

    expect(nav.navigated()).toEqual([]);
  });
});

describe("env: 관찰자와 화면 조건 대역", () => {
  it("env: reveal 은 그 요소를 관찰 중인 관찰자의 콜백에 isIntersecting 과 비율을 보낸다", () => {
    const double = installIntersectionObserver();
    const target = document.createElement("p");
    const other = document.createElement("p");
    const entries: Array<{ target: Element; isIntersecting: boolean; intersectionRatio: number }> = [];
    const observer = new IntersectionObserver((list) => entries.push(...(list as unknown as typeof entries)), { threshold: 0.5 });
    observer.observe(target);

    reveal(target, 0.4);
    reveal(other, 0.9);

    expect(double.observed).toEqual([target]);
    expect(entries).toEqual([expect.objectContaining({ target, isIntersecting: true, intersectionRatio: 0.4 })]);
  });

  it("env: reveal 은 실제 TrackOnFirstView 를 움직여 문턱 0.5 이상일 때만 첫 한 번 이벤트를 보낸다", () => {
    const ga4 = installGa4();
    installIntersectionObserver();
    const { container } = render(React.createElement(TrackOnFirstView, { event: "home_view", params: { layout: "dashboard" } }, React.createElement("p", null, "본문")));
    const target = container.querySelector("p");

    reveal(target as Element, 0.4);
    expect(ga4.eventsNamed("home_view")).toHaveLength(0);
    reveal(target as Element, 0.6);
    reveal(target as Element, 0.6);

    expect(ga4.eventsNamed("home_view")).toHaveLength(1);
  });

  it("env: matchMedia 대역은 움직임 줄이기에 정한 값을 내고 정하지 않으면 거짓을 낸다", () => {
    installMatchMedia({ reduceMotion: true });
    expect(window.matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(true);
    resetBrowserDoubles();

    installMatchMedia();

    expect(window.matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(false);
  });

  it("env: matchMedia 대역은 센서 문맥을 먼저 놓았다면 다른 질의를 그 문맥에 맡긴다", () => {
    installMotion("available-android");
    installMatchMedia({ reduceMotion: true });

    expect(window.matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(true);
    expect(window.matchMedia("(pointer: coarse)").matches).toBe(true);
  });

  it("env: 걷으면 matchMedia 가 놓이기 전으로 돌아온다", () => {
    const before = typeof window.matchMedia;

    installMatchMedia({ reduceMotion: true });
    resetBrowserDoubles();

    expect(typeof window.matchMedia).toBe(before);
  });
});

describe("env: 저장소 대역", () => {
  it("env: 메모리 저장소 대역은 쓴 값을 읽고 지우며 처음 값을 가진다", () => {
    const storage = createMemoryStorage({ a: "1" });

    storage.setItem("b", "2");
    expect(storage.getItem("a")).toBe("1");
    expect(storage.getItem("b")).toBe("2");
    expect(storage.length).toBe(2);
    storage.removeItem("a");

    expect(storage.getItem("a")).toBeNull();
  });

  it("env: 던지는 저장소 대역은 읽기와 쓰기 모두 던진다", () => {
    const storage = createThrowingStorage();

    expect(() => storage.getItem("a")).toThrow();
    expect(() => storage.setItem("a", "1")).toThrow();
  });

  it("env: localStorage 와 sessionStorage 를 던지는 저장소로 바꾸면 던지고 걷으면 다시 쓸 수 있다", () => {
    installThrowingStorage("localStorage");
    installThrowingStorage("sessionStorage");
    expect(() => window.localStorage.getItem("x")).toThrow();
    expect(() => window.sessionStorage.setItem("x", "1")).toThrow();

    resetBrowserDoubles();
    window.localStorage.setItem("x", "1");
    window.sessionStorage.setItem("y", "2");

    expect(window.localStorage.getItem("x")).toBe("1");
    expect(window.sessionStorage.getItem("y")).toBe("2");
  });
});

describe("env: 오디오와 진동 대역", () => {
  it("env: play 대역은 src 경로와 muted·volume 을 쌓고 audible() 은 들리는 재생만 낸다", async () => {
    const audio = installAudioDouble();
    const heard = new Audio("/omikuji/sound/shake.wav");
    heard.volume = 0.6;
    const silent = new Audio("/omikuji/sound/open.wav");
    silent.muted = true;

    await heard.play();
    await silent.play();

    expect(audio.plays.map((play) => play.src)).toEqual(["/omikuji/sound/shake.wav", "/omikuji/sound/open.wav"]);
    expect(audio.plays.map((play) => isAudible(play))).toEqual([true, false]);
    expect(audio.audible()).toEqual([audio.plays[0]]);
    expect(() => heard.pause()).not.toThrow();
  });

  it("env: 볼륨이 0 인 재생은 들리는 재생이 아니다", async () => {
    const audio = installAudioDouble();
    const quiet = new Audio("/omikuji/sound/shake.wav");
    quiet.volume = 0;

    await quiet.play();

    expect(audio.audible()).toEqual([]);
  });

  it("env: 걷으면 play 가 놓이기 전 함수로 돌아온다", () => {
    const before = HTMLMediaElement.prototype.play;

    installAudioDouble();
    expect(HTMLMediaElement.prototype.play).not.toBe(before);
    resetBrowserDoubles();

    expect(HTMLMediaElement.prototype.play).toBe(before);
  });

  it("env: 진동 대역은 인자를 쌓고 supported 가 거짓이면 navigator.vibrate 가 없으며 걷으면 돌아온다", () => {
    const before = "vibrate" in navigator;
    const on = installVibrate();
    navigator.vibrate(30);
    navigator.vibrate([60, 40, 60]);
    expect(on.calls).toEqual([30, [60, 40, 60]]);
    resetBrowserDoubles();

    installVibrate({ supported: false });
    expect("vibrate" in navigator).toBe(false);
    resetBrowserDoubles();

    expect("vibrate" in navigator).toBe(before);
  });
});

describe("env: 클립보드와 시스템 공유와 내려받기 대역", () => {
  it("env: 클립보드 허용 대역은 쓴 글을 쌓고 resolve 하며 거부 대역은 쌓고 NotAllowedError 로 reject 한다", async () => {
    const allow = installClipboardDouble();
    await navigator.clipboard.writeText("가");
    expect(allow.writes).toEqual(["가"]);
    resetBrowserDoubles();

    const deny = installClipboardDouble({ mode: "deny" });
    const failure = await navigator.clipboard.writeText("나").catch((error: unknown) => error);

    expect(deny.writes).toEqual(["나"]);
    expect(failure).toBeInstanceOf(DOMException);
    expect((failure as DOMException).name).toBe("NotAllowedError");
  });

  it("env: 클립보드 없음 대역은 navigator.clipboard 를 지우고 걷으면 원래 값으로 돌아온다", () => {
    const before = navigator.clipboard;

    installClipboardDouble({ mode: "none" });
    expect(navigator.clipboard).toBeUndefined();
    resetBrowserDoubles();

    expect(navigator.clipboard).toBe(before);
  });

  it("env: 시스템 공유 대역은 인자를 쌓고 canShare 가 참이며 abort 는 AbortError 로 reject 한다", async () => {
    const shared = installShareDouble();
    await navigator.share({ url: "https://crossfate.example/omikuji/s/AbCdEf012345" });
    expect(shared.calls).toEqual([{ url: "https://crossfate.example/omikuji/s/AbCdEf012345" }]);
    expect(navigator.canShare()).toBe(true);
    resetBrowserDoubles();

    installShareDouble({ outcome: "abort" });
    const failure = await navigator.share({ url: "https://crossfate.example/" }).catch((error: unknown) => error);

    expect((failure as DOMException).name).toBe("AbortError");
  });

  it("env: 시스템 공유 없음 대역은 share 와 canShare 를 지우고 걷으면 원래 값으로 돌아온다", () => {
    const before = { share: typeof navigator.share, canShare: typeof navigator.canShare };

    installShareDouble({ supported: false });
    expect(typeof navigator.share).toBe("undefined");
    expect(typeof navigator.canShare).toBe("undefined");
    resetBrowserDoubles();

    expect({ share: typeof navigator.share, canShare: typeof navigator.canShare }).toEqual(before);
  });

  it("env: 내려받기 대역은 Blob 주소와 해제한 주소와 앵커 눌림을 쌓고 걷으면 앵커 click 이 돌아온다", () => {
    const beforeClick = HTMLAnchorElement.prototype.click;
    const download = installDownloadDouble();
    const blob = new Blob([], { type: "image/png" });

    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = "crossfate-omikuji.png";
    anchor.click();
    URL.revokeObjectURL(href);

    expect(download.objectUrlBlobs).toEqual([blob]);
    expect(download.revoked).toEqual([href]);
    expect(download.clicks).toEqual([{ href, download: "crossfate-omikuji.png" }]);
    resetBrowserDoubles();
    expect(HTMLAnchorElement.prototype.click).toBe(beforeClick);
  });

  it("env: 캔버스 대역은 fillText 글과 drawImage 그림 주소와 toBlob 형식을 쌓고 toBlobNull 이면 null 로 부르며 걷으면 돌아온다", async () => {
    const before = HTMLCanvasElement.prototype.getContext;
    const canvas = installCanvasDouble();
    const el = document.createElement("canvas");
    const context = el.getContext("2d") as CanvasRenderingContext2D;

    context.fillText("중운", 0, 0);
    context.drawImage({ src: "/omikuji/ink/jungun.png" } as unknown as CanvasImageSource, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) => el.toBlob(resolve, "image/png"));

    expect(canvas.fillTexts()).toEqual(["중운"]);
    expect(canvas.drawnSources()).toEqual(["/omikuji/ink/jungun.png"]);
    expect(canvas.blobTypes).toEqual(["image/png"]);
    expect(blob?.type).toBe("image/png");
    resetBrowserDoubles();

    installCanvasDouble({ toBlobNull: true });
    const failed = await new Promise<Blob | null>((resolve) => document.createElement("canvas").toBlob(resolve, "image/png"));
    expect(failed).toBeNull();
    resetBrowserDoubles();
    expect(HTMLCanvasElement.prototype.getContext).toBe(before);
  });
});

describe("env: 광고 요청 감시", () => {
  it("env: 광고 호스트 스크립트와 fetch 주소만 광고 요청으로 모으고 다른 스크립트는 모으지 않는다", async () => {
    fakeServer({ world: makeWorld("memory") });
    const watch = installAdWatch();
    const ad = document.createElement("script");
    ad.src = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";
    const ga = document.createElement("script");
    ga.src = "https://www.googletagmanager.com/gtag/js?id=G-TEST1234";
    document.head.append(ad, ga);

    await fetch("https://pagead2.googlesyndication.com/pagead/js/x.js");
    await fetch("/api/elsewhere");

    expect(watch.scriptSrcs()).toEqual([ad.src, ga.src]);
    expect(watch.fetchUrls()).toEqual(["https://pagead2.googlesyndication.com/pagead/js/x.js", "/api/elsewhere"]);
    expect(watch.adRequests()).toEqual([ad.src, "https://pagead2.googlesyndication.com/pagead/js/x.js"]);
    expect(AD_HOST_RE.test(ga.src)).toBe(false);
  });

  it("env: 광고 요청이 없으면 광고 요청 목록이 비고 window.googletag 가 생기면 있다고 읽는다", () => {
    const watch = installAdWatch();
    expect(watch.adRequests()).toEqual([]);
    expect(watch.googletagPresent()).toBe(false);

    (window as unknown as { googletag?: object }).googletag = {};
    const present = watch.googletagPresent();
    delete (window as unknown as { googletag?: object }).googletag;

    expect(present).toBe(true);
    expect(watch.googletagPresent()).toBe(false);
  });

  it("env: 감시를 걷으면 fetch 가 감시 전 함수로 돌아오고 감시 중 붙은 script 가 문서에서 빠진다", () => {
    const before = globalThis.fetch;
    const scriptsBefore = document.querySelectorAll("script[src]").length;

    installAdWatch();
    const ad = document.createElement("script");
    ad.src = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";
    document.head.append(ad);
    expect(globalThis.fetch).not.toBe(before);
    expect(document.querySelectorAll("script[src]")).toHaveLength(scriptsBefore + 1);
    resetBrowserDoubles();

    expect(globalThis.fetch).toBe(before);
    expect(document.querySelectorAll("script[src]")).toHaveLength(scriptsBefore);
  });
});

describe("env: 가짜 서버와 가짜 타이머", () => {
  it("env: 가짜 서버로 발급 요청을 보내면 기록되고 단지에 토큰이 쌓이며 걷으면 fetch 가 돌아온다", async () => {
    const original = globalThis.fetch;
    const world = makeWorld("memory");
    const server = fakeServer({ world });

    const response = await fetch(`${PROD_ORIGIN}/api/omikuji/draws`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ requestKey: rk(1) }) });

    expect(response).toBeInstanceOf(Response);
    expect(server.requests).toEqual([{ method: "POST", path: "/api/omikuji/draws", bodyText: JSON.stringify({ requestKey: rk(1) }) }]);
    expect(server.token()).toMatch(/^[0-9a-f]{32}$/);
    server.restore();
    expect(globalThis.fetch).toBe(original);
  });

  it("env: 발급 경로 밖 주소는 404 로 응답하고 요청은 기록에 남는다", async () => {
    const server = fakeServer({ world: makeWorld("memory"), token: TOKEN_A });

    const other = await fetch("/api/elsewhere");

    expect(other.status).toBe(404);
    expect(server.requests.map((request) => `${request.method} ${request.path}`)).toEqual(["GET /api/elsewhere"]);
  });

  it("env: hold 모드는 응답을 보류하고 offline 모드는 Failed to fetch 로 reject 한다", async () => {
    const server = fakeServer({ world: makeWorld("memory") });
    server.net = "hold";
    const pending = fetch("/api/omikuji/draws", { method: "POST", body: JSON.stringify({ requestKey: rk(1) }) });
    await vi.waitFor(() => expect(server.pending()).toBe(1));
    expect(server.release()).toBe(1);
    await pending;

    server.net = "offline";
    const failure = await fetch("/api/omikuji/draws", { method: "POST", body: JSON.stringify({ requestKey: rk(2) }) }).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(TypeError);
    expect((failure as Error).message).toBe("Failed to fetch");
    expect(server.requests).toHaveLength(2);
  });

  it("env: drop 모드는 서버에 발급까지 하고 응답 대신 Failed to fetch 로 reject 하며 단지는 비어 있다", async () => {
    const world = makeWorld("memory");
    const server = fakeServer({ world });
    server.net = "drop";

    const failure = await fetch("/api/omikuji/draws", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ requestKey: rk(1) }) }).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(TypeError);
    expect((failure as Error).message).toBe("Failed to fetch");
    expect(server.token()).toBeNull();
    // 응답을 못 받아 토큰을 모른다. 발급한 장수는 전부 지운 수로 센다(옛 행과 새 쪽지를 함께 센다).
    expect(await world.store.purgeIssuedBefore(new Date("2100-01-01T00:00:00.000Z"))).toBe(1);
  });

  it("env: 누르고 있기 도우미는 pointerdown 과 pointerup 을 보내고 시간을 가짜 타이머로 옮긴다", async () => {
    useFakeClock();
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

  it("env: 가짜 타이머는 시스템 시각을 옮길 수 있고 resetWidgetWorld 가 되돌린다", () => {
    useFakeClock();
    vi.setSystemTime(new Date(T0));
    expect(new Date().toISOString()).toBe(T0);

    resetWidgetWorld();

    expect(vi.isFakeTimers()).toBe(false);
    expect(new Date().toISOString()).not.toBe(T0);
  });

  it("env: resetWidgetWorld 는 화면과 놓인 대역과 파일 세계를 모두 걷는다", async () => {
    const before = { fetch: globalThis.fetch, matchMedia: typeof window.matchMedia, clipboard: navigator.clipboard };
    render(React.createElement("p", null, "화면"));
    fakeServer({ world: makeWorld("file") });
    installMatchMedia({ reduceMotion: true });
    installClipboardDouble();
    installGa4();
    window.sessionStorage.setItem("k", "v");
    await seed(makeWorld("memory"), { grade: "daeun" });

    resetWidgetWorld();

    expect(document.body.textContent).toBe("");
    expect(globalThis.fetch).toBe(before.fetch);
    expect(typeof window.matchMedia).toBe(before.matchMedia);
    expect(navigator.clipboard).toBe(before.clipboard);
    expect(window.sessionStorage.getItem("k")).toBeNull();
    cleanup();
  });
});
