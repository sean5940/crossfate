/**
 * 유형 다양화 시험이 함께 쓰는 로더·표본·기준 글자다. 여기서는 단언하지 않는다.
 * 루트 `node_modules` 에는 `@crossfate/*` 가 없어 패키지 값은 소스 경로로 읽는다.
 */

import type { BirthInput } from "@crossfate/engines";

import type { TypeVarietyBaseDump } from "@/test-support/type-variety-base";

export const loadEngines = () => import("../../../../packages/engines/src/index");
export const loadAxes = () => import("../../../../packages/axes/src/index");
export const loadNarrate = () => import("../../../../packages/narrate/src/index");
export const loadReadingAccuracy = () => import("@/test-support/reading-accuracy");
export const loadTypeVariety = () => import("@/test-support/type-variety");
export const loadTypeVarietyBase = () => import("@/test-support/type-variety-base");

export const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 } as const;

/** ADR-0079 2.4 의 글자다. 코드 상수가 아니라 이 글자가 기준이다. */
export const BASIS_SENTENCE = "이 유형은 태어난 날과 띠만으로 정한 것입니다.";
export const IPCHUN_SENTENCE = "1월·2월에 태어난 분의 띠는 입춘을 기준으로 셈했습니다.";
export const FORBIDDEN_WORDS = ["사주", "태국", "별자리", "수비학", "네 체계", "교차", "입춘"] as const;

export const CELL_COUNT = 4392;

export const DOMAINS = ["A", "B", "C", "D", "E"] as const;
export type Domain = (typeof DOMAINS)[number];

export const pad = (value: number, width = 2) => String(value).padStart(width, "0");
const auditId = (n: number) => `audit-${pad(n, 4)}`;

export const charCount = (text: string) => Array.from(text).length;

/** 생년월일 글과 시각 글을 자기 칸·띠 함수의 인자로 바꾼다. */
export function birthArgs({ date, time }: Pick<BirthInput, "date" | "time">) {
  const [year, month, day] = date.split("-").map(Number) as [number, number, number];
  if (time === undefined) return { birth: { year, month, day }, time: undefined };
  const [hour, minute] = time.split(":").map(Number) as [number, number];
  return { birth: { year, month, day }, time: { hour, minute } };
}

function countOf(keys: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  return counts;
}

/** 유형 분포의 엔트로피로 센 실효 유형 수. 구현 함수와 따로 짠 셈이다. */
export function ownEffectiveCount(keys: readonly string[]): number {
  let entropy = 0;
  for (const [, count] of [...countOf(keys)].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const p = count / keys.length;
    entropy -= p * Math.log2(p);
  }
  return 2 ** entropy;
}

export function largestShare(keys: readonly string[]): number {
  return Math.max(...countOf(keys).values()) / keys.length;
}

/** 영역마다 작은 쪽 글자의 비율. 한 글자만 나오면 0 이다. */
export function minorLetterShares(keys: readonly string[]): Record<Domain, number> {
  const shares = DOMAINS.map((domain, index) => {
    const counts = [...countOf(keys.map((key) => key.split("-")[index]!)).values()];
    return [domain, counts.length < 2 ? 0 : Math.min(...counts) / keys.length] as const;
  });
  return Object.fromEntries(shares) as Record<Domain, number>;
}

/** 결과 페이지 표본 34건. 뒤 넷은 2월 29일과 입춘 앞뒤다. */
export function pageSamples(): { id: string; input: BirthInput }[] {
  const regular = Array.from({ length: 30 }, (_, k): BirthInput => ({
    date: `${1950 + 2 * k}-${pad((k % 12) + 1)}-${pad((k % 28) + 1)}`,
    ...(k % 3 === 0 ? {} : { time: `${pad((k * 5) % 24)}:${pad((k * 7) % 60)}` }),
    gender: k % 2 === 0 ? "female" : "male",
    ...SEOUL,
  }));
  const edges: BirthInput[] = [
    { date: "1996-02-29", gender: "male", ...SEOUL },
    { date: "2024-02-29", time: "10:30", gender: "female", ...SEOUL },
    { date: "2025-02-03", gender: "female", ...SEOUL },
    { date: "2025-01-15", time: "07:20", gender: "male", ...SEOUL },
  ];
  return [...regular, ...edges].map((input, k) => ({ id: `page-${pad(k)}`, input }));
}

// ---------------------------------------------------------------- 덤프 검사

