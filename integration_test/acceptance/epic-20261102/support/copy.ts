/**
 * epic-20261102 인수 테스트가 기대값으로 쓰는 문구 상수다.
 * 값은 화면 명세 3절(`context/TASK-1.md` 2~7절 표)에서 글자 그대로 옮겼다. 다만 epic-20261104 가 바꾸는 칸은 ADR-0029 2.9 에 따라
 * 운영 상수에서 읽는다: 홈 소개 제목과 카드 셋의 이름·설명은 `HOME_MESSAGES_KO`, 결제 안내 접힘 문구는 `CHECKOUT_FOLD_MESSAGES_KO` 와
 * `getCheckoutLegalMessages`(`KO_LEGAL_COPY`), 궁합 시작 표시의 입력 화면 제목과 결과 자리 제목은 `START_INTENT_MESSAGES`. 나머지 칸은 글자 그대로 두고 구현 상수를 읽지 않는다.
 *
 * `assertCopyEqualsAdrConstants` 는 이 상수와 ADR 상수를 글자 비교한다. TC 의 각 `it` 첫 줄에서 그 시험이 쓰는 묶음만 골라 부른다
 * (구현 task 가 자기 묶음만으로 red→green 하도록 나눴다).
 * TASK-0a 스텁에서는 ADR 상수가 비어 있어 실패하는 것이 정상이다. 그래서 `env:` 테스트는 이 함수를 부르지 않는다.
 * ADR 쪽 필드 이름이 이 상수와 한 칸씩 짝이 아닌 곳(결과 수 줄·시행일·보유 기간)은 포맷 함수 결과로 견준다.
 * 짝이 안 맞는 칸이 나오면 이 함수를 고치지 않고 TASK-0b 에 알린다.
 */

import { expect } from "vitest";

import { HOME_MESSAGES_KO } from "@/components/home/messages";
import { CHECKOUT_FOLD_MESSAGES_KO } from "@/components/open-step/checkout-messages";
import { getCheckoutLegalMessages } from "@/components/open-step/legal-editions";
import { START_INTENT_MESSAGES } from "@/components/start-intent/messages";

/** 판을 고르는 시각이다. 렌더도 같은 시계를 쓰므로 지금 판과 새 판 어느 쪽에서도 같은 글이 나온다. */
const KO_LEGAL_COPY = getCheckoutLegalMessages("ko", "luck-deep", new Date());

/** 제한 사실 문장이다. 접힘 밖에 있어야 하는 한 문장이다. */
export const RESTRICTION_SENTENCE = "열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없습니다.";

export const HOME_COPY = {
  ko: {
    introTitle: HOME_MESSAGES_KO.introTitle,
    introLead: "어느 운세든 생년월일 입력으로 시작해요. 설치나 가입은 없어요.",
    readingCountTemplate: "지금까지 <N>번 운세를 봤어요",
    readingCountExample: "지금까지 1,235번 운세를 봤어요",
    cards: {
      personal: { name: HOME_MESSAGES_KO.cards.personal.name, desc: HOME_MESSAGES_KO.cards.personal.desc },
      group: { name: HOME_MESSAGES_KO.cards.group!.name, desc: HOME_MESSAGES_KO.cards.group!.desc },
      match: { name: HOME_MESSAGES_KO.cards.match.name, desc: HOME_MESSAGES_KO.cards.match.desc },
    },
  },
  en: {
    introTitle: "Four readings from one birth date",
    introLead: "Every reading starts with your birth date. No app, no sign-up.",
    readingCountTemplate: "Fortunes read so far: <N>",
    readingCountExample: "Fortunes read so far: 1,235",
    // 그룹 카드는 영어에 없다.
    cards: {
      personal: { name: "Personal fortune", desc: "Your fortune from four readings, side by side" },
      match: { name: "Compatibility", desc: "For two. Your partner only adds a birth date from your link" },
    },
  },
} as const;

export const START_COPY = {
  ko: {
    group: {
      birthTitle: "그룹 운세를 시작해요",
      birthLead: "먼저 내 생년월일을 넣어요. 결과가 나오면 그룹 만들기 자리로 바로 가요.",
      slotHeading: "여기서 그룹 운세를 시작해요",
    },
    match: {
      birthTitle: START_INTENT_MESSAGES.ko.match!.birthTitle,
      birthLead: "먼저 내 생년월일을 넣어요. 결과가 나오면 궁합 초대 자리로 바로 가요.",
      slotHeading: START_INTENT_MESSAGES.ko.match!.slotHeading,
    },
  },
  en: {
    match: {
      birthTitle: "Start a compatibility reading",
      birthLead: "First, add your birth date. Your result opens right at the invite step.",
      slotHeading: "Start your compatibility reading here",
    },
  },
} as const;

