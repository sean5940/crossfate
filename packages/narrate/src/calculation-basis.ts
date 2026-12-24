/** 개인 결과 화면에서 어떤 기준으로 계산했는지 알리는 글. 사람마다 다르지 않은 규칙만 적는다. */

import { LATE_ZI_HOUR_STEM, THAI_DAY_SOURCE_TABLE, thaiSourceGaps } from "@crossfate/engines";

import type { Locale } from "./locale";
import jaCopy from "./locales/ja/calculationBasis.json";
import thCopy from "./locales/th/calculationBasis.json";
import viCopy from "./locales/vi/calculationBasis.json";
import zhHantCopy from "./locales/zh-hant/calculationBasis.json";

export type CalculationBasisItemId =
  | "day_boundary"
  | "late_zi_hour"
  | "longitude"
  | "clock_history"
  | "lunar"
  | "thai_source";

/** 화면에 놓는 순서다. */
export const CALCULATION_BASIS_ITEM_IDS: readonly CalculationBasisItemId[] = [
  "day_boundary",
  "late_zi_hour",
  "longitude",
  "clock_history",
  "lunar",
  "thai_source",
];

/** `text` 안에서 링크로 바꿀 낱말과 그 주소다. */
export interface CalculationBasisLink {
  text: string;
  href: string;
}

export interface CalculationBasisItem {
  id: CalculationBasisItemId;
  label: string;
  text: string;
  link?: CalculationBasisLink;
}

export interface CalculationBasisNoticeData {
  title: string;
  intro: string;
  items: readonly CalculationBasisItem[];
}

/** 화면이 있는 여섯 언어에 안내가 있다. */
type NoticeLocale = Extract<Locale, "ko" | "en" | "ja" | "zh-hant" | "th" | "vi">;

interface NoticeCopy {
  title: string;
  intro: string;
  labels: Record<CalculationBasisItemId, string>;
  texts: Record<Exclude<CalculationBasisItemId, "late_zi_hour" | "thai_source">, string>;
  lateZiHour: Record<"next_day" | "same_day", string>;
  thaiSource: string;
  /** 출처를 찾지 못한 칸이 있을 때 태국 줄 끝에 붙인다. */
  thaiSourceGap: string;
}

/** 태국 줄에 이름을 적는 출처다. 이름과 주소의 원본은 엔진의 출처 표다. */
const THAI_SOURCE_NAME = "Wongnai";

// 시각을 모르는 결과에도 같은 글을 보이므로 그때 하지 않는 계산을 규칙으로 함께 적는다.
const COPY: Record<NoticeLocale, NoticeCopy> = {
  ko: {
    title: "계산 기준",
    intro: "이 결과를 계산한 기준이에요.",
    labels: {
      day_boundary: "날이 바뀌는 시각",
      late_zi_hour: "밤 11시대 출생",
      longitude: "태어난 곳의 경도",
      clock_history: "서머타임과 옛 표준시",
      lunar: "음력",
      thai_source: "태국 값의 출처",
    },
    texts: {
      day_boundary: "사주의 날은 자정(0시)에 바뀌어요. 출생 시각을 아래 기준으로 옮긴 뒤에 따져요.",
      longitude:
        "한국에서 태어났으면 경도 1도에 4분씩 시각을 옮겨 계산해요. 태어난 곳을 비우거나 해외에서 태어났으면 옮기지 않아요. 출생 시각을 모를 때도 옮기지 않아요.",
      clock_history:
        "한국에서 서머타임을 쓴 1948~1951년과 1955~1960년과 1987~1988년은 당긴 시간을 빼고 계산해요. 표준시가 UTC+8:30이던 1954~1961년도 실제 시각으로 바꿔요. 출생 시각을 모르면 이 계산은 하지 않아요.",
      lunar: "한국 음력은 한국천문연구원 음양력과 같은 기준이에요. 한국 시각으로 달이 새로 차기 시작하는 날을 초하루로 봐요.",
    },
    lateZiHour: {
      next_day:
        "아래 기준으로 옮긴 시각이 23시대면 사주의 날은 그날로 보고 태어난 시는 다음 날의 첫 시로 봐요. 해외에서 태어났으면 시도 그날 것으로 봐요.",
      same_day: "아래 기준으로 옮긴 시각이 23시대면 사주의 날도 태어난 시도 그날 것으로 봐요.",
    },
    thaiSource: `화요일과 수요일에 태어난 사람의 피할 색은 태국 매체 ${THAI_SOURCE_NAME} 기사를 따라요.`,
    thaiSourceGap: "행운 방향 일부는 출처를 찾지 못해 이전 값을 두었어요.",
  },
  en: {
    title: "How this was calculated",
    intro: "These are the rules behind this result.",
    labels: {
      day_boundary: "When the day changes",
      late_zi_hour: "Births from 23:00 to midnight",
      longitude: "Birthplace longitude",
      clock_history: "Daylight saving and old standard time",
      lunar: "Lunar calendar",
      thai_source: "Source for Thai values",
    },
    texts: {
      day_boundary: "For Saju, the day changes at midnight (00:00), after the birth time is adjusted by the rules below.",
      longitude:
        "For a birthplace in Korea, we shift the time by 4 minutes per degree of longitude. We don't shift it if the birthplace is blank or outside Korea, or if the birth time is unknown.",
      clock_history:
        "We take out the extra hour for the years Korea used daylight saving time (1948–1951, 1955–1960 and 1987–1988). We also convert births from 1954–1961, when standard time was UTC+8:30. We skip this if the birth time is unknown.",
      lunar:
        "Korean lunar dates follow the same rule as the Korea Astronomy and Space Science Institute. A lunar month starts on the day of the new moon in Korean time.",
    },
    lateZiHour: {
      next_day:
        "If the adjusted birth time falls between 23:00 and midnight, your Saju day stays the same and your birth hour counts as the first hour of the next day. For births outside Korea, the hour also stays with the same day.",
      same_day:
        "If the adjusted birth time falls between 23:00 and midnight, both your Saju day and your birth hour stay with the same day.",
    },
    thaiSource: `Colors to avoid for people born on Tuesday or Wednesday follow an article from the Thai site ${THAI_SOURCE_NAME}.`,
    thaiSourceGap: "We found no source for some lucky directions, so those keep their earlier values.",
  },
  ja: jaCopy,
  "zh-hant": zhHantCopy,
  th: thCopy,
  vi: viCopy,
};

function thaiSourceLink(): CalculationBasisLink | undefined {
  const { source } = THAI_DAY_SOURCE_TABLE.tue.avoidColor;
  return source === "none" ? undefined : { text: THAI_SOURCE_NAME, href: source.url };
}

export function calculationBasisNotice(locale: NoticeLocale): CalculationBasisNoticeData {
  const { title, intro, labels, texts, lateZiHour, thaiSource, thaiSourceGap } = COPY[locale];
  // 일본어·중국어 문장 끝 부호 뒤에는 띄지 않는다.
  const gapBefore = thaiSource.endsWith("\u3002") ? "" : " ";
  const allTexts: Record<CalculationBasisItemId, string> = {
    ...texts,
    late_zi_hour: lateZiHour[LATE_ZI_HOUR_STEM],
    thai_source: thaiSourceGaps().length > 0 ? `${thaiSource}${gapBefore}${thaiSourceGap}` : thaiSource,
  };
  const link = thaiSourceLink();
  return {
    title,
    intro,
    items: CALCULATION_BASIS_ITEM_IDS.map((id) => ({
      id,
      label: labels[id],
      text: allTexts[id],
      ...(id === "thai_source" && link !== undefined ? { link } : {}),
    })),
  };
}
