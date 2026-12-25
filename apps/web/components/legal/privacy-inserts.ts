/**
 * 처리방침 본문 밖에서 끼우는 두 항목(결과 반응 기록, Google Analytics)을 절로 바꿔 끼운다.
 *
 * 새 판 미리 보기와 이전 판 접힘과 지난 판 화면은 절 목록만 그린다. 두 항목을 빼면 그 판에 없던 것처럼 읽힌다.
 * 글은 본문 화면과 같은 함수에서 가져오므로 판의 적용일에 맞는 글이 나온다.
 */
import { reactionPrivacyMessagesAt } from "@/components/reactions/privacy-messages";
import { reactionItemIndex } from "@/components/reactions/privacy-placement";
import type { CopyLocale } from "@/i18n/config";
import type { LegalSection, LegalVersion } from "@/lib/legal";

import { privacyGa4Content, privacyGa4EffectiveLine, privacyGa4Retention } from "./PrivacyGa4Section";

function reactionSection(locale: CopyLocale, updatedAt: string): LegalSection {
  const { heading, fields, analytics, purpose, retention } = reactionPrivacyMessagesAt(locale, updatedAt);
  return { heading, paragraphs: [fields, ...(analytics === undefined ? [] : [analytics]), purpose, retention] };
}

function ga4Section(locale: CopyLocale, updatedAt: string): LegalSection {
  const m = privacyGa4Content(locale, updatedAt);
  return {
    heading: m.heading,
    paragraphs: [
      privacyGa4EffectiveLine(locale, updatedAt),
      ...m.processedItems.map((item, index) => (index === 0 ? `${m.processedItemsHeading}: ${item}` : item)),
      `${m.purposeHeading}: ${m.purpose}`,
      `${m.retentionHeading}: ${privacyGa4Retention(locale, updatedAt)}`,
      `${m.transferHeading} - ${m.transferRecipientLabel}: ${m.transferRecipient}`,
      `${m.transferHeading} - ${m.transferCountryLabel}: ${m.transferCountry}`,
      `${m.transferHeading} - ${m.transferItemsLabel}: ${m.transferItems}`,
      `${m.transferHeading} - ${m.transferMethodLabel}: ${m.transferMethod}`,
      ...(m.transferBasis === undefined ? [] : [`${m.transferHeading} - ${m.transferBasisLabel}: ${m.transferBasis}`]),
      `${m.withdrawalHeading}: ${m.withdrawal}`,
    ],
  };
}

/** 반응 기록은 본문 화면과 같은 자리에, Google Analytics 항목은 끝에 끼운다. */
export function withPrivacyInserts(edition: string, locale: CopyLocale, version: LegalVersion): LegalVersion {
  const at = reactionItemIndex(edition, version.sections.length);
  return {
    ...version,
    sections: [
      ...version.sections.slice(0, at),
      reactionSection(locale, version.updatedAt),
      ...version.sections.slice(at),
      ga4Section(locale, version.updatedAt),
    ],
  };
}
