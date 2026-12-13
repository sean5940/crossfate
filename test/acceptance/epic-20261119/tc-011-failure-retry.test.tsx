// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 연출 실패·재시도 인수 시험이다. TC-epic-20261119-011 을 다룬다(oracle: widget).
 * 응답이 오류이거나 연결이 끊기거나 소진이면 막대 없이 통이 서고, 다시 시도가 성공하면 흔들림 없이 막대 단계로 가서 결과 화면으로 가는지 본다.
 *
 * 가짜 서버에는 서버 오류(500) 모드가 없다. `scriptedFetch` 가 첫 발급 요청에만 500 을 내고 이어지는 요청은 가짜 서버로 넘긴다.
 * 연결 끊김은 가짜 서버의 `offline` 모드(`fetch` 거부)다. 소진은 같은 날 뽑기 셋을 미리 넣어 실제 409 를 받는다.
 * 시각 기준 `t0` 는 가짜 서버로 가는 첫 발급 요청이 나간 순간의 `Date.now()` 다(TC-009 와 같다).
 * 경우마다 새 패널·새 시험 세계에서 시작하고 관측 항목 하나가 틀려도 뒤 항목을 이어서 본다.
 * 경우 넷은 `runSteps` 로 차례로 돌아 앞 경우가 실패해도 뒤 경우가 돈다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { DAY0, T0 } from "./support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
  advanceTo,
  allByKey,
  captureT0,
  fakeServer,
  flush,
  flushMount,
  holdUntilIssued,
  installMotion,
  installNavigation,
  issueRequests,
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
  softChecks,
  textOf,
  useFakeClock,
  type FakeServer,
  type ScriptedFetch,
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
const E_FAIL = "ux.epic_20261119_i2.01.fail_message";
const E_RETRY = "ux.epic_20261119_i2.01.retry_button";
const E_SOLD = "ux.epic_20261119_i2.01.sold_out_message";
const E_LAST = "ux.epic_20261119_i2.01.last_result_link";
const E_REMAINING = "ux.epic_20261119_i2.01.remaining";

/** 화면 문구다(UX-epic-20261119-01 3절). */
const FAIL_SERVER = "뽑기를 받지 못했어요. 남은 횟수는 그대로예요.";
const FAIL_OFFLINE = "인터넷 연결이 끊겨 뽑기를 받지 못했어요. 남은 횟수는 그대로예요.";
const WAIT = "뽑기를 받는 중이에요";

/**
 * 막대가 올라오는 시간과 머무는 시간의 합이다(독립 값). 660ms 올라와 160ms 머문다.
 * svg-css-8-280ms 에픽이 연출 값을 바꿨다(ADR-0056 6절, 커밋 17af1289). 옛 값은 560 + 700 이었다.
 */
const PULL_TOTAL = 660 + 160;

interface Run {
  root: HTMLElement;
  server: FakeServer;
  script: ScriptedFetch;
  t0: number;
  /** 누르기 전 남은 횟수 줄의 글이다. */
  remainingBefore: string;
}

interface Setup {
  /** 발급 요청마다 서버 오류를 낼지 넘길지다. */
  plan: Array<"server_error" | "pass">;
  /** 누르기 전에 가짜 서버를 이 상태로 둔다. */
  net?: "offline";
  /** 같은 날 미리 넣는 뽑기 수다. 셋이면 오늘 몫이 소진이다. */
  spent?: number;
}

/** 새 패널에서 꾹 눌러서 뽑기를 확정해 첫 발급 요청이 나가게 하고 그 응답이 화면에 닿을 때까지 기다린다. */
async function startRun(setup: Setup): Promise<Run> {
  installMotion("none");
  installNavigation();
  useFakeClock();
  const world = makeWorld("memory", T0);
  for (let drawIndex = 1; drawIndex <= (setup.spent ?? 0); drawIndex += 1) await seed(world, { grade: "daeun", drawIndex });
  const server = fakeServer(setup.spent === undefined ? { world } : { world, token: TOKEN_A });
  const script = scriptedFetch(setup.plan);
  const clock = captureT0();
  if (setup.net !== undefined) server.net = setup.net;
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const root = panel.container;
  const remainingBefore = textOf(one(root, E_REMAINING, "남은 횟수 줄"));
  await holdUntilIssued(one(root, E_HOLD, "꾹 눌러서 뽑기 버튼"), clock, HOLD_ADVANCE_MS - 200);
  await flush();
  return { root, server, script, t0: clock.t0(), remainingBefore };
}

