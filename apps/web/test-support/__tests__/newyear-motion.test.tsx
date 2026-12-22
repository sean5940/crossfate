// @vitest-environment jsdom
/**
 * 기다리는 그림(GFX-06)이 언제 재생기를 받고 언제 정지 그림으로 남는지 본다(ADR-0077 6절).
 * 재생기 패키지 이름은 화면 코드 밖인 이 파일과 시험 진입점에만 적는다.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { NEWYEAR_MOTION_BUDGET, NEWYEAR_MOTION_FILE } from "@/server/newyear/motion";
import { newyearLottieSlotsForTest, renderNewyearLoadingForTest } from "@/test-support/newyear-screens";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

const WEB = join(process.cwd(), "apps/web");
const realSetTimeout = globalThis.setTimeout.bind(globalThis);

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://newyear.example");
  // React 가 `act` 를 비울 때 쓰는 setImmediate 와 MessageChannel 은 그대로 둔다.
  vi.useFakeTimers({
    toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "requestAnimationFrame", "cancelAnimationFrame", "Date"],
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

function start(input: Omit<Parameters<typeof renderNewyearLoadingForTest>[0], "locale">) {
  const { element, playerImports } = renderNewyearLoadingForTest({ locale: "ko", ...input });
  const motion = vi.fn();
  const fetchBefore = globalThis.fetch;
  globalThis.fetch = ((target: string, init?: RequestInit) => {
    if (String(target).includes("/newyear/motion/")) motion(target);
    return fetchBefore(target, init);
  }) as typeof fetch;
  const { container, unmount } = render(withI18nProvider("ko", element));
  const slot = () => newyearLottieSlotsForTest(container.innerHTML)[0];
  /** 가짜 시계를 `ms` 만큼 돌리고 모듈을 받을 진짜 시간을 조금 준다. */
  const pass = async (ms: number) => {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ms);
      await new Promise((resolve) => realSetTimeout(resolve, 30));
    });
  };
  const screen = () => container.querySelector("[data-newyear-state]")?.getAttribute("data-newyear-state");
  /** 정지 그림이 CSS 로 가려졌는지다. */
  const stillHidden = () => container.querySelector("[data-lottie-slot] svg")?.classList.contains("invisible") ?? true;
  return { playerImports, motion, slot, pass, screen, stillHidden, unmount };
}

describe("기다리는 그림", () => {
  it("동작 줄이기를 켠 기기는 처음부터 정지 그림이고 아무것도 받지 않는다", async () => {
    const view = start({ reducedMotion: true });
    expect(view.slot()).toEqual({ state: "reduced", width: 240, height: 160, hasStaticSvg: true, ariaHidden: true });
    await view.pass(9000);
    expect(view.slot()?.state).toBe("reduced");
    expect(view.stillHidden()).toBe(false);
    expect(view.playerImports()).toBe(0);
    expect(view.motion).not.toHaveBeenCalled();
  });

  it("1초 안에 결과가 오면 받지 않고 바로 결과를 보인다", async () => {
    const view = start({ resolveAfterMs: 600 });
    await view.pass(500);
    expect(view.screen()).toBe("loading");
    expect(view.slot()?.state).toBe("static");
    await view.pass(200);
    expect(view.screen()).toBe("default");
    expect(view.slot()).toBeUndefined();
    await view.pass(9000);
    expect(view.playerImports()).toBe(0);
    expect(view.motion).not.toHaveBeenCalled();
  });

  it("1초가 지나면 한 번 받아 틀고 결과가 오면 기다리지 않고 바뀐다", async () => {
    const view = start({ resolveAfterMs: 3000 });
    await view.pass(990);
    expect(view.playerImports()).toBe(0);
    await view.pass(20);
    await view.pass(100);
    expect(view.playerImports()).toBe(1);
    expect(view.motion).toHaveBeenCalledTimes(1);
    expect(view.slot()?.state).toBe("playing");
    expect(view.stillHidden()).toBe(true);
    await view.pass(1900);
    expect(view.screen()).toBe("default");
    expect(view.slot()).toBeUndefined();
  });

  it("재생기를 받지 못하면 정지 그림으로 남고 다시 받지 않는다", async () => {
    const view = start({ player: "fail" });
    await view.pass(1010);
    await view.pass(100);
    expect(view.slot()).toMatchObject({ state: "failed", hasStaticSvg: true });
    expect(view.stillHidden()).toBe(false);
    await view.pass(20_000);
    expect(view.playerImports()).toBe(1);
    expect(view.motion).toHaveBeenCalledTimes(1);
    expect(view.screen()).toBe("loading");
  });

  // 멈춘 재생기 대역은 이 파일이 끝날 때까지 풀리지 않는다. vitest 는 그 뒤 같은 부품의 `import()` 에 대역을
  // 물리지 않으므로 이 시험을 맨 뒤에 둔다.
  it("재생기가 5초 안에 오지 않으면 정지 그림으로 남는다", async () => {
    const view = start({ player: "hang" });
    await view.pass(1010);
    await view.pass(4900);
    expect(view.slot()).toMatchObject({ state: "loading", hasStaticSvg: true });
    expect(view.stillHidden()).toBe(false);
    await view.pass(200);
    expect(view.slot()?.state).toBe("failed");
    expect(view.stillHidden()).toBe(false);
  });
});

describe("재생기와 움직임 파일", () => {
  const files = (folder: string): string[] =>
    readdirSync(join(WEB, folder), { recursive: true, encoding: "utf8" })
      .map((name) => join(folder, name))
      .filter((name) => /\.tsx?$/.test(name));

  it("화면 코드는 LottieWait.tsx 의 동적 import 한 줄에서만 재생기를 부른다", () => {
    const lines = ["components/newyear", "app/[locale]/newyear", "server/newyear"].flatMap(files).flatMap((name) =>
      readFileSync(join(WEB, name), "utf8")
        .split("\n")
        .filter((line) => line.includes("lottie-web"))
        .map((line) => `${name}: ${line.trim()}`),
    );
    expect(lines).toEqual(['components/newyear/LottieWait.tsx: import("lottie-web/build/player/lottie_light"),']);
  });

  it("움직임 파일이 상한 안이다", () => {
    const size = statSync(join(WEB, "public/newyear/motion", NEWYEAR_MOTION_FILE)).size;
    expect(size).toBeGreaterThan(0);
    expect(size).toBeLessThanOrEqual(NEWYEAR_MOTION_BUDGET.animationBytes);
  });

  // 패키지의 `lottie_light.js` 는 줄이지 않은 판이라 gzip 73,373바이트로 상한 61,440 을 넘는다.
  // 브라우저에는 번들러가 줄인 코드가 실리므로 같은 패키지의 줄인 판으로 잰다. 상한 값은 바꾸지 않았다.
  it("줄인 재생기의 gzip 이 상한 안이다", () => {
    const player = readFileSync(join(WEB, "node_modules/lottie-web/build/player/lottie_light.min.js"));
    expect(gzipSync(player).byteLength).toBeLessThanOrEqual(NEWYEAR_MOTION_BUDGET.playerGzipBytes);
  });
});
