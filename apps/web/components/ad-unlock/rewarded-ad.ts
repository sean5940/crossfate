/**
 * 브라우저에서 GPT 보상형 광고를 띄우는 드라이버다 (ADR-0037 2.4·6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * `loadGpt` 가 스크립트를 달고 `gptRewardedAdDriver` 가 광고를 미리 준비한다(ADR-0061 2.1). GPT 이름 일부는 운영 점검 전까지 미확인이다.
 * 준비 이벤트를 쥐고 있다가 나중에 `makeRewardedVisible` 을 부르는 꼴은 jsdom 대역으로만 확인했다(ADR-0061 3절 Risks).
 */

import type { GptPrivacySettings } from "@/lib/ad-unlock/privacy";

export const GPT_SCRIPT_SRC = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";

export const AD_READY_TIMEOUT_MS = 8000;

export type RewardedAdUnavailable = { kind: "unavailable"; reason: "no_fill" | "unsupported" };

/** `show` 의 결과다. 준비한 광고가 만료됐으면 no_fill 이다. */
export type RewardedAdOutcome = { kind: "closed_after_grant" } | { kind: "closed_early" } | RewardedAdUnavailable;

/** 준비를 마친 광고다 (ADR-0061 6절). `show` 는 한 번만 부르고 던지지 않는다. `dispose` 는 슬롯을 지운다. */
export interface PreparedRewardedAd {
  kind: "prepared";
  show(): Promise<RewardedAdOutcome>;
  dispose(): void;
}

/**
 * `prepare` 는 던지지 않는다 (ADR-0061 6절). 광고 요청은 `prepare` 한 번에 하나다.
 * `privacy` 는 ADR-0062 6절 자리만 먼저 둔 것이다. GPT 드라이버는 아직 읽지 않고 늘 비맞춤형을 건다(TASK-1·TASK-2 몫).
 */
export interface RewardedAdDriver {
  prepare(input: { unitPath: string; customData: string; privacy?: GptPrivacySettings }): Promise<PreparedRewardedAd | RewardedAdUnavailable>;
}

/** 쓰는 GPT 표면만 적은 최소 타입이다. 실제 `googletag` 의 일부다. */
interface GptSlot {
  addService(service: GptPubAds): unknown;
  setConfig?(config: { rewardedServerSideVerificationOptions: { customData: string } }): void;
}

interface GptSlotEvent {
  slot: GptSlot;
  isEmpty?: boolean;
  makeRewardedVisible?(): boolean;
}

type GptListener = (event: GptSlotEvent) => void;

interface GptPubAds {
  setPrivacySettings(settings: { nonPersonalizedAds: boolean }): unknown;
  addEventListener(type: string, listener: GptListener): unknown;
  removeEventListener(type: string, listener: GptListener): unknown;
}

interface Googletag {
  apiReady?: boolean;
  cmd: { push(callback: () => void): unknown };
  enums: { OutOfPageFormat: { REWARDED: unknown } };
  defineOutOfPageSlot(unitPath: string, format: unknown): GptSlot | null;
  pubads(): GptPubAds;
  /** 시험 대역에는 없을 수 있어 선택으로 둔다. */
  enableServices?(): unknown;
  display(slot: GptSlot): unknown;
  destroySlots(slots: GptSlot[]): unknown;
}

interface GptWindow {
  googletag?: Googletag;
}

const UNSUPPORTED: RewardedAdUnavailable = { kind: "unavailable", reason: "unsupported" };
const NO_FILL: RewardedAdUnavailable = { kind: "unavailable", reason: "no_fill" };

/**
 * GPT 스크립트를 한 번만 달고 불러오면 true 를 낸다. 이미 달려 있으면 그 요소를 재사용한다.
 * `error` 가 나거나 `AD_READY_TIMEOUT_MS` 안에 오지 않으면 그 요소를 지우고 false 를 내서 다시 시도가 새로 불러오게 한다.
 * script 시한은 ADR 에 따로 없어 광고 준비 시한과 같은 값을 쓴다.
 */
export function loadGpt(doc: Document = document): Promise<boolean> {
  const win = doc.defaultView as (Window & GptWindow) | null;
  if (win?.googletag?.apiReady === true) return Promise.resolve(true);
  if (win !== null) win.googletag = win.googletag ?? ({ cmd: [] } as unknown as Googletag);

  const existing = doc.querySelector<HTMLScriptElement>(`script[src="${GPT_SCRIPT_SRC}"]`);
  const script = existing ?? doc.createElement("script");

  return new Promise<boolean>((resolve) => {
    const finish = (ok: boolean) => {
      clearTimeout(timer);
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
      if (!ok) script.remove();
      resolve(ok);
    };
    const onLoad = () => finish(true);
    const onError = () => finish(false);
    const timer = setTimeout(() => finish(false), AD_READY_TIMEOUT_MS);
    script.addEventListener("load", onLoad);
    script.addEventListener("error", onError);
    if (existing === null) {
      script.async = true;
      script.src = GPT_SCRIPT_SRC;
      doc.head.appendChild(script);
    }
  });
}

/**
 * 슬롯에 SSV `custom_data` 를 싣는다. 싣지 못하면 false 다.
 * GPT 에서 이 값을 싣는 API 이름은 확인하지 못했다(ADR 2.11 운영 점검이 닫는다). 후보는 `setConfig` 의
 * `rewardedServerSideVerificationOptions.customData` 다. 이름이 틀리면 이 함수만 고친다.
 */
