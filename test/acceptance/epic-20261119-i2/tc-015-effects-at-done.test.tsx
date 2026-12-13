// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 효과 시점 인수 시험이다. TC-epic-20261119-i2-015 를 다룬다(oracle: widget).
 * 소리 켜기를 켠 패널에서 뽑기를 확정해 응답이 와도 연출(흔들림·막대 단계) 동안은 소리·진동·남은 횟수 갱신이 없고
 * 결과 단계로 넘어갈 때 한 번씩 나가며 그 셋이 이동(`router.replace`)보다 앞인지 본다.
 *
 * 대역:
 * - 소리는 `stubAudio()` 다. 그 위에 `play` 를 한 겹 감싸 「들리는 재생」(`muted` 가 참이 아니고 `volume` 이 0 이 아닌 재생)만
 *   `sounds` 에 모으고 `callLog` 에 `'sound'` 를 쌓는다. 소리를 켜 둔 패널은 누르는 순간 소리 없는 재생으로 소리를 풀어 두므로
 *   `stubAudio().plays`(모든 재생) 대신 이 수를 원문의 `audio.plays` 로 읽는다.
 * - 진동은 `stubVibrate()` 다. 감싼 함수가 `callLog` 에 `'vibrate'` 를 쌓고 원래 대역으로 넘긴다.
 * - 이동은 `installNavigation(log)` 의 기록에서 `router.replace` 를 받아 `callLog` 에 `'replace'` 를 쌓는다.
 * 두 대역은 `resetWidgetWorld()` 가 걷지 않으므로 경우가 끝날 때마다 `restore()` 한다.
 * 소리·진동 수와 `callLog` 는 첫 발급 요청이 나간 순간(`t0`)부터 센다. 원문의 「`t0` 직후부터 0」 을 그 구간의 수로 읽는다.
 * 확정 전 게이지가 차는 동안의 흔들기 소리·진동은 이 TC 가 보는 효과(응답 뒤 효과)가 아니라서 세지 않는다.
 *
 * 시각 기준 `t0` 는 가짜 서버로 가는 첫 발급 요청이 나간 순간의 `Date.now()` 다(`captureT0`).
 * 시간표 상수는 시험 안에서 따로 계산하고 구현 상수를 import 하지 않는다.
 * 경우마다 새 패널·새 시험 세계에서 시작한다. 관측 시각 하나가 틀려도 뒤 시각을 이어서 본다(`softChecks`).
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SHAKE_TARGET_BASE } from "@/components/omikuji/gauge";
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
  installMotion,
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
const E_SHAKE = "ux.epic_20261119_i2.01.shake_start";
const E_BUCKET = "ux.epic_20261119_i2.01.bucket";
const E_STICK = "ux.epic_20261119_i2.01.pulled_stick";
const E_REMAINING = "ux.epic_20261119_i2.01.remaining";
const E_TOGGLE = "ux.epic_20261119_i2.01.sound_toggle";

/**
 * 시험 시간표(독립 계산). 최소 흔들림은 두 번이고 한 번이 280ms 다. 막대는 660ms 올라와 160ms 머문다.
 * svg-css-8-280ms 에픽이 연출 값을 바꿨다(ADR-0056 6절, 커밋 17af1289). 옛 값은 네 번·560ms·700ms 였다.
 */
const MIN_SHAKE = 2 * 280;
const PULL_TOTAL = 660 + 160;
/** 결과 단계 뒤에 시계를 더 앞당기는 여유다. */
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

interface Run {
  root: HTMLElement;
  server: FakeServer;
  fx: Effects;
  t0: number;
}

/**
 * 새 패널(`remaining={3}`)을 그리고 소리 켜기를 켠 뒤 뽑기를 확정해 요청이 나가게 한다.
 * `hold` 는 센서 없는 기기에서 꾹 눌러서 뽑기를 하고 `shake` 는 센서 기기에서 앞 문턱의 2배를 흔든다.
 * `slow` 면 응답을 붙잡아 둔다. 푸는 일은 시험이 한다.
 */
async function startRun(path: "hold" | "shake", slow: boolean): Promise<Run> {
  installMotion(path === "hold" ? "none" : "available-android");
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
  if (path === "hold") {
    await holdUntilIssued(one(root, E_HOLD, "꾹 눌러서 뽑기 버튼"), clock, HOLD_ADVANCE_MS - 200);
  } else {
    await press(one(root, E_SHAKE, "흔들기 시작 버튼"));
    shakeFeeder().feed(2 * SHAKE_TARGET_BASE);
  }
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
    expect(target?.n, `${label} 결과 주소의 회차`).toBe(1);
    const log = sinceT0(run.fx).callLog;
    expect(log.filter((kind) => kind === "sound").length, `${label} callLog 의 sound 수 ([${log.join(", ")}])`).toBe(1);
    expect(log.filter((kind) => kind === "vibrate").length, `${label} callLog 의 vibrate 수 ([${log.join(", ")}])`).toBe(1);
    const replaced = log.indexOf("replace");
    expect(replaced, `${label} callLog 에 replace 가 있는가 ([${log.join(", ")}])`).toBeGreaterThanOrEqual(0);
    expect(log.indexOf("sound") >= 0 && log.indexOf("sound") < replaced, `${label} sound 가 replace 보다 앞인가 ([${log.join(", ")}])`).toBe(true);
    expect(log.indexOf("vibrate") >= 0 && log.indexOf("vibrate") < replaced, `${label} vibrate 가 replace 보다 앞인가 ([${log.join(", ")}])`).toBe(true);
  });
}

