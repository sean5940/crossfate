/**
 * 뽑기 패널 시험(TC-006·007)이 함께 쓰는 소리·진동·이동 대역 묶음이다. jsdom 시험에서만 부른다.
 * 앞 증분 TC-015·016·017 이 파일마다 베껴 쓰던 대역을 그대로 한곳에 모았다.
 *
 * - `installEffects(onReplace?)`: 소리·진동·이동 대역을 놓는다. 소리는 `stubAudio()` 위에 `play` 를 한 겹 감싸 「들리는 재생」(`muted` 가 참이 아니고
 *   `volume` 이 0 이 아닌 재생)만 `sounds` 에 모으고 `callLog` 에 `'sound'` 를 쌓는다. 진동은 `stubVibrate()` 위에 한 겹 감싸 `'vibrate'` 를 쌓는다.
 *   이동은 `installNavigation(log)` 기록에서 `router.replace` 를 받아 `'replace'` 를 쌓고 바로 `onReplace` 를 부른다(이동이 불리는 그 순간의 값을 적으려는 것이다).
 * - `markAtIssue(fx)`: 첫 발급 요청이 나간 순간 세 목록 길이를 `fx.base` 에 적는다. 소리·진동 수는 그 순간(`t0`)부터 센다.
 * - `resetEffects()`: 놓은 소리·진동 대역을 걷고 `resetWidgetWorld()` 를 부른다.
 * - `remainingOf(root)`·`peekRemaining()`: 남은 횟수 줄의 숫자다. 앞의 것은 꼴이 맞지 않으면 단언 실패로 멈추고 뒤의 것은 `null` 을 낸다.
 * - `freshMarked()`: 발급 표시(`sessionStorage` 의 `omikuji:fresh`)가 있는가. 값의 꼴은 보지 않는다.
 * - `checkEffectDoubles()`: 위 대역들이 계획대로 센다는 머리 단언이다.
 */

import { expect } from "vitest";

import { stubAudio } from "@/test-support/omikuji";
import { stubVibrate } from "../../epic-20261119-i2/support/vibrate";

import { allByKey, resetWidgetWorld, textOf } from "../../epic-20261119/support/kit";
import { replaceProperty, trackRestore } from "../../omikuji-draw/support/browser-doubles";
import { createEventLog, installNavigation } from "../../omikuji-draw-i5/support/navigation";

/** 남은 횟수 줄에서 숫자를 읽는 꼴이다(앞 증분 테스트 계획 1절 「남은 횟수 읽기」). */
export const REMAINING_RE = /오늘 남은 뽑기\s*([0-9]+)번/;

/** 레지스트리 값(ux/keys.md 2절)을 글자째 둔다. */
const E_REMAINING = "ux.epic_20261119_i2.01.remaining";

/** 발급 표시가 저장되는 `sessionStorage` 키다(ADR-0035 `FRESH_DRAW_KEY`). */
export const FRESH_KEY = "omikuji:fresh";

export interface Effects {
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

/** 경우마다 놓은 소리·진동 대역의 되돌리기다. */
const restores: Array<() => void> = [];

/** 놓은 소리·진동 대역을 걷고 앞 증분 시험 세계를 걷는다. */
export function resetEffects(): void {
  for (const restore of restores.splice(0).reverse()) restore();
  resetWidgetWorld();
}

/** `t0` 부터 쌓인 들리는 재생 수(원문의 `audio.plays`)·진동 수·호출 차례다. */
export function sinceT0(fx: Effects): { sounds: number; vibrations: number; callLog: string[] } {
  return {
    sounds: fx.sounds.length - fx.base.sounds,
    vibrations: fx.vibrations.length - fx.base.vibrations,
    callLog: fx.callLog.slice(fx.base.callLog),
  };
}

/** 첫 발급 `fetch` 가 불린 순간 세 목록 길이를 `base` 에 적는다. 가짜 서버·`captureT0` 를 놓은 뒤에 놓는다. 걷기는 `resetWidgetWorld()` 가 한다. */
export function markAtIssue(fx: Effects): void {
  const host = globalThis as unknown as { fetch: typeof fetch };
  const inner = host.fetch;
  let marked = false;
  trackRestore(
    replaceProperty(host, "fetch", (...args: Parameters<typeof fetch>) => {
      const [input, init] = args;
      const isRequest = typeof Request !== "undefined" && input instanceof Request;
      const url = isRequest ? input.url : String(input);
      const method = (init?.method ?? (isRequest ? input.method : "GET")).toUpperCase();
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
export function installEffects(onReplace?: () => void): Effects {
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
    if (kind === "router.replace") {
      callLog.push("replace");
      onReplace?.();
    }
    add(kind, detail);
  };
  installNavigation(log);

  return { callLog, sounds, plays: audio.plays, vibrations: vibration.calls, base: { sounds: 0, vibrations: 0, callLog: 0 } };
}

/** 남은 횟수 줄의 숫자다. 줄이 없거나 꼴이 맞지 않으면 단언 실패로 멈춘다. */
export function remainingOf(root: ParentNode): number {
  const found = allByKey(root, E_REMAINING);
  expect(found, `남은 횟수 줄 (${E_REMAINING}) 개수`).toHaveLength(1);
  const text = textOf(found[0] as Element);
  const match = REMAINING_RE.exec(text);
  expect(match, `남은 횟수 줄 글(${text})이 「오늘 남은 뽑기 N번」 꼴인가`).not.toBeNull();
  return Number(match?.[1]);
}

/** 단언 없이 읽은 남은 횟수 숫자다. 줄이 없거나 꼴이 맞지 않으면 null 이다. 이동이 불리는 순간처럼 단언을 던질 수 없는 자리에서 쓴다. */
export function peekRemaining(): number | null {
  const el = allByKey(document.body, E_REMAINING)[0];
  if (el === undefined) return null;
  const match = REMAINING_RE.exec(textOf(el));
  return match === null ? null : Number(match[1]);
}

/** 발급 표시가 있는가. 값의 꼴은 보지 않고 비어 있지 않은 글이면 있음이다. */
export function freshMarked(): boolean {
  const value = window.sessionStorage.getItem(FRESH_KEY);
  return value !== null && value !== "";
}

/** 머리 단언: 대역이 계획대로 센다. 소리 없는 재생은 세지 않고 진동·이동이 `callLog` 에 쌓인다. 끝나면 대역을 걷는다. */
export async function checkEffectDoubles(): Promise<void> {
  expect(REMAINING_RE.exec("오늘 남은 뽑기 3번")?.[1], "머리: 남은 횟수 꼴").toBe("3");
  expect(REMAINING_RE.exec("오늘 남은 뽑기 0번")?.[1], "머리: 남은 횟수 0 꼴").toBe("0");
  expect(FRESH_KEY, "머리: 발급 표시 키").toBe("omikuji:fresh");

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

  expect(freshMarked(), "머리: 비운 sessionStorage 에는 발급 표시가 없다").toBe(false);
  window.sessionStorage.setItem(FRESH_KEY, "x");
  expect(freshMarked(), "머리: 값이 있으면 발급 표시가 있다").toBe(true);
  resetEffects();
}
