/**
 * 이번 주·올해·상세 자리·결제 화면 문구의 스텁이다 (ADR-0006 6절 `messages.ts`). TASK-4 이후 채운다.
 * 스텁의 문구는 모두 빈 문자열이다. 값은 화면 명세 UX-fortune-calendar-01~04·07·08 의 3절 표와 글자 그대로 채운다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import type { FortuneScreens } from "@/i18n/fortune-calendar-screens";
import { fillTemplate } from "@/lib/fill-template";
import { formatMonthDay, formatMonthDayWeekday, screenYear } from "@/server/fortune-calendar/date-format";
import { formatMonthDayKo, formatMonthDayWeekdayKo } from "@/server/fortune-calendar/kst-period";
import type { WeekKey } from "@/server/fortune-calendar/kst-period";
import type { PeriodProduct } from "@/server/purchases/purchase-store";

const HOME_SCREEN_NOTICE_KO = "이 주소를 홈 화면에 추가하거나 즐겨찾기에 넣어 두고 다시 찾아오세요.";

/** 이번 주 상세의 담긴 것·목차·섹션 제목이다 (화면 명세 01). */
export const WEEK_DEEP_TITLES_KO = ["상세 풀이", "데이트 코스", "로또 번호 5게임"] as const;

/** 올해 상세의 담긴 것·목차·섹션 제목이다 (화면 명세 03, ADR-0005 `YEAR_DEEP_SECTION_TITLES`). */
const YEAR_DEEP_TITLES_KO = ["올해의 큰 흐름", "달마다 흐름", "올해의 조언"] as const;

const GROUP_DEEP_TITLES_KO = ["일하는 방식 점수", "일하는 방식 풀이", "같이 일하는 요령"] as const;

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

/** '<YYYY>년 운세', '올해 운세는 <YYYY>년 1월 1일에 바뀌어요.' */
export interface YearAreaMessages {
  title: (year: number) => string;
  nextChange: (year: number) => string;
  homeScreen: string;
}

export const YEAR_AREA_MESSAGES_KO: YearAreaMessages = {
  title: (year) => `${year}년 운세`,
  nextChange: (year) => `올해 운세는 ${year}년 1월 1일에 바뀌어요.`,
  homeScreen: HOME_SCREEN_NOTICE_KO,
};

/** '<YYYY>년 두 사람' */
export const YEAR_MATCH_TITLE_KO: (year: number) => string = (year) => `${year}년 두 사람`;

/** 아래 세 함수의 `copy` 는 `fortuneScreens(locale)` 이다. undefined 면 한국어 상수다. */
export function weekAreaMessages(copy: FortuneScreens | undefined): WeekAreaMessages {
  if (copy === undefined) return WEEK_AREA_MESSAGES_KO;
  return {
    title: copy.week.title,
    nextChange: (monday) => fillTemplate(copy.week.nextChange, { date: formatMonthDayWeekday(copy.dates, monday) }),
    homeScreen: copy.homeScreen,
  };
}

export function yearAreaMessages(copy: FortuneScreens | undefined): YearAreaMessages {
  if (copy === undefined) return YEAR_AREA_MESSAGES_KO;
  return {
    title: (year) => fillTemplate(copy.year.title, { year: screenYear(copy.dates, year) }),
    nextChange: (year) => fillTemplate(copy.year.nextChange, { year: screenYear(copy.dates, year) }),
    homeScreen: copy.homeScreen,
  };
}

export function yearMatchTitle(copy: FortuneScreens | undefined, year: number): string {
  return copy === undefined ? YEAR_MATCH_TITLE_KO(year) : fillTemplate(copy.year.matchTitle, { year: screenYear(copy.dates, year) });
}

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

/** 이번 주 상세의 섹션 제목 셋과 숫자 줄 아래 한 줄이다. */
export interface WeekBodyMessages {
  titles: readonly string[];
  numbersNote: string;
}

export const WEEK_BODY_MESSAGES_KO: WeekBodyMessages = { titles: WEEK_DEEP_TITLES_KO, numbersNote: LOTTO_NOTE_KO };

/**
 * `notBought`·`preOpen`·`paidNotice` 는 결제가 있는 한국어 화면에만 있다. 한국어 밖에서는 결제를 받지 않아 구매·열기 자리를 그리지 않는다.
 * `weekBody` 가 없으면 한국어 제목이다.
 */
export interface PeriodDeepMessages {
  title: string;
  notBought?: NotBoughtMessages;
  preOpen?: PreOpenMessages;
  paidNotice?: string;
  pastHeading: string;
  pastItem: (periodKey: string) => string;
  weekBody?: WeekBodyMessages;
}

/** 구매·열기 문구를 모두 갖춘 한국어 문구다. */
export type SoldPeriodDeepMessages = PeriodDeepMessages &
  Required<Pick<PeriodDeepMessages, "notBought" | "preOpen" | "paidNotice">>;

