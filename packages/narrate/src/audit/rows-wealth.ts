import type { AuditSource, JudgmentAuditRow } from "./judgment-audit";
import { axisRow, domainRow, type LiteratureAudit } from "./row-builders";

/** 『연해자평』 판본. 위키문헌 『淵海子平大全』 이다. 쪽에 「미완성」·「출처 미확인」 표지가 붙어 있다. */
const YUANHAI_EDITION =
  "위키문헌 『淵海子平大全』 https://zh.wikisource.org/zh-hant/%E6%B7%B5%E6%B5%B7%E5%AD%90%E5%B9%B3%E5%A4%A7%E5%85%A8 (2026-12-13 읽음, 미완성·출처 미확인 표지 있음)";

/** B2 를 뺀 재물 행 넷이 함께 쓰는 출처. 읽은 후보에서 판정의 두 쪽을 사주 값으로 가르는 조건을 찾지 못해 자체 해석이다. */
const WEALTH_SOURCE: AuditSource = {
  kind: "none",
  reason:
    "후보 (1) 『자평진전』 은 공개 판본을 읽지 못했다(위키문헌 쪽이 404 이고 ctext 는 자동 접근을 막는다). " +
    "후보 (2) 『연해자평』(위키문헌 淵海子平大全)은 「論正財」·「論偏財」·「論印綬」 를 읽었다. " +
    "B2 말고는 이 판정의 두 쪽을 십신 개수로 가르는 대목이 없었다. " +
    "B4 는 「日下時中有財官，先貧後富」 한 줄이 있으나 재성과 관성을 함께 말해 재성 위치만 보는 규칙과 견줄 수 없다. " +
    "후보 (3) 『적천수』 육친론·귀천빈부길흉수요론과 『적천수천미』 하지장은 재성으로 부자인가만 가른다. " +
    "영역 B 는 소축 사주 점수의 평균이라 문헌 한 대목으로 셀 수 없다.",
};

/** B2 축적 성향의 출처. 편재는 돈을 쓰고 정인(인수)은 돈을 묶어 둔다는 두 대목이다. */
const B2_SOURCE: AuditSource = {
  kind: "literature",
  title: { ko: "『연해자평』", en: "Yuanhai Ziping" },
  locator: {
    ko: "「論正財」 안의 「論偏財」 단락과 「論印綬」",
    en: "the \"On Indirect Wealth\" paragraph in \"On Direct Wealth\", and \"On the Seal\"",
  },
  edition: YUANHAI_EDITION,
  gist: {
    ko: "편재가 있는 사람은 손이 커서 돈을 아끼지 않고 정인이 있는 사람은 주머니를 묶어 둬요.",
    en: "Indirect Wealth makes a person open-handed with money, while the Seal makes a person keep the purse tied.",
  },
};

/**
 * B2 대조 칸. 출처는 편재(「偏財主人慷慨、不甚吝財」)와 정인(「蓋印綬畏財，主人括囊」) 두 십신만 말한다.
 * 코드는 양쪽에 식상·정재·편인을 더 넣어 출처와 어긋난다. 문장 뜻은 출처와 같은 쪽이라 반대 문장은 없다.
 */
const B2_LITERATURE: LiteratureAudit = {
  sourceRef: "『연해자평』 「論正財」 안의 「論偏財」 단락, 「論印綬」",
  sourceRule:
    "편재가 많으면 돈을 아끼지 않고 쓴다(偏財主人慷慨、不甚吝財). 정인(인수)이 많으면 돈을 묶어 둔다(印綬畏財，主人括囊). " +
    "개수 세는 법은 이 표의 해석이다: 연·월·시 천간과 네 지지 일곱 자리에서 편재와 정인을 세어 " +
    "편재가 많으면 B2_positive, 정인이 많으면 B2_negative, 같으면 판정하지 않는다.",
  verdict: "mismatch",
  meanings: {
    B2_positive: "편재가 정인보다 많아 돈을 아끼지 않고 돌려 쓴다.",
    B2_negative: "정인이 편재보다 많아 돈을 묶어 두고 모은다.",
  },
  evidence: [
    { locale: "ko", before: "편재·식상 {n} 대 정재·인성 {n}", after: "편재 {n} 대 정인 {n}" },
    {
      locale: "en",
      before: "Indirect Wealth + Output ({n}) vs Direct Wealth + Resource ({n})",
      after: "Indirect Wealth ({n}) vs Direct Resource ({n})",
    },
  ],
};

