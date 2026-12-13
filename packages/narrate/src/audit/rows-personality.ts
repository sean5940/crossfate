import type { AuditSource, JudgmentAuditRow } from "./judgment-audit";
import { axisRow, domainRow } from "./row-builders";

/** 성격 행 다섯이 함께 쓰는 출처. 읽은 후보에서 판정의 두 쪽을 사주 값으로 가르는 조건을 찾지 못해 자체 해석이다. */
const PERSONALITY_SOURCE: AuditSource = {
  kind: "none",
  reason:
    "후보 (1) 『적천수』 성정론(위키문헌 집요본 34편)은 오행 편고·지지 조합·양인국으로 성정을 말하고 이 판정의 두 쪽을 십신 조건으로 가르지 않는다. " +
    "후보 (2) 최상길·김만태 2020(『동방문화와 사상』 8집 123-153, 십신과 성격 연구)은 유료라 본문을 읽지 못했고 koreascience 의 다른 논문 PDF 도 글자를 풀지 못했다. " +
    "후보 (3) 『연해자평』(위키문헌 淵海子平大全)은 상관을 「傲物氣高」 처럼 말하지만 A1~A4 의 두 쪽 가운데 어느 쪽인지 정할 수 없다. " +
    "영역 A 는 소축 사주 점수의 평균이라 문헌 한 대목으로 셀 수 없다.",
};

/**
 * 성격 설명 행 다섯. 소축 A1~A4 와 영역 A 다.
 *
 * 문장은 `locales/<언어>/axes.json`·`domains.json` 에서 손으로 옮겨 적었다.
 * `judgment-audit.test.ts` 가 문장 데이터와 글자 단위로 견줘 옮김 오류를 잡는다.
 */
