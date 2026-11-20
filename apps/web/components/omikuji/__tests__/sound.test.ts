// @vitest-environment node
import { describe, expect, it } from "vitest";

import { createFeedbackGate, createSoundPlayer, readSoundPreference, writeSoundPreference, type SoundCue, type SoundPlayer } from "../sound";

/** 낸 소리 이름을 차례로 적는 시험용 플레이어다. */
function recordingPlayer(): { player: SoundPlayer; cues: SoundCue[] } {
  const cues: SoundCue[] = [];
  return { player: { prepare() {}, unlock() {}, play: (cue) => cues.push(cue) }, cues };
}

/** 받은 진동 패턴을 차례로 적는 시험용 navigator 다. */
function recordingNav(): { nav: Navigator; calls: unknown[] } {
  const calls: unknown[] = [];
  const nav = {
    vibrate: (pattern: unknown) => {
      calls.push(pattern);
      return true;
    },
  };
  return { nav: nav as unknown as Navigator, calls };
}

function gateWith(on: boolean) {
  const { player, cues } = recordingPlayer();
  const { nav, calls } = recordingNav();
  const gate = createFeedbackGate({ enabled: () => on, player, nav });
  return { gate, cues, vibrations: calls };
}

describe("createFeedbackGate", () => {
  it("켜짐에서 마지막 흔드는 소리 뒤 399ms 에 게이지가 오르면 소리도 진동도 더 내지 않는다", () => {
    const { gate, cues, vibrations } = gateWith(true);
    gate.onGauge(10, 1000);
    gate.onGauge(20, 1399);
    expect(cues).toEqual(["shake"]);
    expect(vibrations).toEqual([30]);
  });

  it("켜짐에서 마지막 흔드는 소리 뒤 400ms 에 게이지가 오르면 흔드는 소리와 30ms 진동을 다시 낸다", () => {
    const { gate, cues, vibrations } = gateWith(true);
    gate.onGauge(10, 1000);
    gate.onGauge(20, 1400);
    expect(cues).toEqual(["shake", "shake"]);
    expect(vibrations).toEqual([30, 30]);
  });

  it("켜짐에서 게이지가 0 이나 100 이면 흔드는 소리를 내지 않고 99 면 낸다", () => {
    const { gate, cues } = gateWith(true);
    gate.onGauge(0, 0);
    gate.onGauge(100, 1000);
    expect(cues).toEqual([]);
    gate.onGauge(99, 2000);
    expect(cues).toEqual(["shake"]);
  });

  it("꺼짐이면 게이지가 오르고 발급을 받아도 소리와 진동을 내지 않는다", () => {
    const { gate, cues, vibrations } = gateWith(false);
    gate.onGauge(50, 1000);
    gate.onIssued();
    expect(cues).toEqual([]);
    expect(vibrations).toEqual([]);
  });

  it("켜짐에서 발급을 받으면 여는 소리와 60·40·60 진동을 낸다", () => {
    const { gate, cues, vibrations } = gateWith(true);
    gate.onIssued();
    expect(cues).toEqual(["open"]);
    expect(vibrations).toEqual([[60, 40, 60]]);
  });

  it("진동 함수가 없는 기기에서 발급을 받으면 던지지 않고 여는 소리를 낸다", () => {
    const { player, cues } = recordingPlayer();
    const gate = createFeedbackGate({ enabled: () => true, player, nav: {} as Navigator });
    expect(() => gate.onIssued()).not.toThrow();
    expect(cues).toEqual(["open"]);
  });
});

/** 키 하나만 담는 시험용 저장소다. `fail` 이면 모든 호출이 던진다. */
function memoryStorage(initial: string | null, fail = false): { storage: Storage; value: () => string | null } {
  let value = initial;
  const guard = () => {
    if (fail) throw new Error("저장소 접근 거부");
  };
  const storage = {
    getItem: () => {
      guard();
      return value;
    },
    setItem: (_key: string, next: string) => {
      guard();
      value = next;
    },
    removeItem: () => {
      guard();
      value = null;
    },
  };
  return { storage: storage as unknown as Storage, value: () => value };
}

