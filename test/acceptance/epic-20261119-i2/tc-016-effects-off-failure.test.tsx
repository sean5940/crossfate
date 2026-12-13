// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 효과가 없는 경우의 인수 시험이다. TC-epic-20261119-i2-016 을 다룬다(oracle: widget).
 * 소리·진동을 켜지 않은 패널에서는 결과 단계에도 소리·진동이 없고 남은 횟수만 줄어드는지,
 * 서버 오류·연결 끊김·소진에서는 효과가 없고 남은 횟수가 그대로인지,
 * 서버 오류 뒤 다시 시도가 성공하면 효과가 결과 단계에서 한 번만 나가는지 본다.
 *
 * 대역은 TC-015 와 같다. `stubAudio()` 위에 `play` 를 감싸 들리는 재생만 `sounds`(원문의 `audio.plays`)로 세고
 * `stubVibrate()` 를 감싸 진동을, `installNavigation(log)` 기록으로 이동을 `callLog` 에 쌓는다.
 * 소리·진동 수와 `callLog` 는 첫 발급 요청이 나간 순간(`t0`)부터 센다(TC-015 와 같다). 소리를 켜지 않은 (가) 는 렌더부터의 전체 수도 본다.
 * 서버 오류(500)는 `scriptedFetch` 가 첫 발급 요청에만 내고 이어지는 요청은 가짜 서버로 넘긴다.
 * 연결 끊김은 가짜 서버의 `offline` 모드(`fetch` 거부)이고 소진은 같은 날 뽑기 셋을 미리 넣어 실제 409 를 받는다.
 * 시각 기준 `t0` 는 가짜 서버로 가는 첫 발급 요청이 나간 순간의 `Date.now()` 다(`captureT0`).
 * 경우마다 새 패널·새 시험 세계에서 시작하고 관측 항목 하나가 틀려도 뒤 항목을 이어서 본다.
 * 움직임 줄이기는 꺼짐이다. 저장소는 `db: 'memory'` 만 쓴다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HOLD_ADVANCE_MS, stubAudio } from "@/test-support/omikuji";
import { stubVibrate } from "./support/vibrate";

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
} from "../epic-20261119/support/kit";
import { replaceProperty, trackRestore } from "../omikuji-draw/support/browser-doubles";
import { createEventLog, installNavigation } from "../omikuji-draw-i5/support/navigation";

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

/** 경우마다 놓은 소리·진동 대역의 되돌리기다. */
const restores: Array<() => void> = [];

function resetAll(): void {
  for (const restore of restores.splice(0).reverse()) restore();
  resetWidgetWorld();
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetAll();
});

/** 레지스트리 값(ux/keys.md 2절)을 글자째 둔다. */
const E_HOLD = "ux.epic_20261119_i2.01.hold_draw";
const E_REMAINING = "ux.epic_20261119_i2.01.remaining";
const E_TOGGLE = "ux.epic_20261119_i2.01.sound_toggle";
const E_FAIL = "ux.epic_20261119_i2.01.fail_message";
const E_RETRY = "ux.epic_20261119_i2.01.retry_button";
const E_SOLD = "ux.epic_20261119_i2.01.sold_out_message";

/**
 * 시험 시간표(독립 계산). 최소 흔들림은 두 번이고 한 번이 280ms 다. 막대는 660ms 올라와 160ms 머문다.
 * svg-css-8-280ms 에픽이 연출 값을 바꿨다(ADR-0056 6절, 커밋 17af1289). 옛 값은 네 번·560ms·700ms 였다.
 */
const MIN_SHAKE = 2 * 280;
const PULL_TOTAL = 660 + 160;
/** 실패 경우와 결과 단계 뒤에 시계를 넉넉히 앞당기는 여유다. */
const SETTLE = 5000;

/** 남은 횟수 줄에서 숫자를 읽는 꼴이다(테스트 계획 1절). */
const REMAINING_RE = /오늘 남은 뽑기\s*([0-9]+)번/;