/** `copy` 가 undefined 면 `periodDeepMessagesKo` 그대로다. */
export function periodDeepMessages(
  copy: FortuneScreens | undefined,
  product: PeriodProduct,
  periodKey: string,
  isCurrent: boolean,
): PeriodDeepMessages {
  if (copy === undefined) return periodDeepMessagesKo(product, periodKey, isCurrent);
  if (product !== "week-deep") {
    const yearOf = (key: string) => screenYear(copy.dates, Number(key));
    const pastItem = (key: string) => fillTemplate(copy.year.pastItem, { year: yearOf(key) });
    return product === "group-deep"
      ? { title: copy.groupPage.deepTitle, pastHeading: copy.groupPage.pastHeading, pastItem }
      : { title: fillTemplate(copy.year.deepTitle, { year: yearOf(periodKey) }), pastHeading: copy.year.pastHeading, pastItem };
  }
  return {
    title: isCurrent ? copy.week.deepTitle : fillTemplate(copy.week.pastDeepTitle, { date: formatMonthDay(copy.dates, periodKey) }),
    pastHeading: copy.week.pastHeading,
    pastItem: (key) => fillTemplate(copy.week.pastItem, { date: formatMonthDay(copy.dates, key) }),
    weekBody: { titles: copy.week.sectionTitles, numbersNote: copy.week.numbersNote },
  };
}

/**
 * 지금 기간이면 title 이 '이번 주 자세한 풀이'·'<YYYY>년 자세한 풀이'·'동료별 자세한 풀이', 지난 기간이면 '<M>월 <D>일 주 자세한 풀이'·'<YYYY>년 자세한 풀이' 다.
 * group-deep 의 buyButton 은 '<YYYY>년 풀이 1,000원 결제하기' 다.
 */
