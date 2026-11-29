// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 막대가 걸렸다 튀어 오르는지 보는 인수 시험이다. TC-svg-css-8-280ms-002 를 다룬다(oracle: widget).
 * 움직임을 켠 문맥에서 「흔들어 뽑기」 와 「꾹 눌러 뽑기」 로 각각 확정하고 막대 단계(`pull`)에서 막대 Key 요소 수와
 * 그 요소에 걸린 `animate` 호출(`stubAnimate` 기록)의 키프레임 위치 열을 읽는다. 위치는 키프레임 `transform` 의 `translateY(<n>px)` n 이다.
 * 영상 요소와 애니메이션 라이브러리 요청(`fetch` 주소, 문서에 붙는 `script[src]`·`link[href]`)이 없는지도 본다.
 * 시간표 상수는 시험 안 독립 값이고 구현 상수나 `stickPullPhases` 를 import 하지 않는다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubAnimate, type AnimateCall } from "@/test-support/omikuji";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { PROD_ORIGIN, advanceTo, flushMount, recordFetch, renderPanel, resetWidgetWorld, runSteps, softChecks } from "../epic-20261119/support/kit";

import { BUCKET, FRAME, MIN_SHAKE, PULL_FULL, SETTLE, STICK, animOn, confirmHold, confirmShake, countKey, firstKey, openDrawWorld, tick, translateYOf } from "./support/kit";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

let anim: ReturnType<typeof stubAnimate> | null = null;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
});

afterEach(() => {
  anim?.restore();
  anim = null;
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetResizeObserverStub();
});

/** 애니메이션 라이브러리 요청 패턴(테스트 안 독립 상수). */
const LIB = /lottie|rive|three|gsap|framer-motion|motion\.dev|anime(\.min)?\.js|unpkg\.com|jsdelivr\.net|cdnjs/i;

/** 문서에 붙는 `script[src]`·`link[href]` 주소를 모은다. */
function watchAssets(): { urls(): string[]; scriptSrcs(): string[]; stop(): void } {
  const scripts: string[] = [];
  const links: string[] = [];
  const remember = (node: Node): void => {
    if (!(node instanceof Element)) return;
    for (const el of [node, ...node.querySelectorAll("*")]) {
      if (el.matches("script[src]")) scripts.push(el.getAttribute("src") ?? "");
      if (el.matches("link[href]")) links.push(el.getAttribute("href") ?? "");
    }
  };
  const observer = new MutationObserver((records) => {
    for (const record of records) for (const node of record.addedNodes) remember(node);
  });
  observer.observe(document, { childList: true, subtree: true });
  const drain = (): void => {
    for (const record of observer.takeRecords()) for (const node of record.addedNodes) remember(node);
  };
  return {
    urls: () => {
      drain();
      return [...scripts, ...links];
    },
    scriptSrcs: () => {
      drain();
      return [...scripts];
    },
    stop: () => observer.disconnect(),
  };
}

/** 같은 출처(`http://localhost`·`https://crossfate.app`·상대 경로)인가. */
function sameOrigin(url: string): boolean {
  if (url.startsWith("//")) return false;
  return !/^[a-z]+:\/\//i.test(url) || /^https?:\/\/(localhost|crossfate\.app)(:\d+)?\//i.test(url);
}

/** (3) 키프레임 위치 열이 「나옴 → 멈춤 → 튀어 오름」 이고 끝이 음수인가를 사유와 함께 낸다. */
function pullShape(call: AnimateCall | undefined): { ok: boolean; why: string } {
  if (call === undefined) return { ok: false, why: "animate 호출 없음" };
  const frames = call.keyframes;
  const p = frames.map(translateYOf);
  const offsets = frames.map((frame, i) => (typeof frame.offset === "number" ? frame.offset : frames.length === 1 ? 0 : i / (frames.length - 1)));
  const pauseAt = p.findIndex((value, i) => i + 1 < p.length && offsets[i] !== offsets[i + 1] && value === p[i + 1] && value < 0);
  if (pauseAt < 0) return { ok: false, why: `멈춤 구간 없음 p=${JSON.stringify(p)}` };
  const risesBefore = p.some((value, j) => j + 1 <= pauseAt && (p[j + 1] as number) < value);
  const risesAfter = p.some((value, j) => j > pauseAt && j + 1 < p.length && (p[j + 1] as number) < value);
  const last = p.at(-1) ?? 0;
  const ok = risesBefore && risesAfter && last < 0;
  return { ok, why: `p=${JSON.stringify(p)} 멈춤 앞 상승=${risesBefore} 멈춤 뒤 상승=${risesAfter} 끝=${last}` };
}

