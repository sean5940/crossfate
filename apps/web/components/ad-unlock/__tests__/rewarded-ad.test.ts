// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  GPT_SCRIPT_SRC,
  gptRewardedAdDriver,
  loadGpt,
  type PreparedRewardedAd,
  type RewardedAdOutcome,
  type RewardedAdUnavailable,
} from "../rewarded-ad";

const SCRIPT_SELECTOR = `script[src="${GPT_SCRIPT_SRC}"]`;
const UNIT_PATH = "/1234567/crossfate_test_rewarded";
const REWARDED_FORMAT = { name: "REWARDED" };

type Listener = (event: Record<string, unknown>) => void;

/** 가짜 `googletag` 한 벌이다. `emit` 으로 GPT 이벤트를 흉내 내고 슬롯·리스너 상태를 들여다본다. */
function createFakeGoogletag(
  options: { slotNull?: boolean; withSetConfig?: boolean; defineThrows?: boolean; cmdStuck?: boolean } = {},
) {
  const { slotNull = false, withSetConfig = true, defineThrows = false, cmdStuck = false } = options;
  const calls: string[] = [];
  const listeners = new Map<string, Set<Listener>>();
  const slot: Record<string, unknown> = { addService: vi.fn() };
  if (withSetConfig) slot.setConfig = vi.fn();
  const pubads = {
    setPrivacySettings: vi.fn(),
    addEventListener: (type: string, listener: Listener) => {
      listeners.set(type, (listeners.get(type) ?? new Set()).add(listener));
    },
    removeEventListener: (type: string, listener: Listener) => {
      listeners.get(type)?.delete(listener);
    },
  };
  const googletag = {
    apiReady: true,
    // cmdStuck 이면 스크립트는 불러왔어도 GPT 가 명령 줄을 비우지 못한 상태다.
    cmd: { push: (callback: () => void) => (cmdStuck ? undefined : callback()) },
    enums: { OutOfPageFormat: { REWARDED: REWARDED_FORMAT } },
    defineOutOfPageSlot: vi.fn(() => {
      if (defineThrows) throw new Error("GPT 오류");
      return slotNull ? null : slot;
    }),
    pubads: () => pubads,
    enableServices: vi.fn(() => {
      calls.push("enableServices");
    }),
    display: vi.fn(() => {
      calls.push("display");
    }),
    destroySlots: vi.fn(),
  };
  return {
    googletag,
    calls,
    slot,
    pubads,
    emit: (type: string, event: Record<string, unknown> = {}) => {
      for (const listener of [...(listeners.get(type) ?? [])]) listener({ slot, ...event });
    },
    listenerCount: () => [...listeners.values()].reduce((sum, set) => sum + set.size, 0),
  };
}

type FakeGoogletag = ReturnType<typeof createFakeGoogletag>;

function installGoogletag(fake: FakeGoogletag): void {
  Object.assign(window, { googletag: fake.googletag });
}

/** 마이크로태스크를 비워 `await` 뒤에 이어지는 코드까지 돌게 한다. */
async function settle(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
}

type PrepareResult = PreparedRewardedAd | RewardedAdUnavailable;

/** `prepare` 를 부르고 슬롯 정의·리스너 등록이 끝날 때까지 기다린다. 준비 결과는 `result()` 로 읽는다. */
async function beginPrepare(fake: FakeGoogletag) {
  installGoogletag(fake);
  let result: PrepareResult | undefined;
  void gptRewardedAdDriver.prepare({ unitPath: UNIT_PATH, customData: "req-1" }).then((value) => {
    result = value;
  });
  await settle();
  return { result: () => result };
}

/** 준비 신호까지 보내 준비된 광고를 받는다. 준비 이벤트의 `makeRewardedVisible` 대역도 함께 돌려준다. */
async function preparedAd(fake: FakeGoogletag, visible: boolean = true) {
  const started = await beginPrepare(fake);
  const makeRewardedVisible = vi.fn(() => visible);
  fake.emit("rewardedSlotReady", { makeRewardedVisible });
  await settle();
  const prepared = started.result();
  if (prepared?.kind !== "prepared") throw new Error(`준비된 광고가 아니다: ${JSON.stringify(prepared)}`);
  return { prepared, makeRewardedVisible };
}

/** 준비된 광고를 띄운다. 결과는 `outcome()` 으로 읽는다. */
async function beginShow(prepared: PreparedRewardedAd) {
  let result: RewardedAdOutcome | undefined;
  void prepared.show().then((value) => {
    result = value;
  });
  await settle();
  return { outcome: () => result };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
});

afterEach(() => {
  vi.useRealTimers();
  delete (window as unknown as { googletag?: unknown }).googletag;
  for (const script of document.querySelectorAll(SCRIPT_SELECTOR)) script.remove();
});