/** 지금 화면의 통 단계와 막대 수다. 통 요소가 없으면 단언 실패로 멈춘다. */
function stageOf(root: HTMLElement): { stage: string | null; sticks: number } {
  return { stage: one(root, E_BUCKET, "통").getAttribute("data-stage"), sticks: allByKey(root, E_STICK).length };
}

/** 실패 뒤 화면이다. 막대 없이 통이 서 있고 실패 안내와 다시 시도 단추가 있으며 이동이 없고 남은 횟수 줄이 그대로다. */
function expectFailedScreen(run: Run, soft: SoftChecks, label: string, message: string, other?: string): void {
  soft.check(`${label} 응답 직후`, () => {
    const seen = stageOf(run.root);
    expect(seen.stage, `${label} 응답 직후 단계`).toBe("idle");
    expect(seen.sticks, `${label} 응답 직후 막대 수`).toBe(0);
    const fail = one(run.root, E_FAIL, "실패 안내");
    expect(fail.getAttribute("role"), `${label} 실패 안내의 role`).toBe("alert");
    expect(textOf(fail), `${label} 실패 안내 글`).toContain(message);
    if (other !== undefined) expect(textOf(fail).includes(other), `${label} 다른 경우의 실패 문구(${other})가 섞였는가`).toBe(false);
    const retry = one(run.root, E_RETRY, "다시 시도 단추") as HTMLButtonElement;
    expect(retry.disabled, `${label} 다시 시도 단추가 막혔는가`).toBe(false);
    expect(replaceSpy.mock.calls.length, `${label} 이동 횟수`).toBe(0);
    expect(textOf(one(run.root, E_REMAINING, "남은 횟수 줄")), `${label} 남은 횟수 줄 글`).toBe(run.remainingBefore);
  });
}

/** `t0 + 5000` 까지 앞당겨도 막대 단계나 끝 단계로 가지 않고 이동도 없다. */
async function expectStaysIdle(run: Run, soft: SoftChecks, label: string): Promise<void> {
  await advanceTo(run.t0 + 5000);
  soft.check(`${label} t0+5000`, () => {
    const seen = stageOf(run.root);
    expect(seen.stage, `${label} t0+5000 단계`).toBe("idle");
    expect(seen.sticks, `${label} t0+5000 막대 수`).toBe(0);
    expect(replaceSpy.mock.calls.length, `${label} t0+5000 이동 횟수`).toBe(0);
  });
}

/** 발급 요청 본문 JSON 의 요청 키다. JSON 이 아니거나 키가 글이 아니면 빈 글이다. */
function requestKeyOf(bodyText: string): string {
  try {
    const parsed = JSON.parse(bodyText) as { requestKey?: unknown };
    return typeof parsed.requestKey === "string" ? parsed.requestKey : "";
  } catch {
    return "";
  }
}