/** 덤프의 점검 표본이 1,200건이고 번호 차례인지 본다. 어긋난 자리를 돌려준다. */
export function sampleProblems(dump: Pick<TypeVarietyBaseDump, "sampleB">, sampleIds: readonly string[]): string[] {
  const ids = dump.sampleB.map(({ id }) => id);
  return [
    ...(ids.length === 1200 ? [] : [`표본 수 ${ids.length}`]),
    ...sampleIds.flatMap((id, i) => (ids[i] === id ? [] : [`${i}번째: 표본 ${id}, 덤프 ${ids[i]}`])),
  ];
}

export function resultPageProblems(dump: Pick<TypeVarietyBaseDump, "resultPages">): string[] {
  const ids = dump.resultPages.map(({ id }) => id);
  const expected = Array.from({ length: 34 }, (_, k) => `page-${pad(k)}`);
  return [
    ...(ids.length === expected.length ? [] : [`페이지 수 ${ids.length}`]),
    ...expected.flatMap((id, i) => (ids[i] === id ? [] : [`${i}번째: 기대 ${id}, 덤프 ${ids[i]}`])),
  ];
}

export const peopleOf = (share: TypeVarietyBaseDump["legacyShares"][number]) =>
  share.rows.filter(({ table }) => table === "readings").map(({ id }) => String(id));

/**
 * 공유 링크의 건수와 들어간 사람이 테스트 계획과 같은지 본다.
 * 개인 앞 셋이 유형이 바뀌는 사람이고 그룹·궁합 0·1·2 의 첫 사람도 그 셋이다.
 * `newTypeKeys` 는 새 가르는 값으로 셈한 사람별 유형 키다.
 */
export function shareProblems(
  dump: Pick<TypeVarietyBaseDump, "sampleB" | "legacyShares">,
  newTypeKeys: ReadonlyMap<string, string>,
): string[] {
  const problems: string[] = [];
  const before = new Map(dump.sampleB.map(({ id, typeKey }) => [id, typeKey as string]));
  const seats = (kind: "personal" | "group" | "compat") => dump.legacyShares.filter((share) => share.kind === kind).map(peopleOf);
  const [personal, groups, compats] = [seats("personal"), seats("group"), seats("compat")];
  const sizes = [personal.length, groups.length, compats.length].join("·");
  if (sizes !== "12·10·10") problems.push(`개인·그룹·궁합 건수 ${sizes}`);

  const changed = personal.slice(0, 3).map((people) => people[0]!);
  const rest = dump.sampleB.map(({ id }) => id).filter((id) => !changed.includes(id)).slice(0, 9);
  const seated = (kind: string, actual: string[][], expected: string[][]) =>
    expected.forEach((people, k) => {
      if (actual[k]?.join() !== people.join()) problems.push(`${kind} ${k}: 기대 ${people.join()}, 덤프 ${actual[k]?.join()}`);
    });
  seated("개인", personal, [...changed, ...rest].map((id) => [id]));
  seated("그룹", groups, Array.from({ length: 10 }, (_, k) => [changed[k] ?? auditId(40 * k), ...[1, 2, 3].map((n) => auditId(40 * k + n))]));
  seated("궁합", compats, Array.from({ length: 10 }, (_, k) => [changed[k] ?? auditId(100 * k + 1), auditId(100 * k + 2)]));

  if (new Set(changed).size !== 3) problems.push(`바뀌는 사람이 셋이 아니다: ${changed.join()}`);
  for (const id of changed) {
    const [old, now] = [before.get(id), newTypeKeys.get(id)];
    if (old === undefined || now === undefined || old === now) problems.push(`유형이 바뀌지 않는 사람 ${id}: ${old} → ${now}`);
  }
  return problems;
}

// ---------------------------------------------------------------- 매개변수 값 검사

/** 매개변수 값에 드러난 생년월일·칸 이름·칸 번호를 찾는다. */
export function leakedValues(
  params: Readonly<Record<string, unknown>>,
  input: Pick<BirthInput, "date">,
  cell: { index: number; name: string } | null,
): string[] {
  const dates = [input.date, input.date.replaceAll("-", ""), input.date.replaceAll("-", ".")];
  return Object.entries(params).flatMap(([name, value]) => {
    const text = typeof value === "string" ? value : (JSON.stringify(value) ?? "");
    const leaks = dates.filter((date) => text.includes(date));
    if (cell !== null && cell.name !== "" && text.includes(cell.name)) leaks.push(cell.name);
    if (cell !== null && text === String(cell.index)) leaks.push(`칸 번호 ${cell.index}`);
    return leaks.map((leak) => `${name}: ${leak}`);
  });
}
