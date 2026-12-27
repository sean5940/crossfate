/** 셈한 값을 화면에 적는 글로 바꾼다. 서버가 그리는 보기와 브라우저의 답이 같은 글을 내야 해 순수 모듈로 둔다. */
import type { ZodiacTie, ZodiacVerdict } from "@crossfate/engines/zodiac-match";
import { CLOSEST_ORDER, matchGrade, TIE_ORDER } from "@crossfate/match";

import { BRANCHES, ELEMENTS, STEM_ELEMENT, type SajuElement } from "@/content/date-tools/codes";
import type { PairToolCopy } from "@/content/pair-match/types";
import { fmt } from "@/i18n/format";

import type { PairAxis, PairAxisId, PairPerson, PairReading } from "./read";

/** 「쉬는 날과 속마음과 돈」. 마지막 이름만 `listAnd` 로 잇는다. */
export function joinNames(copy: Pick<PairToolCopy, "listAnd" | "listMore">, names: readonly string[]): string {
  const [first = "", ...rest] = names;
  return rest.reduce((list, last, index) => fmt(index === rest.length - 1 ? copy.listAnd : copy.listMore, { list, last }), first);
}

/** 뒤에 글을 이을 때 띄울 칸이다. 일본어와 번체의 마침표는 제 자리에 이미 빈칸을 갖는다. */
export const gapAfter = (text: string): "" | " " => (text.endsWith("\u3002") ? "" : " ");

/** 문장들을 한 문단으로 잇는다. 일본어와 번체는 마침표 뒤를 띄우지 않는다. */
export const paragraph = (lines: readonly string[]): string => lines.join(" ").replaceAll("\u3002 ", "\u3002");

export function dayName(copy: PairToolCopy, { day }: PairPerson): string {
  return fmt(copy.dayName, { stem: copy.stems[day.stem], branch: copy.branches[day.branch] });
}

/** 제목과 본문에 이미 나온 이름을 뺀 나머지다. */
const NAMED: Partial<Record<ZodiacVerdict, readonly ZodiacTie[]>> = {
  yukhap_mixed: ["yukhap"],
  banghap_hae: ["banghap", "hae"],
  same_hyeong: ["same"],
};

function alsoText(copy: PairToolCopy, verdict: ZodiacVerdict, ties: readonly ZodiacTie[]): string[] {
  const named = NAMED[verdict] ?? [verdict as ZodiacTie];
  const names = ties.flatMap((tie) => (tie === "same" || named.includes(tie) ? [] : [copy.tieNames[tie]]));
  return names.length === 0 ? [] : [fmt(copy.alsoTies, { names: joinNames(copy, names) })];
}

/** 태어난 날 글자의 한 줄과 까닭이다. 위 글자의 합과 아래 글자의 사이를 따로 말한다. */
export function dayText(copy: PairToolCopy, { people: [one, two], day }: PairReading): { title: string; body: readonly string[] } {
  const words = copy.day;
  const signOf = ({ day: { branch } }: PairPerson) => copy.signNames[BRANCHES.indexOf(branch)] ?? "";
  const elements = { elementA: copy.elements[STEM_ELEMENT[one.day.stem]], elementB: copy.elements[STEM_ELEMENT[two.day.stem]] };
  // 소리만으로 뜻을 모르는 영어 글은 다섯 기운과 띠 이름을 곁에 적는다.
  const stems = { a: copy.stems[one.day.stem], b: copy.stems[two.day.stem], ...elements };
  const branches = { a: copy.branches[one.day.branch], b: copy.branches[two.day.branch], signA: signOf(one), signB: signOf(two) };
  const also = alsoText(copy, day.verdict, day.ties);
  if (!day.stemUnion) {
    return { title: fmt(words.title[day.verdict], elements), body: [fmt(words.body[day.verdict], branches), ...also] };
  }
  const title = (words.unionTitle as Partial<Record<ZodiacVerdict, string>>)[day.verdict];
  // 천간이 다섯 떨어지면 지지도 홀수만큼 떨어져 삼합과 충과 같은 글자는 나오지 않는다.
  if (title === undefined) throw new Error(`위 글자가 합인 날에 나올 수 없는 사이다: ${day.verdict}`);
  const branchLine = day.verdict === "none" ? words.unionOnly : words.body[day.verdict];
  return { title, body: [fmt(words.union, stems), fmt(branchLine, branches), ...also] };
}

function namesOf(copy: PairToolCopy, axes: readonly PairAxis[], tier: PairAxis["tier"]): readonly string[] {
  return axes.filter((axis) => axis.tier === tier).map(({ id }) => copy.short[id]);
}

const clashesOf = (copy: PairToolCopy, axes: readonly PairAxis[]) => namesOf(copy, axes, "low");

/**
 * 다섯이 모두 가운데일 때 말할 가장 비슷한 칸과 가장 다른 칸이다.
 * 앞장서는 일(M1)은 다를수록 맞는 칸이라 비슷하다거나 다르다고 말하지 않는다.
 * 값이 같으면 저장된 궁합의 총평과 같은 차례로 고른다.
 */
function evenParts(copy: PairToolCopy, axes: readonly PairAxis[]) {
  const fitOf = (axis: PairAxisId) => axes.find(({ id }) => id === axis)!.fit;
  const near = [...CLOSEST_ORDER].sort((a, b) => fitOf(b) - fitOf(a))[0]!;
  const far = TIE_ORDER.filter((id) => id !== "M1" && id !== near).sort((a, b) => fitOf(a) - fitOf(b))[0]!;
  return { near: copy.short[near], far: copy.short[far] };
}