async function runInput(kind: "shake" | "hold", label: string): Promise<void> {
  const soft = softChecks();
  const { clock } = openDrawWorld(kind === "shake" ? "available-android" : "unavailable");
  const fetches = recordFetch();
  const assets = watchAssets();
  anim = stubAnimate();
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const root = panel.container;
  let videos = root.ownerDocument.querySelectorAll("video").length;

  // (가)
  const t0 = kind === "shake" ? await confirmShake(root, clock) : await confirmHold(root, clock);
  const stickAtConfirm = countKey(root, STICK);
  videos += root.ownerDocument.querySelectorAll("video").length;

  // (나)
  await advanceTo(t0 + MIN_SHAKE);
  const stage = firstKey(root, BUCKET)?.getAttribute("data-stage") ?? null;
  const stickInPull = countKey(root, STICK);
  let stickCalls = animOn(anim.calls, firstKey(root, STICK));
  videos += root.ownerDocument.querySelectorAll("video").length;

  // (다) pull 단계가 이어지는 동안 프레임마다 막대 요소의 animate 호출을 다시 센다.
  for (let waited = 0; waited < PULL_FULL + SETTLE; waited += FRAME) {
    if (firstKey(root, BUCKET)?.getAttribute("data-stage") === "pull") {
      const now = animOn(anim.calls, firstKey(root, STICK));
      if (now.length > stickCalls.length) stickCalls = now;
    }
    await tick(FRAME);
  }
  videos += root.ownerDocument.querySelectorAll("video").length;

  soft.check(`${label} (1) 확정 직후`, () => {
    expect(stickAtConfirm, `${label} (1) 확정 직후 막대 수`).toBe(0);
  });
  soft.check(`${label} (1) 단계`, () => {
    expect(stage, `${label} (1) t0+${MIN_SHAKE} 통의 data-stage`).toBe("pull");
  });
  soft.check(`${label} (1) 막대 수`, () => {
    expect(stickInPull, `${label} (1) t0+${MIN_SHAKE} 막대 수`).toBe(1);
  });
  soft.check(`${label} (2)`, () => {
    expect(stickCalls.length, `${label} (2) pull 단계 동안 막대 요소의 animate 호출 수`).toBe(1);
  });
  soft.check(`${label} (3)`, () => {
    const shape = pullShape(stickCalls[0]);
    expect(shape.ok, `${label} (3) 키프레임 나옴→멈춤→튀어 오름, 끝 음수: ${shape.why}`).toBe(true);
  });
  soft.check(`${label} (4)`, () => {
    const options = stickCalls[0]?.options;
    const duration = typeof options === "number" ? options : Number(options?.duration ?? 0);
    expect(duration, `${label} (4) 타이밍 duration`).toBeGreaterThan(0);
  });
  soft.check(`${label} (5)`, () => {
    expect(videos, `${label} (5) video 요소 수`).toBe(0);
  });
  soft.check(`${label} (6)`, () => {
    const all = [...fetches.calls.map((call) => call.url), ...assets.urls()];
    expect(all.filter((url) => LIB.test(url)), `${label} (6) 라이브러리 패턴에 맞는 요청`).toEqual([]);
    expect(assets.scriptSrcs().filter((url) => !sameOrigin(url)), `${label} (6) 같은 출처 밖 script[src]`).toEqual([]);
  });
  assets.stop();
  soft.done();
}

describe("TC-svg-css-8-280ms-002 막대가 걸렸다 튀어 오른다", () => {
  it("TC-svg-css-8-280ms-002 움직임을 켠 문맥에서 뽑기를 확정하면 막대 Key 요소가 정확히 하나이고 그 애니메이션 키프레임에 위치가 그대로인 구간 뒤 위로 올라가는 구간이 있으며 영상 요소와 애니메이션 라이브러리 요청이 0개다", async () => {
    // 머리: animate 대역의 성질과 독립 상수
    const head = stubAnimate();
    expect(typeof (Element.prototype as { animate?: unknown }).animate, "머리: stubAnimate 뒤 animate 는 함수").toBe("function");
    head.restore();
    expect(typeof (Element.prototype as { animate?: unknown }).animate, "머리: restore 뒤 animate 는 원래 값(undefined)").toBe("undefined");
    expect(MIN_SHAKE, "머리: MIN_SHAKE = 2 × 280").toBe(560);
    expect(PULL_FULL, "머리: PULL_FULL = 660 + 160").toBe(820);
    expect(translateYOf({ transform: "translateY(-18px)" }), "머리: 키프레임 위치 읽기").toBe(-18);
    expect(translateYOf({ transform: "rotateX(0deg)" }), "머리: translateY 가 없으면 0").toBe(0);

    await runSteps(
      [
        ["(가)~(다) 흔들어 뽑기", () => runInput("shake", "흔들기")],
        ["(라) 꾹 눌러 뽑기", () => runInput("hold", "꾹 누르기")],
      ],
      () => {
        anim?.restore();
        anim = null;
        resetWidgetWorld();
      },
    );
  });
});
