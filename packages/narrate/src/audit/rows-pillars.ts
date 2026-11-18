import type { JudgmentAuditRow } from "./judgment-audit";

/**
 * 기둥 행. 기둥은 문장 출처가 아니라서 `values` 가 비어 있다.
 *
 * 근거 보기(`locales/<언어>/basis.json` 의 `summarySaju`)는 네 기둥 간지와 일간만
 * 적고 자시·23시를 적지 않는다. 그래서 `evidence` 는 틀 문장 하나이고 `after` 가
 * `before` 와 같다. 줄 번호는 epic root `bf5ee444` 기준이다.
 */
export const PILLAR_ROW: JudgmentAuditRow = {
  system: "pillars",
  area: "pillars",
  subAxis: null,
  name: "사주 네 기둥",
  nameEn: "Four pillars",
  source: null,
  codeRule: null,
  sourceRef: "",
  sourceRule: "",
  codeRuleBefore:
    "packages/engines/src/saju/index.ts:115-118 yearPillar·monthPillar(절입은 날짜 단위, solarTerms.ts:63-80)," +
    " dayPillar(civil.year, civil.month, civil.day) 는 날짜만 받아 23시대 출생도 그날 일주," +
    " hourPillar(day.stem, civil.hour) 의 시지 hourBranch(23) 는 자(ganzhi.ts:127-129)",
  verdict: "unverifiable",
  inputsFrom: [],
  values: [],
  evidence: [
    {
      locale: "ko",
      before: "{pillars} · 일간 {stem}({element})",
      after: "{pillars} · 일간 {stem}({element})",
    },
    {
      locale: "en",
      before: "{pillars} · Day Master {stem} ({element})",
      after: "{pillars} · Day Master {stem} ({element})",
    },
  ],
};
