/**
 * 이번 주·올해·상세 자리·결제 화면 문구의 스텁이다 (ADR-0006 6절 `messages.ts`). TASK-4 이후 채운다.
 * 스텁의 문구는 모두 빈 문자열이다. 값은 화면 명세 UX-fortune-calendar-01~04·07·08 의 3절 표와 글자 그대로 채운다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import { formatMonthDayKo, formatMonthDayWeekdayKo } from "@/server/fortune-calendar/kst-period";
import type { WeekKey } from "@/server/fortune-calendar/kst-period";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

const HOME_SCREEN_NOTICE_KO = "이 주소를 홈 화면에 추가하거나 즐겨찾기에 넣어 두고 다시 찾아오세요.";

/** 이번 주 상세의 담긴 것·목차·섹션 제목이다 (화면 명세 01). */
export const WEEK_DEEP_TITLES_KO = ["상세 풀이", "데이트 코스", "로또 번호 5게임"] as const;

/** 올해 상세의 담긴 것·목차·섹션 제목이다 (화면 명세 03, ADR-0005 `YEAR_DEEP_SECTION_TITLES`). */
const YEAR_DEEP_TITLES_KO = ["올해의 큰 흐름", "달마다 흐름", "올해의 조언"] as const;

const GROUP_DEEP_TITLES_KO = ["축별 점수", "축별 풀이", "같이 일하는 요령"] as const;

/** 로또 번호 줄 아래 한 줄이다 (화면 명세 01). */
export const LOTTO_NOTE_KO = "재미로 보는 번호예요.";

/** '이번 주 운세', '이번 주 운세는 <M>월 <D>일 월요일에 바뀌어요.' */
export interface WeekAreaMessages {
  title: string;
  nextChange: (monday: WeekKey) => string;
  homeScreen: string;
}

export const WEEK_AREA_MESSAGES_KO: WeekAreaMessages = {
  title: "이번 주 운세",
  nextChange: (monday) => `이번 주 운세는 ${formatMonthDayKo(monday)} 월요일에 바뀌어요.`,
  homeScreen: HOME_SCREEN_NOTICE_KO,
};

/** '<YYYY>년 올해 운세', '올해 운세는 <YYYY>년 1월 1일에 바뀌어요.' */
export interface YearAreaMessages {
  title: (year: number) => string;
  nextChange: (year: number) => string;
  homeScreen: string;
}

export const YEAR_AREA_MESSAGES_KO: YearAreaMessages = {
  title: (year) => `${year}년 올해 운세`,
  nextChange: (year) => `올해 운세는 ${year}년 1월 1일에 바뀌어요.`,
  homeScreen: HOME_SCREEN_NOTICE_KO,
};

/** '<YYYY>년 두 사람' */
export const YEAR_MATCH_TITLE_KO: (year: number) => string = (year) => `${year}년 두 사람`;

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
export function periodDeepMessagesKo(product: PeriodProduct, periodKey: string, isCurrent: boolean): PeriodDeepMessages {
  switch (product) {
    case "week-deep":
      return {
        title: isCurrent ? "이번 주 상세" : `${formatMonthDayKo(periodKey)} 주 상세`,
        notBought: {
          intro: "이 궁합의 이번 주에 맞춘 상세가 담겨요. 사면 이 궁합 링크로 여는 누구나 볼 수 있어요.",
          contents: WEEK_DEEP_TITLES_KO,
          buyButton: "이번 주 상세 구매하기 · 1,000원",
        },
        preOpen: {
          tocHeading: "목차",
          preOpenNotice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 이번 주 상세 제공이 시작돼요.",
          openNotice: "이 궁합 링크를 가진 사람은 짝을 포함해 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
          openButton: "열어보기",
          opening: "여는 중…",
          errorServer: "이번 주 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
          errorOffline: "인터넷에 연결되어 있지 않아 이번 주 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
        },
        paidNotice: `결제가 확인됐어요. ${formatMonthDayWeekdayKo(periodKey)}부터 시작하는 주의 이번 주 상세예요.`,
        pastHeading: "지난 주 상세",
        pastItem: (key) => `${formatMonthDayKo(key)} 주`,
      };
    case "year-deep":
      return {
        title: `${Number(periodKey)}년 올해 상세`,
        notBought: {
          intro: "이 결과의 올해에 맞춘 상세가 담겨요. 산 해의 상세는 해가 바뀐 뒤에도 다시 볼 수 있어요.",
          contents: YEAR_DEEP_TITLES_KO,
          buyButton: "올해 상세 구매하기 · 1,000원",
        },
        preOpen: {
          tocHeading: "목차",
          preOpenNotice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 올해 상세 제공이 시작돼요.",
          openNotice: "이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
          openButton: "열어보기",
          opening: "여는 중…",
          errorServer: "올해 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
          errorOffline: "인터넷에 연결되어 있지 않아 올해 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
        },
        paidNotice: `결제가 확인됐어요. ${Number(periodKey)}년 올해 상세예요.`,
        pastHeading: "지난해 올해 상세",
        pastItem: (key) => `${Number(key)}년`,
      };
    case "group-deep":
      return {
        title: "내 기준 그룹 상세",
        notBought: {
          intro: "동료마다 일하는 방식 축별 점수와 풀이, 그해 같이 일하는 요령이 담겨요. 내 기준 상세만 열리고, 산 뒤 들어오는 동료도 더해져요.",
          contents: GROUP_DEEP_TITLES_KO,
          buyButton: `${Number(periodKey)}년 그룹 상세 구매하기 · 1,000원`,
        },
        preOpen: {
          tocHeading: "목차",
          preOpenNotice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 그룹 상세 제공이 시작돼요.",
          openNotice: "내 기준 그룹 상세는 내 결과가 저장된 이 브라우저에서만 열 수 있고, 열면 그때부터 단순 변심으로는 환불할 수 없어요.",
          openButton: "열어보기",
          opening: "여는 중…",
          errorServer: "그룹 상세를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
          errorOffline: "인터넷에 연결되어 있지 않아 그룹 상세를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
        },
        paidNotice: `결제가 확인됐어요. ${Number(periodKey)}년 내 기준 그룹 상세예요.`,
        pastHeading: "지난해 같이 일하는 요령",
        pastItem: (key) => `${Number(key)}년`,
      };
    default: {
      const unreachable: never = product;
      return unreachable;
    }
  }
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
