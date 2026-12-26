/**
 * 이전 판으로 내려간 2026-10-23 판을 시행 중일 때 화면에 보이던 글로 되살린다.
 *
 * 그 판이 시행 중일 때 약관 화면은 판 JSON 의 문장 넷을 열어보기 문장으로 갈아 끼우고 본문 끝에 열어보기 절
 * (영어 판은 같은 통화 환불 문장과 준거법 절도)을 더해 보였다. JSON 만 이전 판에 두면 「결제가 끝나면 청약철회가 제한된다」처럼
 * 실제로 적용하지 않던 문장이 이전 판으로 남는다. 그래서 이전 판을 그릴 때 같은 글을 본문에 넣는다.
 * 영어 이용약관의 준거법 절은 그 뒤 판에도 화면이 붙이므로 이전 판에 모두 넣는다.
 */

import { COMMON_ENGLISH_LEGAL_MESSAGES } from "@/components/global-launch/common-english-legal";
import {
  OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO,
  OPEN_STEP_LEGAL_EDITION,
  splitClauseParagraph,
} from "@/components/open-step/legal-clause-messages";
import type { OpenStepLegalClauseElement } from "@/components/open-step/OpenStepClauseSentence";
import { OPEN_STEP_TERMS_MESSAGES_KO, type OpenStepTermsMessages } from "@/components/open-step/terms-messages";
import { COMMON_ENGLISH_LEGAL_EDITION } from "@/i18n/legal/editions";
import {
  FREE_OPEN_TERMS_EFFECTIVE_DATE,
  PRIVACY_2027_EFFECTIVE_DATE,
  TERMS_EFFECTIVE_DATE,
  type LegalSection,
  type LegalVersion,
} from "@/lib/legal";

import { withPrivacyInserts } from "./privacy-inserts";

const CLAUSE_TEXT: Readonly<Record<OpenStepLegalClauseElement, string>> = {
  refund_clause_open_timing: OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO.refundClauseOpenTiming,
  refund_clause_withdrawal_limit: OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO.refundClauseWithdrawalLimit,
  terms_clause_content_kind: OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO.termsClauseContentKind,
  terms_clause_withdrawal_limit: OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO.termsClauseWithdrawalLimit,
};

function openTermsSection(messages: OpenStepTermsMessages, extra: readonly string[] = []): LegalSection {
  return {
    heading: messages.heading,
    paragraphs: [messages.clauseOpenStart, messages.clauseRefundWindow, messages.clauseTocPreview, ...extra],
  };
}

/** 화면이 본문 끝에 더하던 절이다. 없으면 빈 배열이다. */
function trailingSections(edition: string, slug: string): LegalSection[] {
  if (edition === OPEN_STEP_LEGAL_EDITION) return slug === "refund" ? [openTermsSection(OPEN_STEP_TERMS_MESSAGES_KO)] : [];
  if (edition !== COMMON_ENGLISH_LEGAL_EDITION) return [];
  const { openTerms, refundSameCurrency, governingLawHeading, governingLaw } = COMMON_ENGLISH_LEGAL_MESSAGES;
  if (slug === "refund") return [openTermsSection(openTerms, [refundSameCurrency])];
  if (slug === "terms") return [{ heading: governingLawHeading, paragraphs: [governingLaw] }];
  return [];
}

/**
 * 본문 밖에서 끼우던 두 항목까지 접힘과 지난 판 화면에 보이는 처리방침 판이다. 2027년 1월 판과 그 판에 자리를 내준 판이고
 * 그보다 앞선 판은 내려간 때의 화면 그대로 둔다.
 */
const PRIVACY_WITH_INSERTS: Readonly<Record<string, readonly string[]>> = {
  [OPEN_STEP_LEGAL_EDITION]: ["2026-11-25", PRIVACY_2027_EFFECTIVE_DATE],
  [COMMON_ENGLISH_LEGAL_EDITION]: ["2026-11-01", PRIVACY_2027_EFFECTIVE_DATE],
};

/**
 * edition 은 `pickLegalEdition` 이 내는 판 이름(`KR.ko`·`GLOBAL.en`)이다.
 * 2026-10-23 이용약관·환불 정책과 위에 적은 처리방침 판과 그 뒤의 영어 이용약관이 아니면 그대로 돌려준다.
 * 적용 전 미리 보기는 이전 판이 아니라서 준거법 절을 넣지 않는다. 이미 알린 미리 보기의 글을 바꾸지 않으려는 것이다.
 */
export function versionAsApplied(
  edition: string,
  slug: string,
  version: LegalVersion,
  { upcoming = false }: { upcoming?: boolean } = {},
): LegalVersion {
  if (slug === "privacy") {
    if (!PRIVACY_WITH_INSERTS[edition]?.includes(version.updatedAt)) return version;
    return withPrivacyInserts(edition, edition === COMMON_ENGLISH_LEGAL_EDITION ? "en" : "ko", version);
  }
  if (slug === "terms" && version.updatedAt >= FREE_OPEN_TERMS_EFFECTIVE_DATE && !upcoming) {
    return { ...version, sections: [...version.sections, ...trailingSections(edition, slug)] };
  }
  if (version.updatedAt !== TERMS_EFFECTIVE_DATE || (slug !== "terms" && slug !== "refund")) return version;
  const swapped = version.sections.map((section) => ({
    ...section,
    paragraphs: section.paragraphs.map((paragraph) => {
      const split = edition === OPEN_STEP_LEGAL_EDITION ? splitClauseParagraph(slug, paragraph) : null;
      return split ? `${split.before}${CLAUSE_TEXT[split.element]}${split.after}` : paragraph;
    }),
  }));
  return { ...version, sections: [...swapped, ...trailingSections(edition, slug)] };
}
