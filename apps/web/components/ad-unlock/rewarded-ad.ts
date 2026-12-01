/**
 * 브라우저에서 GPT 보상형 광고를 띄우는 드라이버다 (ADR-0037 2.4·6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * `loadGpt` 가 스크립트를 달고 `gptRewardedAdDriver` 가 광고를 띄운다. GPT 이름 일부는 운영 점검 전까지 미확인이다.
 */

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
 * `prepare` 는 던지지 않는다 (ADR-0061 6절).
 * 옛 `show(input)` 는 TASK-1 이 패널을 `prepare` 로 옮길 때까지 남긴 선택 칸이다. 지금 패널은 이것만 부른다.
 */
export interface RewardedAdDriver {
  prepare(input: { unitPath: string; customData: string }): Promise<PreparedRewardedAd | RewardedAdUnavailable>;
  show?(input: { unitPath: string; customData: string }): Promise<RewardedAdOutcome>;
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

function showRewardedSlot(googletag: Googletag, unitPath: string, customData: string): Promise<RewardedAdOutcome> {
  return new Promise<RewardedAdOutcome>((resolve) => {
    let slot: GptSlot | null = null;
    let pubads: GptPubAds | null = null;
    let granted = false;
    let done = false;

    const onRenderEnded: GptListener = (event) => {
      if (event.slot === slot && event.isEmpty === true) finish(NO_FILL);
    };
    const onReady: GptListener = (event) => {
      if (event.slot !== slot) return;
      clearTimeout(timer);
      event.makeRewardedVisible?.();
    };
    const onGranted: GptListener = (event) => {
      if (event.slot === slot) granted = true;
    };
    const onClosed: GptListener = (event) => {
      if (event.slot === slot) finish({ kind: granted ? "closed_after_grant" : "closed_early" });
    };
    const listeners: Array<[string, GptListener]> = [
      ["slotRenderEnded", onRenderEnded],
      ["rewardedSlotReady", onReady],
      ["rewardedSlotGranted", onGranted],
      ["rewardedSlotClosed", onClosed],
    ];

    // 결과는 한 번만 낸다. 낼 때 시한 타이머와 리스너를 모두 걷고 슬롯을 지운다.
    function finish(outcome: RewardedAdOutcome): void {
      if (done) return;
      done = true;
      clearTimeout(timer);
      for (const [type, listener] of listeners) pubads?.removeEventListener(type, listener);
      if (slot !== null) googletag.destroySlots([slot]);
      resolve(outcome);
    }

    // 시한은 명령 줄에 넣기 전에 건다. 스크립트가 불러와졌어도 GPT 가 줄을 비우지 못하면 콜백이 영영 안 돈다.
    const timer = setTimeout(() => finish(NO_FILL), AD_READY_TIMEOUT_MS);

    googletag.cmd.push(() => {
      if (done) return;
      try {
        slot = googletag.defineOutOfPageSlot(unitPath, googletag.enums.OutOfPageFormat.REWARDED);
        if (slot === null) return finish(UNSUPPORTED);
        pubads = googletag.pubads();
        slot.addService(pubads);
        pubads.setPrivacySettings({ nonPersonalizedAds: true });
        if (!attachSsvCustomData(slot, customData)) return finish(UNSUPPORTED);
        for (const [type, listener] of listeners) pubads.addEventListener(type, listener);
        // 보상형 예제 순서대로 서비스를 켠 뒤 띄운다. 이미 켰으면 GPT 가 다시 켜지 않는다.
        googletag.enableServices?.();
        googletag.display(slot);
      } catch {
        finish(UNSUPPORTED);
      }
    });
  });
}

/** 옛 `show(input)` 를 지우기 전까지는 그 칸이 반드시 있는 타입으로 둔다. TASK-1 이 `RewardedAdDriver` 로 좁힌다. */
export const gptRewardedAdDriver: RewardedAdDriver & Required<Pick<RewardedAdDriver, "show">> = {
  /** 자리만 둔 스텁이다. 마운트 때 준비하는 실제 순서(ADR-0061 2.1)는 TASK-1 이 채운다. */
  async prepare() {
    return UNSUPPORTED;
  },
  async show({ unitPath, customData }) {
    try {
      if (!(await loadGpt())) return UNSUPPORTED;
      const googletag = (window as unknown as GptWindow).googletag;
      if (googletag === undefined) return UNSUPPORTED;
      return await showRewardedSlot(googletag, unitPath, customData);
    } catch {
      return UNSUPPORTED;
    }
  },
};
