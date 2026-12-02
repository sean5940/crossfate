"use client";

/**
 * 「광고 보고 열기」 버튼부터 준비·확인·실패·못 여는 안내까지 버튼 자리 안의 묶음이다 (ADR-0037 6절, ADR-0061 2.1~2.5·6절).
 *
 * 마운트되면 광고 동의를 읽고 광고를 미리 준비한다. 동의를 거절했으면 요청 없이 동의 바꾸기 안내를 보이고
 * 그 브라우저가 광고에 동의하면 다시 그리지 않고 같은 자리에서 준비를 시작한다.
 * 준비가 끝나면 끝까지 보기 고지와 버튼을 보이고 누르면 준비해 둔 광고를 띄운다.
 * 상태는 `useRef` 에 최신 값을 두고 화면용 사본을 `useState` 로 그린다. 비동기 처리기가 `await` 뒤에 최신 상태를 읽어야 해서다.
 * 화면을 떠났거나 더 새 준비가 시작된 뒤 돌아온 결과는 버린다. 준비해 둔 광고는 언마운트 때 지운다.
 * 보임 이벤트는 준비된 버튼 묶음에만 건다. `TrackOnFirstView` 는 서버 컴포넌트가 만든 요소를 관찰하지 못한다.
 */

import { useEffect, useRef, useState, type JSX, type MouseEvent } from "react";
import { useRouter } from "next/navigation";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { buttonPrimary } from "@/components/ui";
import type { AppLocale } from "@/i18n/config";
import type { AdPrivacyContext } from "@/lib/ad-unlock/privacy";
import type { AdConsent } from "@/lib/analytics/ad-consent";
import { getAdConsent, subscribeAdConsent } from "@/lib/analytics/ad-consent-client";
import { trackEvent } from "@/lib/analytics/client";
import { openConsentBanner } from "@/lib/analytics/consent-client";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { unavailableText, type AdUnlockMessages } from "./messages";
import { gptRewardedAdDriver, type PreparedRewardedAd, type RewardedAdDriver } from "./rewarded-ad";
import { CheckingBand, NoticeBand } from "./RewardStatusBand";
import { getAdRequestStatus, postAdRequest, rememberFreshGrant, waitForGrant, type WaitResult } from "./unlock-client";
import { INITIAL_REWARD_UNLOCK, retryPlan, rewardUnlockReducer, type RewardUnlockEvent, type RewardUnlockState } from "./unlock-state";
import { uxKeyAd, uxKeyRedo, type AdUnlockScreen } from "./ux-key";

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
  /** 광고 동의를 읽는다. 빼면 브라우저 쿠키를 읽는 `getAdConsent` 다. */
  adConsent?: () => AdConsent;
  /**
   * 아래 둘은 ADR-0062 6절 자리만 먼저 둔 것이다. 광고 요청에 쓰는 일은 TASK-2 몫이라 패널은 아직 읽지 않는다.
   * 6절은 필수로 적었지만 패널을 직접 렌더하는 인수 시험이 두 칸 없이 부르므로 선택으로 둔다.
   * 운영 화면은 `RewardCard`·`RewardUnlockScreen` 이 늘 채운다.
   */
  adPrivacy?: AdPrivacyContext;
  networkCode?: string;
}

const OUTLINE_BUTTON_CLASS =
  "flex min-h-11 w-full items-center justify-center rounded-full border border-[var(--color-line)] px-5 text-sm font-semibold text-[var(--color-text)] break-keep disabled:opacity-60";

const BUSY_PHASES: readonly RewardUnlockState["phase"][] = ["preparing", "watching", "checking", "granted"];

