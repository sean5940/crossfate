// @vitest-environment jsdom
/** 소리 장치가 멈췄다 깨어나는 때에 종소리가 어떻게 나는지 본다. */
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { createBellSound, type BellSound } from "../sound";

vi.mock("../sound-synth", () => ({
  renderBellSteps: function* () {
    return new Float32Array(4);
  },
}));

/** 소리 장치의 겉모습이다. `wake` 를 부를 때까지 `resume` 은 끝나지 않는다. */
const device = { state: "suspended", started: 0, resumed: 0, wake: () => {} };
const param = () => ({ value: 0, setTargetAtTime() {} });

class FakeAudio {
  currentTime = 0;
  destination = {};
  get state() {
    return device.state;
  }
  resume() {
    device.resumed += 1;
    return new Promise<void>((done) => {
      const before = device.wake;
      device.wake = () => {
        before();
        device.state = "running";
        done();
      };
    });
  }
  node() {
    const node = { connect: (next: unknown) => next, disconnect() {}, start: () => (device.started += 1), stop() {} };
    return { ...node, gain: param(), frequency: param(), Q: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() };
  }
  createGain = this.node;
  createDynamicsCompressor = this.node;
  createBiquadFilter = this.node;
  createBufferSource = this.node;
  createBuffer = () => ({ getChannelData: () => new Float32Array(4) });
  close = async () => {};
}

let sound: BellSound;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("AudioContext", FakeAudio);
  Object.assign(device, { state: "suspended", started: 0, resumed: 0, wake: () => {} });
  sound = createBellSound(true);
});

afterEach(() => {
  sound.close();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("처음 누른 뒤 장치가 곧 깨어나면 그 타종 소리가 난다", async () => {
  sound.unlock();
  sound.strike(1);
  expect(device.started).toBe(0);
  await vi.advanceTimersByTimeAsync(100);
  device.wake();
  await vi.advanceTimersByTimeAsync(0);
  expect(device.started).toBe(1);
  sound.strike(1);
  expect(device.started).toBe(2);
});

it("장치가 멈춘 동안 친 소리는 쌓이지 않는다", async () => {
  sound.unlock();
  for (let i = 0; i < 5; i += 1) {
    sound.strike(1);
    await vi.advanceTimersByTimeAsync(2_000);
  }
  device.wake();
  await vi.advanceTimersByTimeAsync(0);
  expect(device.started).toBe(0);
  sound.strike(1);
  expect(device.started).toBe(1);
});

it("화면이 돌아오면 멈춘 장치를 한 번 깨운다", () => {
  const back = () => document.dispatchEvent(new Event("visibilitychange"));
  back();
  expect(device.resumed).toBe(0);
  sound.unlock();
  back();
  expect(device.resumed).toBe(2);
  device.wake();
  back();
  expect(device.resumed).toBe(2);
});