/** 응답이 바로 온 경우의 시각표다. `t0` 직후·`+559`·`+560`·`+560+819` 에는 효과가 없고 `+560+820` 에 한 번씩 나간다. */
async function fastTimeline(run: Run, soft: SoftChecks, label: string): Promise<void> {
  expectNow(run, soft, `${label} t0 직후`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0, stage: "shake", sticks: 0 });
  await advanceTo(run.t0 + MIN_SHAKE - 1);
  expectNow(run, soft, `${label} t0+${MIN_SHAKE - 1}`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0, stage: "shake", sticks: 0 });
  await advanceTo(run.t0 + MIN_SHAKE);
  expectNow(run, soft, `${label} t0+${MIN_SHAKE}`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0, stage: "pull", sticks: 1 });
  await advanceTo(run.t0 + MIN_SHAKE + PULL_TOTAL - 1);
  expectNow(run, soft, `${label} t0+${MIN_SHAKE + PULL_TOTAL - 1}`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0, stage: "pull", sticks: 1 });
  await advanceTo(run.t0 + MIN_SHAKE + PULL_TOTAL);
  expectDone(run, soft, `${label} t0+${MIN_SHAKE + PULL_TOTAL}`);
}

describe("TC-epic-20261119-i2-015 효과는 결과 단계로 넘어갈 때 한 번", () => {
  it("TC-epic-20261119-i2-015 뽑기를 확정해 응답이 와도 막대가 머무는 동안은 소리·진동·남은 횟수 갱신이 없고 결과 단계로 넘어갈 때 한 번씩 나가며 이동보다 앞이다", async () => {
    // 머리: 이 TC 가 쓰는 독립 상수와 대역의 성질
    expect(MIN_SHAKE, "머리: MIN_SHAKE = 2 × 280").toBe(560);
    expect(PULL_TOTAL, "머리: PULL_TOTAL = 660 + 160").toBe(820);
    expect(SETTLE, "머리: SETTLE").toBe(5000);
    expect(Number.isInteger(HOLD_ADVANCE_MS) && HOLD_ADVANCE_MS > 0, "머리: HOLD_ADVANCE_MS 는 양의 정수").toBe(true);
    expect(Number.isInteger(SHAKE_TARGET_BASE) && SHAKE_TARGET_BASE >= 1, "머리: SHAKE_TARGET_BASE 는 1 이상의 정수").toBe(true);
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
          "(가)(라) 꾹 눌러서 뽑기, 응답이 바로 온다",
          async () => {
            const soft = softChecks();
            const run = await startRun("hold", false);
            await fastTimeline(run, soft, "(가)");
            // (라) 시계를 더 앞당겨도 결과 단계에서 낸 한 번씩에서 늘지 않는다.
            await advanceTo(run.t0 + MIN_SHAKE + PULL_TOTAL + SETTLE);
            expectNow(run, soft, `(라) t0+${MIN_SHAKE + PULL_TOTAL + SETTLE}`, { sounds: 1, vibrations: 1, remaining: 2, replaced: 1 });
            soft.done();
          },
        ],
        [
          "(나) 응답이 t0+1500 에 온다",
          async () => {
            const soft = softChecks();
            const run = await startRun("hold", true);
            const lateAt = 1500;
            // 흔들림은 응답이 올 때까지 이어지다 280ms 한 번이 끝나는 시각에 멈춘다: max(2, ceil(1500 / 280)) × 280 = 1680
            const shakeEnd = Math.max(2, Math.ceil(lateAt / 280)) * 280;
            expectNow(run, soft, "(나) t0 직후", { sounds: 0, vibrations: 0, remaining: 3, replaced: 0, stage: "shake", sticks: 0 });
            await advanceTo(run.t0 + lateAt);
            run.server.release();
            await flush();
            expectNow(run, soft, `(나) t0+${lateAt} 응답 직후`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0, stage: "shake", sticks: 0 });
            await advanceTo(run.t0 + shakeEnd - 1);
            expectNow(run, soft, `(나) t0+${shakeEnd - 1}`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0, stage: "shake", sticks: 0 });
            await advanceTo(run.t0 + shakeEnd);
            expectNow(run, soft, `(나) t0+${shakeEnd}`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0, stage: "pull", sticks: 1 });
            await advanceTo(run.t0 + shakeEnd + PULL_TOTAL - 1);
            expectNow(run, soft, `(나) t0+${shakeEnd + PULL_TOTAL - 1}`, { sounds: 0, vibrations: 0, remaining: 3, replaced: 0, stage: "pull", sticks: 1 });
            await advanceTo(run.t0 + shakeEnd + PULL_TOTAL);
            expectDone(run, soft, `(나) t0+${shakeEnd + PULL_TOTAL}`);
            soft.done();
          },
        ],
        [
          "(다) 센서 흔들기, 응답이 바로 온다",
          async () => {
            const soft = softChecks();
            const run = await startRun("shake", false);
            await fastTimeline(run, soft, "(다)");
            soft.done();
          },
        ],
      ],
      () => resetAll(),
    );
  });
});
