/**
 * 쿠키 동의 띠를 루트 레이아웃과 같은 입력으로 그리는 시험 진입점이다 (ADR-0062 2.2·6절, 테스트 계획 1절 「배너 렌더」).
 *
 * 루트 레이아웃이 요청에서 광고 준비·지역을 만드는 서버 함수는 아직 없다. 그래서 이 도우미가 2.2 규칙대로 계산한다.
 * `adReady` 는 `monetizationConfig(env).mode === 'ad'`, `adRegion` 은 `resolveAdRegion(geo)` 다.
 * TASK-2 가 루트 레이아웃용 서버 함수를 만들면 그 함수를 부르게 바꾼다. 이름과 인자는 그대로 둔다.
 * JSX 를 쓰지 않으므로 이 파일은 `.ts` 다.
 */

import { createElement, type ReactElement, type ReactNode } from "react";

import { ConsentProvider, type ConsentProviderProps } from "@/components/analytics/ConsentProvider";
import type { AppLocale } from "@/i18n/config";
import { resolveAdRegion, type AdGeo } from "@/lib/ad-unlock/privacy";
import type { AdConsent } from "@/lib/analytics/ad-consent";
import type { AnalyticsConsent } from "@/lib/analytics/consent";
import { monetizationConfig, type MonetizationEnv } from "@/server/ad-unlock/mode";

/** 시험 측정 ID 다. 앞 에픽 동의 시험과 같은 값이다. */
export const TEST_MEASUREMENT_ID = "G-TEST1234";
const TEST_SITE_ORIGIN = "https://crossfate.app";

export interface ConsentRootInput {
  env: MonetizationEnv;
  geo: AdGeo;
  adConsent: AdConsent;
  analyticsConsent: AnalyticsConsent;
  locale: AppLocale;
  /** 띠 앞에 그릴 본문이다. 빼면 빈 `main` 하나다. */
  children?: ReactNode;
}

export function consentRootElement({ env, geo, adConsent, analyticsConsent, locale, children }: ConsentRootInput): ReactElement {
  const adReady = monetizationConfig(env).mode === "ad";
  const adRegion = resolveAdRegion(geo);
  // `ConsentProviderProps` 가 children 을 필수로 둬서 props 객체에 함께 싣는다.
  const props: ConsentProviderProps = {
    initialConsent: analyticsConsent,
    measurementId: TEST_MEASUREMENT_ID,
    siteOrigin: TEST_SITE_ORIGIN,
    locale,
    initialAdConsent: adConsent,
    adRegion,
    adReady,
    children: children ?? createElement("main", { tabIndex: -1 }),
  };
  return createElement(ConsentProvider, props);
}
