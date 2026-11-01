import type { OpenStepTermsMessages } from "@/components/open-step/terms-messages";
import clauses from "@/i18n/legal/global-en-clauses.json";

export interface CommonEnglishLegalMessages {
  openTerms: OpenStepTermsMessages;
  refundSameCurrency: string;
  governingLawHeading: string;
  governingLaw: string;
}

export const COMMON_ENGLISH_LEGAL_MESSAGES: CommonEnglishLegalMessages = clauses;

export function getCommonEnglishTermsMessages(): OpenStepTermsMessages {
  return COMMON_ENGLISH_LEGAL_MESSAGES.openTerms;
}
