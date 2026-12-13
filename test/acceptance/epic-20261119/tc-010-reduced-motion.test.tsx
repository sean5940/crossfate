// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 움직임 줄이기 연출 인수 시험이다. TC-epic-20261119-010 을 다룬다(oracle: widget).
 * 움직임 줄이기에서는 이동 애니메이션이 없고 응답이 오면 바로 막대 하나가 보이다 결과 화면으로 가는지 본다.
 *
 * 움직임 줄이기 대역은 센서 문맥(`installMotion`)을 먼저 놓은 뒤 `installMatchMedia` 로 놓는다. 패널은 그 뒤에 그린다.
 * 시각 기준 `t0` 는 가짜 서버로 가는 첫 발급 요청이 나간 순간의 `Date.now()` 다(TC-009 와 같다).
 * 경우마다 새 패널·새 시험 세계에서 시작하고 관측 시각 하나가 틀려도 뒤 시각을 이어서 본다.
 * 경우 셋은 `runSteps` 로 차례로 돌아 앞 경우가 실패해도 뒤 경우가 돈다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { STAGE_MOTION } from "@/components/omikuji/draw-stage";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { DAY0, T0 } from "./support/constants";
import {
  PROD_ORIGIN,
  advanceTo,
  allByKey,
  captureT0,
  fakeServer,
  flush,
  flushMount,
  holdUntilIssued,
  installMatchMedia,
  installMotion,
  installNavigation,
  makeWorld,
  one,
  renderPanel,
  replaceSpy,
  resetWidgetWorld,
  resultTargetOf,
  runSteps,
  softChecks,
  useFakeClock,
  type FakeServer,
  type SoftChecks,
} from "./support/kit";

vi.mock("server-only", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
});

const E_BUCKET = "ux.epic_20261119_i2.01.bucket";
const E_STICK = "ux.epic_20261119_i2.01.pulled_stick";
const E_WAIT = "ux.epic_20261119_i2.01.waiting_message";
const E_HOLD = "ux.epic_20261119_i2.01.hold_draw";

/** 막대가 머무는 시간(독립 값)이다. 움직임 줄이기에서는 올라오는 시간 없이 이 시간만 있다. */
const PULL_HOLD = 700;

interface Run {
  root: HTMLElement;
  server: FakeServer;
  t0: number;
}

/**
 * 움직임 줄이기 `reduceMotion` 을 놓고 새 패널에서 꾹 눌러서 뽑기를 확정해 요청이 나가게 한다.
 * `slow` 면 응답을 붙잡아 둔다. 푸는 일은 시험이 한다.
 */
async function startRun(reduceMotion: boolean, slow: boolean): Promise<Run> {
  installMotion("none");
  installMatchMedia({ reduceMotion });
  installNavigation();
  useFakeClock();
  const world = makeWorld("memory", T0);
  const server = fakeServer({ world });
  const clock = captureT0();
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const root = panel.container;
  if (slow) server.net = "hold";
  await holdUntilIssued(one(root, E_HOLD, "꾹 눌러서 뽑기 버튼"), clock, HOLD_ADVANCE_MS - 200);
  await flush();
  return { root, server, t0: clock.t0() };
}

interface Seen {
  stage: string | null;
  motion: string | null;
  sticks: number;
  waits: number;
  replaced: number;
  videos: number;
  /** 통 요소와 후손 가운데 `animation`·`transition`·`transform` 인라인 선언이나 `animate-` 클래스가 있는 요소 수다. */
  movers: number;
}

/**
 * 움직임을 만드는 인라인 선언이다. `animation*`·`transition*` 은 값이 `none` 이 아니면 움직임이다.
 * `transform` 은 정지 자리가 아니면 움직임으로 센다. svg-css-8-280ms 에픽(ADR-0056 2.1·2.3, 커밋 17af1289)이
 * 움직임 줄이기에서도 막대를 올라온 자리(`translateY(-52px)`)에 정지 transform 으로 두고 통에 회전 축(`transform-origin`)을 단다.
 * 둘은 이동이 아니라서 옛 꼴(`transform[\w-]*` 를 모두 움직임으로 셈)에서 뺐다.
 */
const MOTION_DECLARATION = /^(animation|transition)[\w-]*$/i;
const STAND_TRANSFORM = "translateY(-52px)";

function isMoverStyle(style: string): boolean {
  return style
    .split(";")
    .map((part) => part.split(":"))
    .filter((pair) => pair.length >= 2)
    .some(([rawName = "", ...rest]) => {
      const name = rawName.trim().toLowerCase();
      const value = rest.join(":").trim();
      if (MOTION_DECLARATION.test(name)) return value.toLowerCase() !== "none";
      if (name === "transform") return value.replace(/\s+/g, "") !== STAND_TRANSFORM.replace(/\s+/g, "");
      return false;
    });
}

/** 지금 화면에서 연출 표시를 읽는다. 통 요소가 없으면 단언 실패로 멈춘다. */
function observe(root: HTMLElement): Seen {
  const bucket = one(root, E_BUCKET, "통");
  const family = [bucket, ...bucket.querySelectorAll("*")];
  const movers = family.filter((el) => isMoverStyle(el.getAttribute("style") ?? "") || [...el.classList].some((name) => name.startsWith("animate-")));
  return {
    stage: bucket.getAttribute("data-stage"),
    motion: bucket.getAttribute("data-motion"),
    sticks: allByKey(root, E_STICK).length,
    waits: allByKey(root, E_WAIT).length,
    replaced: replaceSpy.mock.calls.length,
    videos: root.querySelectorAll("video").length,
    movers: movers.length,
  };
}

