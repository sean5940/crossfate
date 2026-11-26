// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * omikuji-draw-i6 인수 테스트(jsdom 환경)가 기대는 시험 환경과 브라우저 대역이 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task1-*.test.tsx` 파일에 있다.
 * 보는 것 첫째: 동의 문맥 렌더·GA4 대역·분석 초기화를 import 할 수 있다.
 * 보는 것 둘째: `next/navigation` 대체가 서고 시험 세계가 메모리로 선다.
 * 보는 것 셋째: 소리 대역(`playLog`·`created`·iOS 규칙)과 센서 권한 대역을 놓고 되돌릴 수 있다.
 * 보는 것 넷째: `IntersectionObserver`·`localStorage`·`sessionStorage`·캔버스·`navigator.clipboard` 대역을 놓고 걷을 수 있다.
 * 보는 것 다섯째: Key 후보 조회와 클래스 계산 도우미가 DOM 위에서 약속대로 움직인다.
 * 화면이나 서버 응답 내용에 기대는 단언은 두지 않는다. 구현이 채워진 뒤에도 같은 시험이 통과해야 한다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { DAY0, SOUND_OPEN, SOUND_SHAKE } from "./support/constants";
import { installGtagProbe, renderWithConsent, resetAnalyticsForTest } from "./support/ga4";
import {
  installCanvasDouble,
  installClipboardDouble,
  installIntersectionObserver,
  installMotionPermission,
  installNavigation,
  installSoundDouble,
  installThrowingStorage,
  isAudible,
  isSilent,
  replaceSpy,
  resetBrowserDoubles,
  resetWidgetWorld,
  reveal,
} from "./support/browser";
import { classesOf, findByKeys, matching, NEGATIVE_MARGIN_RE, PARAGRAPH_BOX_RE, parentGapPx, precedes, spacingPx } from "./support/keys";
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

/** 요소의 `muted` 를 정한 뒤 재생한다. 끝나면 `played`, 거부되면 그 오류 이름을 낸다. */
async function playOnce(el: HTMLAudioElement, muted: boolean): Promise<string> {
  el.muted = muted;
  return el.play().then(
    () => "played",
    (error: unknown) => (error as DOMException).name,
  );
}

