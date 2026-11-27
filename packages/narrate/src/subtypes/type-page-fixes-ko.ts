/**
 * 유형 페이지 다섯 절(성격·애정·직업·재물·흐름)에서 한국어 문장을 새로 쓴 기록(ADR-0045 2.4·ADR-0053 2.1).
 * 칸은 `typePageFixTargets("ko")` 가 낸 위치와 정확히 같아야 한다(게이트 `type page fixes match overlaps (ko)`).
 * 위치가 절마다 210개라 한 파일이 너무 커져 절마다 유형 15개씩 두 파일(`type-page-fixes-ko-<절>.ts`·`-<절>-2.ts`)에 나눠 두고 여기서 합친다.
 */

import type { TypeKey } from "@crossfate/axes";

import type { TypePageFixes, TypePageSection } from "./type-page-fixes";
import { TYPE_PAGE_FIXES_KO_CAREER } from "./type-page-fixes-ko-career";
import { TYPE_PAGE_FIXES_KO_CAREER_2 } from "./type-page-fixes-ko-career-2";
import { TYPE_PAGE_FIXES_KO_FLOW } from "./type-page-fixes-ko-flow";
import { TYPE_PAGE_FIXES_KO_FLOW_2 } from "./type-page-fixes-ko-flow-2";
import { TYPE_PAGE_FIXES_KO_LOVE } from "./type-page-fixes-ko-love";
import { TYPE_PAGE_FIXES_KO_LOVE_2 } from "./type-page-fixes-ko-love-2";
import { TYPE_PAGE_FIXES_KO_PERSONALITY } from "./type-page-fixes-ko-personality";
import { TYPE_PAGE_FIXES_KO_PERSONALITY_2 } from "./type-page-fixes-ko-personality-2";
import { TYPE_PAGE_FIXES_KO_WEALTH } from "./type-page-fixes-ko-wealth";
import { TYPE_PAGE_FIXES_KO_WEALTH_2 } from "./type-page-fixes-ko-wealth-2";

/** 한 절의 기록이다. 유형 키 → 목록 자리 → 새로 쓴 문장. */
type SectionFixes = Readonly<Partial<Record<TypeKey, Readonly<Record<number, string>>>>>;

/** 같은 절의 두 파일은 유형 키가 겹치지 않는다. 겹치면 뒤 파일 칸이 이긴다. */
const BY_SECTION: Readonly<Record<TypePageSection, SectionFixes>> = {
  personality: { ...TYPE_PAGE_FIXES_KO_PERSONALITY, ...TYPE_PAGE_FIXES_KO_PERSONALITY_2 },
  love: { ...TYPE_PAGE_FIXES_KO_LOVE, ...TYPE_PAGE_FIXES_KO_LOVE_2 },
  career: { ...TYPE_PAGE_FIXES_KO_CAREER, ...TYPE_PAGE_FIXES_KO_CAREER_2 },
  wealth: { ...TYPE_PAGE_FIXES_KO_WEALTH, ...TYPE_PAGE_FIXES_KO_WEALTH_2 },
  flow: { ...TYPE_PAGE_FIXES_KO_FLOW, ...TYPE_PAGE_FIXES_KO_FLOW_2 },
};

/** 절별 기록을 유형 키 → 절 → 자리 꼴로 합친다. 기록이 없는 절은 칸을 두지 않는다. */
function mergeSections(): TypePageFixes["ko"] {
  const merged: Partial<Record<TypeKey, Partial<Record<TypePageSection, Readonly<Record<number, string>>>>>> = {};
  for (const [section, fixes] of Object.entries(BY_SECTION) as [TypePageSection, SectionFixes][]) {
    for (const [typeKey, slots] of Object.entries(fixes) as [TypeKey, Readonly<Record<number, string>>][]) {
      merged[typeKey] = { ...merged[typeKey], [section]: slots };
    }
  }
  return merged;
}

export const TYPE_PAGE_FIXES_KO: TypePageFixes["ko"] = mergeSections();