export const FOLD_COPY = {
  toggleClosed: CHECKOUT_FOLD_MESSAGES_KO.foldOpen,
  toggleOpen: CHECKOUT_FOLD_MESSAGES_KO.foldClose,
  heading1: CHECKOUT_FOLD_MESSAGES_KO.deliveryMethodHeading,
  paragraph1: KO_LEGAL_COPY.deliveryMethod,
  heading2: "청약철회 안내",
  paragraph2:
    "열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다.",
  heading3: "누가 열 수 있나요",
  paragraph3: KO_LEGAL_COPY.anyoneOpensNotice,
  refundLink: "환불 정책 보기",
} as const;

/** 결제 화면의 동의 칸 문구(지금 글)다. */
export const CHECKOUT_CONSENT_LABEL = "열어보기를 누르면 리포트 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의합니다.";

/** 결제 화면의 결제 버튼(지금 글)이다. */
export const CHECKOUT_PAY_BUTTON = "결제하기";

export const CONSENT_COPY = {
  ko: {
    text: "어떤 기능이 많이 쓰이는지 세려고 Google Analytics 쿠키를 써요. 허용할 때만 켜져요.",
    privacyLink: "개인정보처리방침에서 자세히 보기",
    accept: "분석 쿠키 허용",
    reject: "허용 안 함",
    cookieSettings: "쿠키 설정",
    regionLabel: "분석 쿠키 동의",
  },
  en: {
    text: "We use Google Analytics cookies to count which features get used. They only turn on if you allow them.",
    privacyLink: "Details in our privacy policy",
    accept: "Allow analytics",
    reject: "Don't allow",
    cookieSettings: "Cookie settings",
    regionLabel: "Analytics cookie consent",
  },
} as const;

export const PRIVACY_GA4_COPY = {
  ko: {
    heading: "Google Analytics(분석 쿠키)",
    effectiveDateTemplate: "개정 시행일: <YYYY>년 <M>월 <D>일",
    effectiveDateExample: "개정 시행일: 2026년 11월 16일",
    h1: "처리 항목",
    processedItems:
      "분석 쿠키를 허용한 브라우저의 쿠키 식별자(_ga), 본 페이지 주소, 메인 보기·기능 카드 누름·결제 화면 보기·결제 버튼 누름 기록과 그 값(화면 꼴, 고른 카드, 상품), 브라우저·기기 종류, 나라와 도시 수준의 대략적인 접속 위치를 처리합니다. 생년월일·출생 시각·출생지·이름·연락처·결과 아이디는 보내지 않습니다.",
    h2: "처리 목적",
    purpose: "어떤 기능이 얼마나 쓰이는지와 결제 화면에서 결제 버튼까지 가는 비율을 세어 화면을 고치는 데 씁니다.",
    h3: "보유 기간",
    retention:
      "Google Analytics 는 수집한 날부터 14개월 뒤 기록을 지웁니다. 브라우저의 _ga 쿠키는 마지막 방문부터 2년 뒤 만료되며, 허용을 철회하면 바로 지웁니다.",
    h4: "국외 이전",
    transferLabels: { recipient: "받는 자", country: "나라", items: "이전 항목", method: "이전 시기와 방법" },
    transfer: {
      recipient: "Google LLC",
      country: "미국",
      items: "위 처리 항목과 같습니다.",
      method: "허용한 뒤 페이지를 보거나 버튼을 누를 때마다 인터넷으로 보냅니다.",
    },
    h5: "거부와 철회 방법",
    withdrawal:
      "분석 쿠키를 허용하지 않아도 모든 기능을 똑같이 쓸 수 있습니다. 허용한 뒤에도 쿠키 설정에서 「허용 안 함」을 고르면 수집이 멈추고 이 사이트의 _ga 쿠키를 지웁니다.",
    cookieSettingsLink: "쿠키 설정 열기",
  },
  en: {
    heading: "Google Analytics (analytics cookies)",
    effectiveDateTemplate: "Effective date of this revision: <Month> <D>, <YYYY>",
    effectiveDateExample: "Effective date of this revision: November 16, 2026",
    h1: "What we process",
    processedItems:
      "If you allow analytics cookies, we process a cookie ID (_ga), the page address, records of viewing the home page, tapping a feature card, viewing the checkout page and tapping the pay button with their values (layout, card, product), browser and device type, and approximate location at country and city level. We do not send your birth date, birth time, birthplace, name, contact details or result ID.",
    h2: "Why",
    purpose:
      "To count how much each feature is used and how many checkout views reach the pay button, so we can improve these pages.",
    h3: "How long we keep it",
    retention:
      "Google Analytics deletes the records 14 months after collection. The _ga cookie in your browser expires 2 years after your last visit, and we delete it as soon as you withdraw consent.",
    h4: "Transfer abroad",
    transferLabels: { recipient: "Recipient", country: "Country", items: "What is transferred", method: "When and how" },
    transfer: {
      recipient: "Google LLC",
      country: "United States",
      items: "The same items listed above.",
      method: "Sent over the internet each time you view a page or tap a button after allowing.",
    },
    h5: "How to refuse or withdraw",
    withdrawal:
      "You can use every feature the same way without allowing analytics cookies. After allowing, choose “Don't allow” in cookie settings to stop collection and delete this site's _ga cookie.",
    cookieSettingsLink: "Open cookie settings",
  },
} as const;