describe("readSoundPreference · writeSoundPreference", () => {
  it("저장 값이 정확히 on 일 때만 켜짐으로 읽는다", () => {
    expect(readSoundPreference(memoryStorage("on").storage)).toBe(true);
    expect(readSoundPreference(memoryStorage("true").storage)).toBe(false);
  });

  it("저장소가 없거나 읽다가 던지면 꺼짐으로 읽는다", () => {
    expect(readSoundPreference(null)).toBe(false);
    expect(readSoundPreference(memoryStorage("on", true).storage)).toBe(false);
  });

  it("켜면 on 을 남기고 끄면 값을 지운다", () => {
    const { storage, value } = memoryStorage(null);
    writeSoundPreference(true, storage);
    expect(value()).toBe("on");
    writeSoundPreference(false, storage);
    expect(value()).toBeNull();
  });

  it("저장소가 쓰기를 거부해도 던지지 않는다", () => {
    expect(() => writeSoundPreference(true, memoryStorage(null, true).storage)).not.toThrow();
  });
});

interface FakeAudio {
  src: string;
  volume: number;
  preload: string;
  muted: boolean;
  currentTime: number;
  log: string[];
  play(): Promise<void>;
  pause(): void;
}

/** 오디오 요소 대신 재생·멈춤을 적는 객체를 만드는 시험용 `create` 다. `play` 가 낼 약속을 고를 수 있다. */
function fakeCreate(playResult: () => Promise<void> = () => Promise.resolve()): { create: (src: string) => HTMLAudioElement; elements: FakeAudio[] } {
  const elements: FakeAudio[] = [];
  const create = (src: string) => {
    const el: FakeAudio = {
      src,
      volume: 1,
      preload: "",
      muted: false,
      currentTime: 0,
      log: [],
      play() {
        el.log.push(el.muted ? "소리 없는 재생" : "재생");
        return playResult();
      },
      pause() {
        el.log.push("멈춤");
      },
    };
    elements.push(el);
    return el as unknown as HTMLAudioElement;
  };
  return { create, elements };
}

describe("createSoundPlayer", () => {
  it("만들기만 하면 오디오 요소를 하나도 만들지 않는다", () => {
    const { create, elements } = fakeCreate();
    createSoundPlayer({ create });
    expect(elements).toEqual([]);
  });

  it("prepare 하면 두 파일을 한 번씩 만들고 음량과 preload 를 정하며 두 번째부터는 더 만들지 않는다", () => {
    const { create, elements } = fakeCreate();
    const player = createSoundPlayer({ create });
    player.prepare();
    player.prepare();
    expect(elements.map((el) => [el.src, el.volume, el.preload, el.log])).toEqual([
      ["/omikuji/sound/shake.wav", 0.6, "auto", []],
      ["/omikuji/sound/open.wav", 0.6, "auto", []],
    ]);
  });

  it("prepare 전에 play 하면 아무것도 만들지 않고 던지지 않는다", () => {
    const { create, elements } = fakeCreate();
    const player = createSoundPlayer({ create });
    expect(() => player.play("open")).not.toThrow();
    expect(elements).toEqual([]);
  });

  it("unlock 하면 먼저 prepare 를 부르고 두 소리를 소리 없이 한 번씩 재생하고 멈춘 뒤 음소거를 푼다", () => {
    const { create, elements } = fakeCreate();
    createSoundPlayer({ create }).unlock();
    expect(elements.map((el) => [el.src, el.log, el.muted])).toEqual([
      ["/omikuji/sound/shake.wav", ["소리 없는 재생", "멈춤"], false],
      ["/omikuji/sound/open.wav", ["소리 없는 재생", "멈춤"], false],
    ]);
  });

  it("오디오를 만들다 던지면 삼키고 다음 prepare 에서 다시 시도한다", () => {
    const { create, elements } = fakeCreate();
    let fail = true;
    const player = createSoundPlayer({
      create: (src) => {
        if (fail) throw new Error("오디오 없음");
        return create(src);
      },
    });
    expect(() => player.prepare()).not.toThrow();
    fail = false;
    player.prepare();
    expect(elements).toHaveLength(2);
  });

  it("브라우저가 재생을 거부해도 고른 소리를 처음부터 재생하려 하고 거부는 처리되지 않은 채 남지 않는다", async () => {
    const { create, elements } = fakeCreate(() => Promise.reject(new Error("자동 재생 거부")));
    const player = createSoundPlayer({ create });
    player.prepare();
    const open = elements[1] as FakeAudio;
    open.currentTime = 0.5;
    player.play("open");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(open.currentTime).toBe(0);
    expect(open.log).toEqual(["재생"]);
    expect(elements[0]?.log).toEqual([]);
  });
});