interface Effects {
  /** 소리 재생·진동·이동이 불린 차례다. */
  callLog: string[];
  /** 들리는 재생의 `src` 다. 원문의 `audio.plays` 로 읽는다. */
  sounds: string[];
  /** `stubAudio()` 가 받은 모든 재생(소리 없는 재생 포함)이다. 실패 메시지에만 싣는다. */
  plays: string[];
  /** `stubVibrate()` 의 진동 호출 목록이다. */
  vibrations: number[][];
  /** 첫 발급 요청이 나간 순간의 세 목록 길이다. 요청 전에는 0 이다. */
  base: { sounds: number; vibrations: number; callLog: number };
}

/** `t0` 부터 쌓인 들리는 재생 수(원문의 `audio.plays`)·진동 수·호출 차례다. */
function sinceT0(fx: Effects): { sounds: number; vibrations: number; callLog: string[] } {
  return {
    sounds: fx.sounds.length - fx.base.sounds,
    vibrations: fx.vibrations.length - fx.base.vibrations,
    callLog: fx.callLog.slice(fx.base.callLog),
  };
}

/** 첫 발급 `fetch` 가 불린 순간 세 목록 길이를 `base` 에 적는다. 가짜 서버·`captureT0` 를 놓은 뒤에 놓는다. 걷기는 `resetWidgetWorld()` 가 한다. */
function markAtIssue(fx: Effects): void {
  const host = globalThis as unknown as { fetch: typeof fetch };
  const inner = host.fetch;
  let marked = false;
  trackRestore(
    replaceProperty(host, "fetch", (...args: Parameters<typeof fetch>) => {
      const [input, init] = args;
      const url = typeof Request !== "undefined" && input instanceof Request ? input.url : String(input);
      const method = (init?.method ?? (typeof Request !== "undefined" && input instanceof Request ? input.method : "GET")).toUpperCase();
      if (!marked && method === "POST" && url.includes("/api/omikuji/draws")) {
        marked = true;
        fx.base = { sounds: fx.sounds.length, vibrations: fx.vibrations.length, callLog: fx.callLog.length };
      }
      return inner(...args);
    }),
  );
}

/** `play()` 가 불린 순간의 요소가 들리는 재생인가. `stubAudio` 요소는 `muted`·`volume` 을 앱이 넣을 때만 가진다. */
function isAudibleNow(element: { muted?: unknown; volume?: unknown }): boolean {
  if (element.muted === true) return false;
  return !(typeof element.volume === "number" && element.volume <= 0);
}

/** 소리·진동·이동 대역을 놓고 세 호출을 `callLog` 에 쌓는다. 패널을 그리기 전에 놓는다. */
function installEffects(): Effects {
  const callLog: string[] = [];
  const sounds: string[] = [];

  const audio = stubAudio();
  restores.push(() => audio.restore());
  const AudioCtor = (globalThis as unknown as { Audio: { prototype: { play(this: { src: string }): Promise<void> } } }).Audio;
  const innerPlay = AudioCtor.prototype.play;
  AudioCtor.prototype.play = function play(this: { src: string; muted?: unknown; volume?: unknown }): Promise<void> {
    if (isAudibleNow(this)) {
      sounds.push(this.src);
      callLog.push("sound");
    }
    return innerPlay.call(this);
  };

  const vibration = stubVibrate();
  restores.push(() => vibration.restore());
  const innerVibrate = (navigator as unknown as { vibrate: (pattern: number | number[]) => boolean }).vibrate;
  Object.defineProperty(navigator, "vibrate", {
    configurable: true,
    writable: true,
    value: (pattern: number | number[]): boolean => {
      callLog.push("vibrate");
      return innerVibrate.call(navigator, pattern);
    },
  });

  const log = createEventLog();
  const add = log.add;
  log.add = (kind, detail) => {
    if (kind === "router.replace") callLog.push("replace");
    add(kind, detail);
  };
  installNavigation(log);

  return { callLog, sounds, plays: audio.plays, vibrations: vibration.calls, base: { sounds: 0, vibrations: 0, callLog: 0 } };
}

