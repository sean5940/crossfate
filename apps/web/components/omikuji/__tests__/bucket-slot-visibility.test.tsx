// @vitest-environment jsdom

/**
 * 상자 슬롯이 판에 따라 3D 장면 자리와 SVG 상자 가운데 하나만 보이는지 본다(ADR-0069 2.1·6절).
 * 장면 모듈은 `fakeBoxSceneModule` 로 바꾸고 프레임은 가짜 타이머로 몬다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { act, cleanup, render } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fakeBoxSceneModule } from "@/test-support/omikuji-box";

import type { BoxSceneModule } from "../box-3d/scene";
import { OmikujiBucketSlot } from "../OmikujiBucketSlot";

const tracked = vi.hoisted(() => [] as { name: string; params: unknown }[]);
vi.mock("@/lib/analytics/client", () => ({
  trackEvent: (name: string, params: unknown) => {
    tracked.push({ name, params });
  },
}));

const SLOT = "ux.three_js_bucket.01.bucket_slot";
const BOX_SCENE = "ux.epic_20261220.01.box_scene";
const FALLBACK_BOX = "ux.epic_20261220.01.fallback_box";

beforeEach(() => {
  tracked.length = 0;
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

interface MountOptions {
  webgl2?: boolean;
  loadScene: () => Promise<BoxSceneModule>;
  strict?: boolean;
}

async function mountSlot(opts: MountOptions) {
  const loadCalls = { count: 0 };
  const slot = (
    <OmikujiBucketSlot
      stage="idle"
      motion="full"
      shakeAngleDeg={8}
      detectWebGL2={() => opts.webgl2 ?? true}
      online={() => true}
      loadScene={() => {
        loadCalls.count += 1;
        return opts.loadScene();
      }}
    />
  );
  const view = render(opts.strict === true ? <StrictMode>{slot}</StrictMode> : slot);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
  const el = (key: string) => view.container.querySelector<HTMLElement>(`[data-ux-key="${key}"]`);
  /** 그 요소나 조상에 hidden 이 없으면 보이는 것으로 본다. */
  const shown = (key: string): boolean => {
    const node = el(key);
    return node !== null && node.closest("[hidden]") === null;
  };
  const renderOf = () => el(SLOT)?.getAttribute("data-render") ?? null;
  const advance = async (ms: number) => {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
    });
  };
  return { el, shown, renderOf, advance, loadCalls };
}

const events = (name: string) => tracked.filter((e) => e.name === name);

