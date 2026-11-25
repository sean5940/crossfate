// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 움직임 줄이기 효과 시점 인수 시험이다. TC-epic-20261119-i2-017 을 다룬다(oracle: widget).
 * 움직임 줄이기에서도 소리·진동·남은 횟수 갱신은 막대 단계(700ms)가 끝나 결과 단계로 넘어갈 때 한 번 나가고
 * 그 전에는 없는지, 그 셋이 이동(`router.replace`)보다 앞인지 본다.
 *
 * 대역은 TC-015 와 같다. `stubAudio()` 위에 `play` 를 감싸 들리는 재생만 `sounds`(원문의 `audio.plays`)로 세고
 * `stubVibrate()` 를 감싸 진동을, `installNavigation(log)` 기록으로 이동을 `callLog` 에 쌓는다.
 * 소리·진동 수와 `callLog` 는 첫 발급 요청이 나간 순간(`t0`)부터 센다(TC-015 와 같다).
 * 움직임 줄이기 대역은 센서 문맥(`installMotion`)을 먼저 놓은 뒤 `installMatchMedia` 로 놓고 패널은 그 뒤에 그린다.
 * 시각 기준 `t0` 는 가짜 서버로 가는 첫 발급 요청이 나간 순간의 `Date.now()` 다(`captureT0`).
 * 경우마다 새 패널·새 시험 세계에서 시작하고 관측 시각 하나가 틀려도 뒤 시각을 이어서 본다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HOLD_ADVANCE_MS, stubAudio } from "@/test-support/omikuji";
import { stubVibrate } from "./support/vibrate";

import { DAY0, T0 } from "../epic-20261119/support/constants";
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
  makeWorld,
  one,
  press,
  renderPanel,
  replaceSpy,
  resetWidgetWorld,
  resultTargetOf,
  runSteps,
  softChecks,
  textOf,
  useFakeClock,
  type FakeServer,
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
const E_BUCKET = "ux.epic_20261119_i2.01.bucket";
const E_STICK = "ux.epic_20261119_i2.01.pulled_stick";
const E_REMAINING = "ux.epic_20261119_i2.01.remaining";
const E_TOGGLE = "ux.epic_20261119_i2.01.sound_toggle";

/** 움직임 줄이기의 막대 단계 길이(독립 값)다. 올라오는 시간 없이 머무는 시간만 있다. */
const PULL_REDUCED = 700;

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

interface Run {
  root: HTMLElement;
  server: FakeServer;
  fx: Effects;
  t0: number;
}

/**
 * 움직임 줄이기 `reduceMotion` 을 놓고 새 패널(`remaining={3}`)을 그린 뒤 소리 켜기를 켜고 꾹 눌러서 뽑기를 확정한다.
 * `slow` 면 응답을 붙잡아 둔다. 푸는 일은 시험이 한다.
 */
async function startRun(reduceMotion: boolean, slow: boolean): Promise<Run> {
  installMotion("none");
  installMatchMedia({ reduceMotion });
  useFakeClock();
  const fx = installEffects();
  const world = makeWorld("memory", T0);
  const server = fakeServer({ world });
  const clock = captureT0();
  markAtIssue(fx);
  const panel = await renderPanel({ remaining: 3 });
  await flushMount();
  const root = panel.container;

  await press(one(root, E_TOGGLE, "소리·진동 켜기"));
  expect(one(root, E_TOGGLE, "소리·진동 켜기").getAttribute("aria-pressed"), "소리 켜기를 누른 뒤 aria-pressed").toBe("true");

  if (slow) server.net = "hold";
  await holdUntilIssued(one(root, E_HOLD, "꾹 눌러서 뽑기 버튼"), clock, HOLD_ADVANCE_MS - 200);
  await flush();
  return { root, server, fx, t0: clock.t0() };
}

/** 남은 횟수 줄의 숫자다. 줄이 없거나 꼴이 맞지 않으면 단언 실패로 멈춘다. */
function remainingOf(root: HTMLElement): number {
  const text = textOf(one(root, E_REMAINING, "남은 횟수 줄"));
  const match = REMAINING_RE.exec(text);
  expect(match, `남은 횟수 줄 글(${text})이 「오늘 남은 뽑기 N번」 꼴인가`).not.toBeNull();
  return Number(match?.[1]);
}

interface Want {
  sounds: number;
  vibrations: number;
  remaining: number;
  replaced: number;
  stage?: string;
  sticks?: number;
}

