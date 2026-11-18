/**
 * 문구 풀 찾기와 검사다 (ADR-0035 2.5·6절).
 *
 * `validateOmikujiVerses` 는 어긴 것마다 `<grade>#<no>: <이유>` 한 줄을 낸다. 단계 전체에 걸린 위반(단계 없음·
 * 글 수 모자람)은 번호 자리에 `-` 를 쓴다. 흉 셋의 낱말·가격 검사는 문구 다섯 칸 전부(시조 포함)에 건다.
 *
 * 이 파일은 6절 표기대로 순수하다. `readingSummary`·`verseFor` 를 'use client' 쪽 공유 이미지가 import 하므로
 * `node:fs` 를 맨 위에서 부르는 `guide-copy` 의 값을 가져오지 않는다(guide-copy 머리 주석: 앱 코드는 그 파일을
 * import 하지 않는다). 그래서 `omikujiCopyViolations` 는 점검기를 기본값으로 만들지 않고 부르는 쪽(시험)이
 * `conventionsCopyCheck()` 를 넘긴다. 시그니처는 6절 그대로 두고 점검기를 빼면 바로 던진다.
 */

import type { CopyCheck } from "@/server/guides/guide-copy";
import { OMIKUJI_DRAW_COPY_KO, OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { OMIKUJI_VERSES_KO, type OmikujiVerse } from "@/content/omikuji/verses.ko";

import { HYUNG_GRADES, OMIKUJI_GRADES, type OmikujiGrade } from "./grades";

type VersePool = Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>>;

/** 흉 문구 기준의 불안 표현 열둘과 결제로 모는 표현 일곱. 부분 문자열로 센다. 「원」 앞 숫자는 `PRICE_PATTERN` 이 본다. */
export const HYUNG_FORBIDDEN_TERMS: readonly string[] = [
  "불길",
  "재앙",
  "화를 입",
  "조심하지 않으면",
  "큰일",
  "위험",
  "망하",
  "죽",
  "사고",
  "병",
  "저주",
  "액운",
  "불태우",
  "없애",
  "풀어 드려",
  "막으려면",
  "지금 바로",
  "결제",
  "구매",
];

export const PRICE_PATTERN = /\d[\d,]*\s*원/;

/** 불태우기 묶음·재 상태 문구의 금지 낱말: 불안 표현 열둘, 재촉 표현 여덟, 운이 바뀐다는 말 넷. 부분 문자열로 센다. */
export const BURN_FORBIDDEN_TERMS: readonly string[] = [
  "불길",
  "재앙",
  "화를 입",
  "조심하지 않으면",
  "큰일",
  "위험",
  "망하",
  "죽",
  "사고",
  "병",
  "저주",
  "액운",
  "지금 바로",
  "서둘러",
  "남은 시간",
  "곧 사라",
  "마감",
  "놓치",
  "오늘만",
  "안 태우면",
  "운이 바뀌",
  "나쁜 기운",
  "씻어",
  "막아",
];

/** 불태우기 문구에 숫자 뒤 「초」·「분」 이 붙은 시간 꼴을 쓰지 않는다. */
export const BURN_TIME_PATTERN = /\d+\s*(초|분)/;

/** 글마다 걸린 금지 낱말과 시간 꼴을 차례로 모아 낸다. 비어 있으면 위반이 없다. */
export function burnCopyViolations(texts: readonly string[]): readonly string[] {
  const hits: string[] = [];
  for (const text of texts) {
    for (const term of BURN_FORBIDDEN_TERMS) if (text.includes(term)) hits.push(term);
    const time = BURN_TIME_PATTERN.exec(text);
    if (time !== null) hits.push(time[0]);
  }
  return hits;
}

const TODO_PREFIX = OMIKUJI_RESULT_COPY_KO.todoPrefix;
/** 단계마다 뽑을 수 있어야 하는 글의 최소 편수다. 글을 늘리는 task 가 5 로 올린다. */
export const OMIKUJI_MIN_VERSES_PER_GRADE = 3;
const MIN_DRAWABLE = OMIKUJI_MIN_VERSES_PER_GRADE;
const TEXT_FIELDS = ["chojang", "jungjang", "jongjang", "reading", "todo"] as const;
const SIJO_FIELDS = ["chojang", "jungjang", "jongjang"] as const;

/** 단계와 번호로 글을 찾는다. 뽑히지 않는 글(retired)도 찾는다. */
export function verseFor(grade: OmikujiGrade, verseNo: number, pool: VersePool = OMIKUJI_VERSES_KO): OmikujiVerse | null {
  return pool[grade].find((verse) => verse.no === verseNo) ?? null;
}

export function validateOmikujiVerses(pool: VersePool = OMIKUJI_VERSES_KO): readonly string[] {
  const problems: string[] = [];
  const hyung: readonly OmikujiGrade[] = HYUNG_GRADES;
  for (const grade of OMIKUJI_GRADES) {
    // 시험이 단계를 뺀 풀을 넘길 수 있어 타입과 달리 없는 단계를 본다.
    const verses = pool[grade] as readonly OmikujiVerse[] | undefined;
    if (verses === undefined) {
      problems.push(`${grade}#-: 단계가 없다`);
      continue;
    }
    const drawable = verses.filter((verse) => verse.retired !== true).length;
    if (drawable < MIN_DRAWABLE) {
      problems.push(`${grade}#-: 뽑을 수 있는 글이 ${drawable}편이다(${MIN_DRAWABLE}편 이상이어야 한다)`);
    }
    const seen = new Set<number>();
    for (const verse of verses) {
      const at = `${grade}#${verse.no}`;
      if (!Number.isInteger(verse.no) || verse.no < 0) problems.push(`${at}: 번호가 0 이상 정수가 아니다`);
      if (seen.has(verse.no)) problems.push(`${at}: 번호가 겹친다`);
      seen.add(verse.no);
      for (const field of TEXT_FIELDS) {
        if (verse[field].trim() === "") problems.push(`${at}: ${field} 칸이 비었다`);
      }
      for (const field of SIJO_FIELDS) {
        if (/[\r\n]/.test(verse[field])) problems.push(`${at}: ${field} 에 줄바꿈이 있다`);
      }
      if (verse.todo.startsWith(TODO_PREFIX.trim())) problems.push(`${at}: todo 가 앞말로 시작한다`);
      if (!hyung.includes(grade)) continue;
      for (const field of TEXT_FIELDS) {
        for (const term of HYUNG_FORBIDDEN_TERMS) {
          if (verse[field].includes(term)) problems.push(`${at}: ${field} 에 금지 낱말 「${term}」`);
        }
        const price = PRICE_PATTERN.exec(verse[field]);
        if (price !== null) problems.push(`${at}: ${field} 에 가격 꼴 「${price[0]}」`);
      }
    }
  }
  return problems;
}

/** 함수 칸을 부를 견본 인자. 함수 칸을 더하면 여기에도 더한다. */
const FUNCTION_SAMPLES: Readonly<Record<string, readonly number[]>> = {
  remaining: [0, 1, 2, 3],
  ordinal: [1, 2, 3],
  redraw: [1, 2],
};

function collectFixedCopy(prefix: string, value: unknown, out: { field: string; text: string }[]): void {
  if (typeof value === "string") {
    out.push({ field: prefix, text: value });
    return;
  }
  if (typeof value === "function") {
    const name = prefix.slice(prefix.lastIndexOf(".") + 1);
    const samples = FUNCTION_SAMPLES[name];
    if (samples === undefined) throw new Error(`${prefix} 를 부를 견본 인자가 없다`);
    for (const arg of samples) out.push({ field: `${prefix}(${arg})`, text: (value as (n: number) => string)(arg) });
    return;
  }
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    collectFixedCopy(`${prefix}.${key}`, child, out);
  }
}

