/**
 * 동의 배너와 쿠키 설정 단추 문구. 영어 판만 `locale === "en"` 이고 나머지 언어는 한국어 문구를 쓴다.
 */
import type { AppLocale } from "@/i18n/config";
import { PRIVACY_SLUG } from "@/i18n/legal/editions";
import { publicPath } from "@/i18n/public-path";

export interface ConsentMessages {
  regionLabel: string;
  text: string;
  privacyLink: string;
  accept: string;
  reject: string;
  cookieSettings: string;
  /**
   * 아래 다섯은 광고 동의 줄을 더한 띠의 칸 이름이다(ADR-0062 6절, UX-ad-open-global-i2-redo-01 3절).
   * 이름만 먼저 정했다. 값을 채우고 띠에 그리는 일은 TASK-2 몫이다.
   * `adRegionLabel` 은 두 줄 띠의 이름(「쿠키 동의」)이고 분석만 묻는 띠는 지금처럼 `regionLabel` 을 쓴다.
   */
  adRegionLabel?: string;
  analyticsNote?: string;
  adNote?: string;
  adAccept?: string;
  adReject?: string;
}

export const CONSENT_MESSAGES_KO: ConsentMessages = {
  regionLabel: "분석 쿠키 동의",
  text: "어떤 기능이 많이 쓰이는지 세려고 Google Analytics 쿠키를 써요. 허용할 때만 켜져요.",
  privacyLink: "개인정보처리방침에서 자세히 보기",
  accept: "분석 쿠키 허용",
  reject: "허용 안 함",
  cookieSettings: "쿠키 설정",
};

export const CONSENT_MESSAGES_EN: ConsentMessages = {
  regionLabel: "Analytics cookie consent",
  text: "We use Google Analytics cookies to count which features get used. They only turn on if you allow them.",
  privacyLink: "Details in our privacy policy",
  accept: "Allow analytics",
  reject: "Don't allow",
  cookieSettings: "Cookie settings",
};

export function getConsentMessages(locale: AppLocale): ConsentMessages {
  return locale === "en" ? CONSENT_MESSAGES_EN : CONSENT_MESSAGES_KO;
}

export function privacyGa4Href(locale: AppLocale): string {
  return `${publicPath(locale, `/legal/${PRIVACY_SLUG}`)}#google-analytics`;
}