/** 위 상수에서 문자열만 평탄화한 목록이다. 빈 문자열이 있는지 볼 때 쓴다. */
export function flattenCopyStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value === null || typeof value !== "object") return [];
  return Object.values(value).flatMap(flattenCopyStrings);
}

/** 문구 상수 전부다. 개수와 빈 문자열을 세는 `env:` 테스트가 쓴다. */
export const ALL_COPY = {
  HOME_COPY,
  START_COPY,
  FOLD_COPY,
  CHECKOUT_CONSENT_LABEL,
  CHECKOUT_PAY_BUTTON,
  CONSENT_COPY,
  PRIVACY_GA4_COPY,
  RESTRICTION_SENTENCE,
} as const;

/** 문구 상수 묶음 이름이다. 구현 task 하나가 맡는 묶음이 하나씩 대응한다. */
export type CopyGroup = "home" | "start" | "fold" | "consent" | "privacy";

const ALL_COPY_GROUPS: readonly CopyGroup[] = ["home", "start", "fold", "consent", "privacy"];

/**
 * 이 파일의 상수와 ADR 상수가 글자 그대로 같은지 단언한다.
 * `groups` 로 고른 묶음만 견준다. 빼면 전부 견준다.
 * 어긋난 칸을 `파일.칸: 기대 / 실제` 로 모아 한 번에 보여 준다.
 */
export async function assertCopyEqualsAdrConstants(groups: readonly CopyGroup[] = ALL_COPY_GROUPS): Promise<void> {
  const has = (group: CopyGroup): boolean => groups.includes(group);
  const mismatches: string[] = [];
  const same = (label: string, expected: string, actual: string | undefined): void => {
    if (expected !== actual) mismatches.push(`${label}: 기대 ${JSON.stringify(expected)} / 실제 ${JSON.stringify(actual)}`);
  };

  if (has("home")) {
    const home = await import("@/components/home/messages");
    for (const locale of ["ko", "en"] as const) {
      const messages = locale === "ko" ? home.HOME_MESSAGES_KO : home.HOME_MESSAGES_EN;
      const copy = HOME_COPY[locale];
      same(`HOME_MESSAGES_${locale}.introTitle`, copy.introTitle, messages.introTitle);
      same(`HOME_MESSAGES_${locale}.introLead`, copy.introLead, messages.introLead);
      same(`formatReadingCountLine(1235, ${locale})`, copy.readingCountExample, home.formatReadingCountLine(1235, locale, messages));
      for (const [id, card] of Object.entries(copy.cards)) {
        const actual = messages.cards[id as keyof typeof messages.cards];
        same(`HOME_MESSAGES_${locale}.cards.${id}.name`, card.name, actual?.name);
        same(`HOME_MESSAGES_${locale}.cards.${id}.desc`, card.desc, actual?.desc);
      }
      if (locale === "en") same("HOME_MESSAGES_en.cards.group (없어야 한다)", "undefined", String(messages.cards.group?.name));
    }
  }

  if (has("start")) {
    const start = await import("@/components/start-intent/messages");
    for (const [locale, intents] of Object.entries(START_COPY)) {
      for (const [intent, copy] of Object.entries(intents)) {
        const actual = start.START_INTENT_MESSAGES[locale as "ko" | "en"][intent as "group" | "match"];
        same(`START_INTENT_MESSAGES.${locale}.${intent}.birthTitle`, copy.birthTitle, actual?.birthTitle);
        same(`START_INTENT_MESSAGES.${locale}.${intent}.birthLead`, copy.birthLead, actual?.birthLead);
        same(`START_INTENT_MESSAGES.${locale}.${intent}.slotHeading`, copy.slotHeading, actual?.slotHeading);
      }
    }
  }

  if (has("fold")) {
    const fold = await import("@/components/open-step/checkout-messages");
    const foldMessages = fold.CHECKOUT_FOLD_MESSAGES_KO;
    same("CHECKOUT_FOLD_MESSAGES_KO.foldOpen", FOLD_COPY.toggleClosed, foldMessages.foldOpen);
    same("CHECKOUT_FOLD_MESSAGES_KO.foldClose", FOLD_COPY.toggleOpen, foldMessages.foldClose);
    same("CHECKOUT_FOLD_MESSAGES_KO.deliveryMethodHeading", FOLD_COPY.heading1, foldMessages.deliveryMethodHeading);
    same("CHECKOUT_FOLD_MESSAGES_KO.withdrawalHeading", FOLD_COPY.heading2, foldMessages.withdrawalHeading);
    same("CHECKOUT_FOLD_MESSAGES_KO.anyoneOpensHeading", FOLD_COPY.heading3, foldMessages.anyoneOpensHeading);
    same("CHECKOUT_FOLD_MESSAGES_KO.refundLink", FOLD_COPY.refundLink, foldMessages.refundLink);
    same("CHECKOUT_RESTRICTION_SENTENCE_KO", RESTRICTION_SENTENCE, fold.CHECKOUT_RESTRICTION_SENTENCE_KO);
  }

  if (has("consent")) {
    const consent = await import("@/components/analytics/messages");
    for (const locale of ["ko", "en"] as const) {
      const messages = locale === "ko" ? consent.CONSENT_MESSAGES_KO : consent.CONSENT_MESSAGES_EN;
      for (const [field, expected] of Object.entries(CONSENT_COPY[locale])) {
        same(`CONSENT_MESSAGES_${locale}.${field}`, expected, messages[field as keyof typeof messages]);
      }
    }
  }

  if (has("privacy")) await assertPrivacyCopy(same);

  expect(mismatches, "문구 상수가 ADR 상수와 다른 칸").toEqual([]);
}

