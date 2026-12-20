// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 효과 순서 인수 시험이다. TC-epic-20261119-i3-007 을 다룬다(oracle: widget, observes: EVT-epic-20261119-i3-01).
 * 연출이 끝나기 전에는 남은 횟수 갱신·소리·진동·발급 표시·이동이 모두 없어야 한다.
 * 이동(`router.replace`)이 불리는 그 순간에는 앞의 넷이 이미 한 번씩 끝나 있어야 한다.
 * 이어서 이동한 결과 화면에서 omikuji_draw 가 한 번만 나가는지 본다.
 * 움직임 줄이기에서도 같은 순서가 지켜지는지 본다.
 *
 * 「이동이 불리는 순간」 은 `installEffects` 의 이동 기록 hook 이 `router.replace` 가 불리는 바로 그 순간에 읽는다(`atReplace`).
 * 남은 횟수는 그 순간 화면(DOM)에 그려진 숫자다. 상태만 바뀌고 아직 그려지지 않았으면 3 으로 읽힌다.
 * 소리는 들리는 재생만 센다(`audio.plays`). 소리를 켜 둔 패널은 누르는 순간 소리 없는 재생으로 소리를 풀어 두기 때문이다.
 * 소리·진동 수는 첫 발급 요청이 나간 순간(`t0`)부터 센다. 시각 기준 `t0` 는 `captureT0` 가 적는다.
 * 시간표 상수는 시험 안에서 따로 계산하고 구현 상수를 import 하지 않는다. 저장소는 `db: 'memory'` 만 쓴다.
 * 관측 시각 하나가 틀려도 뒤 시각을 이어서 본다(`softChecks`).
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createSeededRandom } from "@/test-support/seeded-random";
import { HOLD_ADVANCE_MS } from "@/test-support/omikuji";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { DAY0, T0 } from "../epic-20261119/support/constants";
import {
  PROD_ORIGIN,
  advanceTo,
  captureT0,
  fakeServer,
  flush,
  flushMount,
  holdUntilIssued,
  installGa4,
  installIntersectionObserver,
  installMatchMedia,
  installMotion,
  makeWorld,
  one,
  press,
  renderPanel,
  renderResult,
  replaceSpy,
  resultTargetOf,
  runSteps,
  softChecks,
  useFakeClock,
  userParams,
  type FakeServer,
  type OmikujiTestWorld,
  type SoftChecks,
} from "../epic-20261119/support/kit";
import { checkEffectDoubles, freshMarked, installEffects, markAtIssue, peekRemaining, remainingOf, resetEffects, sinceT0, type Effects } from "./support/panel";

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
  window.sessionStorage.clear();
  installResizeObserverStub();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetEffects();
  resetResizeObserverStub();
});

/** 레지스트리 값(ux/keys.md 2절)을 글자째 둔다. */
const E_BUCKET = "ux.epic_20261119_i2.01.bucket";
const E_HOLD = "ux.epic_20261119_i2.01.hold_draw";
const E_SOUND = "ux.epic_20261119_i2.01.sound_toggle";

/**
 * 시험 시간표(독립 계산)다. 최소 흔들림은 두 번이고 한 번이 280ms 다. 막대는 660ms 올라와 160ms 머문다.
 * svg-css-8-280ms 에픽이 연출 값을 바꿨다(ADR-0056 6절, 커밋 17af1289). 옛 값은 네 번·560ms·700ms 였다.
 */
const MIN_SHAKE = 2 * 280;
const PULL_TOTAL = 660 + 160;
/** 움직임 줄이기의 막대 단계 길이다. */
const PULL_REDUCED = 700;
/** 결과 단계 뒤에 시계를 더 앞당기는 안전 여유다. */
const SETTLE = 5000;

/** 이벤트 매개변수의 허용 키 집합이다(analytics-spec 1절). */
const DRAW_KEYS = ["grade", "draw_index", "input", "visit", "render"];

/** 이동이 불리는 순간 읽은 값이다. */
interface AtReplace {
  remaining: number | null;
  plays: number;
  vibrates: number;
  fresh: boolean;
}

interface Run {
  root: HTMLElement;
  server: FakeServer;
  world: OmikujiTestWorld;
  ga4: ReturnType<typeof installGa4>;
  fx: Effects;
  t0: number;
  /** `router.replace` 가 처음 불린 순간의 값이다. 아직 불리지 않았으면 null 이다. */
  atReplace: () => AtReplace | null;
}

/**
 * 새 패널(`remaining={3}`)에서 소리 켜기를 켜고 꾹 눌러서 뽑기를 확정해 첫 발급 요청이 나가게 한 뒤 응답을 푼다.
 * `reducedMotion` 이면 움직임 줄이기를 켠 문맥이다.
 */