describe("TC-epic-20261119-011 연출 실패와 다시 시도", () => {
  it("TC-epic-20261119-011 응답이 오류이거나 연결이 끊기거나 소진이면 막대 없이 통이 서고 다시 시도가 성공하면 흔들림 없이 막대 단계로 가서 결과 화면으로 간다", async () => {
    expect(Number.isInteger(HOLD_ADVANCE_MS) && HOLD_ADVANCE_MS > 0, "머리: HOLD_ADVANCE_MS 는 양의 정수").toBe(true);

    await runSteps(
      [
        [
          "(가) 서버 오류",
          async () => {
            const soft = softChecks();
            const run = await startRun({ plan: ["server_error"] });
            expectFailedScreen(run, soft, "(가)", FAIL_SERVER, "인터넷 연결");
            await expectStaysIdle(run, soft, "(가)");
            soft.done();
          },
        ],
        [
          "(나) 연결 끊김",
          async () => {
            const soft = softChecks();
            const run = await startRun({ plan: [], net: "offline" });
            expectFailedScreen(run, soft, "(나)", FAIL_OFFLINE);
            await expectStaysIdle(run, soft, "(나)");
            soft.done();
          },
        ],
        [
          "(다) 서버 오류 뒤 다시 시도가 성공한다",
          async () => {
            const soft = softChecks();
            const run = await startRun({ plan: ["server_error"] });
            // 다시 시도의 응답은 붙잡아 두었다가 시험이 푼다. 누른 직후 모습을 보려는 것이다.
            run.server.net = "hold";
            await press(one(run.root, E_RETRY, "다시 시도 단추"));
            const stagesSeen: Array<string | null> = [];
            soft.check("(다) 누른 직후", () => {
              const seen = stageOf(run.root);
              stagesSeen.push(seen.stage);
              expect(seen.stage, "(다) 누른 직후 단계").toBe("idle");
              expect(seen.sticks, "(다) 누른 직후 막대 수").toBe(0);
              expect(allByKey(run.root, E_WAIT), "(다) 누른 직후 기다림 안내 수").toHaveLength(1);
              expect(textOf(one(run.root, E_WAIT, "기다림 안내")), "(다) 누른 직후 기다림 안내 글").toContain(WAIT);
            });
            run.server.release();
            await flush();
            const pullStart = Date.now();
            soft.check("(다) 응답 직후", () => {
              const seen = stageOf(run.root);
              stagesSeen.push(seen.stage);
              expect(seen.stage, "(다) 응답 직후 단계").toBe("pull");
              expect(seen.sticks, "(다) 응답 직후 막대 수").toBe(1);
              expect(replaceSpy.mock.calls.length, "(다) 응답 직후 이동 횟수").toBe(0);
            });
            soft.check("(다) 흔들림 단계를 거치지 않았다", () => {
              expect(stagesSeen.includes("shake"), `(다) 본 단계 ${stagesSeen.join(", ")} 가운데 흔들림이 있는가`).toBe(false);
            });
            await advanceTo(pullStart + PULL_TOTAL - 1);
            soft.check("(다) 막대 단계 끝 직전", () => {
              expect(replaceSpy.mock.calls.length, `(다) pull 시작+${PULL_TOTAL - 1} 이동 횟수`).toBe(0);
            });
            await advanceTo(pullStart + PULL_TOTAL);
            soft.check("(다) 막대 단계가 끝난 뒤", () => {
              expect(replaceSpy.mock.calls.length, `(다) pull 시작+${PULL_TOTAL} 이동 횟수`).toBe(1);
              const target = resultTargetOf(String(replaceSpy.mock.calls[0]?.[0]));
              expect(target, "(다) 이동한 결과 주소 꼴").not.toBeNull();
              expect(target?.day, "(다) 결과 주소의 날짜").toBe(DAY0);
            });
            soft.check("(다) 요청 키가 처음 요청과 같다", () => {
              expect(run.script.bodies, "(다) 나간 발급 요청 수").toHaveLength(2);
              const [first, second] = run.script.bodies.map(requestKeyOf);
              expect(first, "(다) 처음 요청의 요청 키").not.toBe("");
              expect(second, "(다) 다시 시도 요청의 요청 키").toBe(first);
            });
            soft.done();
          },
        ],
        [
          "(라) 소진",
          async () => {
            const soft = softChecks();
            const run = await startRun({ plan: [], spent: 3 });
            const expectSoldOut = (dt: number): void =>
              soft.check(`(라) t0+${dt}`, () => {
                const seen = stageOf(run.root);
                expect(seen.stage, `(라) t0+${dt} 단계`).toBe("idle");
                expect(seen.sticks, `(라) t0+${dt} 막대 수`).toBe(0);
                expect(allByKey(run.root, E_SOLD), `(라) t0+${dt} 소진 안내 수`).toHaveLength(1);
                expect(allByKey(run.root, E_LAST), `(라) t0+${dt} 마지막 결과 링크 수`).toHaveLength(1);
                for (const key of [E_HOLD, E_SHAKE, E_GAUGE]) expect(allByKey(run.root, key), `(라) t0+${dt} ${key} 요소 수`).toHaveLength(0);
                expect(replaceSpy.mock.calls.length, `(라) t0+${dt} 이동 횟수`).toBe(0);
                expect(issueRequests(run.server), `(라) t0+${dt} 발급 요청 수`).toHaveLength(1);
              });
            expectSoldOut(0);
            await advanceTo(run.t0 + PULL_TOTAL);
            expectSoldOut(PULL_TOTAL);
            await advanceTo(run.t0 + 5000);
            expectSoldOut(5000);
            soft.done();
          },
        ],
      ],
      () => resetWidgetWorld(),
    );
  });
});