interface Setup {
  /** 소리 켜기를 눌러 켤지다. */
  soundOn: boolean;
  /** 발급 요청마다 서버 오류를 낼지 넘길지다. */
  plan?: Array<"server_error" | "pass">;
  /** 누르기 전에 가짜 서버를 이 상태로 둔다. `offline` 은 `fetch` 거부다. */
  net?: "offline";
  /** 같은 날 미리 넣는 뽑기 수다. 셋이면 오늘 몫이 소진이라 409 를 받는다. */
  spent?: number;
}

interface Run {
  root: HTMLElement;
  server: FakeServer;
  script: ScriptedFetch;
  fx: Effects;
  t0: number;
}

/** 새 패널(`remaining={3}`)에서 꾹 눌러서 뽑기를 확정해 첫 발급 요청이 나가게 하고 그 응답이 화면에 닿을 때까지 기다린다. */
async function startRun(setup: Setup): Promise<Run> {
  installMotion("none");
  useFakeClock();
  const fx = installEffects();
  const world = makeWorld("memory", T0);
  for (let drawIndex = 1; drawIndex <= (setup.spent ?? 0); drawIndex += 1) await seed(world, { grade: "daeun", drawIndex });
  const server = fakeServer(setup.spent === undefined ? { world } : { world, token: TOKEN_A });
  const script = scriptedFetch(setup.plan ?? []);
  const clock = captureT0();
  markAtIssue(fx);
  if (setup.net !== undefined) server.net = setup.net;
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const root = panel.container;

  if (setup.soundOn) {
    await press(one(root, E_TOGGLE, "소리·진동 켜기"));
    expect(one(root, E_TOGGLE, "소리·진동 켜기").getAttribute("aria-pressed"), "소리 켜기를 누른 뒤 aria-pressed").toBe("true");
  }

  await holdUntilIssued(one(root, E_HOLD, "꾹 눌러서 뽑기 버튼"), clock, HOLD_ADVANCE_MS - 200);
  await flush();
  return { root, server, script, fx, t0: clock.t0() };
}

/** 남은 횟수 줄의 숫자다. 줄이 없거나 꼴이 맞지 않으면 단언 실패로 멈춘다. */
function remainingOf(root: HTMLElement): number {
  const text = textOf(one(root, E_REMAINING, "남은 횟수 줄"));
  const match = REMAINING_RE.exec(text);
  expect(match, `남은 횟수 줄 글(${text})이 「오늘 남은 뽑기 N번」 꼴인가`).not.toBeNull();
  return Number(match?.[1]);
}

/** 지금 시각의 값을 견준다. `remaining` 이 없으면 남은 횟수는 보지 않는다. */
function expectNow(run: Run, soft: SoftChecks, label: string, want: { sounds: number; vibrations: number; remaining?: number; replaced: number }): void {
  soft.check(label, () => {
    const now = sinceT0(run.fx);
    const where = `${label} (t0 부터 callLog: [${now.callLog.join(", ")}], 모든 재생: [${run.fx.plays.join(", ")}])`;
    expect(now.sounds, `${where} t0 부터 들리는 재생 수(audio.plays)`).toBe(want.sounds);
    expect(now.vibrations, `${where} t0 부터 vibrate.calls.length`).toBe(want.vibrations);
    if (want.remaining !== undefined) expect(remainingOf(run.root), `${where} 남은 횟수 숫자`).toBe(want.remaining);
    expect(replaceSpy.mock.calls.length, `${where} replaceSpy 호출 수`).toBe(want.replaced);
  });
}

