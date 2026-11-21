import { computeNumerologyBirth, computeSajuBirth, computeThai, computeWestern } from "@crossfate/engines";
import type { BirthInput } from "@crossfate/engines";

export type SystemId = "saju" | "western" | "numerology" | "thai";

export const SYSTEM_ORDER = ["saju", "western", "numerology", "thai"] as const;

export const SYSTEM_NAMES_KO: Readonly<Record<SystemId, string>> = {
  saju: "사주",
  western: "서양 점성술",
  numerology: "수비학",
  thai: "태국 점성술",
};

export type SystemValueId = string;

export const SYSTEM_VALUE_IDS: Readonly<Record<SystemId, readonly SystemValueId[]>> = {
  saju: ["gap", "eul", "byeong", "jeong", "mu", "gi", "gyeong", "sin", "im", "gye"],
  western: [
    "aries",
    "taurus",
    "gemini",
    "cancer",
    "leo",
    "virgo",
    "libra",
    "scorpio",
    "sagittarius",
    "capricorn",
    "aquarius",
    "pisces",
  ],
  numerology: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "11", "22", "33"],
  thai: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"],
};

export const SYSTEM_VALUE_LABELS_KO: Readonly<
  Record<SystemId, Readonly<Record<SystemValueId, string>>>
> = {
  saju: {
    gap: "일간 갑목",
    eul: "일간 을목",
    byeong: "일간 병화",
    jeong: "일간 정화",
    mu: "일간 무토",
    gi: "일간 기토",
    gyeong: "일간 경금",
    sin: "일간 신금",
    im: "일간 임수",
    gye: "일간 계수",
  },
  western: {
    aries: "양자리",
    taurus: "황소자리",
    gemini: "쌍둥이자리",
    cancer: "게자리",
    leo: "사자자리",
    virgo: "처녀자리",
    libra: "천칭자리",
    scorpio: "전갈자리",
    sagittarius: "사수자리",
    capricorn: "염소자리",
    aquarius: "물병자리",
    pisces: "물고기자리",
  },
  numerology: {
    "1": "생명수 1",
    "2": "생명수 2",
    "3": "생명수 3",
    "4": "생명수 4",
    "5": "생명수 5",
    "6": "생명수 6",
    "7": "생명수 7",
    "8": "생명수 8",
    "9": "생명수 9",
    "11": "생명수 11",
    "22": "생명수 22",
    "33": "생명수 33",
  },
  thai: {
    sun: "일요일",
    mon: "월요일",
    tue: "화요일",
    wed: "수요일",
    thu: "목요일",
    fri: "금요일",
    sat: "토요일",
  },
};

export const SYSTEM_VALUE_SHORT_KO: Readonly<
  Record<SystemId, Readonly<Record<SystemValueId, string>>>
> = {
  saju: {
    gap: "갑목",
    eul: "을목",
    byeong: "병화",
    jeong: "정화",
    mu: "무토",
    gi: "기토",
    gyeong: "경금",
    sin: "신금",
    im: "임수",
    gye: "계수",
  },
  western: SYSTEM_VALUE_LABELS_KO.western,
  numerology: {
    "1": "1",
    "2": "2",
    "3": "3",
    "4": "4",
    "5": "5",
    "6": "6",
    "7": "7",
    "8": "8",
    "9": "9",
    "11": "11",
    "22": "22",
    "33": "33",
  },
  thai: SYSTEM_VALUE_LABELS_KO.thai,
};

export function allSystemValueLabelsKo(system: SystemId): readonly string[] {
  const labels = SYSTEM_VALUE_LABELS_KO[system];
  return SYSTEM_VALUE_IDS[system].map((id) => labels[id] ?? "");
}

const STEMS_KO = "갑을병정무기경신임계";

/** 표 안의 값 이름만 받는다. 표 밖이면 엔진 값이 바뀐 것이라 던진다. */
function checkedValue(system: SystemId, value: SystemValueId | undefined): SystemValueId {
  if (value === undefined || !SYSTEM_VALUE_IDS[system].includes(value)) {
    throw new Error(`${system} 값이 표에 없다: ${String(value)}`);
  }
  return value;
}

/** 수요일 밤(`wedNight`)은 수요일로 접는다. 출생 시각을 비운 입력은 낮 수요일만 나온다. */
function thaiValueId(key: string): SystemValueId {
  return key === "wedNight" ? "wed" : key;
}

export function systemValuesOf(input: BirthInput): Readonly<Record<SystemId, SystemValueId>> {
  const stem = computeSajuBirth(input).raw.day.stem;
  return {
    saju: checkedValue("saju", SYSTEM_VALUE_IDS.saju[STEMS_KO.indexOf(stem)]),
    western: checkedValue("western", SYSTEM_VALUE_IDS.western[computeWestern(input).raw.sun.sign.index]),
    numerology: checkedValue("numerology", String(computeNumerologyBirth(input).raw.lifePath.n)),
    thai: checkedValue("thai", thaiValueId(computeThai(input).raw.day.key)),
  };
}
