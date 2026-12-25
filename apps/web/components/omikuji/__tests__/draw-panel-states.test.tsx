// @vitest-environment jsdom

/**
 * 뽑기 화면의 상태마다 조각보 배치와 조절 단추가 어떻게 남는지 본다(UX-crossfate-s3-design-md-02).
 * 장면은 WebGL2 없음으로 고정해 정지 그림만 그린다.
 */

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
const permission = vi.hoisted(() => ({ ask: vi.fn(async (): Promise<"granted" | "denied"> => "granted") }));
const motion = vi.hoisted(() => ({ support: "available" as "available" | "unavailable" }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("../webgl-support", () => ({ canUseWebGL2: () => false, releaseWebGL2Canvas: () => {} }));
vi.mock("../gauge", async (load) => ({
  ...(await load<typeof import("../gauge")>()),
  motionSupport: () => motion.support,
  requestMotionPermission: permission.ask,
}));
vi.mock("@/lib/analytics/client", () => ({ trackEvent: () => {} }));

import { OMIKUJI_DRAW_COPY_KO } from "../copy";
import { HOLD_DURATION_MS } from "../gauge";
import { OmikujiDrawPanel } from "../OmikujiDrawPanel";
import { uxKeyE20261119I2, type EpicKeyElement } from "../ux-key";

vi.setConfig({ testTimeout: 60_000 });

const E = (name: EpicKeyElement<"01">) => uxKeyE20261119I2("01", name);
const COPY = OMIKUJI_DRAW_COPY_KO;

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

async function mount(remaining = 3, lastResultPath: string | null = null) {
  const sound = { prepare: vi.fn(), unlock: vi.fn(), play: vi.fn() };
  const view = render(
    <OmikujiDrawPanel remaining={remaining} lastResultPath={lastResultPath} copy={COPY} sound={sound} storage={null}>
      <h1>{COPY.title}</h1>
    </OmikujiDrawPanel>,
  );
  await advance(0);
  const q = (key: string) => view.container.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
  return { ...view, q };
}

async function holdToDraw(q: (key: string) => HTMLElement | null) {
  const hold = q(E("hold_draw"));
  if (hold === null) throw new Error("꾹 눌러서 뽑기 버튼이 없다");
  fireEvent.pointerDown(hold);
  await advance(HOLD_DURATION_MS);
  await advance(0);
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query, addEventListener: () => {}, removeEventListener: () => {} }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  motion.support = "available";
});