/** 굵은 한 줄의 재료다. 잘 맞는 것은 두 개까지, 부딪히는 것은 모두 적는다. */
function sumParts(copy: PairToolCopy, axes: readonly PairAxis[]) {
  const fits = namesOf(copy, axes, "high").slice(0, 2);
  const clashes = clashesOf(copy, axes);
  const kind = fits.length > 0 ? (clashes.length > 0 ? "both" : "fits") : clashes.length > 0 ? "clashes" : "none";
  return { kind, count: clashes.length, vars: { fits: joinNames(copy, fits), clashes: joinNames(copy, clashes), ...evenParts(copy, axes) } } as const;
}

export function sumText(copy: PairToolCopy, { axes }: Pick<PairReading, "axes">): string {
  const { kind, count, vars } = sumParts(copy, axes);
  return fmt(kind === "clashes" ? (copy.sum.clashes[count - 1] ?? "") : copy.sum[kind], vars);
}

/** 보내는 글이다. 두 생일과 점수와 날 글자를 담지 않는다. */
export function sendText(copy: PairToolCopy, { axes }: Pick<PairReading, "axes">): string {
  const { kind, vars } = sumParts(copy, axes);
  return fmt(copy.send[kind], vars);
}

export function scoreText(copy: PairToolCopy, { score, axes }: Pick<PairReading, "score" | "axes">): string {
  const grade = matchGrade(score);
  if (grade === "best") return copy.score.high;
  if (grade !== "careful") return copy.score.middle;
  const clashes = clashesOf(copy, axes);
  return clashes.length === 0 ? copy.score.lowEven : fmt(copy.score.lowClash, { clashes: joinNames(copy, clashes) });
}

/** 화면 읽기 프로그램이 읽는 답의 이름이다. */
export function spokenText(copy: PairToolCopy, { people: [one, two], score }: PairReading, names: { a: string; b: string }): string {
  return fmt(copy.spoken, { ...names, dayA: dayName(copy, one), dayB: dayName(copy, two), score });
}

/** 띠 이야기다. 설 기준으로 말하고 입춘 기준이 다른 사람만 덧붙인다. */
export function signText(copy: PairToolCopy, { people: [one, two], sign }: PairReading): readonly string[] {
  const { saju, signNames } = copy;
  const [a, b] = [signNames[one.sign] ?? "", signNames[two.sign] ?? ""];
  const lines = one.sign === two.sign ? [fmt(saju.sameSigns, { a })] : [fmt(saju.signs, { a, b })];
  const verdict = (saju.sign as Partial<Record<ZodiacVerdict, string>>)[sign.verdict];
  if (verdict !== undefined) lines.push(verdict);
  lines.push(...alsoText(copy, sign.verdict, sign.ties));

  const moved = (person: PairPerson) => person.sign !== person.sajuSign;
  const [signA, signB] = [signNames[one.sajuSign] ?? "", signNames[two.sajuSign] ?? ""];
  if (moved(one) && moved(two)) lines.push(fmt(saju.ipchunBoth, { signA, signB }));
  else if (moved(one)) lines.push(fmt(saju.ipchunOne.me, { sign: signA }));
  else if (moved(two)) lines.push(fmt(saju.ipchunOne.other, { sign: signB }));
  return lines;
}

/** 다섯 기운이 누구에게 있는지다. 없는 묶음은 말하지 않는다. */
export function elementsText(copy: PairToolCopy, { people: [one, two] }: Pick<PairReading, "people">): readonly string[] {
  const { saju } = copy;
  const list = (match: (element: SajuElement) => boolean) => joinNames(copy, ELEMENTS.filter(match).map((element) => copy.elements[element]));
  const has = ({ elements }: PairPerson, element: SajuElement) => elements[element] > 0;
  const groups = [
    [saju.elementsOnly.me, list((e) => has(one, e) && !has(two, e))],
    [saju.elementsOnly.other, list((e) => !has(one, e) && has(two, e))],
    [saju.elementsBoth, list((e) => has(one, e) && has(two, e))],
    [saju.elementsNone, list((e) => !has(one, e) && !has(two, e))],
  ] as const;
  return groups.flatMap(([template, names]) => (names === "" ? [] : [fmt(template, { list: names })]));
}

/** 몇 글자로 셌는지다. 시각을 비우면 시 기둥의 두 글자가 빠진다. */
export function lettersText({ saju }: PairToolCopy, { people: [one, two] }: Pick<PairReading, "people">): string {
  if (one.hasTime && two.hasTime) return saju.of8;
  return one.hasTime || two.hasTime ? saju.ofMixed : saju.of6;
}

export function wonjinText({ saju }: PairToolCopy, { day, sign }: PairReading): readonly string[] {
  const [inSign, inDay] = [sign.ties.includes("wonjin"), day.ties.includes("wonjin")];
  if (!inSign && !inDay) return [saju.wonjin.none];
  const where = inSign && inDay ? "both" : inDay ? "day" : "sign";
  return [saju.wonjin[where], saju.wonjinMeaning, ...(inDay ? [saju.wonjinDay] : [])];
}