/** 지금 시각의 값을 견준다. 시계는 부르는 쪽이 이미 옮겼다. */
function expectNow(run: Run, soft: SoftChecks, label: string, want: Want): void {
  soft.check(label, () => {
    const now = sinceT0(run.fx);
    const where = `${label} (t0 부터 callLog: [${now.callLog.join(", ")}], 모든 재생: [${run.fx.plays.join(", ")}])`;
    expect(now.sounds, `${where} t0 부터 들리는 재생 수(audio.plays)`).toBe(want.sounds);
    expect(now.vibrations, `${where} t0 부터 vibrate.calls.length`).toBe(want.vibrations);
    expect(remainingOf(run.root), `${where} 남은 횟수 숫자`).toBe(want.remaining);
    expect(replaceSpy.mock.calls.length, `${where} replaceSpy 호출 수`).toBe(want.replaced);
    if (want.stage !== undefined) expect(one(run.root, E_BUCKET, "통").getAttribute("data-stage"), `${where} 통의 data-stage`).toBe(want.stage);
    if (want.sticks !== undefined) expect(allByKey(run.root, E_STICK).length, `${where} 올라온 막대 요소 수`).toBe(want.sticks);
  });
}

/** 결과 단계 시각이다. 소리·진동이 한 번씩, 남은 횟수가 2, 결과 주소로 한 번 이동했고 소리·진동이 이동보다 앞이다. */
function expectDone(run: Run, soft: SoftChecks, label: string): void {
  expectNow(run, soft, label, { sounds: 1, vibrations: 1, remaining: 2, replaced: 1 });
  soft.check(`${label} 이동 주소와 호출 순서`, () => {
    const target = resultTargetOf(String(replaceSpy.mock.calls[0]?.[0]));
    expect(target, `${label} 이동한 결과 주소 꼴`).not.toBeNull();
    expect(target?.day, `${label} 결과 주소의 날짜`).toBe(DAY0);
    const log = sinceT0(run.fx).callLog;
    const replaced = log.indexOf("replace");
    expect(replaced, `${label} callLog 에 replace 가 있는가 ([${log.join(", ")}])`).toBeGreaterThanOrEqual(0);
    expect(log.indexOf("sound") >= 0 && log.indexOf("sound") < replaced, `${label} sound 가 replace 보다 앞인가 ([${log.join(", ")}])`).toBe(true);
    expect(log.indexOf("vibrate") >= 0 && log.indexOf("vibrate") < replaced, `${label} vibrate 가 replace 보다 앞인가 ([${log.join(", ")}])`).toBe(true);
  });
}

describe("TC-epic-20261119-i2-017 움직임 줄이기에서의 효과 시점", () => {
  it("TC-epic-20261119-i2-017 움직임 줄이기에서도 효과·남은 횟수 갱신은 막대 단계가 끝나 결과 단계로 넘어갈 때 한 번 나가고 그 전에는 없다", async () => {
    // 머리: 이 TC 가 쓰는 독립 상수와 대역의 성질
    expect(PULL_REDUCED, "머리: 움직임 줄이기 막대 단계").toBe(700);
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
          "(가) 응답이 t0+300 에 온다",
          async () => {
            const soft = softChecks();
            const run = await startRun(true, true);
            const lateAt = 300;
            expectNow(run, soft, "(가) t0 직후", { sounds: 0, vibrations: 0, remaining: 3, replaced: 0 });
            await advanceTo(run.t0 + lateAt - 1);
            expectNow(run, soft, `(가) t0+${lateAt - 1}`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0 });
            await advanceTo(run.t0 + lateAt);
            run.server.release();
            await flush();
            expectNow(run, soft, `(가) t0+${lateAt} 응답 직후`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0, stage: "pull", sticks: 1 });
            await advanceTo(run.t0 + lateAt + PULL_REDUCED - 1);
            expectNow(run, soft, `(가) t0+${lateAt + PULL_REDUCED - 1}`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0 });
            await advanceTo(run.t0 + lateAt + PULL_REDUCED);
            expectDone(run, soft, `(가) t0+${lateAt + PULL_REDUCED}`);
            soft.done();
          },
        ],
        [
          "(나) 응답이 t0 에 바로 온다",
          async () => {
            const soft = softChecks();
            const run = await startRun(true, false);
            expectNow(run, soft, "(나) t0 직후", { sounds: 0, vibrations: 0, remaining: 3, replaced: 0 });
            await advanceTo(run.t0 + PULL_REDUCED - 1);
            expectNow(run, soft, `(나) t0+${PULL_REDUCED - 1}`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0 });
            await advanceTo(run.t0 + PULL_REDUCED);
            expectDone(run, soft, `(나) t0+${PULL_REDUCED}`);
            soft.done();
          },
        ],
        [
          "(다) 움직임 줄이기를 끈 새 패널",
          async () => {
            const run = await startRun(false, true);
            expect(one(run.root, E_BUCKET, "통").getAttribute("data-motion"), "(다) t0 직후 통의 data-motion").toBe("full");
          },
        ],
      ],
      () => resetAll(),
    );
  });
});
