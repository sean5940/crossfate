/**
 * 실용 정보.
 *
 * 운세를 보러 온 사람이 실제로 가져가는 것은 판정 구조가 아니라 이런
 * 것들이다. 행운의 색, 방향, 숫자, 그리고 인생의 어느 구간에 무엇이
 * 오는지. 이미 엔진이 계산해 둔 값이라 새로 만들 것이 없다.
 */

import type { AllReadings } from "@crossfate/engines";

export interface LuckyItems {
  color: string;
  colorHex: string;
  avoidColor: string;
  direction: string;
  number: number;
  /** 태어난 요일과 그 요일을 지키는 행성. */
  dayLabel: string;
  planet: string;
  keyword: string;
  /** 태국 12지. */
  zodiac: string;
  zodiacCopy: string;
  buddhistYear: number;
}

export function luckyItems(readings: AllReadings): LuckyItems {
  const t = readings.thai.raw;
  return {
    color: t.day.color,
    colorHex: t.day.colorHex,
    avoidColor: t.day.avoidColor,
    direction: t.day.direction,
    number: t.day.luckyNumber,
    dayLabel: t.day.ko,
    planet: t.day.planetKo,
    keyword: t.day.keyword,
    zodiac: t.zodiac.ko,
    zodiacCopy: t.zodiac.copy,
    buddhistYear: t.buddhistYear,
  };
}

export interface LifeChapter {
  stage: string;
  years: string;
  headline: string;
  copy: string;
}

/**
 * 십신을 인생 구간의 성격으로 옮긴다. 용어는 밖으로 내보내지 않는다.
 *
 * 제목은 그 시기에 그 사람에게 무슨 일이 생기는지 한 줄로 말한다. 예전처럼
 * 모두 "~구간"으로 끝내면 열 줄 가까이 같은 틀이 늘어서 찍어낸 티가 난다.
 *
 * 설명은 쓰는 곳마다 따로 둔다. 인생의 네 구간, 열 해 단위 흐름, 올해가
 * 한 화면에 이어서 나오는데 같은 십신이 자주 겹친다. 같은 문단이 두세 번
 * 나오지 않게 한다. 네 구간과 열 해 단위는 어린 시절에도 걸리므로 월급이나
 * 회의처럼 어른에게만 맞는 장면을 쓰지 않는다.
 */
interface StageMeaning {
  headline: string;
  /** 인생의 네 구간에 쓰는 설명. */
  life: string;
  /** 열 해 단위 흐름에 쓰는 설명. */
  decade: string;
  /** 올해에 쓰는 설명. 제목 뒤에 이어 붙는다. */
  year: string;
}

