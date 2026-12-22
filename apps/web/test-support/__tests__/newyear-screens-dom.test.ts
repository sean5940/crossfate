// @vitest-environment jsdom
/** 신년 시험 진입점 가운데 브라우저 전역을 바꾸는 것들이다. 바꾼 값이 보이고 화면이 떨어지면 돌아오는지 본다. */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NEWYEAR_INPUT_STORAGE_KEY } from "@/server/newyear/constants";
import {
  newyearKitSlotsForTest,
  renderNewyearLoadingForTest,
  renderNewyearMyResultForTest,
  renderNewyearResultForTest,
} from "@/test-support/newyear-screens";
import type { NewyearView } from "@/server/newyear/view";

// 진입점만 본다. 화면이 채워져도 이 시험이 흔들리지 않게 빈 부품으로 바꾼다.
vi.mock("@/components/newyear/NewyearMyResult", () => ({ NewyearMyResult: () => null }));

afterEach(cleanup);

/** 기다리는 그림 부품이 쓸 지정자와 같다. */
const loadPlayer = () => import("lottie-web/build/player/lottie_light");

describe("renderNewyearMyResultForTest", () => {
  it("저장된 입력과 연결 상태를 바꾸고 떨어질 때 되돌린다", () => {
    window.sessionStorage.setItem(NEWYEAR_INPUT_STORAGE_KEY, "before");
    const stored = { mode: "year", year: "1990" } as const;
    const { unmount } = render(renderNewyearMyResultForTest({ locale: "ko", stored, online: false }).element);
    expect(JSON.parse(window.sessionStorage.getItem(NEWYEAR_INPUT_STORAGE_KEY) ?? "null")).toEqual(stored);
    expect(navigator.onLine).toBe(false);
    unmount();
    expect(window.sessionStorage.getItem(NEWYEAR_INPUT_STORAGE_KEY)).toBe("before");
    expect(navigator.onLine).toBe(true);
    window.sessionStorage.clear();
  });

  it("저장된 입력이 없는 상태를 만든다", () => {
    render(renderNewyearMyResultForTest({ locale: "ko", stored: null }).element);
    expect(window.sessionStorage.getItem(NEWYEAR_INPUT_STORAGE_KEY)).toBeNull();
  });

  it("떼기 전에 다시 그려도 맨 처음 값으로 돌아간다", () => {
    const media = window.matchMedia;
    const first = render(renderNewyearLoadingForTest({ locale: "ko", reducedMotion: true }).element);
    const second = render(renderNewyearMyResultForTest({ locale: "ko", stored: null, online: false }).element);
    expect(window.matchMedia).toBe(media);
    first.unmount();
    expect(navigator.onLine).toBe(false);
    second.unmount();
    expect(navigator.onLine).toBe(true);
  });

  describe("요소를 그리지 않은 시험이 끝나면", () => {
    const originalFetch = globalThis.fetch;

    it("전역을 바꾼 채로 끝낸다", () => {
      renderNewyearLoadingForTest({ locale: "ko" });
      expect(globalThis.fetch).not.toBe(originalFetch);
    });

    it("다음 시험은 원래 전역을 본다", () => {
      expect(globalThis.fetch).toBe(originalFetch);
      expect(window.sessionStorage.getItem(NEWYEAR_INPUT_STORAGE_KEY)).toBeNull();
    });
  });
});

describe("renderNewyearLoadingForTest", () => {
  it("재생기를 받은 횟수를 센다", async () => {
    const { element, playerImports } = renderNewyearLoadingForTest({ locale: "ko" });
    render(element);
    expect(playerImports()).toBe(0);
    const player = await loadPlayer();
    expect(player.default.loadAnimation).toBeTypeOf("function");
    expect(playerImports()).toBe(1);
    expect(await (await fetch("/newyear/motion/gfx-06.json")).json()).toMatchObject({ w: 240, h: 160 });
  });

  it("재생기를 받지 못하는 경우를 만든다", async () => {
    const { element, playerImports } = renderNewyearLoadingForTest({ locale: "ko", player: "fail" });
    render(element);
    await expect(loadPlayer()).rejects.toThrow();
    expect(playerImports()).toBe(1);
  });

  it("재생기가 끝내 오지 않는 경우를 만든다", async () => {
    const { element, playerImports } = renderNewyearLoadingForTest({ locale: "ko", player: "hang" });
    render(element);
    const outcome = await Promise.race([
      loadPlayer().then(() => "loaded", () => "failed"),
      new Promise((resolve) => setTimeout(() => resolve("waiting"), 200)),
    ]);
    expect(outcome).toBe("waiting");
    expect(playerImports()).toBe(1);
  });

  it("움직임 줄이기 설정을 흉내 내고 떨어질 때 되돌린다", () => {
    const before = window.matchMedia;
    const { unmount } = render(renderNewyearLoadingForTest({ locale: "ko", reducedMotion: true }).element);
    expect(window.matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(true);
    unmount();
    expect(window.matchMedia).toBe(before);
  });
});

describe("jsdom 에서 도는 나머지", () => {
  it("결과 언어와 그리려는 언어가 다르면 던진다", () => {
    const view = { locale: "ko" } as NewyearView;
    expect(renderNewyearResultForTest({ locale: "ko", view }).element.props).toMatchObject({ kakaoKey: null, shared: false });
    expect(() => renderNewyearResultForTest({ locale: "en", view })).toThrow("언어");
  });

  it("HTML 읽기가 node 환경과 같은 답을 낸다", () => {
    expect(newyearKitSlotsForTest('<i data-kit-slot=""><img src="/b.webp" alt=""></i>')).toHaveLength(1);
  });

  it("글꼴 불러오기는 vitest 에서 Next 변환 없이도 빈 글꼴 객체를 낸다", async () => {
    vi.resetModules();
    const { default: localFont } = await import("next/font/local");
    expect(localFont({ src: "./none.woff2" })).toEqual({ className: "", variable: "", style: { fontFamily: "" } });
  });
});