describe("env: 앞 에픽 도우미 import", () => {
  it("env: 동의 문맥 렌더·GA4 대역·분석 초기화를 import 할 수 있고 동의 문맥으로 그린 링크가 문서에 있다", () => {
    expect(typeof installGtagProbe).toBe("function");
    expect(typeof resetAnalyticsForTest).toBe("function");

    const { container } = renderWithConsent(React.createElement("a", { href: "/birth" }, "생년월일 입력"), { locale: "ko", initialConsent: "granted" });

    expect(container.querySelector("a")?.getAttribute("href")).toBe("/birth");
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

  it("env: memory 시험 세계는 jsdom 에서 서서 시드 한 건을 넣는다", async () => {
    const world = makeWorld("memory");
    await seed(world, { grade: "junghyung" });

    expect(await world.store.listDrawRows()).toHaveLength(1);
  });
});

describe("env: 소리 대역", () => {
  it("env: 소리 대역은 new Audio 의 경로를 created 에 모으고 play 를 muted·volume·seq 와 함께 playLog 에 쌓으며 걷으면 Audio·play·pause 가 돌아온다", async () => {
    const before = { audio: globalThis.Audio, play: HTMLMediaElement.prototype.play, pause: HTMLMediaElement.prototype.pause };
    const sound = installSoundDouble();

    const shake = new Audio(SOUND_SHAKE);
    shake.volume = 0.6;
    expect(await playOnce(shake, true)).toBe("played");
    expect(await playOnce(shake, false)).toBe("played");
    shake.pause();

    expect(sound.created).toEqual([SOUND_SHAKE]);
    expect(sound.playLog).toEqual([
      { src: SOUND_SHAKE, muted: true, volume: 0.6, seq: 1 },
      { src: SOUND_SHAKE, muted: false, volume: 0.6, seq: 2 },
    ]);
    expect(sound.playLog.map((record) => [isSilent(record), isAudible(record)])).toEqual([
      [true, false],
      [false, true],
    ]);

    sound.restore();
    expect([globalThis.Audio, HTMLMediaElement.prototype.play, HTMLMediaElement.prototype.pause]).toEqual([before.audio, before.play, before.pause]);
  });

  it("env: iOS 규칙 대역은 소리 없는 재생을 하지 않은 요소의 들리는 재생만 NotAllowedError 로 거부하고 rejected 를 단다", async () => {
    const sound = installSoundDouble({ iosRule: true });
    const open = new Audio(SOUND_OPEN);
    const shake = new Audio(SOUND_SHAKE);

    expect(await playOnce(open, false)).toBe("NotAllowedError");
    expect(await playOnce(shake, true)).toBe("played");
    expect(await playOnce(shake, false)).toBe("played");

    expect(sound.playLog.map((record) => [record.src, record.rejected === true])).toEqual([
      [SOUND_OPEN, true],
      [SOUND_SHAKE, false],
      [SOUND_SHAKE, false],
    ]);
  });

  it("env: 모두 거부 대역은 소리 없는 재생도 NotAllowedError 로 거부한다", async () => {
    const sound = installSoundDouble({ rejectAll: true });

    expect(await playOnce(new Audio(SOUND_SHAKE), true)).toBe("NotAllowedError");
    expect(sound.playLog.map((record) => record.rejected)).toEqual([true]);
  });
});

describe("env: 센서 권한 대역", () => {
  it("env: 센서 권한 대역의 requestPermission 은 호출을 세고 grant 전에는 끝나지 않으며 걷으면 DeviceMotionEvent 가 돌아온다", async () => {
    const before = (window as { DeviceMotionEvent?: unknown }).DeviceMotionEvent;
    const permission = installMotionPermission();
    const motionHost = (window as unknown as { DeviceMotionEvent: { requestPermission(): Promise<string> } }).DeviceMotionEvent;

    let answer: string | null = null;
    void motionHost.requestPermission().then((state) => {
      answer = state;
    });
    await Promise.resolve();
    expect([permission.calls(), answer]).toEqual([1, null]);

    permission.grant();
    await Promise.resolve();
    expect(answer).toBe("granted");
    expect(window.matchMedia("(pointer: coarse)").matches).toBe(true);

    resetBrowserDoubles();
    expect((window as { DeviceMotionEvent?: unknown }).DeviceMotionEvent).toBe(before);
  });
});

describe("env: 화면 조건·저장소·캔버스·클립보드 대역", () => {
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

  it("env: localStorage 와 sessionStorage 를 던지는 저장소로 바꾸면 던지고 걷으면 다시 쓸 수 있다", () => {
    installThrowingStorage("localStorage");
    installThrowingStorage("sessionStorage");
    expect(() => window.localStorage.getItem("x")).toThrow();
    expect(() => window.sessionStorage.setItem("x", "1")).toThrow();
    resetBrowserDoubles();

    window.localStorage.setItem("x", "1");
    window.sessionStorage.setItem("y", "2");
    expect([window.localStorage.getItem("x"), window.sessionStorage.getItem("y")]).toEqual(["1", "2"]);
  });

  it("env: toBlob 이 null 을 내는 캔버스 대역은 콜백에 null 을 주고 걷으면 getContext·toBlob 이 돌아온다", () => {
    const before = [HTMLCanvasElement.prototype.getContext, HTMLCanvasElement.prototype.toBlob];
    installCanvasDouble({ toBlobNull: true });
    const blobs: Array<Blob | null> = [];

    document.createElement("canvas").toBlob((blob) => blobs.push(blob), "image/png");

    expect(blobs).toEqual([null]);
    resetBrowserDoubles();
    expect([HTMLCanvasElement.prototype.getContext, HTMLCanvasElement.prototype.toBlob]).toEqual(before);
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
});

describe("env: Key 후보 조회와 클래스 계산", () => {
  it("env: findByKeys 는 후보 Key 가운데 하나가 달린 요소를 문서 순서대로 모으고 클래스 계산은 음수 여백·부모 간격·문단 크기 클래스를 가려낸다", () => {
    document.body.innerHTML =
      '<div class="flex flex-col gap-2 space-y-1"><button data-ux-key="k.a" class="mb-1">a</button><p data-ux-key="k.b" class="-mt-2 min-h-0 text-sm">b</p><p data-ux-key="k.c" class="mt-2">c</p></div>';
    const [first, second, third] = [findByKeys(document, ["k.a"])[0], findByKeys(document, ["k.b"])[0], findByKeys(document, ["k.c", "k.zzz"])[0]];

    expect(findByKeys(document, ["k.c", "k.a"]).map((el) => el.textContent)).toEqual(["a", "c"]);
    expect(classesOf(second)).toEqual(["-mt-2", "min-h-0", "text-sm"]);
    expect(matching(second, NEGATIVE_MARGIN_RE)).toEqual(["-mt-2"]);
    expect(matching(second, PARAGRAPH_BOX_RE)).toEqual(["min-h-0"]);
    expect(matching(third, NEGATIVE_MARGIN_RE)).toEqual([]);
    expect([spacingPx(first, "mb"), spacingPx(second, "mt"), spacingPx(third, "mt")]).toEqual([4, -8, 8]);
    expect(parentGapPx(first?.parentElement)).toBe(8 + 4);
    expect([precedes(first, third), precedes(third, first), precedes(null, first)]).toEqual([true, false, false]);
    document.body.innerHTML = "";
  });
});