describe("상자 슬롯 판과 보이는 것", () => {
  it("WebGL2 가 없으면 장면을 부르지 않고 정지 그림을 보이며 fallback 을 한 번 낸다", async () => {
    const fake = fakeBoxSceneModule();
    const slot = await mountSlot({ webgl2: false, loadScene: fake.load });

    expect(slot.loadCalls.count).toBe(0);
    expect(slot.renderOf()).toBe("fallback");
    expect(slot.shown(FALLBACK_BOX)).toBe(true);
    expect(slot.shown(BOX_SCENE)).toBe(false);
    expect(slot.el(FALLBACK_BOX)?.getAttribute("aria-label")).toBe("윗구멍으로 산가지 하나가 나온 나무 산통");
    const image = slot.el(FALLBACK_BOX)?.querySelector("img");
    expect(image?.getAttribute("src")).toBe("/omikuji/santong/santong.webp");
    expect(image?.getAttribute("alt")).toBe("윗구멍으로 산가지 하나가 나온 나무 산통");
    expect(events("omikuji_render")).toEqual([{ name: "omikuji_render", params: { render: "fallback" } }]);
    expect(events("omikuji_fallback")).toEqual([]);
  });

  it.each([
    ["idle", "윗구멍으로 산가지 하나가 나온 나무 산통"],
    ["waiting", "잠시 멈춘 나무 산통"],
    ["exhausted", "쉬고 있는 나무 산통"],
    ["failed", "다시 세워 둔 나무 산통"],
  ] as const)("화면 상태가 %s 이면 장면 자리와 정지 그림의 대체 글이 모두 「%s」 이다", (boxState, alt) => {
    const { container } = render(
      <OmikujiBucketSlot stage="idle" motion="full" shakeAngleDeg={8} boxState={boxState} detectWebGL2={() => false} online={() => true} />,
    );

    const alts = [BOX_SCENE, FALLBACK_BOX].map((key) => container.querySelector(`[data-ux-key="${key}"]`)?.getAttribute("aria-label"));
    expect(alts).toEqual([alt, alt]);
  });

  it("판을 정하기 전에는 장면 자리도 SVG 상자도 DOM 에 있지만 숨어 있다", async () => {
    const fake = fakeBoxSceneModule({ neverResolve: true });
    const slot = await mountSlot({ loadScene: fake.load });

    expect(slot.renderOf()).toBe("pending");
    expect(slot.el(BOX_SCENE)).not.toBeNull();
    expect(slot.shown(BOX_SCENE)).toBe(false);
    // SVG 상자가 보이면 물러선 것으로 읽힌다. 판이 fallback·svg_only 로 정해진 뒤에만 보인다.
    expect(slot.el(FALLBACK_BOX)).not.toBeNull();
    expect(slot.shown(FALLBACK_BOX)).toBe(false);
  });

  it("기다리는 동안에는 산통 그림과 불러오는 중 글을 보이고 장면이 오면 거둔다", async () => {
    const fake = fakeBoxSceneModule({ fps: 60 });
    const slot = await mountSlot({ loadScene: fake.load });
    const loading = () => slot.el(SLOT)?.querySelector("[data-santong-loading]") ?? null;

    expect(slot.renderOf()).toBe("pending");
    expect(loading()?.querySelector("img")?.getAttribute("src")).toBe("/omikuji/santong/santong-poster.webp");
    expect(loading()?.querySelector('[role="status"]')?.textContent).toBe("산통을 가져오고 있어요");
    // 모델은 장면 모듈을 기다리지 않고 함께 받는다.
    expect(document.head.querySelector('link[rel="preload"][href="/omikuji/santong/santong.glb"]')).not.toBeNull();

    await slot.advance(1000);
    expect(slot.renderOf()).toBe("webgl");
    expect(loading()).toBeNull();
  });

  it("첫 프레임을 그리면 프레임 하한을 재는 동안에도 장면을 보이고 기다리는 그림을 거둔다", async () => {
    const fake = fakeBoxSceneModule({ fps: 60 });
    const slot = await mountSlot({ loadScene: fake.load });
    await slot.advance(200);

    // 판과 지표는 600ms 를 잰 뒤에 정한다.
    expect(slot.renderOf()).toBe("pending");
    expect(events("omikuji_render")).toEqual([]);
    expect(slot.shown(BOX_SCENE)).toBe(true);
    expect(slot.el(SLOT)?.querySelector("[data-santong-loading]")).toBeNull();
    expect(slot.shown(FALLBACK_BOX)).toBe(false);
  });

  it("장면을 받지 못하면 불러오는 중 글을 거두고 정지 그림만 남긴다", async () => {
    const fake = fakeBoxSceneModule({ failLoad: true });
    const slot = await mountSlot({ loadScene: fake.load });
    await slot.advance(100);

    expect(slot.shown(FALLBACK_BOX)).toBe(true);
    expect(slot.el(SLOT)?.querySelector("[data-santong-loading]")).toBeNull();
  });

  it("60fps 장면이면 장면 자리를 보이고 webgl 을 한 번 낸다", async () => {
    const fake = fakeBoxSceneModule({ fps: 60 });
    const slot = await mountSlot({ loadScene: fake.load, strict: true });
    await slot.advance(1000);

    expect(slot.renderOf()).toBe("webgl");
    expect(slot.shown(BOX_SCENE)).toBe(true);
    expect(slot.shown(FALLBACK_BOX)).toBe(false);
    // 개발 모드의 두 번 마운트에서도 장면은 하나만 만든다.
    expect(slot.loadCalls.count).toBe(1);
    expect(fake.scenes).toHaveLength(1);
    const created = fake.scenes[0]?.calls[0];
    expect(created?.args[0]).toBe(slot.el(BOX_SCENE));
    expect((created?.args[1] as { glbUrl: string }).glbUrl).toBe("/omikuji/santong/santong.glb");
    expect(events("omikuji_render")).toEqual([{ name: "omikuji_render", params: { render: "webgl" } }]);
    expect(events("omikuji_fallback")).toEqual([]);
  });

  it("장면 모듈을 받지 못하면 SVG 상자로 바꾸고 fallback 과 omikuji_fallback 을 한 번씩 낸다", async () => {
    const fake = fakeBoxSceneModule({ failLoad: true });
    const slot = await mountSlot({ loadScene: fake.load });
    await slot.advance(100);

    expect(slot.renderOf()).toBe("fallback");
    expect(slot.shown(FALLBACK_BOX)).toBe(true);
    expect(slot.shown(BOX_SCENE)).toBe(false);
    expect(events("omikuji_render")).toEqual([{ name: "omikuji_render", params: { render: "fallback" } }]);
    expect(events("omikuji_fallback")).toEqual([{ name: "omikuji_fallback", params: {} }]);
  });

  it("6초가 지나도 장면이 오지 않으면 SVG 상자로 바꾸고 이벤트를 한 번씩 낸다", async () => {
    const fake = fakeBoxSceneModule({ neverResolve: true });
    const slot = await mountSlot({ loadScene: fake.load });
    await slot.advance(5000);
    expect(slot.renderOf()).toBe("pending");
    expect(slot.shown(FALLBACK_BOX)).toBe(false);
    await slot.advance(1500);

    expect(slot.renderOf()).toBe("fallback");
    expect(slot.shown(FALLBACK_BOX)).toBe(true);
    expect(events("omikuji_render")).toEqual([{ name: "omikuji_render", params: { render: "fallback" } }]);
    expect(events("omikuji_fallback")).toEqual([{ name: "omikuji_fallback", params: {} }]);
    await slot.advance(5000);
    expect(events("omikuji_render")).toHaveLength(1);
  });

  it("그리던 중 문맥을 잃으면 장면을 버리고 SVG 상자로 바꾼다", async () => {
    const fake = fakeBoxSceneModule({ fps: 60 });
    const slot = await mountSlot({ loadScene: fake.load });
    await slot.advance(1000);
    expect(slot.renderOf()).toBe("webgl");

    await act(async () => {
      fake.scenes[0]?.loseContext();
    });

    expect(slot.renderOf()).toBe("fallback");
    expect(slot.shown(FALLBACK_BOX)).toBe(true);
    expect(slot.shown(BOX_SCENE)).toBe(false);
    expect(fake.scenes[0]?.calls.filter((c) => c.name === "dispose")).toHaveLength(1);
    expect(events("omikuji_render")).toEqual([
      { name: "omikuji_render", params: { render: "webgl" } },
      { name: "omikuji_render", params: { render: "fallback" } },
    ]);
    expect(events("omikuji_fallback")).toEqual([{ name: "omikuji_fallback", params: {} }]);
  });
});
