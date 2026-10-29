// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0014 6절 그대로.
import type { OpenStepTermsMessages } from "@/components/open-step/terms-messages";

export interface CommonEnglishLegalMessages {
  openTerms: OpenStepTermsMessages;
  refundSameCurrency: string;
  governingLawHeading: string;
  governingLaw: string;
}

export const COMMON_ENGLISH_LEGAL_MESSAGES: CommonEnglishLegalMessages = {
  openTerms: { heading: "", clauseOpenStart: "", clauseRefundWindow: "", clauseTocPreview: "" },
  refundSameCurrency: "",
  governingLawHeading: "",
  governingLaw: "",
};

export function getCommonEnglishTermsMessages(): OpenStepTermsMessages {
  return COMMON_ENGLISH_LEGAL_MESSAGES.openTerms;
}
