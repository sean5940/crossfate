/**
 * 이번 주·올해·상세 자리·결제 화면 문구의 스텁이다 (ADR-0006 6절 `messages.ts`). TASK-4 이후 채운다.
 * 스텁의 문구는 모두 빈 문자열이다. 값은 화면 명세 UX-fortune-calendar-01~04·07·08 의 3절 표와 글자 그대로 채운다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import type { WeekKey } from "@/server/fortune-calendar/kst-period";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

/** '이번 주 운세', '이번 주 운세는 <M>월 <D>일 월요일에 바뀌어요.' */
export interface WeekAreaMessages {
  title: string;
  nextChange: (monday: WeekKey) => string;
  homeScreen: string;
}

export const WEEK_AREA_MESSAGES_KO: WeekAreaMessages = {
  title: "",
  nextChange: () => "",
  homeScreen: "",
};

/** '<YYYY>년 올해 운세', '올해 운세는 <YYYY>년 1월 1일에 바뀌어요.' */
export interface YearAreaMessages {
  title: (year: number) => string;
  nextChange: (year: number) => string;
  homeScreen: string;
}

export const YEAR_AREA_MESSAGES_KO: YearAreaMessages = {
  title: () => "",
  nextChange: () => "",
  homeScreen: "",
};

/** '<YYYY>년 두 사람' */
export const YEAR_MATCH_TITLE_KO: (year: number) => string = () => "";

export interface PreOpenMessages {
  tocHeading: string;
  preOpenNotice: string;
  openNotice: string;
  openButton: string;
  opening: string;
  errorServer: string;
  errorOffline: string;
}

export interface NotBoughtMessages {
  intro: string;
  contents: readonly string[];
  buyButton: string;
}

export interface PeriodDeepMessages {
  title: string;
  notBought: NotBoughtMessages;
  preOpen: PreOpenMessages;
  paidNotice: string;
  pastHeading: string;
  pastItem: (periodKey: string) => string;
}

/**
 * 지금 기간이면 title 이 '이번 주 상세'·'<YYYY>년 올해 상세'·'내 기준 그룹 상세', 지난 기간이면 '<M>월 <D>일 주 상세'·'<YYYY>년 올해 상세' 다.
 * group-deep 의 buyButton 은 '<YYYY>년 그룹 상세 구매하기 · 1,000원' 이다.
 */
export function periodDeepMessagesKo(_product: PeriodProduct, _periodKey: string, _isCurrent: boolean): PeriodDeepMessages {
  return {
    title: "",
    notBought: { intro: "", contents: [], buyButton: "" },
    preOpen: { tocHeading: "", preOpenNotice: "", openNotice: "", openButton: "", opening: "", errorServer: "", errorOffline: "" },
    paidNotice: "",
    pastHeading: "",
    pastItem: () => "",
  };
}

export interface PeriodCheckoutMessages {
  productName: string;
  target: string;
  price: string;
  description: string;
  deliveryMethodHeading: string;
  deliveryMethod: string;
  withdrawalHeading: string;
  withdrawalNotice: string;
  openNotice: string;
  consentLabel: string;
  payButton: string;
}

/** target 은 periodKey 로 채운다. */
export function periodCheckoutMessagesKo(_product: PeriodProduct, _periodKey: string): PeriodCheckoutMessages {
  return {
    productName: "",
    target: "",
    price: "",
    description: "",
    deliveryMethodHeading: "",
    deliveryMethod: "",
    withdrawalHeading: "",
    withdrawalNotice: "",
    openNotice: "",
    consentLabel: "",
    payButton: "",
  };
}