async function startRun(reducedMotion: boolean): Promise<Run> {
  installMotion("none");
  installMatchMedia({ reduceMotion: reducedMotion });
  const ga4 = installGa4();
  useFakeClock();
  let at: AtReplace | null = null;
  const fx: Effects = installEffects(() => {
    if (at !== null) return;
    const now = sinceT0(fx);
    at = { remaining: peekRemaining(), plays: now.sounds, vibrates: now.vibrations, fresh: freshMarked() };
  });
  const world = makeWorld("memory", T0);
  const server = fakeServer({ world, random: createSeededRandom(5) });
  const clock = captureT0();
  markAtIssue(fx);
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const root = panel.container;

  await press(one(root, E_SOUND, "소리 켜기 토글"));
  expect(one(root, E_SOUND, "소리 켜기 토글").getAttribute("aria-pressed"), "소리 켜기를 누른 뒤 aria-pressed").toBe("true");

  await holdUntilIssued(one(root, E_HOLD, "꾹 눌러서 뽑기 버튼"), clock, HOLD_ADVANCE_MS - 200);
  await flush();
  return { root, server, world, ga4, fx, t0: clock.t0(), atReplace: () => at };
}

interface Want {
  replaced: number;
  stage?: string;
}

/** 지금 시각이 연출 끝 전이다. 남은 횟수 3·들리는 재생 0·진동 0·발급 표시 없음이어야 한다. 시계는 부르는 쪽이 이미 옮겼다. */
function expectBefore(run: Run, soft: SoftChecks, label: string, want: Want): void {
  soft.check(label, () => {
    const now = sinceT0(run.fx);
    const where = `${label} (t0 부터 callLog: [${now.callLog.join(", ")}], 모든 재생: [${run.fx.plays.join(", ")}])`;
    expect(remainingOf(run.root), `${where} 남은 횟수 숫자`).toBe(3);
    expect(now.sounds, `${where} t0 부터 들리는 재생 수(audio.plays)`).toBe(0);
    expect(now.vibrations, `${where} t0 부터 vibrate.calls.length`).toBe(0);
    expect(freshMarked(), `${where} 발급 표시`).toBe(false);
    expect(replaceSpy.mock.calls.length, `${where} replaceSpy 호출 수`).toBe(want.replaced);
    if (want.stage !== undefined) expect(one(run.root, E_BUCKET, "통").getAttribute("data-stage"), `${where} 통의 data-stage`).toBe(want.stage);
  });
}

/** 이동이 불리는 순간의 값이다. 남은 횟수 2·들리는 재생 1·진동 1·발급 표시 있음이어야 한다. 이동은 한 번이고 주소가 첫 결과 화면이다. */
function expectAtReplace(run: Run, soft: SoftChecks, label: string): void {
  soft.check(`${label} 이동 횟수와 주소`, () => {
    expect(replaceSpy.mock.calls.length, `${label} replaceSpy 호출 수`).toBe(1);
    expect(String(replaceSpy.mock.calls[0]?.[0] ?? ""), `${label} 이동 주소`).toMatch(new RegExp(`/omikuji/result/${DAY0}/1$`));
  });
  soft.check(`${label} 이동이 불린 순간의 값`, () => {
    expect(run.atReplace(), `${label} atReplace(이동이 불린 그 순간 남은 횟수 줄·들리는 재생·진동·발급 표시)`).toEqual({
      remaining: 2,
      plays: 1,
      vibrates: 1,
      fresh: true,
    });
  });
}

