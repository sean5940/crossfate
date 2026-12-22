/** 신년 결과 화면이 받는 값이다(ADR-0077 6절). 순수 모듈이다. */
import { computeDdi, computeTojeongGua, type DdiError, type SamjaeStage } from "@crossfate/engines";

import { branchOfSlug, DDI_HANJA, ddiSlugOf, NEWYEAR_TARGET_YEAR, targetYearStage, type DdiSlug } from "./constants";
import { validateNewyearInput, yearOnlyBirth, type NewyearFieldErrors, type NewyearFormInput } from "./input";
import { parseShareToken, shareTokenOf } from "./share";
import { newyearTexts, ONE_LINE_SUMMARY_MAX, oneLineSummary, type NewyearLocale } from "./texts";

export interface DdiCard {
  branch: number;
  slug: DdiSlug;
  name: string;
  hanja: string;
  stage: SamjaeStage;
}

export interface NewyearView {
  input: "birth_date" | "birth_year";
  locale: NewyearLocale;
  /** 해만 받은 입력과 그 입력을 공유한 쪽이면 null 이다. */
  tojeong: { guaKey: string; overview: string; months: readonly string[]; basisText: string } | null;
  /** `seol` 은 `split` 일 때만 있다. */
  ddi: { ipchun: DdiCard; seol: DdiCard | null; split: boolean; timeCheckNeeded: boolean };
  ddiText: string;
  samjaeText: string;
  splitText: string | null;
  basisText: string;
  disclaimer: string;
  shareToken: string;
  summary: string;
}

export type NewyearSubmitResult = { ok: true; view: NewyearView } | { ok: false; errors: NewyearFieldErrors };

/** 던지지 않고 입력을 어디에도 쓰지 않는다. */
export function buildNewyearView(locale: NewyearLocale, input: NewyearFormInput): NewyearSubmitResult {
  // 서버 액션은 타입과 다른 값도 받는다.
  if (typeof input !== "object" || input === null) return { ok: false, errors: { year: "empty" } };
  const errors = validateNewyearInput(input);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const year = Number(input.year);
  if (input.mode === "year") {
    const ddi = computeDdi({ birth: yearOnlyBirth(year), targetYear: NEWYEAR_TARGET_YEAR });
    if (!ddi.ok) return calculationFailed(ddi.error);
    return viewOrFailure(assembleView(locale, { guaKey: null, ...ddiFacts(ddi) }));
  }

  const date = { year, month: Number(input.month), day: Number(input.day) };
  const lunar = { ...date, leap: input.leap === true };
  const isLunar = input.calendar === "lunar";
  const targetYear = NEWYEAR_TARGET_YEAR;
  const gua = computeTojeongGua(
    isLunar ? { calendar: "lunar", birth: lunar, targetYear } : { calendar: "solar", birth: date, targetYear },
  );
  if (!gua.ok) return calculationFailed(gua.error);
  const ddi = computeDdi({ birth: isLunar ? { calendar: "lunar", ...lunar } : date, targetYear });
  if (!ddi.ok) return calculationFailed(ddi.error);
  return viewOrFailure(assembleView(locale, { guaKey: gua.gua.key, ...ddiFacts(ddi) }));
}

/** 읽지 못하는 토큰이면 null 이다. */
export function buildSharedNewyearView(locale: NewyearLocale, token: string): NewyearView | null {
  const parsed = parseShareToken(token);
  if (parsed === null) return null;
  const branch = branchOfSlug(parsed.slug);
  if (branch === null) return null;
  return assembleView(locale, { guaKey: parsed.guaKey, ipchun: branch, seol: null, timeCheckNeeded: false });
}

/** 결과 한 장을 정하는 값이다. `seol` 은 두 기준의 띠가 갈릴 때만 있다. */
interface ViewFacts {
  guaKey: string | null;
  ipchun: number;
  seol: number | null;
  timeCheckNeeded: boolean;
}

function ddiFacts(ddi: Extract<ReturnType<typeof computeDdi>, { ok: true }>): Omit<ViewFacts, "guaKey"> {
  return {
    ipchun: ddi.ipchun.ddi.branch,
    seol: ddi.split ? ddi.seol.ddi.branch : null,
    timeCheckNeeded: ddi.timeCheckNeeded,
  };
}

/** 글이 없는 괘나 띠면 null 이다. */
function assembleView(locale: NewyearLocale, facts: ViewFacts): NewyearView | null {
  const texts = newyearTexts(locale);
  const card = (branch: number): DdiCard => ({
    branch,
    slug: ddiSlugOf(branch),
    name: texts.ddiName(branch),
    hanja: DDI_HANJA[branch] ?? "",
    stage: targetYearStage(branch),
  });
  const ipchun = card(facts.ipchun);
  const split = facts.seol !== null;
  const ddi = texts.ddiYearReading(ipchun.branch, NEWYEAR_TARGET_YEAR, ipchun.stage, split);
  if (!ddi.ok) return null;

  let tojeong: NewyearView["tojeong"] = null;
  if (facts.guaKey !== null) {
    const reading = texts.tojeongReading(facts.guaKey);
    if (!reading.ok) return null;
    const { overview, months } = reading.reading;
    tojeong = { guaKey: facts.guaKey, overview, months, basisText: reading.basisText };
  }

  return {
    input: tojeong === null ? "birth_year" : "birth_date",
    locale,
    tojeong,
    ddi: {
      ipchun,
      seol: facts.seol === null ? null : card(facts.seol),
      split,
      timeCheckNeeded: facts.timeCheckNeeded,
    },
    ddiText: ddi.yearText,
    samjaeText: ddi.samjaeText,
    splitText: ddi.splitText,
    basisText: ddi.basisText,
    disclaimer: ddi.disclaimer,
    shareToken: shareTokenOf(facts.guaKey, ipchun.branch),
    summary: oneLineSummary(tojeong?.overview ?? ddi.yearText, ONE_LINE_SUMMARY_MAX[locale]),
  };
}

/** 없는 날짜는 날 칸에, 해가 문제면 해 칸에 적는다. */
function calculationFailed(error: DdiError): NewyearSubmitResult {
  return { ok: false, errors: error === "invalid_date" ? { day: error } : { year: error } };
}

/** 받는 해에는 글이 모두 있어 null 이 오지 않는다. 와도 던지지 않고 지원 밖으로 알린다. */
function viewOrFailure(view: NewyearView | null): NewyearSubmitResult {
  return view === null ? { ok: false, errors: { year: "year_out_of_range" } } : { ok: true, view };
}
