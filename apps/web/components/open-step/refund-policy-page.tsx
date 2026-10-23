/**
 * 약관 화면의 slug 상수와 시험 진입점이다 (ADR-0003 6절 `REFUND_POLICY_SLUG`·`TERMS_SLUG`·`refundPolicyPageElement`·`termsPageElement`).
 *
 * `page.tsx` 는 Next 가 정한 export 만 둘 수 있어서 상수와 진입점을 이 파일에 둔다.
 * 진입점은 실제 약관 라우트의 기본 export(`LegalPage`)를 같은 slug 로 불러 그린 페이지 전체를 i18n 제공자로 감싸서 돌려준다.
 * 시험이 `next/headers` 를 대체해야 한다. 페이지가 요청 헤더에서 접속 나라를 읽기 때문이다.
 * 이 파일은 약관 배포 가지에 따로 옮겨질 수 있어서 열어보기 모듈(`./ux-key`·`./messages` 등)을 가져오지 않는다.
 */

import type { JSX } from "react";

import LegalPage from "@/app/[locale]/legal/[slug]/page";
import { I18nProvider } from "@/i18n/client";
import { isEnabledLocale } from "@/i18n/config";
import { getMessages, pickClientMessages } from "@/i18n/messages";

/** 환불 정책 페이지의 slug 다. `legal/[slug]/page.tsx` 의 `REFUND_SLUG` 와 값이 같다(그쪽은 내보내지 않는다). */
export const REFUND_POLICY_SLUG: string = "refund";

/** 이용약관 페이지의 slug 다. */
export const TERMS_SLUG: string = "terms";

/**
 * 페이지 요소를 `app/[locale]/layout.tsx` 와 같은 i18n 제공자로 감싼다. 결제 화면 시험 진입점도 이 함수를 쓴다.
 * 켜지 않은 언어는 실제 라우트가 404 로 보내는 언어라서 감싸지 않고 던진다.
 */
export function withI18nProvider(locale: string, element: JSX.Element): JSX.Element {
  if (!isEnabledLocale(locale)) throw new Error(`켜지 않은 언어입니다: ${locale}`);
  return (
    <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
      {element}
    </I18nProvider>
  );
}

async function legalPageElement(locale: string, slug: string): Promise<JSX.Element> {
  const page = await LegalPage({ params: Promise.resolve({ locale, slug }) });
  return withI18nProvider(locale, page);
}

export function refundPolicyPageElement(locale: string): Promise<JSX.Element> {
  return legalPageElement(locale, REFUND_POLICY_SLUG);
}

export function termsPageElement(locale: string): Promise<JSX.Element> {
  return legalPageElement(locale, TERMS_SLUG);
}

/** 두 페이지 아래 기존 「이전 판」 접힘 컨테이너의 data-ux-key 값이다 (ADR-0003 6절). KR.ko 판의 환불 정책·이용약관에서 `PreviousVersions` 가 이 Key 를 단다(`components/PreviousVersions.tsx` 는 고리를 피하려고 같은 문자열을 따로 적는다). */
export const PREVIOUS_VERSIONS_UX_KEY = "ux.open_to_unlock.03.previous_versions";

/**
 * 시험 도우미다 (ADR-0003 6절). root 를 깊은 복제한 뒤 PREVIOUS_VERSIONS_UX_KEY 요소와 그 안을 떼고 남은 textContent 를 낸다.
 * 그 요소가 없으면 root 의 textContent 전체를 낸다. root 를 바꾸지 않는다.
 */
export function currentVersionBodyText(root: ParentNode): string {
  const copy = (root as unknown as Node).cloneNode(true) as unknown as ParentNode;
  copy.querySelectorAll(`[data-ux-key="${PREVIOUS_VERSIONS_UX_KEY}"]`).forEach((el) => el.remove());
  return (copy as unknown as Node).textContent ?? "";
}