describe("뽑기 화면 상태", () => {
  it("제목·장면 조각·조절 조각을 한 구획에 그리고 게이지 이름을 글로도 보인다", async () => {
    const { container, q } = await mount();
    expect(container.querySelector("section h1")?.textContent).toBe(COPY.title);
    expect(q("ux.crossfate_s3_design_md.02.scene_frame")?.contains(q("ux.three_js_bucket.01.bucket_slot"))).toBe(true);
    expect(Array.from(container.querySelectorAll("p, span")).some((el) => el.textContent === COPY.gaugeLabel)).toBe(true);
    expect(container.textContent).toContain(COPY.lead);
  });

  it("새 게이지 Key 도 같은 값을 가리키고 도움 기술에는 게이지가 하나만 읽힌다", async () => {
    const { container, q } = await mount();
    expect(q("ux.omikuji_draw.01.gauge")?.getAttribute("aria-valuenow")).toBe("0");
    const read = Array.from(container.querySelectorAll('[role="progressbar"]')).filter((el) => el.closest('[aria-hidden="true"]') === null);
    expect(read).toHaveLength(1);
    expect(read[0]?.getAttribute("data-ux-key")).toBe(E("gauge"));
  });

  it("받는 중에는 게이지가 100 이고 「흔들기 시작」 이 남지만 눌러도 권한을 다시 묻지 않는다", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(() => {})));
    const { q } = await mount();
    await holdToDraw(q);

    expect(q(E("waiting_message"))?.textContent).toBe(COPY.waiting);
    expect(q("ux.omikuji_draw.01.gauge")?.getAttribute("aria-valuenow")).toBe("100");
    const start = q(E("shake_start"));
    expect(start?.hasAttribute("disabled")).toBe(true);
    const waiting = q(E("waiting_message"));
    if (start === null || waiting === null) throw new Error("기다림 줄이나 시작 버튼이 없다");
    expect(waiting.compareDocumentPosition(start) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(start);
    expect(permission.ask).not.toHaveBeenCalled();
  });

  it("기본 상태의 「흔들기 시작」 은 막히지 않았고 누르면 권한을 묻는다", async () => {
    const { q } = await mount();
    const start = q(E("shake_start"));
    if (start === null) throw new Error("시작 버튼이 없다");
    expect(start.hasAttribute("disabled")).toBe(false);
    fireEvent.click(start);
    expect(permission.ask).toHaveBeenCalledTimes(1);
  });

  it("한 단 폭에서는 「흔들기 시작」 과 흔드는 동안의 안내가 장면 바닥에 얹힌다", async () => {
    const docked = ["max-[1100px]:absolute", "max-[1100px]:bottom-full"];
    const { q } = await mount();
    const start = q(E("shake_start"))!;
    expect(start.className.split(/\s+/)).toEqual(expect.arrayContaining(docked));
    // 얹히는 기준은 장면 바로 아래 조각이다. 사이에 다른 기준이 끼면 자리가 어긋난다.
    expect(start.closest(".relative")?.textContent).toContain(COPY.gaugeLabel);
    fireEvent.click(start);
    await advance(0);
    expect(q("ux.omikuji_draw.01.shake_prompt")?.className.split(/\s+/)).toEqual(expect.arrayContaining(docked));
  });

  it("마우스로 보는 화면에도 「흔들기 시작」 을 두고 누르면 권한을 묻지 않고 센서 안내로 바꾼다", async () => {
    motion.support = "unavailable";
    vi.stubGlobal("DeviceMotionEvent", class {});
    const { q } = await mount();
    const start = q(E("shake_start"));
    if (start === null) throw new Error("시작 버튼이 없다");
    expect(q("ux.omikuji_draw.01.denied_notice")).toBeNull();
    fireEvent.click(start);
    await advance(0);
    expect(permission.ask).not.toHaveBeenCalled();
    expect(q("ux.omikuji_draw.01.denied_notice")?.textContent).toBe(COPY.deniedNotice);
    expect(q(E("shake_start"))).toBeNull();
    expect(q(E("hold_draw"))).not.toBeNull();
  });

  it("초점을 둔 「흔들기 시작」 이 사라지면 「꾹 눌러서 뽑기」 로 초점을 옮기고 이어지는 Enter 반복으로는 뽑지 않는다", async () => {
    motion.support = "unavailable";
    vi.stubGlobal("DeviceMotionEvent", class {});
    const send = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", send);
    const { q } = await mount();
    const start = q(E("shake_start"));
    if (start === null) throw new Error("시작 버튼이 없다");
    start.focus();
    fireEvent.click(start);
    await advance(0);
    const hold = q(E("hold_draw"));
    if (hold === null) throw new Error("꾹 눌러서 뽑기 버튼이 없다");
    expect(document.activeElement).toBe(hold);

    fireEvent.keyDown(hold, { key: "Enter", repeat: true });
    await advance(HOLD_DURATION_MS);
    expect(q(E("gauge"))?.getAttribute("aria-valuenow")).toBe("0");
    expect(send).not.toHaveBeenCalled();
  });

  it("권한을 거절해 「흔들기 시작」 이 사라질 때도 초점을 옮긴다", async () => {
    permission.ask.mockResolvedValueOnce("denied");
    const { q } = await mount();
    const start = q(E("shake_start"));
    if (start === null) throw new Error("시작 버튼이 없다");
    start.focus();
    fireEvent.click(start);
    await advance(0);
    expect(q(E("shake_start"))).toBeNull();
    expect(document.activeElement).toBe(q(E("hold_draw")));
  });

  it("「흔들기 시작」 에 초점이 없었으면 초점을 옮기지 않는다", async () => {
    motion.support = "unavailable";
    vi.stubGlobal("DeviceMotionEvent", class {});
    const { q } = await mount();
    const start = q(E("shake_start"));
    if (start === null) throw new Error("시작 버튼이 없다");
    fireEvent.click(start);
    await advance(0);
    expect(q(E("shake_start"))).toBeNull();
    expect(document.activeElement).toBe(document.body);
  });

  it("움직임 센서 기능이 아예 없는 브라우저에는 「흔들기 시작」 을 두지 않는다", async () => {
    motion.support = "unavailable";
    vi.stubGlobal("DeviceMotionEvent", undefined);
    const { q } = await mount();
    expect(q(E("shake_start"))).toBeNull();
    expect(q(E("hold_draw"))).not.toBeNull();
  });

  it("뽑기를 받지 못하면 조절 자리에 안내와 「다시 시도」 만 두고 꾹 누르기 버튼은 걷는다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ status: 500, ok: false, headers: { get: () => null }, json: async () => ({}) }) as unknown as Response));
    const { q } = await mount();
    await holdToDraw(q);
    expect(q(E("fail_message"))?.getAttribute("role")).toBe("alert");
    expect(q(E("fail_message"))?.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(q(E("retry_button"))?.textContent).toBe(COPY.retry);
    expect(q(E("hold_draw"))).toBeNull();
    expect(q(E("shake_start"))).toBeNull();
    expect(q(E("remaining"))?.textContent).toBe(COPY.remaining(3));
  });

  it("오늘 세 번을 다 썼으면 게이지와 두 버튼 없이 안내와 마지막 결과 링크만 둔다", async () => {
    const { q } = await mount(0, "/santong/result/2026-12-21/3");
    expect(q(E("sold_out_message"))?.textContent).toBe(COPY.exhausted);
    expect(q(E("last_result_link"))?.getAttribute("href")).toBe("/santong/result/2026-12-21/3");
    for (const key of [E("gauge"), "ux.omikuji_draw.01.gauge", E("shake_start"), E("hold_draw"), "ux.omikuji_draw.01.alt_hint"]) expect(q(key), key).toBeNull();
  });

  it("상태마다 옛 판의 색 변수와 둥근 카드 클래스를 쓰지 않는다", async () => {
    for (const remaining of [3, 0]) {
      const { container, unmount } = await mount(remaining, "/santong/result/2026-12-21/3");
      expect(container.innerHTML).not.toMatch(/--color-|rounded-(?:xl|2xl)|calm/);
      unmount();
    }
  });
});