export function RewardUnlockPanel(props: RewardUnlockPanelProps): JSX.Element {
  const { screen, product, subjectId, locale, unitPath, messages, detailHref, fetchImpl } = props;
  const driver = props.driver ?? gptRewardedAdDriver;
  const readConsent = props.adConsent ?? getAdConsent;
  const surface = screen === "01" ? "result_card" : "detail";
  const router = useRouter();
  const stateRef = useRef<RewardUnlockState>(INITIAL_REWARD_UNLOCK);
  const [state, setState] = useState<RewardUnlockState>(INITIAL_REWARD_UNLOCK);
  const aliveRef = useRef(true);
  /** 준비 세대 번호다. 더 새 준비가 시작되면 앞 준비의 결과는 버린다. */
  const genRef = useRef(0);
  const preparedRef = useRef<PreparedRewardedAd | null>(null);

  /** 리듀서를 돌린다. 새로 못 여는 안내가 되면 그 패널에서 처음 한 번만 `reward_ad_unavailable` 을 보낸다. */
  function dispatch(event: RewardUnlockEvent): void {
    let next = rewardUnlockReducer(stateRef.current, event);
    if (next.phase === "unavailable" && !next.unavailableTracked && next.unavailableReason !== null) {
      trackEvent("reward_ad_unavailable", { product, locale, reason: next.unavailableReason });
      next = rewardUnlockReducer(next, { type: "unavailable_tracked" });
    }
    stateRef.current = next;
    setState(next);
  }

  function openGranted(): void {
    rememberFreshGrant({ product, subjectId });
    if (screen === "01") router.push(detailHref);
    else router.refresh();
  }

  function settleGrant(result: WaitResult | "not_granted"): void {
    if (!aliveRef.current) return;
    dispatch({ type: "grant_result", result });
    if (result === "granted") openGranted();
  }

  async function prepareAd(): Promise<void> {
    genRef.current += 1;
    const gen = genRef.current;
    const isStale = () => !aliveRef.current || genRef.current !== gen;
    const created = await postAdRequest({ product, subjectId, locale }, fetchImpl);
    if (isStale()) return;
    if (created.kind === "network_failed" || created.kind === "server_failed") {
      dispatch({ type: created.kind });
      return;
    }
    if (created.kind === "already_open") {
      dispatch({ type: "already_open" });
      openGranted();
      return;
    }
    dispatch({ type: "request_created", requestId: created.requestId });
    const result = await driver.prepare({ unitPath, customData: created.requestId });
    if (isStale()) {
      if (result.kind === "prepared") result.dispose();
      return;
    }
    if (result.kind === "unavailable") {
      dispatch({ type: "prepare_unavailable", reason: result.reason });
      return;
    }
    preparedRef.current = result;
    dispatch({ type: "prepared" });
    // 「다시 보기」·확인 실패 뒤 준비였으면 리듀서가 곧바로 watching 으로 보낸다.
    if (stateRef.current.phase === "watching") void showPrepared();
  }

  async function showPrepared(): Promise<void> {
    const prepared = preparedRef.current;
    if (prepared === null) return;
    preparedRef.current = null;
    const requestId = stateRef.current.requestId;
    const outcome = await prepared.show();
    prepared.dispose();
    if (!aliveRef.current) return;
    dispatch({ type: "ad_outcome", outcome });
    if (requestId === null) return;
    if (outcome.kind === "closed_after_grant") {
      settleGrant(await waitForGrant(requestId, { fetchImpl }));
    } else if (outcome.kind === "closed_early") {
      // 끝까지 보지 않았어도 서버가 이미 확인했으면 연다.
      const status = await getAdRequestStatus(requestId, fetchImpl);
      settleGrant(status === "granted" ? "granted" : "not_granted");
    }
  }

  useEffect(() => {
    aliveRef.current = true;
    if (readConsent() === "denied") dispatch({ type: "consent_denied" });
    else void prepareAd();
    const unsubscribe = subscribeAdConsent((value) => {
      const current = stateRef.current;
      if (value !== "granted" || current.phase !== "unavailable" || current.unavailableReason !== "no_consent") return;
      dispatch({ type: "consent_granted" });
      void prepareAd();
    });
    return () => {
      aliveRef.current = false;
      unsubscribe();
      preparedRef.current?.dispose();
      preparedRef.current = null;
    };
    // 마운트 때 한 번만 준비한다. 다시 그릴 때마다 광고를 새로 요청하면 안 된다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onWatch(): void {
    if (stateRef.current.phase !== "ready") return;
    trackEvent("reward_ad_start", { product, surface, locale });
    dispatch({ type: "press" });
    void showPrepared();
  }

  async function onRetry(): Promise<void> {
    const before = stateRef.current;
    const plan = retryPlan(before);
    if (plan === "prepare_again") {
      dispatch({ type: "retry" });
      await prepareAd();
      return;
    }
    if (plan !== "check_same_request") return;
    dispatch({ type: "retry" });
    if (before.requestId !== null) {
      // 확인만 못 받은 요청이면 새 광고를 띄우기 전에 그 요청이 이미 열렸는지 먼저 묻는다.
      const status = await getAdRequestStatus(before.requestId, fetchImpl);
      if (!aliveRef.current) return;
      if (status === "granted") {
        dispatch({ type: "already_open" });
        openGranted();
        return;
      }
    }
    trackEvent("reward_ad_start", { product, surface, locale });
    await prepareAd();
  }

  function onRewatch(): void {
    if (retryPlan(stateRef.current) !== "rewatch") return;
    trackEvent("reward_ad_start", { product, surface, locale });
    dispatch({ type: "rewatch" });
    void prepareAd();
  }

  function onConsentChange(event: MouseEvent<HTMLButtonElement>): void {
    openConsentBanner(event.currentTarget);
  }

  const { phase } = state;
  const buttonClass = screen === "01" ? OUTLINE_BUTTON_CLASS : `${buttonPrimary} w-full`;
  const retryButton = (
    <button type="button" data-ux-key={uxKeyAd(screen, "retry_button")} className={buttonClass} onClick={() => void onRetry()}>
      {messages.retry}
    </button>
  );

  let body: JSX.Element;
  if (phase === "preparing") {
    body = <CheckingBand uxKey={uxKeyRedo(screen, "preparing_message")} text={messages.preparing} />;
  } else if (phase === "ready" || phase === "watching") {
    body = (
      <TrackOnFirstView
        event="reward_offer_view"
        params={{ product, surface, locale }}
        enabled={phase === "ready" && !state.offerViewTracked}
        onTracked={() => dispatch({ type: "offer_viewed" })}
      >
        <div className="flex flex-col gap-3">
          <p data-ux-key={uxKeyRedo(screen, "end_notice")} className="text-sm font-bold leading-relaxed text-[var(--color-text)] break-keep">
            {messages.endNotice}
          </p>
          <button
            type="button"
            data-ux-key={uxKeyAd(screen, "watch_button")}
            className={buttonClass}
            disabled={phase !== "ready"}
            onClick={onWatch}
          >
            {messages.watchButton}
          </button>
        </div>
      </TrackOnFirstView>
    );
  } else if (phase === "checking" || phase === "granted") {
    body = <CheckingBand uxKey={uxKeyAd(screen, "checking_message")} text={messages.checking} />;
  } else if (phase === "unavailable") {
    const reason = state.unavailableReason ?? "no_fill";
    body = (
      <>
        <NoticeBand
          uxKey={uxKeyAd(screen, "unavailable_message")}
          role="status"
          icon="info"
          reason={reason}
          text={unavailableText(messages, reason)}
        />
        {reason === "no_consent" ? (
          <button type="button" data-ux-key={uxKeyRedo(screen, "consent_change")} className={buttonClass} onClick={onConsentChange}>
            {messages.changeConsent}
          </button>
        ) : (
          retryButton
        )}
      </>
    );
  } else if (phase === "early_closed") {
    body = (
      <>
        <NoticeBand uxKey={uxKeyRedo(screen, "early_close_message")} role="alert" icon="alert" text={messages.earlyClose} />
        <button type="button" data-ux-key={uxKeyRedo(screen, "rewatch_button")} className={buttonClass} onClick={onRewatch}>
          {messages.rewatch}
        </button>
      </>
    );
  } else {
    const offline = phase === "offline";
    body = (
      <>
        <NoticeBand
          uxKey={uxKeyAd(screen, "fail_message")}
          role="alert"
          icon={offline ? "offline" : "alert"}
          text={offline ? messages.failOffline : messages.failNotConfirmed}
        />
        {retryButton}
      </>
    );
  }

  return (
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
  );
}