function attachSsvCustomData(slot: GptSlot, customData: string): boolean {
  if (typeof slot.setConfig !== "function") return false;
  slot.setConfig({ rewardedServerSideVerificationOptions: { customData } });
  return true;
}

/**
 * 보상형 슬롯을 만들어 광고를 받아 둔다 (ADR-0061 2.1 3번).
 * `rewardedSlotReady` 가 오면 `makeRewardedVisible` 을 부르지 않고 그 이벤트를 쥔 채 준비된 광고를 낸다.
 * 빈 응답이나 `AD_READY_TIMEOUT_MS` 안에 준비가 없으면 no_fill, 슬롯을 만들 수 없으면 unsupported 다.
 */
function prepareRewardedSlot(googletag: Googletag, unitPath: string, customData: string): Promise<PreparedRewardedAd | RewardedAdUnavailable> {
  return new Promise<PreparedRewardedAd | RewardedAdUnavailable>((resolve) => {
    let slot: GptSlot | null = null;
    let pubads: GptPubAds | null = null;
    let readyEvent: GptSlotEvent | null = null;
    let granted = false;
    let settled = false;
    let disposed = false;
    let showCalled = false;
    let resolveShow: ((outcome: RewardedAdOutcome) => void) | null = null;

    const onRenderEnded: GptListener = (event) => {
      if (event.slot !== slot || event.isEmpty !== true) return;
      if (!settled) settle(NO_FILL);
      else endShow(NO_FILL);
    };
    const onReady: GptListener = (event) => {
      if (event.slot !== slot || settled) return;
      readyEvent = event;
      settle(prepared);
    };
    const onGranted: GptListener = (event) => {
      if (event.slot === slot) granted = true;
    };
    const onClosed: GptListener = (event) => {
      if (event.slot === slot) endShow({ kind: granted ? "closed_after_grant" : "closed_early" });
    };
    const listeners: Array<[string, GptListener]> = [
      ["slotRenderEnded", onRenderEnded],
      ["rewardedSlotReady", onReady],
      ["rewardedSlotGranted", onGranted],
      ["rewardedSlotClosed", onClosed],
    ];

    /** 리스너와 슬롯을 걷는다. 여러 번 불러도 한 번만 걷는다. */
    function cleanup(): void {
      if (disposed) return;
      disposed = true;
      clearTimeout(timer);
      for (const [type, listener] of listeners) pubads?.removeEventListener(type, listener);
      if (slot !== null) googletag.destroySlots([slot]);
    }

    /** 준비 결과는 한 번만 낸다. 못 냈으면 바로 걷는다. */
    function settle(result: PreparedRewardedAd | RewardedAdUnavailable): void {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (result.kind === "unavailable") cleanup();
      resolve(result);
    }

    /** 띄운 광고의 결과는 한 번만 낸다. 낼 때 슬롯을 걷는다. */
    function endShow(outcome: RewardedAdOutcome): void {
      const done = resolveShow;
      if (done === null) return;
      resolveShow = null;
      cleanup();
      done(outcome);
    }

    const prepared: PreparedRewardedAd = {
      kind: "prepared",
      show() {
        if (showCalled || disposed || readyEvent === null) return Promise.resolve(NO_FILL);
        showCalled = true;
        const event = readyEvent;
        return new Promise<RewardedAdOutcome>((resolveOutcome) => {
          resolveShow = resolveOutcome;
          try {
            // 오래 머물러 만료된 광고는 띄우지 못한다. 그때는 빈 재고로 끝낸다.
            const visible = event.makeRewardedVisible?.();
            if (visible === false || event.makeRewardedVisible === undefined) endShow(NO_FILL);
          } catch {
            endShow(NO_FILL);
          }
        });
      },
      dispose() {
        endShow(NO_FILL);
        cleanup();
      },
    };

    // 시한은 명령 줄에 넣기 전에 건다. 스크립트가 불러와졌어도 GPT 가 줄을 비우지 못하면 콜백이 영영 안 돈다.
    const timer = setTimeout(() => settle(NO_FILL), AD_READY_TIMEOUT_MS);

    googletag.cmd.push(() => {
      if (settled) return;
      try {
        slot = googletag.defineOutOfPageSlot(unitPath, googletag.enums.OutOfPageFormat.REWARDED);
        if (slot === null) return settle(UNSUPPORTED);
        pubads = googletag.pubads();
        slot.addService(pubads);
        pubads.setPrivacySettings({ nonPersonalizedAds: true });
        if (!attachSsvCustomData(slot, customData)) return settle(UNSUPPORTED);
        for (const [type, listener] of listeners) pubads.addEventListener(type, listener);
        // 보상형 예제 순서대로 서비스를 켠 뒤 광고를 요청한다. 이미 켰으면 GPT 가 다시 켜지 않는다.
        googletag.enableServices?.();
        googletag.display(slot);
      } catch {
        settle(UNSUPPORTED);
      }
    });
  });
}

/** 비맞춤형 GPT 보상형 광고다. 패널이 마운트 때 `prepare` 하고 언마운트 때 `dispose` 로 슬롯을 지운다. */
export const gptRewardedAdDriver: RewardedAdDriver = {
  async prepare({ unitPath, customData }) {
    try {
      if (!(await loadGpt())) return UNSUPPORTED;
      const googletag = (window as unknown as GptWindow).googletag;
      if (googletag === undefined) return UNSUPPORTED;
      return await prepareRewardedSlot(googletag, unitPath, customData);
    } catch {
      return UNSUPPORTED;
    }
  },
};
