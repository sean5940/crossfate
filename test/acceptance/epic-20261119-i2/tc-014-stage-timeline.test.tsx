// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 연출 시각표 보존 인수 시험이다. TC-epic-20261119-i2-014 를 다룬다(oracle: widget, baseline: green).
 * 뽑기를 확정하면 연출(최소 흔들림 `MIN_SHAKE`, 막대 단계 `PULL_TOTAL`)이 끝난 뒤에 결과 주소로 한 번 이동하는지,
 * 오류·끊김·소진에서는 이동하지 않고 통이 서 있는지 본다. 입력 방식(꾹 누르기·흔들기)은 시간표에 영향이 없다.
 *
 * 시각 기준 `t0` 는 가짜 서버로 가는 첫 발급 요청이 나간 순간의 `Date.now()` 다(`captureT0`).
 * 시간표 상수는 시험 안에서 따로 계산하고 구현 상수를 import 하지 않는다.
 * 경우마다 새 패널·새 시험 세계에서 시작한다. 관측 시각 하나가 틀려도 뒤 시각을 이어서 본다(`softChecks`).
 * 경우는 `runSteps` 로 차례로 돌아 앞 경우가 실패해도 뒤 경우가 돈다. 소리·진동 켜기는 꺼짐 그대로 둔다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { DAY0, T0 } from "../epic-20261119/support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
  advanceTo,
  captureT0,
  fakeServer,
  flush,
  flushMount,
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
  scriptedFetch,
  seed,
  shakeFeeder,
  softChecks,
  useFakeClock,
  type SoftChecks,
} from "../epic-20261119/support/kit";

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

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
});

/** 레지스트리 값(ux/keys.md 2절)을 글자째 둔다. */
const E_HOLD = "ux.epic_20261119_i2.01.hold_draw";
const E_SHAKE = "ux.epic_20261119_i2.01.shake_start";
const E_BUCKET = "ux.epic_20261119_i2.01.bucket";
const E_FAIL = "ux.epic_20261119_i2.01.fail_message";
const E_SOLD = "ux.epic_20261119_i2.01.sold_out_message";

/**
 * 시험 시간표(독립 계산). 최소 흔들림은 두 번이고 한 번이 280ms 다. 막대는 660ms 올라와 160ms 머문다.
 * svg-css-8-280ms 에픽이 연출 값을 바꿨다(ADR-0056 6절, 커밋 17af1289). 옛 값은 네 번·560ms·700ms 였다.
 */
const MIN_SHAKE = 2 * 280;
const PULL_TOTAL = 660 + 160;
/** 실패 경우에 시계를 넉넉히 앞당기는 여유다. */
const SETTLE = 5000;

type Path = "hold" | "shake";

interface Setup {
  path: Path;
  /** 발급 요청마다 서버 오류를 낼지 넘길지다. */
  plan?: Array<"server_error" | "pass">;
  /** 누르기 전에 가짜 서버를 이 상태로 둔다. `offline` 은 `fetch` 거부다. */
  net?: "offline";
  /** 같은 날 미리 넣는 뽑기 수다. 셋이면 오늘 몫이 소진이라 409 를 받는다. */
  spent?: number;
}

interface Run {
  root: HTMLElement;
  t0: number;
}

/** 새 패널(`remaining={3}`)에서 뽑기를 확정해 첫 발급 요청이 나가게 하고 응답이 화면에 닿을 때까지 기다린다. */
async function startRun(setup: Setup): Promise<Run> {
  installMotion(setup.path === "hold" ? "none" : "available-android");
  installNavigation();
  useFakeClock();
  const world = makeWorld("memory", T0);
  for (let drawIndex = 1; drawIndex <= (setup.spent ?? 0); drawIndex += 1) await seed(world, { grade: "daeun", drawIndex });
  const server = fakeServer(setup.spent === undefined ? { world } : { world, token: TOKEN_A });
  if (setup.plan !== undefined) scriptedFetch(setup.plan);
  const clock = captureT0();
  if (setup.net !== undefined) server.net = setup.net;
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const root = panel.container;

  if (setup.path === "hold") {
    await holdUntilIssued(one(root, E_HOLD, "꾹 눌러서 뽑기 버튼"), clock, HOLD_ADVANCE_MS - 200);
  } else {
    await press(one(root, E_SHAKE, "흔들기 시작 버튼"));
    shakeFeeder().feed(2 * SHAKE_TARGET_BASE);
  }
  await flush();
  return { root, t0: clock.t0() };
}

/**
 * 응답이 바로 온 경우의 시각표다. `t0 + MIN_SHAKE + PULL_TOTAL - 1` 까지 이동이 없고 그 1ms 뒤에 결과 주소로 한 번 간다.
 * 시계는 막대 단계가 시작하는 `t0 + MIN_SHAKE` 를 거쳐 간다. 한 번에 뛰면 `advanceTo` 의 250ms 나눔 경계에서야
 * 막대 단계의 타이머가 걸려 이동이 늦게 잡힌다(tc-009 도 같은 시각을 거쳐 간다).
 */
