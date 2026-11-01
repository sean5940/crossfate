import type { LegalDocument } from "@/lib/legal";

/**
 * 판마다 반응 기록 항목을 끼울 자리. 키는 `나라.언어`, 값은 그 판 처리방침의 조항 수와
 * 보관·파기 조항의 0 기준 순번이다. 제목 글로 찾으면 일본어·중국어 제목을 코드에 박아야 해서 순번으로 정한다.
 * 홍콩판은 보유 기간(7번째)과 자료 삭제(8번째)가 따로 있어 보유 기간 앞에 둔다.
 */
export const REACTION_PLACEMENT: Readonly<Record<string, { clauseCount: number; insertBefore: number }>> = {
  "KR.ko": { clauseCount: 14, insertBefore: 4 },
  "JP.ja": { clauseCount: 17, insertBefore: 6 },
  "TW.zh-hant": { clauseCount: 14, insertBefore: 8 },
  "HK.zh-hant": { clauseCount: 16, insertBefore: 6 },
  "TH.th": { clauseCount: 16, insertBefore: 6 },
  "VN.vi": { clauseCount: 16, insertBefore: 9 },
  "ID.id": { clauseCount: 15, insertBefore: 6 },
  "MY.en": { clauseCount: 18, insertBefore: 9 },
  "SG.en": { clauseCount: 17, insertBefore: 6 },
  "PH.en": { clauseCount: 16, insertBefore: 7 },
  "AE.ar": { clauseCount: 18, insertBefore: 8 },
  "EG.ar": { clauseCount: 18, insertBefore: 8 },
};

/**
 * 항목을 끼울 조항 순번(0 기준). 표에 없는 판이거나 조항 수가 표와 다르면 판 JSON 이 바뀐 것이라
 * 엉뚱한 자리보다 안전한 본문 끝(`sectionCount`)을 돌려준다.
 */
export function reactionItemIndex(country: string, locale: string, sectionCount: number): number {
  const placement = REACTION_PLACEMENT[`${country}.${locale}`];
  return placement !== undefined && placement.clauseCount === sectionCount ? placement.insertBefore : sectionCount;
}

/**
 * 처리방침 개정일(한국 날짜 `YYYY-MM-DD`). 배포 전에 운영자가 배포 예정일을 넣는다.
 * null 인 동안은 개정일과 지난 판이 바뀌지 않는다.
 */
export const PRIVACY_REACTION_REVISED_AT: string | null = null;

/** `2026-10-09` 를 `2026년 10월 9일부터 적용한 방침` 으로 바꾼다. 월·일 앞의 0 은 뗀다. */
export function koPreviousTitle(updatedAt: string): string {
  const [year, month, day] = updatedAt.split("-");
  return `${Number(year)}년 ${Number(month)}월 ${Number(day)}일부터 적용한 방침`;
}

/**
 * 개정일이 정해졌으면 지금 판 글을 이전 판 맨 앞에 더하고 개정일을 바꾼다.
 * 개정일이 없거나, 이전 판 접힘이 없는 문서이거나, 이미 그 날짜인 문서는 그대로 돌려준다.
 */
export function withReactionPrivacyRevision(
  doc: LegalDocument,
  revisedAt: string | null,
  previousTitle: (updatedAt: string) => string,
): LegalDocument {
  if (revisedAt === null || doc.previousLabel === undefined || revisedAt === doc.updatedAt) return doc;
  return {
    ...doc,
    updatedAt: revisedAt,
    previous: [
      { title: previousTitle(doc.updatedAt), updatedAt: doc.updatedAt, intro: doc.intro, sections: doc.sections },
      ...(doc.previous ?? []),
    ],
  };
}