const STAGE_MEANING: Record<string, StageMeaning> = {
  비견: {
    headline: "혼자 정하고 혼자 책임져요.",
    life: "내 길을 내 손으로 고르게 돼요. 도와주겠다는 사람이 있어도 결국 혼자 해내는 일이 많아요.",
    decade: "사람은 많이 만나도 마지막 결정은 결국 혼자 내려요. 누가 대신 정해 주길 기다리면 시간만 가요.",
    year: "남의 의견보다 내 판단을 믿는 게 맞아요. 미뤄 둔 결정이 있으면 이번 해 안에 끝내세요.",
  },
  겁재: {
    headline: "옆에 늘 경쟁자가 있어요.",
    life: "비슷한 사람들 틈에서 늘 비교당하며 커요. 지기 싫어서 더 애쓰게 되는 때예요.",
    decade: "같은 자리를 노리는 사람과 자주 부딪혀요. 들어오는 대로 나가서 손에 남는 게 적어요.",
    year: "이기는 것보다 내 몫을 지키는 게 중요한 해예요. 돈 빌려 달라는 부탁은 한 번 더 생각해 보세요.",
  },
  식신: {
    headline: "만든 만큼 인정받아요.",
    life: "좋아하는 걸 하면서 자연스럽게 인정받아요. 먹고 노는 것까지 즐거운 편안한 때예요.",
    decade: "손으로 해낸 결과물이 그대로 평가로 이어져요. 마음에 여유가 생기니 사람도 알아서 모여요.",
    year: "해 보고 싶던 걸 이번 해에 내놓으세요. 완벽하게 다듬는 것보다 먼저 보여 주는 게 나아요.",
  },
  상관: {
    headline: "하던 방식이 답답해져요.",
    life: "정해진 틀이 답답해서 자꾸 다른 길을 찾아요. 남들 눈에는 고집이 세 보이기도 해요.",
    decade: "재주는 눈에 띄게 드러나는데 윗사람과는 말이 자주 엇나가요. 한마디 참는 게 제일 어려운 시기예요.",
    year: "새로 시작하고 싶은 게 있으면 이번 해가 좋아요. 윗사람에게 하는 말은 한 번 걸러서 하세요.",
  },
  정재: {
    headline: "성실하게 한 만큼 쌓여요.",
    life: "성실한 게 가장 큰 무기인 때예요. 꾸준히 해 온 것들이 조용히 쌓여 가요.",
    decade: "큰일 없이 비슷한 날이 이어져요. 화려하진 않아도 사는 바탕이 이때 만들어져요.",
    year: "크게 벌이기보다 하던 걸 이어 가세요. 작은 돈이라도 모으기 시작하면 연말에 차이가 보여요.",
  },
  편재: {
    headline: "돈이 크게 들어오고 크게 나가요.",
    life: "넓은 세상을 돌아다니며 이것저것 해 보게 돼요. 씀씀이도 커서 모이는 돈은 적어요.",
    decade: "돈 벌 기회가 여러 번 들어와요. 들어오는 대로 쓰다 보면 지나고 나서 남은 게 없어요.",
    year: "쓰기 전에 먼저 떼어 두는 습관을 이번 해에 들이세요.",
  },
  정관: {
    headline: "직함이나 자격이 생겨요.",
    life: "제자리를 찾아 반듯하게 자리 잡는 때예요. 규칙을 잘 지키는 게 곧 인정으로 돌아와요.",
    decade: "합격이나 승진처럼 이름이 남는 일이 이때 몰려요. 규칙대로 해 온 사람이 인정받아요.",
    year: "시험이나 면접이 있다면 이번 해에 보는 편이 나아요. 작은 편법은 크게 걸리니 피하세요.",
  },
  편관: {
    headline: "맡는 책임이 무거워져요.",
    life: "어깨에 짐을 일찍 지는 편이에요. 버티면서 단단해지는 때라 몸이 먼저 지치지 않게 챙겨야 해요.",
    decade: "할 일은 늘고 기댈 사람은 줄어요. 이 시기를 버티고 나면 웬만한 일에는 흔들리지 않아요.",
    year: "새로 벌이기보다 잠과 끼니부터 챙기세요. 이번 해를 버틴 게 나중에 자신감이 돼요.",
  },
  정인: {
    headline: "배우고 준비하는 데 시간을 써요.",
    life: "배우는 게 즐겁고 도와주는 어른이 곁에 있는 때예요. 이때 익힌 게 평생 써먹는 밑천이 돼요.",
    decade: "당장 돈이 안 되는 공부에 마음이 가요. 겉으로는 조용한데 이때 준비한 게 다음 시기를 먹여 살려요.",
    year: "강의든 자격증이든 하나는 시작해 두세요. 성과는 해가 바뀐 뒤에 보여요.",
  },
  편인: {
    headline: "혼자 깊이 파고들게 돼요.",
    life: "혼자 생각하는 시간이 길어요. 남다른 취미나 관심사가 이때 생겨요.",
    decade: "남들이 안 보는 걸 보게 돼요. 약속보다 혼자 있는 시간이 편해져서 연락이 뜸해지기 쉬워요.",
    year: "한 가지에 오래 몰두하기 좋아요. 연락이 뜸해진 사람에게는 먼저 안부를 물어 두세요.",
  },
};