async function assertPrivacyCopy(same: (label: string, expected: string, actual: string | undefined) => void): Promise<void> {
  const privacy = await import("@/components/legal/PrivacyGa4Section");
  for (const locale of ["ko", "en"] as const) {
    const copy = PRIVACY_GA4_COPY[locale];
    const m = privacy.getPrivacyGa4Messages(locale);
    same(`getPrivacyGa4Messages(${locale}).heading`, copy.heading, m.heading);
    same(`getPrivacyGa4Messages(${locale}).processedItemsHeading`, copy.h1, m.processedItemsHeading);
    same(`getPrivacyGa4Messages(${locale}).processedItems`, copy.processedItems, m.processedItems);
    same(`getPrivacyGa4Messages(${locale}).purposeHeading`, copy.h2, m.purposeHeading);
    same(`getPrivacyGa4Messages(${locale}).purpose`, copy.purpose, m.purpose);
    same(`getPrivacyGa4Messages(${locale}).retentionHeading`, copy.h3, m.retentionHeading);
    same(`formatRetention(${locale})`, copy.retention, privacy.formatRetention(locale));
    same(`getPrivacyGa4Messages(${locale}).transferHeading`, copy.h4, m.transferHeading);
    same(`getPrivacyGa4Messages(${locale}).transferRecipientLabel`, copy.transferLabels.recipient, m.transferRecipientLabel);
    same(`getPrivacyGa4Messages(${locale}).transferRecipient`, copy.transfer.recipient, m.transferRecipient);
    same(`getPrivacyGa4Messages(${locale}).transferCountryLabel`, copy.transferLabels.country, m.transferCountryLabel);
    same(`getPrivacyGa4Messages(${locale}).transferCountry`, copy.transfer.country, m.transferCountry);
    same(`getPrivacyGa4Messages(${locale}).transferItemsLabel`, copy.transferLabels.items, m.transferItemsLabel);
    same(`getPrivacyGa4Messages(${locale}).transferItems`, copy.transfer.items, m.transferItems);
    same(`getPrivacyGa4Messages(${locale}).transferMethodLabel`, copy.transferLabels.method, m.transferMethodLabel);
    same(`getPrivacyGa4Messages(${locale}).transferMethod`, copy.transfer.method, m.transferMethod);
    same(`getPrivacyGa4Messages(${locale}).withdrawalHeading`, copy.h5, m.withdrawalHeading);
    same(`getPrivacyGa4Messages(${locale}).withdrawal`, copy.withdrawal, m.withdrawal);
    same(`getPrivacyGa4Messages(${locale}).cookieSettingsLink`, copy.cookieSettingsLink, m.cookieSettingsLink);
    same(
      `formatEffectiveDate(2026-11-16, ${locale})`,
      copy.effectiveDateExample,
      privacy.formatEffectiveDate("2026-11-16", locale, m.effectiveDateTemplate),
    );
  }
}