/**
 * 재물 행 다섯. 소축 B1~B4 와 영역 B 다.
 *
 * 문장은 `locales/<언어>/axes.json`·`domains.json` 에서 손으로 옮겨 적었다.
 * `judgment-audit.test.ts` 가 문장 데이터와 글자 단위로 견줘 옮김 오류를 잡는다.
 */
export const WEALTH_ROWS: readonly JudgmentAuditRow[] = [
  axisRow({
    id: "B1",
    area: "wealth",
    name: "획득 경로",
    nameEn: "Way of earning",
    source: WEALTH_SOURCE,
    positive: {
      ko: [
        "퇴근 후나 주말에 하는 일에서 더 쏠쏠하게 벌어요.",
        "한 달 수입을 물으면 딱 잘라 말하기 어려워요.",
      ],
      en: [
        "What you make after hours or on weekends often pays off better.",
        "One month is comfortable and the next is tight, and that happens a lot.",
      ],
    },
    negative: {
      ko: [
        "수입이 들쭉날쭉하면 결정까지 흔들려요.",
        "한 방을 노리기보다 꾸준히 들어오는 돈을 모을 때 더 많이 남아요.",
      ],
      en: [
        "When your income bounces around, even your decisions get shaky.",
        "Your results come from steady inflow, not from one big win.",
      ],
    },
  }),
  axisRow({
    id: "B2",
    area: "wealth",
    name: "축적 성향",
    nameEn: "Saving tendency",
    source: B2_SOURCE,
    literature: B2_LITERATURE,
    positive: {
      ko: [
        "잔고는 늘 얼마 없는데 여기저기 넣어 둔 돈은 꽤 돼요.",
        "돈을 쓰고 나면 이상하게 그만큼 다시 들어와요.",
      ],
      en: [
        "Your bank balance always looks thin, but the money you've put here and there adds up.",
        "Oddly, whatever you spend tends to find its way back to you.",
      ],
    },
    negative: {
      ko: [
        "사고 싶은 게 생겨도 한 달쯤 두고 본 다음에 사요.",
        "절대 손대지 않는 통장이 하나쯤 있어요.",
      ],
      en: [
        "Money that comes in rarely goes back out.",
        "Your savings may look slow to build, but you're the one who ends up with something left.",
      ],
    },
  }),
  axisRow({
    id: "B3",
    area: "wealth",
    name: "위험 감수",
    nameEn: "Risk appetite",
    source: WEALTH_SOURCE,
    positive: {
      ko: [
        "성공할 확률이 낮아도 잘되면 크게 버는 일에 끌려요.",
        "월급날 먼저 떼어 두는 돈이 있어야 남아요.",
      ],
      en: [
        "Long odds with a big payoff always catch your eye.",
        "You need to set money aside the day you get paid, or nothing is left.",
      ],
    },
    negative: {
      ko: [
        "빨리 불려 준다는 말에는 먼저 의심이 들어요.",
        "느려도 확실한 방법을 고르면 결국 마음이 편해요.",
      ],
      en: [
        "Products that promise to grow your money fast usually end in losses.",
        "Put it somewhere slow and steady and the interest starts earning interest.",
      ],
    },
  }),
  axisRow({
    id: "B4",
    area: "wealth",
    name: "재물 시기",
    nameEn: "Money timing",
    source: WEALTH_SOURCE,
    positive: {
      ko: [
        "스물다섯 살 때 통장만 보고 앞날을 짐작하면 틀려요.",
        "사십 대에 들어서면 돈이 모이는 속도가 눈에 띄게 빨라져요.",
      ],
      en: [
        "Judge you by your bank account at twenty-five and you'd get it wrong.",
        "After forty, the gap between your assets and your peers' starts to widen.",
      ],
    },
    negative: {
      ko: [
        "또래보다 먼저 부모님 도움 없이 살림을 꾸려요.",
        "첫 월급부터 차곡차곡 모은 게 서른 즈음 목돈이 돼요.",
      ],
      en: [
        "You stand on your own feet, without help from your parents, earlier than your peers.",
        "What you save steadily from your first paycheck adds up to a real sum by around thirty.",
      ],
    },
  }),
  domainRow({
    domain: "B",
    area: "wealth",
    name: "재물 영역 문장",
    nameEn: "Money summary",
    source: WEALTH_SOURCE,
    subAxes: ["B1", "B2", "B3", "B4"],
    positive: {
      ko: {
        headline: "버는 달과 못 버는 달이 크게 갈리는 편이에요.",
        copy: "돈이 몰려 들어왔다가 한동안 뜸해요. 통장에 그냥 두면 어느새 다 빠져나가요.",
        points: [
          "월급 하나로는 늘 뭔가 모자란 느낌이에요.",
          "중고 거래나 부업처럼 돈이 빨리 도는 일에서 손에 쥐는 게 생겨요.",
          "보너스 들어온 달에 큰 걸 사고 그다음 석 달을 아끼는 일이 반복돼요.",
          "월세나 구독료 같은 고정비만 낮춰 둬도 불안이 절반은 줄어요.",
          "돈 들어온 날 쓸 데를 미리 정해 두면 남는 게 확 달라져요.",
        ],
      },
      en: {
        headline: "Your money grows when you keep it moving, not when you lock it away.",
        copy: "Money tends to pour in all at once and then go quiet for a while. Leave it sitting in the bank and it somehow leaks away; put it into something that keeps it turning, like a side hustle or a small business, and it grows.",
        points: [
          "One salary always feels like it's not quite enough.",
          "Fast-moving things like reselling or side gigs are where money actually lands in your hands.",
          "You buy something big the month a bonus comes in, then scrimp for the next three, and the cycle repeats.",
          "Just lowering fixed costs like rent and subscriptions cuts your money worries in half.",
          "Decide where the money goes on the day it arrives, and what's left over looks very different.",
        ],
      },
    },
    negative: {
      ko: {
        headline: "남들 쓸 때 안 쓰는 사람이에요.",
        copy: "버는 재주보다 안 쓰는 재주가 좋아요. 남들 여행 갈 때 적금 붓던 게 마흔쯤 되면 눈에 보이는 차이가 돼요.",
        points: [
          "월급처럼 들어오는 날이 정해진 돈이 있어야 계획이 잘 서요.",
          "적금처럼 오래 묵혀 두는 돈이 마음 편해요.",
          "남들 다 한다는 재테크는 늘 한발 늦게 들어가요.",
          "갑자기 큰돈 나갈 일이 생겨도 따로 모아 둔 게 있는 편이에요.",
          "나이가 들수록 또래보다 모아 둔 돈이 눈에 띄게 많아져요.",
        ],
      },
      en: {
        headline: "It builds up slowly, but once it's in, it rarely leaves.",
        copy: "You're better at not spending than at earning. What you put into savings while others went on trips turns into a visible difference by around forty.",
        points: [
          "Your judgment is best when money arrives on a set day, like payday.",
          "Slow products like savings plans and pensions suit you.",
          "If you jump in after hearing everyone else made money, you usually buy at the top.",
          "When a big expense suddenly comes up, you usually have something set aside.",
          "Get together with your peers after forty and the difference in savings is clear.",
        ],
      },
    },
    nuance: {
      ko: "돈 문제만큼은 시기마다 판단이 크게 바뀌어요. 작년에 모으던 사람이 올해는 크게 쓰는 식이죠.",
      en: "When it comes to money, your approach swings a lot from one period to the next. The person who was saving last year is spending big this year.",
    },
  }),
];
