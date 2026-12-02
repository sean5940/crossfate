/**
 * 처리방침의 광고 절이다 (ADR-0062 6절, UX-ad-open-global-i2-redo-02). 서버 컴포넌트다.
 *
 * 지금은 빈 `section` 하나를 돌려주는 스텁이고 처리방침 페이지에 끼우지 않았다.
 * 문구·UX Key·「쿠키 선택 다시 열기」 버튼과 페이지 연결은 TASK-2 몫이다.
 * 문구는 GA4 절(`PrivacyGa4Section`, `i18n/privacy-ga4.json`)처럼 `i18n/privacy-ad.json` 의 로케일별 `privacyAd.*` 에 둔다.
 */

import type { JSX } from "react";

/** `privacyAd.*` 칸 이름이다. 이름만 먼저 정했고 값은 TASK-2 가 UX-02 3절 문구로 채운다. */
export interface PrivacyAdMessages {
  editionDate: string;
  editionNote: string;
  sectionTitle: string;
  vendorHeading: string;
  vendorBody: string;
  purposeHeading: string;
  purposeBody: string;
  consentChangeHeading: string;
  consentChangeBody: string;
  reopenButton: string;
  regionHeading: string;
  regionBody: string;
  ageHeading: string;
  ageBody: string;
  interpretationNote: string;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 언어별 문구는 TASK-2 가 채운다
export function PrivacyAdSection(props: { locale: "ko" | "en" }): JSX.Element {
  return <section />;
}
