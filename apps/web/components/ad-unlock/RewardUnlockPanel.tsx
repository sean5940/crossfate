"use client";

/**
 * 「광고 보고 열기」 버튼부터 확인·실패·광고 없음까지 버튼 자리 안의 묶음이다 (ADR-0037 6절, UX-01·02).
 *
 * 상태는 `useRef` 에 최신 값을 두고 화면용 사본을 `useState` 로 그린다. 비동기 처리기가 `await` 뒤에
 * 요청 ID·광고 없음 전송 여부를 바로 읽어야 해서다. 화면을 떠난 뒤 돌아온 결과는 버린다.
 * 보임 이벤트는 이 묶음의 루트 요소에 건다. `TrackOnFirstView` 는 서버 컴포넌트가 만든 요소를 관찰하지 못한다.
 */

import { useEffect, useRef, useState, type JSX } from "react";
import { useRouter } from "next/navigation";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { buttonPrimary } from "@/components/ui";
import type { AppLocale } from "@/i18n/config";
import { trackEvent } from "@/lib/analytics/client";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { AdUnlockMessages } from "./messages";
import { gptRewardedAdDriver, type RewardedAdDriver, type RewardedAdOutcome } from "./rewarded-ad";
import { CheckingBand, NoticeBand } from "./RewardStatusBand";
import { getAdRequestStatus, postAdRequest, rememberFreshGrant, waitForGrant, type WaitResult } from "./unlock-client";
import { INITIAL_REWARD_UNLOCK, retryPlan, rewardUnlockReducer, type RewardUnlockEvent, type RewardUnlockState } from "./unlock-state";
import { uxKeyAd, type AdUnlockScreen } from "./ux-key";

export interface RewardUnlockPanelProps {
  screen: AdUnlockScreen;
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  unitPath: string;
  messages: AdUnlockMessages;
  detailHref: string;
  driver?: RewardedAdDriver;
  fetchImpl?: typeof fetch;
}

const OUTLINE_BUTTON_CLASS =
  "flex min-h-11 w-full items-center justify-center rounded-full border border-[var(--color-line)] px-5 text-sm font-semibold text-[var(--color-text)] break-keep disabled:opacity-60";

const BUSY_PHASES: readonly RewardUnlockState["phase"][] = ["starting", "watching", "checking", "granted"];

/**
 * 누를 때 광고를 요청하고 띄운다. 옛 `show(input)` 가 있으면 지금처럼 그것을 부른다.
 * 없는 드라이버는 `prepare` 뒤 바로 `show()` 한다. TASK-1 이 패널을 마운트 때 준비로 옮기며 이 함수를 없앤다.
 */
async function showRequestedAd(driver: RewardedAdDriver, input: { unitPath: string; customData: string }): Promise<RewardedAdOutcome> {
  if (driver.show !== undefined) return driver.show(input);
  const prepared = await driver.prepare(input);
  if (prepared.kind === "unavailable") return prepared;
  try {
    return await prepared.show();
  } finally {
    prepared.dispose();
  }
}