const PLAIN_STAGE: StageMeaning = {
  headline: "크게 달라지는 게 없어요.",
  life: "눈에 띄는 일 없이 하던 대로 지나가요.",
  decade: "눈에 띄는 일 없이 하던 대로 지나가요.",
  year: "하던 일을 차분히 이어 가세요.",
};

/**
 * 같은 십신이 앞에서 이미 나왔으면 설명을 되풀이하지 않고 그 구간을 가리킨다.
 * 대운 여덟아홉 개에 십신은 열 개라 겹치는 일이 흔하다. 같은 문단이 한 화면에
 * 두 번 나오면 기계가 찍어낸 것처럼 읽힌다.
 *
 * 가장 가까운 앞 구간을 가리킨다. 세 번 나올 때 둘 다 첫 구간을 가리키면
 * 두 문장이 똑같아진다.
 */
function lastBefore<T extends { tenGod: string }>(list: T[], i: number): number {
  for (let j = i - 1; j >= 0; j -= 1) {
    if (list[j]!.tenGod === list[i]!.tenGod) return j;
  }
  return -1;
}

function repeatCopy(previous: string, adjacent: boolean, span: string): string {
  return adjacent
    ? `${previous} 때와 같은 흐름이 이어져요. 그 ${span}에 통하던 방식이 이번에도 통해요.`
    : `${previous} 때와 같은 흐름이 한 번 더 와요. 그 ${span}에 통하는 방식이 이번에도 통해요.`;
}

const STAGE_YEARS: Record<string, string> = {
  초년: "태어나서 스무 살 무렵까지",
  청년: "이십 대에서 삼십 대 중반",
  중년: "삼십 대 후반에서 오십 대",
  말년: "오십 대 이후",
};

export function lifeChapters(readings: AllReadings): LifeChapter[] {
  const stages = readings.saju.raw.stages;
  return stages.map((s, i) => {
    const meaning = STAGE_MEANING[s.tenGod] ?? PLAIN_STAGE;
    const prev = lastBefore(stages, i);
    return {
      stage: s.stage,
      years: STAGE_YEARS[s.stage] ?? "",
      headline: meaning.headline,
      copy:
        prev >= 0
          ? repeatCopy(stages[prev]!.stage, prev === i - 1, "시기")
          : meaning.life,
    };
  });
}

export interface LuckChapter {
  fromAge: number;
  toAge: number;
  headline: string;
  copy: string;
  /** 지금 지나고 있는 구간인가. */
  current: boolean;
}

/**
 * 대운을 읽을 수 있는 형태로 옮긴다.
 *
 * 성별을 받지 못했으면 빈 배열이다. 진행 방향을 정할 수 없어 계산 자체가
 * 성립하지 않는다.
 */
export function luckChapters(readings: AllReadings): LuckChapter[] {
  const luck = readings.saju.raw.luck;
  if (!luck) return [];

  const nowFrom = readings.saju.raw.currentLuck?.fromAge;

  return luck.map((p, i) => {
    const meaning = STAGE_MEANING[p.tenGod] ?? PLAIN_STAGE;
    const prev = lastBefore(luck, i);
    const earlier = luck[prev];
    return {
      fromAge: p.fromAge,
      toAge: p.toAge,
      current: p.fromAge === nowFrom,
      headline: meaning.headline,
      copy: earlier
        ? repeatCopy(
            `${earlier.fromAge}~${earlier.toAge}세`,
            prev === i - 1,
            "열 해",
          )
        : meaning.decade,
    };
  });
}

/** 올해가 어떤 해인지 한 줄로. */
export function thisYearLine(readings: AllReadings): string {
  const g = readings.saju.raw.currentYear.tenGod;
  const meaning = STAGE_MEANING[g] ?? PLAIN_STAGE;
  const year = readings.saju.raw.currentYear.year;
  return `${year}년에는 ${meaning.headline} ${meaning.year}`;
}
