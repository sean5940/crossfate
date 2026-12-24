import { JUDGMENT_AUDIT, auditRowOf, auditSystemOf } from "@crossfate/narrate";
import type { JudgmentAuditRow } from "@crossfate/narrate";

import type { CopyLocale } from "@/i18n/config";

import type { ReadingSentence } from "./result-reading-source";

/**
 * 근거 보기 출처 줄 하나의 모델(ADR-0040 6절). 글은 locale 판이다.
 * `judgmentName` 은 판정 이름을 보이지 않을 때 null 이다. 자체 해석 문장과 라벨은 i18n 고정 문구라 모델에 넣지 않는다.
 */
export type SourceNoteModel =
  | { system: string; judgmentName: string | null; kind: "literature"; title: string; gist: string }
  | { system: string; judgmentName: string | null; kind: "none" };

/**
 * 문장 출처 가운데 범위 안 판정(성격·재물·사업 행)마다 출처 줄 하나를 입력 순서의 첫 등장 순으로 낸다.
 * 대조표에 없는 판정과 기둥 행은 낸 줄이 없다. 구획 순서는 호출 쪽이 문장을 잇는 순서가 정한다.
 * `options.sectionOrder` 는 ADR-0040 6절 시그니처에 맞춰 타입에만 남기고 읽지 않는다(문장에 구획 id 가 없다).
 */
export function sourceNotesFor(
  sentences: readonly ReadingSentence[],
  locale: CopyLocale,
  options: { showJudgmentName: boolean; sectionOrder?: readonly string[] },
  audit: readonly JudgmentAuditRow[] = JUDGMENT_AUDIT,
): readonly SourceNoteModel[] {
  const seen = new Set<string>();
  const notes: SourceNoteModel[] = [];
  for (const { source } of sentences) {
    const system = auditSystemOf(source);
    if (seen.has(system)) continue;
    seen.add(system);
    const row = auditRowOf(system, audit);
    if (row === null || row.area === "pillars" || row.source === null) continue;
    const judgmentName = options.showJudgmentName ? (locale === "en" ? row.nameEn : row.name) : null;
    notes.push(
      row.source.kind === "literature"
        ? {
            system,
            judgmentName,
            kind: "literature",
            title: `${row.source.title[locale]} ${row.source.locator[locale]}`,
            gist: row.source.gist[locale],
          }
        : { system, judgmentName, kind: "none" },
    );
  }
  return notes;
}
