import type { TypeKey } from "@crossfate/axes";

import type { FaqItem } from "@/server/seo/json-ld";
import type { SystemId } from "@/server/type-pages/system-values";

export interface TypePageCopy {
  systems: Readonly<Record<SystemId, string>>;
  faq: readonly [FaqItem, FaqItem];
}

/** 값은 UX-type-intro-pages-32-01·02·03 3절 표와 글자까지 같다. */
export interface TypePageUiCopy {
  ctaLabel: "내 유형 확인하기";
  systemsHeading: "이 유형을 이루는 네 가지 풀이";
  systemsLead: string;
  systemsCtaLead: string;
  exampleHeading: "이 유형이 나오는 생년월일 예시";
  exampleLead: string;
  faqHeading: "자주 묻는 질문";
  faqFixed: FaqItem;
  hubLink: "32가지 유형 모두 보기";
  hubTitle: "사주·별자리·수비학·태국 점성술로 본 32가지 유형";
  hubLead: string;
  genderFemale: "여성";
  genderMale: "남성";
}

export const TYPE_PAGE_UI_COPY_KO: TypePageUiCopy = {
  ctaLabel: "내 유형 확인하기",
  systemsHeading: "이 유형을 이루는 네 가지 풀이",
  systemsLead: "같은 생년월일을 네 가지 풀이가 어떻게 읽는지 모았어요. 아래 값을 가진 사람에게서 이 유형이 자주 나와요.",
  systemsCtaLead: "내 생년월일로는 네 풀이가 어디서 겹치는지 확인해 보세요.",
  exampleHeading: "이 유형이 나오는 생년월일 예시",
  exampleLead: "계산에 넣으면 이 유형이 나오는 지어낸 날짜예요. 같은 날 태어나도 성별에 따라 다른 유형이 나올 수 있어요.",
  faqHeading: "자주 묻는 질문",
  faqFixed: {
    question: "내 유형은 어떻게 확인하나요?",
    answer: "생년월일을 넣으면 내 유형과 네 가지 풀이를 무료로 볼 수 있어요. 성별은 넣지 않아도 돼요.",
  },
  hubLink: "32가지 유형 모두 보기",
  hubTitle: "사주·별자리·수비학·태국 점성술로 본 32가지 유형",
  hubLead:
    "생년월일 하나를 네 가지 풀이로 읽고 32가지 유형 가운데 하나로 묶어요. 유형을 누르면 그 유형이 나오는 일간·별자리·생명수·요일을 볼 수 있어요.",
  genderFemale: "여성",
  genderMale: "남성",
};

// TASK-1 이 유형 32개의 문구로 채운다.
export const TYPE_PAGE_COPY_KO: Readonly<Record<TypeKey, TypePageCopy>> = {};
