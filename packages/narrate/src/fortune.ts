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

/** 십신을 인생 구간의 성격으로 옮긴다. 용어는 밖으로 내보내지 않는다. */
const STAGE_MEANING: Record<string, { headline: string; copy: string }> = {
  비견: {
    headline: "혼자 힘으로 밀고 나가는 구간",
    copy: "기대기보다 스스로 결정하고 책임지는 시기예요. 사람은 많이 만나지만 결국 판단은 혼자 내리게 됩니다.",
  },
  겁재: {
    headline: "경쟁과 나눔이 함께 오는 구간",
    copy: "비슷한 사람들 사이에서 부딪히는 시기입니다. 크게 벌리기도 하지만 그만큼 새는 것도 있어요.",
  },
  식신: {
    headline: "만들고 표현하는 것이 값이 되는 구간",
    copy: "손에서 나오는 결과물이 그대로 평가로 이어지는 시기예요. 여유가 붙고 사람도 자연스럽게 모입니다.",
  },
  상관: {
    headline: "판을 흔들어 바꾸는 구간",
    copy: "기존 방식이 답답해지는 시기입니다. 재능이 크게 드러나지만 윗사람과 부딪히는 일도 늘어요.",
  },
  정재: {
    headline: "차곡차곡 쌓이는 구간",
    copy: "성실함이 그대로 자산이 되는 시기예요. 큰 변동 없이 안정적으로 불어나는 흐름입니다.",
  },
  편재: {
    headline: "크게 벌리고 크게 쓰는 구간",
    copy: "돈이 크게 도는 시기입니다. 기회가 여럿 오지만 관리하지 않으면 남는 게 적어요.",
  },
  정관: {
    headline: "이름과 자리가 붙는 구간",
    copy: "직책이나 자격처럼 공식적인 것이 손에 들어오는 시기예요. 규칙 안에서 인정받습니다.",
  },
  편관: {
    headline: "압박을 견디며 단단해지는 구간",
    copy: "책임이 무거워지는 시기입니다. 힘든 만큼 이 구간을 지나면 그릇이 달라져요.",
  },
  정인: {
    headline: "배우고 채우는 구간",
    copy: "새로 익히고 자격을 갖추는 시기예요. 겉으로는 조용하지만 안에서 준비가 쌓입니다.",
  },
  편인: {
    headline: "안으로 파고드는 구간",
    copy: "혼자 깊이 들어가는 시기입니다. 남다른 관점이 생기는 대신 고립감도 함께 와요.",
  },
};

const STAGE_YEARS: Record<string, string> = {
  초년: "태어나서 스무 살 무렵까지",
  청년: "이십 대에서 삼십 대 중반",
  중년: "삼십 대 후반에서 오십 대",
  말년: "오십 대 이후",
};

export function lifeChapters(readings: AllReadings): LifeChapter[] {
  return readings.saju.raw.stages.map((s) => {
    const meaning = STAGE_MEANING[s.tenGod] ?? {
      headline: "흐름이 크게 바뀌지 않는 구간",
      copy: "특별히 두드러지는 기운 없이 지나가는 시기입니다.",
    };
    return {
      stage: s.stage,
      years: STAGE_YEARS[s.stage] ?? "",
      ...meaning,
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

  return luck.map((p) => {
    const meaning = STAGE_MEANING[p.tenGod] ?? {
      headline: "흐름이 크게 바뀌지 않는 구간",
      copy: "특별히 두드러지는 기운 없이 지나가는 시기입니다.",
    };
    return {
      fromAge: p.fromAge,
      toAge: p.toAge,
      current: p.fromAge === nowFrom,
      ...meaning,
    };
  });
}

/** 올해가 어떤 해인지 한 줄로. */
export function thisYearLine(readings: AllReadings): string {
  const g = readings.saju.raw.currentYear.tenGod;
  const meaning = STAGE_MEANING[g];
  const year = readings.saju.raw.currentYear.year;
  if (!meaning) return `${year}년은 큰 변동 없이 지나가는 해로 봅니다.`;
  return `${year}년은 ${meaning.headline}으로 봅니다. ${meaning.copy}`;
}
