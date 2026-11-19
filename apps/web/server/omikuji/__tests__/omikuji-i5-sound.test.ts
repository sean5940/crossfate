/**
 * 소리 풀기(`unlock`)가 소리 없이 요소마다 한 번만 도는지 본다 (ADR-0046 2.4).
 * 가짜 오디오 요소로 재생 기록을 남겨 브라우저 없이 본다.
 */
import { describe, expect, it } from "vitest";

import { createSoundPlayer } from "../../../components/omikuji/sound";

interface FakeAudio {
  src: string;
  muted: boolean;
  volume: number;
  preload: string;
  currentTime: number;
  plays: Array<{ muted: boolean }>;
  pauses: number;
  rejectNext: boolean;
  play(): Promise<void>;
  pause(): void;
}

function fakeAudioFactory() {
  const made: FakeAudio[] = [];
  const create = (src: string): HTMLAudioElement => {
    const el: FakeAudio = {
      src,
      muted: false,
      volume: 1,
      preload: "",
      currentTime: 0,
      plays: [],
      pauses: 0,
      rejectNext: false,
      play() {
        el.plays.push({ muted: el.muted });
        if (el.rejectNext) {
          el.rejectNext = false;
          return Promise.reject(Object.assign(new Error("not allowed"), { name: "NotAllowedError" }));
        }
        return Promise.resolve();
      },
      pause() {
        el.pauses += 1;
      },
    };
    made.push(el);
    return el as unknown as HTMLAudioElement;
  };
  return { create, made };
}

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

describe("omikuji sound unlock is silent and runs once", () => {
  it("(가) 풀기는 음소거로만 재생하고 끝나면 음소거를 되돌린다", () => {
    const { create, made } = fakeAudioFactory();
    const player = createSoundPlayer({ create });
    player.unlock();
    expect(made).toHaveLength(2);
    for (const el of made) {
      expect(el.plays).toEqual([{ muted: true }]);
      expect(el.muted).toBe(false);
      expect(el.pauses).toBe(1);
    }
  });

  it("(나) 풀린 뒤 두 번째 풀기는 재생도 pause 도 하지 않는다", async () => {
    const { create, made } = fakeAudioFactory();
    const player = createSoundPlayer({ create });
    player.unlock();
    await tick();
    player.unlock();
    for (const el of made) {
      expect(el.plays).toHaveLength(1);
      expect(el.pauses).toBe(1);
    }
  });

  it("(다) 거부된 요소는 다음 호출에서 다시 시도하고 풀린 요소는 건너뛴다", async () => {
    const { create, made } = fakeAudioFactory();
    const player = createSoundPlayer({ create });
    player.prepare();
    const [shake, open] = made as [FakeAudio, FakeAudio];
    shake.rejectNext = true;
    player.unlock();
    await tick();
    player.unlock();
    expect(shake.plays).toHaveLength(2);
    expect(open.plays).toHaveLength(1);
    await tick();
    player.unlock();
    expect(shake.plays).toHaveLength(2);
  });
});
