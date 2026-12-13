import type { AuditSource, JudgmentAuditRow } from "./judgment-audit";
import { axisRow, domainRow } from "./row-builders";

/** 사업 행 다섯이 함께 쓰는 출처. 읽은 후보에서 판정의 두 쪽을 사주 값으로 가르는 조건을 찾지 못해 자체 해석이다. */
const BUSINESS_SOURCE: AuditSource = {
  kind: "none",
  reason:
    "후보 (1) 『자평진전』 은 공개 판본을 읽지 못했다(위키문헌 쪽이 404 다). " +
    "후보 (2) 『적천수』 귀천빈부길흉수요론(위키문헌 집요본 41편)과 『적천수천미』 하지장(김승종·김기승 2021 옮김)은 관성으로 귀한가만 가르고 소속·성장·인정·압박을 가르는 조건을 적지 않았다. " +
    "후보 (3) 『연해자평』(위키문헌 淵海子平大全)에서는 D1~D4 의 두 쪽을 십신 개수로 가르는 대목을 찾지 못했다. " +
    "영역 D 는 소축 사주 점수의 평균이라 문헌 한 대목으로 셀 수 없다.",
};

/**
 * 사업 행 다섯. 소축 D1~D4 와 영역 D(일)다. 사업을 영역 D 로 보는 것은 가정이다.
 *
 * 문장은 `locales/<언어>/axes.json`·`domains.json` 에서 손으로 옮겨 적었다.
 * `judgment-audit.test.ts` 가 문장 데이터와 글자 단위로 견줘 옮김 오류를 잡는다.
 */