describe("GPT 스크립트 불러오기", () => {
  it("스크립트를 달고 load 가 오면 true 를 낸다", async () => {
    const loading = loadGpt();

    const scripts = document.querySelectorAll(SCRIPT_SELECTOR);
    expect(scripts).toHaveLength(1);
    scripts[0]?.dispatchEvent(new Event("load"));

    expect(await loading).toBe(true);
  });

  it("불러오는 도중 다시 불러도 스크립트는 하나이고 둘 다 같은 load 로 true 를 낸다", async () => {
    const first = loadGpt();
    const second = loadGpt();

    const scripts = document.querySelectorAll(SCRIPT_SELECTOR);
    expect(scripts).toHaveLength(1);
    scripts[0]?.dispatchEvent(new Event("load"));

    expect(await Promise.all([first, second])).toEqual([true, true]);
  });

  it("error 가 오면 false 를 내고 스크립트를 지워서 다시 부르면 새 스크립트를 단다", async () => {
    const failing = loadGpt();
    document.querySelector(SCRIPT_SELECTOR)?.dispatchEvent(new Event("error"));

    expect(await failing).toBe(false);
    expect(document.querySelectorAll(SCRIPT_SELECTOR)).toHaveLength(0);

    void loadGpt();
    expect(document.querySelectorAll(SCRIPT_SELECTOR)).toHaveLength(1);
  });

  it("아무 신호가 없으면 8000ms 에 false 를 내고 스크립트를 지운다", async () => {
    let result: boolean | undefined;
    void loadGpt().then((value) => {
      result = value;
    });

    await vi.advanceTimersByTimeAsync(7999);
    expect(result).toBeUndefined();
    expect(document.querySelectorAll(SCRIPT_SELECTOR)).toHaveLength(1);

    await vi.advanceTimersByTimeAsync(1);
    expect(result).toBe(false);
    expect(document.querySelectorAll(SCRIPT_SELECTOR)).toHaveLength(0);
  });
});