export function periodDeepMessagesKo(product: PeriodProduct, periodKey: string, isCurrent: boolean): SoldPeriodDeepMessages {
  switch (product) {
    case "week-deep":
      return {
        title: isCurrent ? "이번 주 자세한 풀이" : `${formatMonthDayKo(periodKey)} 주 자세한 풀이`,
        notBought: {
          intro: "이 궁합의 이번 주에 맞춘 자세한 풀이가 담겨요. 사면 이 궁합 링크로 여는 누구나 볼 수 있어요.",
          contents: WEEK_DEEP_TITLES_KO,
          buyButton: "1,000원 결제하기",
        },
        preOpen: {
          tocHeading: "목차",
          preOpenNotice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 이번 주 자세한 풀이 제공이 시작돼요.",
          openNotice: "이 궁합 링크를 가진 사람은 짝을 포함해 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
          openButton: "열어보기",
          opening: "여는 중…",
          errorServer: "이번 주 자세한 풀이를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
          errorOffline: "인터넷에 연결되어 있지 않아 이번 주 자세한 풀이를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
        },
        paidNotice: `결제가 확인됐어요. ${formatMonthDayWeekdayKo(periodKey)}부터 시작하는 주의 자세한 풀이예요.`,
        pastHeading: "지난 주 자세한 풀이",
        pastItem: (key) => `${formatMonthDayKo(key)} 주`,
      };
    case "year-deep":
      return {
        title: `${Number(periodKey)}년 자세한 풀이`,
        notBought: {
          intro: "이 결과의 올해에 맞춘 자세한 풀이가 담겨요. 산 해의 풀이는 해가 바뀐 뒤에도 다시 볼 수 있어요.",
          contents: YEAR_DEEP_TITLES_KO,
          buyButton: "1,000원 결제하기",
        },
        preOpen: {
          tocHeading: "목차",
          preOpenNotice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 올해 자세한 풀이 제공이 시작돼요.",
          openNotice: "이 결과 링크를 가진 사람은 누구나 열 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
          openButton: "열어보기",
          opening: "여는 중…",
          errorServer: "올해 자세한 풀이를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
          errorOffline: "인터넷에 연결되어 있지 않아 올해 자세한 풀이를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
        },
        paidNotice: `결제가 확인됐어요. ${Number(periodKey)}년 자세한 풀이예요.`,
        pastHeading: "지난해 풀이",
        pastItem: (key) => `${Number(key)}년`,
      };
    case "group-deep":
      return {
        title: "동료별 자세한 풀이",
        notBought: {
          intro: "동료마다 일하는 방식 점수와 풀이, 그해 같이 일하는 요령이 담겨요. 나를 기준으로 본 풀이만 열리고, 산 뒤 들어오는 동료도 더해져요.",
          contents: GROUP_DEEP_TITLES_KO,
          buyButton: `${Number(periodKey)}년 풀이 1,000원 결제하기`,
        },
        preOpen: {
          tocHeading: "목차",
          preOpenNotice: "열어보면 단순 변심으로는 환불할 수 없어요. 열어보기를 누르는 순간 동료별 자세한 풀이 제공이 시작돼요.",
          openNotice: "동료별 자세한 풀이는 내 결과가 저장된 이 브라우저에서만 열 수 있고, 열면 그때부터 단순 변심으로는 환불할 수 없어요.",
          openButton: "열어보기",
          opening: "여는 중…",
          errorServer: "동료별 자세한 풀이를 열지 못했어요. 열어보기를 다시 눌러 주세요.",
          errorOffline: "인터넷에 연결되어 있지 않아 동료별 자세한 풀이를 열지 못했어요. 연결을 확인하고 열어보기를 다시 눌러 주세요.",
        },
        paidNotice: `결제가 확인됐어요. ${Number(periodKey)}년 동료별 자세한 풀이예요.`,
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

const CHECKOUT_PRICE_KO = "1,000원 · 한 번만 결제";
const CHECKOUT_DELIVERY_HEADING_KO = "상품 제공 방법";
const CHECKOUT_WITHDRAWAL_HEADING_KO = "청약철회 안내";
const CHECKOUT_WITHDRAWAL_NOTICE_KO =
  "열어보기를 누르기 전에는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하면 결제 금액 전액을 환불해 드려요. 열어보기를 누른 뒤에는 단순 변심으로는 환불할 수 없어요.";
const CHECKOUT_PAY_BUTTON_KO = "결제하기";

/** 결제 화면 문구다 (화면 명세 02·04·08 3절 표). target 은 periodKey 로 채운다. */
export function periodCheckoutMessagesKo(product: PeriodProduct, periodKey: string): PeriodCheckoutMessages {
  const common = {
    price: CHECKOUT_PRICE_KO,
    deliveryMethodHeading: CHECKOUT_DELIVERY_HEADING_KO,
    withdrawalHeading: CHECKOUT_WITHDRAWAL_HEADING_KO,
    withdrawalNotice: CHECKOUT_WITHDRAWAL_NOTICE_KO,
    payButton: CHECKOUT_PAY_BUTTON_KO,
  };
  switch (product) {
    case "week-deep":
      return {
        ...common,
        productName: "이번 주 자세한 풀이",
        target: `대상: 이 궁합 · ${formatMonthDayKo(periodKey)}(월)부터 시작하는 주`,
        description:
          "상세 풀이, 데이트 코스, 로또 번호 5게임(1부터 45까지의 수 가운데 6개씩 5줄, 재미로 보는 번호)이 담겨요.",
        deliveryMethod:
          "결제가 확인되면 궁합 화면에 이번 주 자세한 풀이 목차와 열어보기 버튼이 보여요. 열어보기를 눌러야 풀이가 열리고 그때 제공이 시작돼요. 산 주가 지난 뒤에도 같은 내용을 다시 볼 수 있어요.",
        openNotice:
          "결제가 확인되면 이 궁합 링크를 가진 사람은 짝을 포함해 누구나 어느 브라우저에서나 열어보기를 누를 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
        consentLabel:
          "열어보기를 누르면 이번 주 자세한 풀이 제공이 시작되고, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의해요.",
      };
    case "year-deep":
      return {
        ...common,
        productName: "올해 자세한 풀이",
        target: `대상: 이 결과 · ${Number(periodKey)}년`,
        description: "그해 운세를 달마다 풀어 쓴 자세한 풀이가 담겨요.",
        deliveryMethod:
          "결제가 확인되면 결과 화면에 올해 자세한 풀이 목차와 열어보기 버튼이 보여요. 열어보기를 눌러야 풀이가 열리고 그때 제공이 시작돼요. 해가 바뀐 뒤에도 산 해의 풀이를 다시 볼 수 있고, 새해 풀이는 따로 사야 해요.",
        openNotice:
          "결제가 확인되면 이 결과 링크를 가진 사람은 누구나 어느 브라우저에서나 열어보기를 누를 수 있고, 누가 열든 그때부터 단순 변심으로는 환불할 수 없어요.",
        consentLabel:
          "열어보기를 누르면 올해 자세한 풀이 제공이 시작되고, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의해요.",
      };
    case "group-deep":
      return {
        ...common,
        productName: "동료별 자세한 풀이",
        target: `대상: 이 그룹의 내 기준 · ${Number(periodKey)}년`,
        description:
          "그룹 동료마다 일하는 방식 점수와 풀이, 그해 같이 일하는 요령이 담겨요. 일하는 방식 점수와 풀이는 해가 바뀌어도 같고, 같이 일하는 요령은 산 해의 것만 열려요. 산 뒤 들어오는 동료도 추가 결제 없이 더해져요.",
        deliveryMethod:
          "결제가 확인되면 그룹 화면에 동료별 자세한 풀이 목차와 열어보기 버튼이 보여요. 열어보기를 눌러야 풀이가 열리고 그때 제공이 시작돼요. 해가 바뀐 뒤에도 산 해의 풀이를 다시 볼 수 있어요. 그룹이 지워지거나 내가 그룹에서 나가도 산 풀이는 그때의 동료로 내 결과 화면에서 계속 볼 수 있어요.",
        openNotice:
          "결제가 확인되면 동료별 자세한 풀이는 내 결과가 저장된 이 브라우저에서만 열 수 있고, 열면 그때부터 단순 변심으로는 환불할 수 없어요. 다른 동료에게는 내가 산 풀이가 열리지 않아요.",
        consentLabel:
          "열어보기를 누르면 동료별 자세한 풀이 제공이 시작되고, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없다는 데 동의해요.",
      };
    default: {
      const unreachable: never = product;
      return unreachable;
    }
  }
}