/** 한 시각의 화면을 견준다. 시계는 부르는 쪽이 이미 옮겼다. 이동 애니메이션과 영상은 모든 시각에 없어야 한다. */
function expectSeen(run: Run, soft: SoftChecks, label: string, dt: number, want: { stage?: string; sticks?: number; waits?: number; replaced: number }): void {
  soft.check(`${label} t0+${dt}`, () => {
    const seen = observe(run.root);
    if (want.stage !== undefined) expect(seen.stage, `${label} t0+${dt} 단계`).toBe(want.stage);
    expect(seen.motion, `${label} t0+${dt} 움직임 방식`).toBe("reduced");
    if (want.sticks !== undefined) expect(seen.sticks, `${label} t0+${dt} 막대 수`).toBe(want.sticks);
    if (want.waits !== undefined) expect(seen.waits, `${label} t0+${dt} 기다림 안내 수`).toBe(want.waits);
    expect(seen.replaced, `${label} t0+${dt} 이동 횟수`).toBe(want.replaced);
    expect(seen.movers, `${label} t0+${dt} 이동 애니메이션을 가진 요소 수`).toBe(0);
    expect(seen.videos, `${label} t0+${dt} video 요소 수`).toBe(0);
  });
}

/** 결과 주소로 정확히 한 번 이동했는지 본다. */
function expectMovedToResult(soft: SoftChecks, label: string): void {
  soft.check(`${label} 이동 주소`, () => {
    expect(replaceSpy.mock.calls.length, `${label} 이동 횟수`).toBe(1);
    const target = resultTargetOf(String(replaceSpy.mock.calls[0]?.[0]));
    expect(target, `${label} 이동한 결과 주소 꼴`).not.toBeNull();
    expect(target?.day, `${label} 결과 주소의 날짜`).toBe(DAY0);
    expect(target?.n, `${label} 결과 주소의 회차`).toBe(1);
  });
}

describe("TC-epic-20261119-010 움직임 줄이기 연출", () => {
  it("TC-epic-20261119-010 움직임 줄이기에서는 이동 애니메이션이 없고 응답이 오면 바로 막대 하나가 보이다 결과 화면으로 간다", async () => {
    // 머리: 막대가 머무는 시간
    // 움직임 줄이기의 머묾은 svg-css-8-280ms 에픽(ADR-0056 6절, 커밋 17af1289)이 REDUCED_HOLD_MS 칸으로 옮겼다. 값 700 은 그대로다.
    expect(STAGE_MOTION.REDUCED_HOLD_MS, "머리: 막대가 머무는 시간").toBe(PULL_HOLD);
    expect(Number.isInteger(HOLD_ADVANCE_MS) && HOLD_ADVANCE_MS > 0, "머리: HOLD_ADVANCE_MS 는 양의 정수").toBe(true);

    await runSteps(
      [
        [
          "(가) 응답이 t0+300 에 온다",
          async () => {
            const soft = softChecks();
            const run = await startRun(true, true);
            const lateAt = 300;
            expectSeen(run, soft, "(가)", 0, { stage: "shake", sticks: 0, waits: 1, replaced: 0 });
            await advanceTo(run.t0 + lateAt - 1);
            expectSeen(run, soft, "(가)", lateAt - 1, { stage: "shake", sticks: 0, waits: 1, replaced: 0 });
            await advanceTo(run.t0 + lateAt);
            run.server.release();
            await flush();
            expectSeen(run, soft, "(가)", lateAt, { stage: "pull", sticks: 1, replaced: 0 });
            await advanceTo(run.t0 + lateAt + PULL_HOLD - 1);
            expectSeen(run, soft, "(가)", lateAt + PULL_HOLD - 1, { stage: "pull", sticks: 1, replaced: 0 });
            await advanceTo(run.t0 + lateAt + PULL_HOLD);
            expectSeen(run, soft, "(가)", lateAt + PULL_HOLD, { replaced: 1 });
            expectMovedToResult(soft, `(가) t0+${lateAt + PULL_HOLD}`);
            soft.done();
          },
        ],
        [
          "(나) 응답이 t0 에 바로 온다",
          async () => {
            const soft = softChecks();
            const run = await startRun(true, false);
            expectSeen(run, soft, "(나)", 0, { stage: "pull", sticks: 1, replaced: 0 });
            await advanceTo(run.t0 + PULL_HOLD - 1);
            expectSeen(run, soft, "(나)", PULL_HOLD - 1, { stage: "pull", sticks: 1, replaced: 0 });
            await advanceTo(run.t0 + PULL_HOLD);
            expectSeen(run, soft, "(나)", PULL_HOLD, { replaced: 1 });
            expectMovedToResult(soft, `(나) t0+${PULL_HOLD}`);
            soft.done();
          },
        ],
        [
          "(다) 움직임 줄이기를 끈 새 패널",
          async () => {
            const run = await startRun(false, true);
            expect(one(run.root, E_BUCKET, "통").getAttribute("data-motion"), "(다) t0 직후 움직임 방식").toBe("full");
          },
        ],
      ],
      () => resetWidgetWorld(),
    );
  });
});
