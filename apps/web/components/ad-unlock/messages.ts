/**
 * 광고 열기 카드·화면의 고정 문구다 (ADR-0037 2.8·6절, ADR-0061 2.4).
 * 값은 UX-ad-open-global-01·02 와 UX-ad-mode-global-redo-01·02 3절 표와 글자까지 같다.
 *
 * `lib/copy/haeyo.ts` 가 이 모듈을 읽고 `scripts/qa/haeyo-check.ts` 가 그것을 평 node 로도 읽는다.
 * 그래서 React·Next·`server-only` 를 import 하지 않고 JSON 은 상대 경로로, 타입은 `import type` 으로만 가져온다.
 */

import type { AppLocale } from "@/i18n/config";

import type { UnavailableReason } from "./unlock-state";
import enDictionary from "../../i18n/en/adUnlock.json";
import koDictionary from "../../i18n/ko/adUnlock.json";

/** `unlockedNote` 는 만료 날짜 자리 `{date}` 가 든 틀이다. */
export interface AdUnlockMessages {
  rewardNotice: string;
  watchButton: string;
  browserNote: string;
  checking: string;
  failNotConfirmed: string;
  /** TASK-1 이 `earlyClose` 로 갈음하고 지운다. */
  failNotFinished: string;
  failOffline: string;
  /** 빈 재고(no_fill) 문구다. */
  unavailable: string;
  unavailableUnsupported: string;
  unavailableNoConsent: string;
  changeConsent: string;
  endNotice: string;
  preparing: string;
  earlyClose: string;
  rewatch: string;
  retry: string;
  unlockedNote: string;
  viewDetail: string;
}

export const AD_UNLOCK_MESSAGES_KO: AdUnlockMessages = koDictionary;

export const AD_UNLOCK_MESSAGES_EN: AdUnlockMessages = enDictionary;

/** en 이면 영어 문구를 내고 그 밖은 한국어다. */
export function getAdUnlockMessages(locale: AppLocale): AdUnlockMessages {
  return locale === "en" ? AD_UNLOCK_MESSAGES_EN : AD_UNLOCK_MESSAGES_KO;
}

/** 만료 시각을 한국 날짜로 적는다. ko 「2026년 12월 15일」, en 「December 15, 2026」. */
export function formatUnlockUntil(expiresAt: Date, locale: AppLocale): string {
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(expiresAt);
}

/** 못 여는 까닭에 맞는 문구를 고른다. 빈 재고는 `unavailable`, 미지원은 `unavailableUnsupported`, 동의 거절은 `unavailableNoConsent` 다. */
export function unavailableText(messages: AdUnlockMessages, reason: UnavailableReason): string {
  if (reason === "unsupported") return messages.unavailableUnsupported;
  if (reason === "no_consent") return messages.unavailableNoConsent;
  return messages.unavailable;
}

export function unlockedNoteText(messages: AdUnlockMessages, expiresAt: Date, locale: AppLocale): string {
  return messages.unlockedNote.replace("{date}", formatUnlockUntil(expiresAt, locale));
}