export const BUSINESS_ROWS: readonly JudgmentAuditRow[] = [
  axisRow({
    id: "D1",
    area: "business",
    name: "소속 형태",
    nameEn: "Type of affiliation",
    source: BUSINESS_SOURCE,
    positive: {
      ko: [
        "출퇴근과 보고가 빡빡하면 실력이 반토막 나요.",
        "결과만 보는 곳에서 인정받아요.",
      ],
      en: [
        "Strict hours and constant reporting cut your ability in half.",
        "You get recognized in places that only look at results.",
      ],
    },
    negative: {
      ko: [
        "혼자 다 떠안는 일에선 금방 지쳐요.",
        "맡은 게 분명할 때 일이 빨리 늘어요.",
      ],
      en: [
        "Work where you carry everything alone wears you out fast.",
        "You improve quickly when your role is clearly defined.",
      ],
    },
  }),
  axisRow({
    id: "D2",
    area: "business",
    name: "성장 방식",
    nameEn: "Way of growing",
    source: BUSINESS_SOURCE,
    positive: {
      ko: [
        "관심 있는 분야가 늘 서너 개는 돼요.",
        "다른 분야로 넘어갈 때 연봉이 크게 오르는 일이 많아요.",
      ],
      en: [
        "Doing just one thing for a long time wears you out, and the results dry up.",
        "Your pay often jumps when you switch fields.",
      ],
    },
    negative: {
      ko: [
        "이것저것 손대기 시작하면 하던 일까지 흐트러져요.",
        "한 가지를 오래 판 사람한테 결국 일이 몰려요.",
      ],
      en: [
        "Doing lots of things a little leaves you with nothing to show.",
        "In the end, the work flows to the person who's dug into one field the longest.",
      ],
    },
  }),
  axisRow({
    id: "D3",
    area: "business",
    name: "인정 경로",
    nameEn: "Path to recognition",
    source: BUSINESS_SOURCE,
    positive: {
      ko: [
        "눈에 안 띄는 일만 맡으면 한 일이 묻혀요.",
        "말 잘하고 표현 잘하는 게 그대로 실적이 돼요.",
      ],
      en: [
        "If you only get the behind-the-scenes work, what you do gets buried.",
        "Speaking well and expressing yourself well count directly as results.",
      ],
    },
    negative: {
      ko: [
        "포장을 잘해야 하는 곳에선 손해를 봐요.",
        "성과가 숫자로 드러나는 곳에서 금방 두각을 나타내요.",
      ],
      en: [
        "Places where you have to package yourself well work against you.",
        "Where things are proven in numbers, recognition comes fast.",
      ],
    },
  }),
  axisRow({
    id: "D4",
    area: "business",
    name: "압박 내성",
    nameEn: "Pressure tolerance",
    source: BUSINESS_SOURCE,
    positive: {
      ko: [
        "마감이 없으면 일이 시작되지 않아요.",
        "급한 일이 터졌을 때 판단이 제일 정확해요.",
      ],
      en: [
        "Without a deadline, the work never gets started.",
        "When something urgent blows up, your judgment is at its sharpest.",
      ],
    },
    negative: {
      ko: [
        "위에서 몰아붙이면 오히려 실수가 늘어요.",
        "시간을 넉넉히 주면 기대보다 훨씬 잘해요.",
      ],
      en: [
        "When the higher-ups push hard, you freeze up.",
        "With plenty of time, you deliver more than anyone expected.",
      ],
    },
  }),
  domainRow({
    domain: "D",
    area: "business",
    name: "일 영역 문장",
    nameEn: "Work summary",
    source: BUSINESS_SOURCE,
    subAxes: ["D1", "D2", "D3", "D4"],
    positive: {
      ko: {
        headline: "새 일을 맡은 첫 달에 제일 잘하는 사람이에요.",
        copy: "한 우물만 팔 때보다 여러 일에 손댈 때 기회가 와요. 같은 일을 오래 하면 싫증이 나요.",
        points: [
          "이직을 몇 번 해도 이력서가 좋아 보여요.",
          "경력이 한 줄로 쭉 오르기보다 계단처럼 뛰어요.",
          "새로 뭘 시작하는 일을 맡기면 신이 나요.",
          "매일 같은 서류만 넘기는 일에선 한 만큼 평가를 못 받아요.",
          "사람과 정보가 많이 오가는 일을 할 때 좋은 제안이 먼저 들어와요.",
        ],
      },
      en: {
        headline: "The more you broaden your work, the better things go.",
        copy: "Opportunities come from many directions rather than from digging one well. Do the same work too long and you get stiff; you're at your best in the first month after switching teams or taking on something new.",
        points: [
          "Even after a few job changes, your résumé still looks good.",
          "Your career jumps up in steps rather than climbing in a straight line.",
          "You get excited when you're asked to launch something new.",
          "Pushing the same paperwork every day, you don't get credit for what you do.",
          "Opportunities come first in work where lots of people and information pass through.",
        ],
      },
    },
    negative: {
      ko: {
        headline: "한 우물을 깊게 팔수록 대신할 사람이 없어져요.",
        copy: "한 분야에서 쌓은 시간이 그대로 실력이 돼요. 여기저기 얕게 건드리면 남는 게 없고 한곳에 오래 있을 때 몸값이 올라요.",
        points: [
          "삼 년만 버티면 그 분야에서 이름이 알려지기 시작해요.",
          "자격증이나 경력처럼 내보일 수 있는 게 연봉 협상 때 힘이 돼요.",
          "자주 옮겨 다니면 대체로 손해로 돌아와요.",
          "말보다 결과로 평가하는 곳에서 빨리 인정받아요.",
          "밤새 끝낸 일을 팀장이 자기 보고로 올려도 아무 말 안 하는 편이에요.",
        ],
      },
      en: {
        headline: "The deeper you dig one well, the harder you are to replace.",
        copy: "The time you put into one field becomes your edge. Dabbling here and there leaves you with nothing, and your value goes up when you stay in one place for a long time.",
        points: [
          "Stick with it for three years and people in your field start to know your name.",
          "Things you can show, like certifications and experience, help when you negotiate pay.",
          "Moving around a lot usually works against you.",
          "You get recognized quickly in places that judge by results rather than talk.",
          "Even when your manager passes off your all-nighter as their own report, you tend to say nothing.",
        ],
      },
    },
    nuance: {
      ko: "일에서 바라는 게 하나로 안 정해져요. 안정도 원하고 새 일도 원해서 이직 제안 앞에서 오래 고민해요.",
      en: "What you want from work won't settle into one thing. You want stability and you want something new, so a job offer can leave you torn for a long time.",
    },
  }),
];