export function RewardUnlockPanel(props: RewardUnlockPanelProps): JSX.Element | null {
  const { screen, product, subjectId, locale, unitPath, messages, detailHref, fetchImpl } = props;
  const driver = props.driver ?? gptRewardedAdDriver;
  const surface = screen === "01" ? "result_card" : "detail";
  const router = useRouter();
  const stateRef = useRef<RewardUnlockState>(INITIAL_REWARD_UNLOCK);
  const [state, setState] = useState<RewardUnlockState>(INITIAL_REWARD_UNLOCK);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  function dispatch(event: RewardUnlockEvent): void {
    stateRef.current = rewardUnlockReducer(stateRef.current, event);
    setState(stateRef.current);
  }

  function openGranted(): void {
    rememberFreshGrant({ product, subjectId });
    if (screen === "01") router.push(detailHref);
    else router.refresh();
  }

  function settleGrant(result: WaitResult | "not_finished"): void {
    if (!aliveRef.current) return;
    dispatch({ type: "grant_result", result });
    if (result === "granted") openGranted();
  }

  async function startNewAd(): Promise<void> {
    trackEvent("reward_ad_start", { product, surface, locale });
    const created = await postAdRequest({ product, subjectId, locale }, fetchImpl);
    if (!aliveRef.current) return;
    if (created.kind === "network_failed" || created.kind === "server_failed") {
      dispatch({ type: created.kind });
      return;
    }
    if (created.kind === "already_open") {
      dispatch({ type: "already_open" });
      openGranted();
      return;
    }
    const { requestId } = created;
    dispatch({ type: "request_created", requestId });
    const outcome = await showRequestedAd(driver, { unitPath, customData: requestId });
    if (!aliveRef.current) return;
    if (outcome.kind === "unavailable" && !stateRef.current.unavailableTracked) {
      trackEvent("reward_ad_unavailable", { product, locale, reason: outcome.reason });
    }
    dispatch({ type: "ad_outcome", outcome });
    if (outcome.kind === "closed_after_grant") {
      settleGrant(await waitForGrant(requestId, { fetchImpl }));
    } else if (outcome.kind === "closed_early") {
      // 끝까지 보지 않았어도 서버가 이미 확인했으면 연다.
      const status = await getAdRequestStatus(requestId, fetchImpl);
      settleGrant(status === "granted" ? "granted" : "not_finished");
    }
  }

  function onWatch(): void {
    if (stateRef.current.phase !== "idle") return;
    dispatch({ type: "press" });
    void startNewAd();
  }

  async function onRetry(): Promise<void> {
    const before = stateRef.current;
    if (before.phase !== "error" && before.phase !== "offline" && before.phase !== "unavailable") return;
    const plan = retryPlan(before);
    dispatch({ type: "retry" });
    if (plan === "check_same_request" && before.requestId !== null) {
      // 확인만 못 받은 요청이면 새 광고를 띄우기 전에 그 요청이 이미 열렸는지 먼저 묻는다.
      const status = await getAdRequestStatus(before.requestId, fetchImpl);
      if (!aliveRef.current) return;
      if (status === "granted") {
        dispatch({ type: "already_open" });
        openGranted();
        return;
      }
      if (status === "network_failed") {
        dispatch({ type: "network_failed" });
        return;
      }
    }
    await startNewAd();
  }

  const { phase } = state;
  const buttonClass = screen === "01" ? OUTLINE_BUTTON_CLASS : `${buttonPrimary} w-full`;
  const retryButton = (
    <button type="button" data-ux-key={uxKeyAd(screen, "retry_button")} className={buttonClass} onClick={() => void onRetry()}>
      {messages.retry}
    </button>
  );

  let body: JSX.Element;
  if (phase === "idle" || phase === "starting" || phase === "watching") {
    body = (
      <button
        type="button"
        data-ux-key={uxKeyAd(screen, "watch_button")}
        className={buttonClass}
        disabled={phase !== "idle"}
        onClick={onWatch}
      >
        {messages.watchButton}
      </button>
    );
  } else if (phase === "checking" || phase === "granted") {
    body = <CheckingBand uxKey={uxKeyAd(screen, "checking_message")} text={messages.checking} />;
  } else if (phase === "unavailable") {
    body = (
      <>
        <NoticeBand uxKey={uxKeyAd(screen, "unavailable_message")} role="status" icon="info" text={messages.unavailable} />
        {retryButton}
      </>
    );
  } else {
    const offline = phase === "offline";
    const text = offline ? messages.failOffline : state.errorReason === "not_finished" ? messages.failNotFinished : messages.failNotConfirmed;
    body = (
      <>
        <NoticeBand uxKey={uxKeyAd(screen, "fail_message")} role="alert" icon={offline ? "offline" : "alert"} text={text} />
        {retryButton}
      </>
    );
  }

  return (
    <TrackOnFirstView event="reward_offer_view" params={{ product, surface, locale }}>
      <div aria-busy={BUSY_PHASES.includes(phase)} className="flex flex-col gap-4">
        <p data-ux-key={uxKeyAd(screen, "reward_notice")} className="text-base font-bold leading-relaxed text-[var(--color-text)] break-keep">
          {messages.rewardNotice}
        </p>
        {body}
        {screen === "02" ? (
          <p data-ux-key={uxKeyAd(screen, "browser_note")} className="text-sm leading-relaxed text-[var(--color-muted)] break-keep">
            {messages.browserNote}
          </p>
        ) : null}
      </div>
    </TrackOnFirstView>
  );
}
