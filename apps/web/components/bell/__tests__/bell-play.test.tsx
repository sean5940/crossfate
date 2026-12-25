// @vitest-environment jsdom
/** 종 화면을 브라우저처럼 켜서 이어 치기와 그림 저장을 본다. 움직임과 소리는 뺀다. */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BellPlay } from "@/components/bell/BellPlay";
import { bellCopy, bellLines } from "@/content/bell";

const bell = vi.hoisted(() => ({ hit: (() => {}) as (power: number) => void, picture: null as Blob | null }));

vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), useRouter: () => ({ push: () => {} }) }));
vi.mock("@/components/bell/bell-engine", () => ({
  createBellEngine: ({ onImpact }: { onImpact(power: number): void }) => {
    bell.hit = onImpact;
    return new Proxy({}, { get: () => () => {} });
  },
}));
vi.mock("@/lib/bell/painter", () => ({ createBellPainter: async () => null }));
vi.mock("@/lib/bell/sound", () => ({
  createBellSound: () => new Proxy({}, { get: () => () => {} }),
  readBellSound: () => false,
  writeBellSound: () => {},
}));
vi.mock("@/lib/bell/picture", () => ({ drawBellPicture: async () => bell.picture, downloadBlob: () => {} }));

const { play, share } = bellCopy("ko");
const KEY = "bell:solo:33";
const body = () => document.body.textContent ?? "";
const rung = () => document.querySelectorAll("ol button").length;
const click = (key: string) => act(async () => document.querySelector<HTMLElement>(`[data-ux-key="${key}"]`)?.click());
const strike = (times: number) =>
  act(async () => {
    for (let i = 0; i < times; i += 1) bell.hit(1);
  });

async function open(search: string, passed: number): Promise<void> {
  window.history.replaceState(null, "", `/bell${search}`);
  render(
    <BellPlay copy={play} shareCopy={share} lines={bellLines("ko")} goal={33} passed={passed} limit={11} pageUrl="https://crossfate.app/bell" kakaoKey={null} fortuneHref={null} lunarNewYears={[]} />,
  );
  await act(() => new Promise((done) => setTimeout(done, 5)));
}

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  bell.picture = null;
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("이어 치기", () => {
  it("넘겨받은 종을 치고 다른 쪽에 갔다 뒤로 와도 친 횟수가 남는다", async () => {
    await open("?n=5", 5);
    await strike(3);
    expect([rung(), window.location.search]).toEqual([8, ""]);
    cleanup();
    // 뒤로 오면 서버가 준 값(5)은 그대로이고 주소에는 `n` 이 없다.
    await open("", 5);
    expect(rung()).toBe(8);
    expect(body()).toContain("8번째");
    await strike(1);
    expect(localStorage.getItem(KEY)).toBe("9");
  });

  it("예전에 다 채운 종이 남아 있어도 새로 넘겨받은 종은 받은 횟수에서 친다", async () => {
    localStorage.setItem(KEY, "33");
    await open("?n=5", 5);
    expect(rung()).toBe(5);
    expect(body()).toContain("5번 울린 종을 받았어요. 6번째를 쳐 주세요.");
  });

  it("받은 종을 다 채우고 새 종을 만들면 받은 종이라고 말하지 않는다", async () => {
    await open("?n=32", 32);
    await strike(1);
    await click("ux.bell.01.new_bell");
    expect(rung()).toBe(0);
    expect(body()).toContain(play.intro);
    expect(body()).not.toContain("울린 종을 받았어요");
  });
});

describe("그림 저장", () => {
  beforeEach(() => {
    URL.createObjectURL = () => "blob:made";
    URL.revokeObjectURL = () => {};
  });

  it("만든 그림을 화면에도 보이고 길게 누르라고 알린다", async () => {
    bell.picture = new Blob(["png"], { type: "image/png" });
    await open("", 0);
    await strike(33);
    expect(document.querySelector('img[src="blob:made"]')).toBeNull();
    await click("ux.bell.01.save");
    expect(document.querySelector('img[src="blob:made"]')?.getAttribute("alt")).toBe(play.savedAlt);
    expect(body()).toContain(play.saved);
  });

  it("그림을 만들지 못하면 그렇게 말한다", async () => {
    await open("", 0);
    await strike(33);
    await click("ux.bell.01.save");
    expect(body()).toContain(play.saveFailed);
    expect(body()).not.toContain(play.saved);
  });
});
