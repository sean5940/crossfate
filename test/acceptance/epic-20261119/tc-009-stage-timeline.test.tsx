// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 연출 시각표 인수 시험이다. TC-epic-20261119-009 를 다룬다(oracle: widget).
 * 뽑기를 확정하면 통이 적어도 네 번 흔들린 뒤 막대 하나가 올라오고 머문 뒤 결과 화면으로 가는지 본다.
 * 응답이 늦으면 늦은 만큼 흔들림이 길어지는지도 본다.
 *
 * 시각 기준 `t0` 는 가짜 서버로 가는 첫 발급 요청이 나간 순간의 `Date.now()` 다. 시험이 `fetch` 를 감싸 직접 잰다.
 * 시각 이동은 절대 시각으로 한다(`advanceTo`). 경계는 1ms 차이로 나뉘므로 시각을 원문 그대로 쓴다.
 * 경우마다 새 패널·새 시험 세계에서 시작한다. 관측 시각 하나가 틀려도 뒤 시각을 이어서 본다(`softChecks`).
 * 경우 넷은 `runSteps` 로 차례로 돌아 앞 경우가 실패해도 뒤 경우가 돈다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { STAGE_MOTION } from "@/components/omikuji/draw-stage";
import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { DAY0, T0 } from "./support/constants";
import {
  GRADE_NAMES,
  PROD_ORIGIN,
  advanceTo,
  allByKey,
  captureT0,
  fakeServer,
  flush,
  flushMount,
  gaugeValue,
  holdUntilIssued,
  installMotion,
  installNavigation,
  makeWorld,
  one,
  press,
  renderPanel,
  replaceSpy,
  resetWidgetWorld,
  resultTargetOf,
  runSteps,
  shakeFeeder,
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
const E_SHAKE = "ux.epic_20261119_i2.01.shake_start";
const E_GAUGE = "ux.epic_20261119_i2.01.gauge";

/**
 * 시험 시간표(독립 계산). 최소 흔들림은 두 번이고 한 번이 280ms 다. 막대는 660ms 올라와 160ms 머문다.
 * svg-css-8-280ms 에픽이 연출 값을 바꿨다(ADR-0056 6절, 커밋 17af1289). 옛 값은 네 번·560ms·700ms 였다.
 * 시험 이름의 「네 번」 은 TC 이름이라 그대로 두고 값만 새 설계를 따른다.
 */
const MIN_SHAKE_CYCLES = 2;
const MIN_SHAKE = MIN_SHAKE_CYCLES * 280;
const PULL_TOTAL = 660 + 160;
/** 뽑기 화면에 늘 있는 소개 문구다(테스트 안 독립 상수). 등급 범위를 말하느라 등급 이름이 들어 있어 단계 이름을 찾기 전에 뺀다. */
const DRAW_INTRO =
  "하루 세 번, 산통을 흔들어 대길부터 대흉까지 열 등급 가운데 하나를 뽑아요. 결과는 등급 그림과 시조 한 수, 소망부터 건강까지 열 항목 풀이로 보여 드려요.";

interface Run {
  root: HTMLElement;
  server: FakeServer;
  t0: number;
}

/**
 * 새 패널에서 뽑기를 확정해 요청이 나가게 한다.
 * `hold` 는 센서 없는 기기에서 꾹 눌러서 뽑기를 하고 `shake` 는 센서 기기에서 앞 문턱의 2배를 흔든다.
 * `slow` 면 응답을 붙잡아 둔다. 푸는 일은 시험이 한다.
 */
async function startRun(path: "hold" | "shake", slow: boolean): Promise<Run> {
  installMotion(path === "hold" ? "none" : "available-android");
  installNavigation();
  useFakeClock();
  const world = makeWorld("memory", T0);
  const server = fakeServer({ world });
  const clock = captureT0();
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const root = panel.container;
  if (slow) server.net = "hold";

  if (path === "hold") {
    await holdUntilIssued(one(root, E_HOLD, "꾹 눌러서 뽑기 버튼"), clock, HOLD_ADVANCE_MS - 200);
  } else {
    await press(one(root, E_SHAKE, "흔들기 시작 버튼"));
    shakeFeeder().feed(2 * SHAKE_TARGET_BASE);
  }
  await flush();
  return { root, server, t0: clock.t0() };
}

interface Seen {
  stage: string | null;
  motion: string | null;
  sticks: number;
  waits: number;
  replaced: number;
}

/** 지금 화면에서 연출 표시를 읽는다. 통 요소가 없으면 단언 실패로 멈춘다. */
function observe(root: HTMLElement): Seen {
  const bucket = one(root, E_BUCKET, "통");
  return {
    stage: bucket.getAttribute("data-stage"),
    motion: bucket.getAttribute("data-motion"),
    sticks: allByKey(root, E_STICK).length,
    waits: allByKey(root, E_WAIT).length,
    replaced: replaceSpy.mock.calls.length,
  };
}

/** `t0 + dt` 로 시계를 옮기고 단계·막대 수·이동 횟수를 견준다. */
async function expectAt(run: Run, soft: SoftChecks, label: string, dt: number, want: { stage: string; sticks: number; replaced: number }): Promise<void> {
  await advanceTo(run.t0 + dt);
  soft.check(`${label} t0+${dt}`, () => {
    const seen = observe(run.root);
    expect(seen.stage, `${label} t0+${dt} 단계`).toBe(want.stage);
    expect(seen.sticks, `${label} t0+${dt} 막대 수`).toBe(want.sticks);
    expect(seen.replaced, `${label} t0+${dt} 이동 횟수`).toBe(want.replaced);
  });
}

/** `t0` 직후 화면이다. 흔들림 단계이고 막대가 없으며 기다림 안내가 보이고 게이지가 100 이다. 흔들기·꾹 누르기 버튼은 눌리지 않는다. */
function expectJustConfirmed(run: Run, soft: SoftChecks, label: string): void {
  soft.check(`${label} t0 직후`, () => {
    const seen = observe(run.root);
    expect(seen.stage, `${label} t0 직후 단계`).toBe("shake");
    expect(seen.motion, `${label} t0 직후 움직임 방식`).toBe("full");
    expect(seen.sticks, `${label} t0 직후 막대 수`).toBe(0);
    expect(seen.waits, `${label} t0 직후 기다림 안내 수`).toBe(1);
    expect(seen.replaced, `${label} t0 직후 이동 횟수`).toBe(0);
    expect(gaugeValue(one(run.root, E_GAUGE, "게이지"), "게이지"), `${label} t0 직후 게이지`).toBe(100);
    for (const key of [E_HOLD, E_SHAKE]) {
      const pressable = allByKey(run.root, key).filter((el) => !(el as HTMLButtonElement).disabled && el.getAttribute("aria-disabled") !== "true");
      expect(pressable, `${label} t0 직후 눌릴 수 있는 ${key} 요소`).toHaveLength(0);
    }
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

/** 응답이 이미 와 있는 경우의 시각표다. 흔들림은 `MIN_SHAKE` 까지 가고 막대는 `PULL_TOTAL` 동안 있다가 결과로 간다. */
async function fastTimeline(run: Run, soft: SoftChecks, label: string): Promise<void> {
  expectJustConfirmed(run, soft, label);
  await expectAt(run, soft, label, MIN_SHAKE - 1, { stage: "shake", sticks: 0, replaced: 0 });
  await expectAt(run, soft, label, MIN_SHAKE, { stage: "pull", sticks: 1, replaced: 0 });
  await expectAt(run, soft, label, MIN_SHAKE + PULL_TOTAL - 1, { stage: "pull", sticks: 1, replaced: 0 });
  await advanceTo(run.t0 + MIN_SHAKE + PULL_TOTAL);
  expectMovedToResult(soft, `${label} t0+${MIN_SHAKE + PULL_TOTAL}`);
}

describe("TC-epic-20261119-009 연출 시각표", () => {
  it("TC-epic-20261119-009 뽑기를 확정하면 통이 적어도 네 번 흔들린 뒤 막대 하나가 올라오고 머문 뒤 결과 화면으로 가며 응답이 늦으면 늦은 만큼 흔들림이 길어진다", async () => {
    // 머리: 연출 상수와 앞 증분 누르기 시간
    expect(STAGE_MOTION.SHAKE_PERIOD_MS, "머리: 흔들림 한 번").toBe(280);
    expect(STAGE_MOTION.SHAKE_MIN_CYCLES, "머리: 최소 흔들림 횟수").toBe(MIN_SHAKE_CYCLES);
    expect(STAGE_MOTION.PULL_RISE_MS, "머리: 막대가 올라오는 시간").toBe(660);
    expect(STAGE_MOTION.PULL_HOLD_MS, "머리: 막대가 머무는 시간").toBe(160);
    expect(Number.isInteger(HOLD_ADVANCE_MS) && HOLD_ADVANCE_MS > 0, "머리: HOLD_ADVANCE_MS 는 양의 정수").toBe(true);
    expect(Number.isInteger(SHAKE_TARGET_BASE) && SHAKE_TARGET_BASE >= 1, "머리: SHAKE_TARGET_BASE 는 1 이상의 정수").toBe(true);

    await runSteps(
      [
        [
          "(가) 빠른 응답, 꾹 눌러서 뽑기",
          async () => {
            const soft = softChecks();
            const run = await startRun("hold", false);
            await fastTimeline(run, soft, "(가)");
            soft.done();
          },
        ],
        [
          "(나) 느린 응답",
          async () => {
            const soft = softChecks();
            const run = await startRun("hold", true);
            const lateAt = 1500;
            // 흔들림은 응답이 올 때까지 이어지다 280ms 한 번이 끝나는 시각에 멈춘다: max(2, ceil(1500 / 280)) × 280 = 1680
            const shakeEnd = Math.max(MIN_SHAKE_CYCLES, Math.ceil(lateAt / 280)) * 280;
            await advanceTo(run.t0 + lateAt);
            run.server.release();
            await flush();
            await expectAt(run, soft, "(나)", shakeEnd - 1, { stage: "shake", sticks: 0, replaced: 0 });
            await expectAt(run, soft, "(나)", shakeEnd, { stage: "pull", sticks: 1, replaced: 0 });
            await advanceTo(run.t0 + shakeEnd + PULL_TOTAL);
            expectMovedToResult(soft, `(나) t0+${shakeEnd + PULL_TOTAL}`);
            soft.done();
          },
        ],
        [
          "(다) 흔들기 경로",
          async () => {
            const soft = softChecks();
            const run = await startRun("shake", false);
            await fastTimeline(run, soft, "(다)");
            soft.done();
          },
        ],
        [
          "(라) 전체 경로의 영상·막대 수와 단계 이름",
          async () => {
            const soft = softChecks();
            const run = await startRun("hold", false);
            const names = Object.values(GRADE_NAMES);
            let sticksMax = 0;
            let samples = 0;
            for (let dt = 0; dt <= MIN_SHAKE + PULL_TOTAL + 200; dt += 100) {
              await advanceTo(run.t0 + dt);
              samples += 1;
              soft.check(`(라) t0+${dt}`, () => {
                expect(run.root.querySelectorAll("video"), `(라) t0+${dt} video 요소`).toHaveLength(0);
                const sticks = allByKey(run.root, E_STICK).length;
                sticksMax = Math.max(sticksMax, sticks);
                expect(sticks <= 1, `(라) t0+${dt} 막대 수 (지금 ${sticks})`).toBe(true);
                const pieces = (run.root.textContent ?? "").replace(/\s+/g, " ").split(DRAW_INTRO);
                expect(pieces, `(라) t0+${dt} 뽑기 소개는 한 번만 나온다`).toHaveLength(2);
                const text = pieces.join(" ");
                for (const name of names) expect(text.includes(name), `(라) t0+${dt} 화면 글에 단계 이름 ${name} 이 있는가`).toBe(false);
              });
            }
            soft.check("(라) 막대가 나온 적이 있다", () => {
              expect(samples, "(라) 본 시각 수").toBeGreaterThan(0);
              expect(sticksMax, "(라) 막대 최대 수").toBe(1);
            });
            soft.done();
          },
        ],
      ],
      () => resetWidgetWorld(),
    );
  });
});