export const PERSONALITY_ROWS: readonly JudgmentAuditRow[] = [
  axisRow({
    id: "A1",
    area: "personality",
    name: "에너지 방향",
    nameEn: "Energy direction",
    source: PERSONALITY_SOURCE,
    positive: {
      ko: [
        "사람들 앞에서 한바탕 떠들고 나면 힘이 나요.",
        "약속 없는 금요일 저녁이 제일 심심해요.",
      ],
      en: [
        "A night of talking and laughing with a crowd recharges you.",
        "A Friday evening with no plans is the most boring thing there is.",
      ],
    },
    negative: {
      ko: [
        "약속이 이틀 연달아 잡히면 벌써 지쳐요.",
        "말수가 적어도 대화는 다 듣고 있어요.",
      ],
      en: [
        "Two days of plans in a row and you're already worn out.",
        "You may not say much, but you're taking in the whole conversation.",
      ],
    },
  }),
  axisRow({
    id: "A2",
    area: "personality",
    name: "행동 시점",
    nameEn: "Action timing",
    source: PERSONALITY_SOURCE,
    positive: {
      ko: [
        "일단 시작해 놓고 방법은 하면서 찾아요.",
        "아무도 안 맡은 일이 보이면 누가 시키기 전에 맡아요.",
      ],
      en: [
        "You start first and figure out the how along the way.",
        "When you see a gap, you step in without anyone asking.",
      ],
    },
    negative: {
      ko: [
        "다들 뛰어들 때 한 발 뒤에서 지켜봐요.",
        "새 팀에 가면 누가 무슨 일을 하는지 다 알고 나서 손을 보태요.",
      ],
      en: [
        "When everyone rushes in, you stand back a step and watch how it plays out.",
        "Once you can see how things work, you step in right where it counts.",
      ],
    },
  }),
  axisRow({
    id: "A3",
    area: "personality",
    name: "변화 태도",
    nameEn: "Attitude to change",
    source: PERSONALITY_SOURCE,
    positive: {
      ko: [
        "환경이 바뀌면 손이 더 빨라져요.",
        "이사나 이직을 하고 나면 표정부터 밝아져요.",
      ],
      en: [
        "A change of scene makes you work faster.",
        "After a move or a job change, your face is the first thing to brighten.",
      ],
    },
    negative: {
      ko: [
        "자주 바뀌는 환경에서는 제 몫의 절반도 못 해요.",
        "익숙한 사람들 사이에서 일이 훨씬 잘 풀려요.",
      ],
      en: [
        "In a setting that keeps changing, you can't do half of what you're capable of.",
        "Time spent in one place turns straight into an advantage.",
      ],
    },
  }),
  axisRow({
    id: "A4",
    area: "personality",
    name: "감정 표현",
    nameEn: "Emotional expression",
    source: PERSONALITY_SOURCE,
    positive: {
      ko: [
        "숨기려 해도 티가 나서 차라리 말하는 게 나아요.",
        "뒤끝은 없는데 순간 튀어나온 말이 상대한테 세게 꽂혀요.",
      ],
      en: [
        "Even when you try to hide it, it shows, so you might as well just say it.",
        "You don't hold grudges, but what comes out in the moment can really sting.",
      ],
    },
    negative: {
      ko: [
        "표정이 없어도 속으로는 다 느끼고 있어요.",
        "화가 나면 목소리가 커지기보다 말수가 줄어요.",
      ],
      en: [
        "Your face may not show it, but you're feeling all of it.",
        "You often store things up and then say it all at once.",
      ],
    },
  }),
  domainRow({
    domain: "A",
    area: "personality",
    name: "성격 설명 영역 문장",
    nameEn: "Personality summary",
    source: PERSONALITY_SOURCE,
    subAxes: ["A1", "A2", "A3", "A4"],
    positive: {
      ko: {
        headline: "어느 모임이든 끼기만 하면 분위기가 달라져요.",
        copy: "먼저 말을 꺼내고 먼저 손을 드는 사람이에요. 조용한 회의에 한 시간 앉아 있으면 오히려 진이 빠져요.",
        points: [
          "처음 만난 자리에서 어색한 침묵을 먼저 깨는 편이에요.",
          "생각을 다 정리하기 전에 말이 먼저 나가요.",
          "혼자 있는 날이 길어지면 눈에 띄게 처져요.",
          "기분이 얼굴에 다 쓰여 있다는 말을 자주 들어요.",
          "일단 저질러 놓고 수습하느라 주말을 쓰는 일이 잦아요.",
        ],
      },
      en: {
        headline: "When you're in the room, the air changes.",
        copy: "You're the one who speaks up first and raises a hand first. Sitting through an hour-long meeting where nobody talks actually drains you.",
        points: [
          "At a first meeting, you're usually the one who breaks the awkward silence.",
          "The words come out before you've finished thinking them through.",
          "When you spend too many days alone, you visibly droop.",
          "People often tell you your mood is written all over your face.",
          "You often spend your weekend cleaning up after something you jumped into.",
        ],
      },
    },
    negative: {
      ko: {
        headline: "머릿속에서 다 정리한 다음에야 입을 여는 사람이에요.",
        copy: "단톡방에선 조용한데 따로 연락이 오면 긴 답장을 보내요. 확인 안 된 얘기는 좀처럼 입 밖에 내지 않죠.",
        points: [
          "사람을 오래 만난 날 저녁엔 유독 녹초가 돼요.",
          "결론이 서기 전까지는 의견을 잘 안 내요.",
          "혼자 있는 시간이 있어야 다시 사람을 만날 힘이 생겨요.",
          "속을 잘 모르겠다는 말을 한 번쯤 들어봤을 거예요.",
          "한번 정한 건 주변이 뭐라 해도 잘 안 바꿔요.",
        ],
      },
      en: {
        headline: "You only speak once you've sorted it all out in your head.",
        copy: "You're quiet in the group chat, but message you one-on-one and you'll send back a long reply. You rarely repeat anything you haven't confirmed.",
        points: [
          "After a long day with people, you're completely wiped out by evening.",
          "Until you've reached a conclusion, you don't share much of an opinion.",
          "You need time alone before you have the energy to see people again.",
          "You've probably heard, at least once, that people can't tell what you're thinking.",
          "Once you've decided something, you rarely change it, whatever anyone says.",
        ],
      },
    },
    nuance: {
      ko: "있는 곳에 따라 딴사람이 돼요. 회사 사람들은 활달하다는데 가족은 말수가 적다고 하는 식이죠.",
      en: "You're a different person depending on where you are. Your coworkers say you're outgoing, while your family says you barely talk.",
    },
  }),
];
