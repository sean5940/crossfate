"use client";

/**
 * 규제 지역에서 Google 동의 메시지(TCF)를 띄우고 결정을 읽는다 (ADR-0062 6절).
 *
 * 지금은 스텁이다. 상수·타입은 실제 값이고 `loadConsentMessage` 는 늘 `unavailable` 을 낸다.
 * 메시지를 불러오고 TCF 결정을 읽는 일은 TASK-1·TASK-2 몫이다.
 */

/** 동의 메시지 스크립트 요소를 찾는 선택자다. */
export const CONSENT_MESSAGE_SCRIPT_SELECTOR = "script[data-consent-message]";

/** TCF 결정을 기다리는 시한이다. */
export const TCF_DECISION_TIMEOUT_MS = 5000;

export type ConsentMessageDecision = { status: "decided"; personalized: boolean } | { status: "unavailable" };

/** `__tcfapi('addEventListener', …)` 콜백이 받는 TCData 중 쓰는 칸만 적은 꼴이다. */
export type TcfData = {
  eventStatus: "tcloaded" | "cmpuishown" | "useractioncomplete" | string;
  gdprApplies?: boolean;
  listenerId?: number;
  purpose: { consents: Record<number, boolean | undefined> };
  vendor: { consents: Record<number, boolean | undefined> };
};

/** 메시지를 불러온 기록이다. 시험이 `resetConsentMessageForTest` 로 지운다. */
let pending: Promise<ConsentMessageDecision> | null = null;

// 아래 함수는 TASK-1·TASK-2 가 채운다. 인자는 6절 꼴을 지키려고 받아 두기만 한다.
/* eslint-disable @typescript-eslint/no-unused-vars */

export function loadConsentMessage(networkCode: string): Promise<ConsentMessageDecision> {
  pending = pending ?? Promise.resolve({ status: "unavailable" });
  return pending;
}

export function personalizedFromTcData(tcData: TcfData): boolean {
  return false;
}

export function reopenConsentMessage(networkCode: string): void {}

/* eslint-enable @typescript-eslint/no-unused-vars */

export function resetConsentMessageForTest(): void {
  pending = null;
}