/** 결과 주소로 한 번 이동했는지 본다. */
function expectMovedToResult(soft: SoftChecks, label: string): void {
  soft.check(`${label} 이동 주소`, () => {
    const target = resultTargetOf(String(replaceSpy.mock.calls[0]?.[0]));
    expect(target, `${label} 이동한 결과 주소 꼴`).not.toBeNull();
    expect(target?.day, `${label} 결과 주소의 날짜`).toBe(DAY0);
  });
}

/** 실패 경우다. 응답 직후와 `t0 + SETTLE` 에 효과가 없고 남은 횟수가 3 그대로이며 이동이 없고 안내가 하나 보인다. */
async function expectFailedQuietly(run: Run, soft: SoftChecks, label: string, notice: "fail" | "sold"): Promise<void> {
  const checkNotice = (at: string): void =>
    soft.check(`${label} ${at} 안내`, () => {
      if (notice === "fail") {
        expect(one(run.root, E_FAIL, `${label} ${at} 실패 안내`).getAttribute("role"), `${label} ${at} 실패 안내의 role`).toBe("alert");
      } else {
        one(run.root, E_SOLD, `${label} ${at} 소진 안내`);
      }
    });
  // 소진(409)은 남은 횟수 숫자를 견주지 않는다. 테스트 계획 원문은 3 그대로라고 쓰지만 화면 명세의 소진 상태는 「오늘 남은 뽑기 0번」 이라
  // 둘이 어긋난다. 어느 쪽도 이 시험이 정하지 않고 PR 발견 목록으로 올렸다(효과 0·이동 0·소진 안내는 그대로 견준다).
  const remaining = notice === "sold" ? {} : { remaining: 3 };
  expectNow(run, soft, `${label} 응답 직후`, { sounds: 0, vibrations: 0, ...remaining, replaced: 0 });
  checkNotice("응답 직후");
  await advanceTo(run.t0 + SETTLE);
  expectNow(run, soft, `${label} t0+${SETTLE}`, { sounds: 0, vibrations: 0, ...remaining, replaced: 0 });
  checkNotice(`t0+${SETTLE}`);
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

describe("TC-epic-20261119-i2-016 효과가 없는 경우와 다시 시도", () => {
  it("TC-epic-20261119-i2-016 소리·진동을 끈 브라우저와 오류·끊김·소진에서는 효과가 없고 남은 횟수가 그대로이며 다시 시도가 성공해도 효과는 한 번뿐이다", async () => {
    // 머리: 이 TC 가 쓰는 독립 상수와 대역의 성질
    expect(MIN_SHAKE, "머리: MIN_SHAKE = 2 × 280").toBe(560);
    expect(PULL_TOTAL, "머리: PULL_TOTAL = 660 + 160").toBe(820);
    expect(SETTLE, "머리: SETTLE").toBe(5000);
    expect(Number.isInteger(HOLD_ADVANCE_MS) && HOLD_ADVANCE_MS > 0, "머리: HOLD_ADVANCE_MS 는 양의 정수").toBe(true);
    expect(REMAINING_RE.exec("오늘 남은 뽑기 3번")?.[1], "머리: 남은 횟수 꼴").toBe("3");
    {
      const fx = installEffects();
      const AudioCtor = (globalThis as unknown as { Audio: new (src: string) => { muted?: boolean; play(): Promise<void> } }).Audio;
      const silent = new AudioCtor("/head/silent.mp3");
      silent.muted = true;
      await silent.play();
      await new AudioCtor("/head/audible.mp3").play();
      (navigator as unknown as { vibrate: (pattern: number) => boolean }).vibrate(30);
      expect(fx.plays, "머리: stubAudio 는 모든 재생을 받는다").toEqual(["/head/silent.mp3", "/head/audible.mp3"]);
      expect(fx.sounds, "머리: 들리는 재생만 audio.plays 로 센다").toEqual(["/head/audible.mp3"]);
      expect(fx.vibrations, "머리: stubVibrate 의 calls").toEqual([[30]]);
      expect(fx.callLog, "머리: callLog").toEqual(["sound", "vibrate"]);
      resetAll();
    }

    await runSteps(
      [
        [
          "(가) 소리 켜기를 켜지 않은 패널",
          async () => {
            const soft = softChecks();
            const run = await startRun({ soundOn: false });
            // 막대 단계가 시작하는 시각을 거쳐 간다. 한 번에 뛰면 막대 단계 타이머가 250ms 나눔 경계에서야 걸린다.
            await advanceTo(run.t0 + MIN_SHAKE);
            await advanceTo(run.t0 + MIN_SHAKE + PULL_TOTAL);
            expectNow(run, soft, `(가) t0+${MIN_SHAKE + PULL_TOTAL}`, { sounds: 0, vibrations: 0, remaining: 2, replaced: 1 });
            soft.check("(가) 렌더부터의 전체 수", () => {
              expect(run.fx.plays, "(가) 소리를 켜지 않은 패널의 모든 재생").toEqual([]);
              expect(run.fx.vibrations, "(가) 소리를 켜지 않은 패널의 모든 진동").toEqual([]);
            });
            expectMovedToResult(soft, "(가)");
            soft.done();
          },
        ],
        [
          "(나)(마)(바) 서버 오류 500 뒤 다시 시도가 성공한다",
          async () => {
            const soft = softChecks();
            const run = await startRun({ soundOn: true, plan: ["server_error"] });
            await expectFailedQuietly(run, soft, "(나)", "fail");

            // (마) 다시 시도의 응답은 붙잡아 두었다가 시험이 푼다. 누른 직후 모습을 보려는 것이다.
            run.server.net = "hold";
            await press(one(run.root, E_RETRY, "(마) 다시 시도 단추"));
            expectNow(run, soft, "(마) 누른 직후", { sounds: 0, vibrations: 0, remaining: 3, replaced: 0 });
            run.server.release();
            await flush();
            const answeredAt = Date.now();
            expectNow(run, soft, "(마) 성공 응답 직후", { sounds: 0, vibrations: 0, remaining: 3, replaced: 0 });
            await advanceTo(answeredAt + PULL_TOTAL);
            expectNow(run, soft, `(마) 응답+${PULL_TOTAL}`, { sounds: 1, vibrations: 1, remaining: 2, replaced: 1 });
            expectMovedToResult(soft, `(마) 응답+${PULL_TOTAL}`);
            soft.check("(마) 요청 키가 처음 요청과 같다", () => {
              expect(run.script.bodies, "(마) 나간 발급 요청 수").toHaveLength(2);
              const [first, second] = run.script.bodies.map(requestKeyOf);
              expect(first, "(마) 처음 요청의 요청 키").not.toBe("");
              expect(second, "(마) 다시 시도 요청의 요청 키").toBe(first);
            });

            // (바) 시계를 더 앞당겨도 소리·진동이 늘지 않는다.
            await advanceTo(answeredAt + PULL_TOTAL + SETTLE);
            expectNow(run, soft, `(바) 응답+${PULL_TOTAL + SETTLE}`, { sounds: 1, vibrations: 1, replaced: 1 });
            soft.done();
          },
        ],
        [
          "(다) 연결 끊김(fetch 거부)",
          async () => {
            const soft = softChecks();
            const run = await startRun({ soundOn: true, net: "offline" });
            await expectFailedQuietly(run, soft, "(다)", "fail");
            soft.done();
          },
        ],
        [
          "(라) 소진 409",
          async () => {
            const soft = softChecks();
            const run = await startRun({ soundOn: true, spent: 3 });
            // 소진은 남은 횟수 숫자를 견주지 않는다(위 `expectFailedQuietly` 주석 참고).
            await expectFailedQuietly(run, soft, "(라)", "sold");
            soft.done();
          },
        ],
      ],
      () => resetAll(),
    );
  });
});
