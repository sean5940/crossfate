/** 한국에서 한 사람이 지나는 해들이다. 태어난 해만 받으므로 생일에 따라 갈리는 몫은 따로 밝힌다. */

export interface SchoolEntry {
  /** 법대로 들어간 해다. `earlyMonths` 안에 태어났으면 `year - 1` 이다. */
  year: number;
  /** 1월부터 이 달까지 태어난 사람은 한 해 먼저 들어갔다. 0 이면 모두 함께 들어갔다. */
  earlyMonths: 0 | 2 | 3;
  /** 의무교육이 시작된 1950년 6월 앞뒤라 들어간 해를 정하지 못하면 거짓이다. */
  known: boolean;
}

/**
 * 초등학교에 들어가는 해다(초·중등교육법 제13조, 옛 교육법 제96조).
 * 1945~1955년생은 학년이 4월에 시작하던 때라 3월생까지, 1956~2002년생은 2월생까지 한 해 먼저 들어갔다.
 */
export function koreanSchoolEntry(birthYear: number): SchoolEntry {
  const known = birthYear >= 1945;
  const earlyMonths = !known || birthYear >= 2003 ? 0 : birthYear >= 1956 ? 2 : 3;
  return { year: birthYear + 7, earlyMonths, known };
}

/**
 * 민법의 성년이 되는 해다. 2013년 7월 1일에 만 20세에서 만 19세로 낮아졌다.
 * 1993년생은 7월 1일까지 태어났으면 만 20세 생일에, 그 뒤에 태어났으면 시행일에 성년이 됐다. 어느 쪽이든 2013년이다.
 */
export function koreanAdulthood(birthYear: number): { year: number; age: 19 | 20 } {
  const age = birthYear >= 1994 ? 19 : 20;
  return { year: birthYear + age, age };
}

/** 환갑은 만 60세, 칠순·팔순·미수(여든여덟)·백 살은 세는나이로 치르는 해다. */
export function koreanFeasts(birthYear: number): {
  hwangap: number;
  chilsun: number;
  palsun: number;
  misu: number;
  hundred: number;
} {
  return {
    hwangap: birthYear + 60,
    chilsun: birthYear + 69,
    palsun: birthYear + 79,
    misu: birthYear + 87,
    hundred: birthYear + 99,
  };
}

/** 태어난 해에 더하는 수다. 만 나이로 한 해 뒤에 챙기는 집이 있다고 확인한 이름만 `full` 을 따로 둔다. 환갑과 진갑은 어느 셈으로도 같은 해다. */
const FEASTS = {
  yuksun: { custom: 59, full: null },
  hwangap: { custom: 60, full: 60 },
  jingap: { custom: 61, full: 61 },
  chilsun: { custom: 69, full: 70 },
  huisu: { custom: 76, full: null },
  palsun: { custom: 79, full: 80 },
  misu: { custom: 87, full: null },
  gusun: { custom: 89, full: 90 },
  baeksu: { custom: 98, full: null },
} as const satisfies Readonly<Record<string, { custom: number; full: number | null }>>;

export type FeastId = keyof typeof FEASTS;
/** `custom` 은 예부터 세 온 해이고 `full` 은 만 나이로 챙기는 해다. */
export type FeastRule = "custom" | "full";

/** 나이가 어린 이름부터다. */
export const FEAST_IDS = Object.keys(FEASTS) as readonly FeastId[];

export function feastYear(birthYear: number, id: FeastId, rule: FeastRule): number | null {
  const added = FEASTS[id][rule];
  return added === null ? null : birthYear + added;
}

/** 그해에 그 이름을 맞는 사람이 태어난 해다. */
export function feastBirthYear(year: number, id: FeastId, rule: FeastRule): number | null {
  const added = FEASTS[id][rule];
  return added === null ? null : year - added;
}

/** 국민연금(노령연금)을 받기 시작하는 만 나이다(법률 제8541호 부칙 제8조). 가입 기간 10년을 채웠을 때다. */
export function koreanPensionAge(birthYear: number): number {
  if (birthYear <= 1952) return 60;
  if (birthYear >= 1969) return 65;
  return 61 + Math.floor((birthYear - 1953) / 4);
}
