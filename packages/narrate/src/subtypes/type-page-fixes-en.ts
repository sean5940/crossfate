/**
 * 유형 페이지 다섯 절(성격·애정·직업·재물·흐름)에서 영어 문장을 새로 쓴 기록(ADR-0045 2.4·ADR-0053 2.1).
 * 글은 `data/type-page-fixes-en.json` 에 유형 키 → 절 → 목록 자리 순서로 있다. 원문은 한국어 기록(`type-page-fixes-ko.ts`)이다.
 * 칸은 `typePageFixTargets("en")` 가 낸 위치와 정확히 같아야 한다.
 */

import data from "./data/type-page-fixes-en.json";
import type { TypePageFixTable } from "./type-page-fixes";

export const TYPE_PAGE_FIXES_EN: TypePageFixTable = data;