/**
 * 풀이·오늘 해 볼 일과 두 화면 고정 문구에 규약 점검기를 돌린다. `grade` 가 null 이면 고정 문구다.
 * 글의 칸 이름은 `#<no>.reading` 꼴이고 고정 문구 칸 이름은 `draw.title`·`result.inkAlt.daeun` 꼴이다.
 * 점검기가 낸 「규칙: 낱말」 문장을 `rule`·`detail` 로 나눈다. 점검기는 부르는 쪽이 넘긴다(머리 주석).
 */
export function omikujiCopyViolations(
  pool: VersePool = OMIKUJI_VERSES_KO,
  check?: CopyCheck,
): readonly { grade: OmikujiGrade | null; field: string; rule: string; detail: string }[] {
  if (check === undefined) {
    throw new Error("omikujiCopyViolations: 점검기를 넘긴다(시험은 conventionsCopyCheck() 를 넘긴다)");
  }
  const units: { grade: OmikujiGrade | null; field: string; text: string }[] = [];
  for (const grade of OMIKUJI_GRADES) {
    for (const verse of pool[grade]) {
      units.push({ grade, field: `#${verse.no}.reading`, text: verse.reading });
      units.push({ grade, field: `#${verse.no}.todo`, text: verse.todo });
    }
  }
  const fixed: { field: string; text: string }[] = [];
  collectFixedCopy("draw", OMIKUJI_DRAW_COPY_KO, fixed);
  collectFixedCopy("result", OMIKUJI_RESULT_COPY_KO, fixed);
  for (const { field, text } of fixed) units.push({ grade: null, field, text });

  return units.flatMap(({ grade, field, text }) =>
    check({ id: `${grade ?? "ui"}:${field}`, text, lang: "ko" }).map((reason) => {
      const colon = reason.indexOf(": ");
      return colon === -1
        ? { grade, field, rule: reason, detail: "" }
        : { grade, field, rule: reason.slice(0, colon), detail: reason.slice(colon + 2) };
    }),
  );
}

/** 풀이의 첫 문장. 첫 '.'·'?'·'!' 까지이고 없으면 전체다. */
export function readingSummary(reading: string): string {
  const end = reading.search(/[.?!]/);
  return end === -1 ? reading : reading.slice(0, end + 1);
}