describe("TC-epic-20261119-i3-007 효과 순서", () => {
  it("TC-epic-20261119-i3-007 연출이 끝나기 전에는 남은 횟수 갱신·효과·발급 표시·이동이 없고 이동이 불리는 순간에는 셋이 이미 한 번씩 끝나 있으며 결과 화면에서 omikuji_draw 가 한 번 나간다", async () => {
    // 머리: 이 TC 가 쓰는 독립 상수와 대역의 성질
    expect(MIN_SHAKE, "머리: MIN_SHAKE = 2 × 280").toBe(560);
    expect(PULL_TOTAL, "머리: PULL_TOTAL = 660 + 160").toBe(820);
    expect(PULL_REDUCED, "머리: 움직임 줄이기 막대 단계").toBe(700);
    expect(SETTLE, "머리: SETTLE").toBe(5000);
    expect(Number.isInteger(HOLD_ADVANCE_MS) && HOLD_ADVANCE_MS > 0, "머리: HOLD_ADVANCE_MS 는 양의 정수").toBe(true);
    expect(DRAW_KEYS, "머리: omikuji_draw 허용 키 집합").toEqual(["grade", "draw_index", "input", "visit", "render"]);
    await checkEffectDoubles();

    await runSteps(
      [
        [
          "(가)(나) 꾹 눌러서 뽑기 뒤 결과 화면",
          async () => {
            const soft = softChecks();
            const run = await startRun(false);

            // (가) 응답은 바로 왔다. 연출 끝 전까지는 아무것도 바뀌지 않는다.
            expectBefore(run, soft, "(가) t0 직후", { replaced: 0 });
            await advanceTo(run.t0 + MIN_SHAKE - 1);
            expectBefore(run, soft, `(가) t0+${MIN_SHAKE - 1}`, { replaced: 0 });
            await advanceTo(run.t0 + MIN_SHAKE);
            expectBefore(run, soft, `(가) t0+${MIN_SHAKE}`, { replaced: 0, stage: "pull" });
            await advanceTo(run.t0 + MIN_SHAKE + PULL_TOTAL - 1);
            expectBefore(run, soft, `(가) t0+${MIN_SHAKE + PULL_TOTAL - 1}`, { replaced: 0 });
            await advanceTo(run.t0 + MIN_SHAKE + PULL_TOTAL);
            expectAtReplace(run, soft, `(가) t0+${MIN_SHAKE + PULL_TOTAL}`);
            await advanceTo(run.t0 + MIN_SHAKE + PULL_TOTAL + SETTLE);
            soft.check(`(가) t0+${MIN_SHAKE + PULL_TOTAL + SETTLE}`, () => {
              const now = sinceT0(run.fx);
              expect(now.sounds, "(가) SETTLE 뒤 들리는 재생 수(audio.plays)").toBe(1);
              expect(now.vibrations, "(가) SETTLE 뒤 vibrate.calls.length").toBe(1);
              expect(replaceSpy.mock.calls.length, "(가) SETTLE 뒤 replaceSpy 호출 수").toBe(1);
            });

            // (나) 이동한 주소의 결과 화면을 같은 sessionStorage 와 쿠키 단지의 토큰으로 그린다.
            const target = resultTargetOf(String(replaceSpy.mock.calls[0]?.[0]));
            expect(target, "(나) 이동한 결과 주소 꼴").toEqual({ day: DAY0, n: 1 });
            const row = (await run.world.store.listDrawRows()).find((r) => r.kstDay === DAY0 && r.drawIndex === 1);
            expect(row, "(나) 저장소의 첫 뽑기 행").toBeDefined();
            cleanup();
            installIntersectionObserver();
            soft.check("(나) 결과 화면을 그리기 전", () => {
              expect(run.ga4.eventsNamed("omikuji_draw"), "(나) 결과 화면을 그리기 전 omikuji_draw 수").toHaveLength(0);
            });
            await renderResult(run.world, run.server.token(), target as { day: string; n: number });
            await flushMount();
            soft.check("(나) 첫 렌더 뒤", () => {
              const draws = run.ga4.eventsNamed("omikuji_draw");
              expect(draws, "(나) 첫 렌더 뒤 omikuji_draw 수").toHaveLength(1);
              const params = userParams(draws[0]);
              expect(params.grade, "(나) grade 가 그 행의 단계다").toBe(row?.grade);
              expect(params.draw_index, "(나) draw_index").toBe("1");
              expect(params.input, "(나) input").toBe("alt");
              expect(params.visit, "(나) visit").toBe("first");
              expect(Object.keys(params).filter((key) => !DRAW_KEYS.includes(key)), "(나) 허용 키 집합 밖의 키").toEqual([]);
              expect(freshMarked(), "(나) 첫 렌더 뒤 발급 표시").toBe(false);
            });
            cleanup();
            await renderResult(run.world, run.server.token(), target as { day: string; n: number });
            await flushMount();
            soft.check("(나) 새로고침 뒤", () => {
              expect(run.ga4.eventsNamed("omikuji_draw"), "(나) 새로고침 뒤 누적 omikuji_draw 수").toHaveLength(1);
            });
            soft.done();
          },
        ],
        [
          "(다) 움직임 줄이기",
          async () => {
            const soft = softChecks();
            const run = await startRun(true);
            expectBefore(run, soft, "(다) t0 직후", { replaced: 0 });
            await advanceTo(run.t0 + PULL_REDUCED - 1);
            expectBefore(run, soft, `(다) t0+${PULL_REDUCED - 1}`, { replaced: 0 });
            await advanceTo(run.t0 + PULL_REDUCED);
            expectAtReplace(run, soft, `(다) t0+${PULL_REDUCED}`);
            soft.done();
          },
        ],
      ],
      () => resetEffects(),
    );
  });
});