describe("GPT 보상형 광고 미리 준비", () => {
  it("슬롯을 보상형 형식으로 만들고 비맞춤형 설정과 요청 ID 를 싣고 나서 광고를 요청한다", async () => {
    const fake = createFakeGoogletag();

    await beginPrepare(fake);

    expect(fake.googletag.defineOutOfPageSlot).toHaveBeenCalledWith(UNIT_PATH, REWARDED_FORMAT);
    expect(fake.slot.addService).toHaveBeenCalledWith(fake.pubads);
    expect(fake.pubads.setPrivacySettings).toHaveBeenCalledWith({ nonPersonalizedAds: true });
    expect(fake.slot.setConfig).toHaveBeenCalledWith({ rewardedServerSideVerificationOptions: { customData: "req-1" } });
    expect(fake.googletag.display).toHaveBeenCalledWith(fake.slot);
    expect(fake.calls).toEqual(["enableServices", "display"]);
  });

  it("준비 신호가 오면 광고를 띄우지 않고 준비된 광고를 낸다", async () => {
    const { prepared, makeRewardedVisible } = await preparedAd(createFakeGoogletag());

    expect(prepared.kind).toBe("prepared");
    expect(makeRewardedVisible).not.toHaveBeenCalled();
  });

  it("준비된 광고를 show 하면 그때 쥐고 있던 makeRewardedVisible 을 부른다", async () => {
    const { prepared, makeRewardedVisible } = await preparedAd(createFakeGoogletag());

    await beginShow(prepared);

    expect(makeRewardedVisible).toHaveBeenCalledTimes(1);
  });

  it("보상이 표시된 뒤 닫으면 closed_after_grant 를 내고 슬롯을 지운다", async () => {
    const fake = createFakeGoogletag();
    const { prepared } = await preparedAd(fake);
    const shown = await beginShow(prepared);

    fake.emit("rewardedSlotGranted");
    expect(shown.outcome()).toBeUndefined();
    fake.emit("rewardedSlotClosed");
    await settle();

    expect(shown.outcome()).toEqual({ kind: "closed_after_grant" });
    expect(fake.googletag.destroySlots).toHaveBeenCalledWith([fake.slot]);
    expect(fake.listenerCount()).toBe(0);
  });

  it("보상이 표시되기 전에 닫으면 closed_early 를 낸다", async () => {
    const fake = createFakeGoogletag();
    const { prepared } = await preparedAd(fake);
    const shown = await beginShow(prepared);

    fake.emit("rewardedSlotClosed");
    await settle();

    expect(shown.outcome()).toEqual({ kind: "closed_early" });
  });

  it("준비된 광고가 만료돼 띄우지 못하면 show 가 no_fill 을 낸다", async () => {
    const fake = createFakeGoogletag();
    const { prepared } = await preparedAd(fake, false);

    const shown = await beginShow(prepared);

    expect(shown.outcome()).toEqual({ kind: "unavailable", reason: "no_fill" });
    expect(fake.googletag.destroySlots).toHaveBeenCalledWith([fake.slot]);
  });

  it("show 를 두 번 부르면 두 번째는 띄우지 않고 no_fill 이다", async () => {
    const { prepared, makeRewardedVisible } = await preparedAd(createFakeGoogletag());
    await beginShow(prepared);

    const second = await beginShow(prepared);

    expect(second.outcome()).toEqual({ kind: "unavailable", reason: "no_fill" });
    expect(makeRewardedVisible).toHaveBeenCalledTimes(1);
  });

  it("dispose 하면 리스너와 슬롯을 걷고 그 뒤 show 는 no_fill 이다", async () => {
    const fake = createFakeGoogletag();
    const { prepared, makeRewardedVisible } = await preparedAd(fake);

    prepared.dispose();
    const shown = await beginShow(prepared);

    expect(fake.listenerCount()).toBe(0);
    expect(fake.googletag.destroySlots).toHaveBeenCalledWith([fake.slot]);
    expect(shown.outcome()).toEqual({ kind: "unavailable", reason: "no_fill" });
    expect(makeRewardedVisible).not.toHaveBeenCalled();
  });

  it("보상형 슬롯을 만들 수 없으면 unsupported 를 낸다", async () => {
    const started = await beginPrepare(createFakeGoogletag({ slotNull: true }));

    expect(started.result()).toEqual({ kind: "unavailable", reason: "unsupported" });
  });

  it("요청 ID 를 실을 수 없으면 광고를 요청하지 않고 슬롯을 지운 뒤 unsupported 를 낸다", async () => {
    const fake = createFakeGoogletag({ withSetConfig: false });
    const started = await beginPrepare(fake);

    expect(started.result()).toEqual({ kind: "unavailable", reason: "unsupported" });
    expect(fake.googletag.display).not.toHaveBeenCalled();
    expect(fake.googletag.destroySlots).toHaveBeenCalledWith([fake.slot]);
  });

  it("GPT 가 예외를 던져도 prepare 는 던지지 않고 unsupported 를 낸다", async () => {
    const started = await beginPrepare(createFakeGoogletag({ defineThrows: true }));

    expect(started.result()).toEqual({ kind: "unavailable", reason: "unsupported" });
  });

  it("광고가 비어 있다는 렌더 결과가 오면 no_fill 을 내고 슬롯과 리스너를 걷는다", async () => {
    const fake = createFakeGoogletag();
    const started = await beginPrepare(fake);

    fake.emit("slotRenderEnded", { isEmpty: true });
    await settle();

    expect(started.result()).toEqual({ kind: "unavailable", reason: "no_fill" });
    expect(fake.googletag.destroySlots).toHaveBeenCalledWith([fake.slot]);
    expect(fake.listenerCount()).toBe(0);
  });

  it("준비 신호가 8000ms 안에 오지 않으면 그 시각에 no_fill 을 낸다", async () => {
    const started = await beginPrepare(createFakeGoogletag());

    await vi.advanceTimersByTimeAsync(7999);
    expect(started.result()).toBeUndefined();

    await vi.advanceTimersByTimeAsync(1);
    expect(started.result()).toEqual({ kind: "unavailable", reason: "no_fill" });
  });

  it("GPT 가 명령 줄을 끝내 비우지 않아도 8000ms 에 no_fill 을 내고 슬롯을 만들지 않는다", async () => {
    const fake = createFakeGoogletag({ cmdStuck: true });
    const started = await beginPrepare(fake);

    await vi.advanceTimersByTimeAsync(7999);
    expect(started.result()).toBeUndefined();

    await vi.advanceTimersByTimeAsync(1);
    expect(started.result()).toEqual({ kind: "unavailable", reason: "no_fill" });
    expect(fake.googletag.defineOutOfPageSlot).not.toHaveBeenCalled();
  });

  it("준비된 뒤에는 시한 타이머가 없어서 오래 보는 동안 결과가 나지 않는다", async () => {
    const fake = createFakeGoogletag();
    const { prepared } = await preparedAd(fake);
    const shown = await beginShow(prepared);

    await vi.advanceTimersByTimeAsync(60_000);

    expect(shown.outcome()).toBeUndefined();
  });

  it("다른 슬롯의 이벤트는 무시한다", async () => {
    const fake = createFakeGoogletag();
    const started = await beginPrepare(fake);

    fake.emit("rewardedSlotReady", { slot: { other: true }, makeRewardedVisible: vi.fn() });
    fake.emit("slotRenderEnded", { slot: { other: true }, isEmpty: true });
    await settle();

    expect(started.result()).toBeUndefined();
  });

  it("스크립트를 받지 못하면 unsupported 를 낸다", async () => {
    let result: PrepareResult | undefined;
    void gptRewardedAdDriver.prepare({ unitPath: UNIT_PATH, customData: "req-1" }).then((value) => {
      result = value;
    });
    await settle();

    document.querySelector(SCRIPT_SELECTOR)?.dispatchEvent(new Event("error"));
    await settle();

    expect(result).toEqual({ kind: "unavailable", reason: "unsupported" });
  });
});