async function expectFastTimeline(run: Run, soft: SoftChecks, label: string): Promise<void> {
  await advanceTo(run.t0 + MIN_SHAKE - 1);
  await advanceTo(run.t0 + MIN_SHAKE);
  soft.check(`${label} t0+${MIN_SHAKE}`, () => {
    expect(replaceSpy.mock.calls.length, `${label} t0+${MIN_SHAKE} 이동 횟수`).toBe(0);
  });
  const before = MIN_SHAKE + PULL_TOTAL - 1;
  await advanceTo(run.t0 + before);
  soft.check(`${label} t0+${before}`, () => {
    expect(replaceSpy.mock.calls.length, `${label} t0+${before} 이동 횟수`).toBe(0);
  });
  const at = MIN_SHAKE + PULL_TOTAL;
  await advanceTo(run.t0 + at);
  soft.check(`${label} t0+${at}`, () => {
    expect(replaceSpy.mock.calls.length, `${label} t0+${at} 이동 횟수`).toBe(1);
    const target = resultTargetOf(String(replaceSpy.mock.calls[0]?.[0]));
    expect(target, `${label} t0+${at} 이동한 결과 주소 꼴(/santong/result/<날짜>/<회차>)`).not.toBeNull();
    expect(target?.day, `${label} t0+${at} 결과 주소의 KST 날짜`).toBe(DAY0);
    expect(target?.n, `${label} t0+${at} 결과 주소의 회차`).toBe(1);
  });
}

/** 실패 경우다. `t0 + SETTLE` 까지 앞당겨도 이동이 없고 통이 `idle` 이며 안내 `messageKey` 가 하나 보인다. */
async function expectNoMove(run: Run, soft: SoftChecks, label: string, messageKey: string, messageLabel: string): Promise<void> {
  await advanceTo(run.t0 + SETTLE);
  soft.check(`${label} t0+${SETTLE}`, () => {
    expect(replaceSpy.mock.calls.length, `${label} t0+${SETTLE} 이동 횟수`).toBe(0);
    expect(one(run.root, E_BUCKET, `${label} 통`).getAttribute("data-stage"), `${label} t0+${SETTLE} 통의 data-stage`).toBe("idle");
    one(run.root, messageKey, `${label} t0+${SETTLE} ${messageLabel}`);
  });
}

describe("TC-epic-20261119-i2-014 연출이 끝난 뒤 결과 주소로 이동", () => {
  it("TC-epic-20261119-i2-014 뽑기를 확정하면 연출이 끝난 뒤에 결과 주소로 한 번 이동하고 오류·끊김·소진에서는 이동하지 않는다", async () => {
    // 머리: 이 TC 가 쓰는 독립 상수와 앞 증분 값의 성질
    expect(MIN_SHAKE, "머리: MIN_SHAKE = 2 × 280").toBe(560);
    expect(PULL_TOTAL, "머리: PULL_TOTAL = 660 + 160").toBe(820);
    expect(SETTLE, "머리: SETTLE").toBe(5000);
    expect(Number.isInteger(HOLD_ADVANCE_MS) && HOLD_ADVANCE_MS > 0, "머리: HOLD_ADVANCE_MS 는 양의 정수").toBe(true);
    expect(Number.isInteger(SHAKE_TARGET_BASE) && SHAKE_TARGET_BASE >= 1, "머리: SHAKE_TARGET_BASE 는 1 이상의 정수").toBe(true);

    await runSteps(
      [
        [
          "(가) 꾹 눌러서 뽑기, 응답이 바로 온다",
          async () => {
            const soft = softChecks();
            const run = await startRun({ path: "hold" });
            await expectFastTimeline(run, soft, "(가)");
            soft.done();
          },
        ],
        [
          "(나) 센서 흔들기, 응답이 바로 온다",
          async () => {
            const soft = softChecks();
            const run = await startRun({ path: "shake" });
            await expectFastTimeline(run, soft, "(나)");
            soft.done();
          },
        ],
        [
          "(다-1) 서버 오류 500",
          async () => {
            const soft = softChecks();
            const run = await startRun({ path: "hold", plan: ["server_error"] });
            await expectNoMove(run, soft, "(다-1)", E_FAIL, "실패 안내");
            soft.done();
          },
        ],
        [
          "(다-2) 연결 끊김(fetch 거부)",
          async () => {
            const soft = softChecks();
            const run = await startRun({ path: "hold", net: "offline" });
            await expectNoMove(run, soft, "(다-2)", E_FAIL, "실패 안내");
            soft.done();
          },
        ],
        [
          "(다-3) 소진 409",
          async () => {
            const soft = softChecks();
            const run = await startRun({ path: "hold", spent: 3 });
            await expectNoMove(run, soft, "(다-3)", E_SOLD, "소진 안내");
            soft.done();
          },
        ],
      ],
      () => resetWidgetWorld(),
    );
  });
});
