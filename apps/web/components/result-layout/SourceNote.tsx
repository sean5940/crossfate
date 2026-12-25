import type { JSX } from "react";

import type { Locale } from "@crossfate/narrate";

import { copyLocaleOf } from "@/i18n/config";
import resultDictionary from "@/i18n/epic-20261104-result.json";
import { localeScreens } from "@/i18n/locale-screens";
import type { SourceNoteModel } from "@/server/result-view/source-notes";

import { AUDIT_SYSTEM_ATTR, sourceNoteUxKey } from "./ux-key";

export interface SourceNoteProps {
  note: SourceNoteModel;
  locale: Locale;
}

/**
 * 근거 보기의 출처 줄 한 줄(UX-01 1-2절). 서버 렌더 HTML 에 그대로 담기도록 상태 없이 그린다.
 * 문헌 줄은 판정 이름·라벨·문헌 이름·규칙 요지이고 자체 해석 줄은 판정 이름·자체 해석 문장뿐이다. 위 선 하나만 두고 상자·색 구분은 두지 않는다.
 */
export function SourceNote({ note, locale }: SourceNoteProps): JSX.Element {
  const messages = localeScreens(locale)?.sourceNote ?? resultDictionary[copyLocaleOf(locale)].sourceNote;
  return (
    <div
      data-ux-key={sourceNoteUxKey("source_note")}
      {...{ [AUDIT_SYSTEM_ATTR]: note.system }}
      className="space-y-1 border-t border-[var(--color-line)] pt-3"
    >
      {note.judgmentName !== null && (
        <p data-ux-key={sourceNoteUxKey("source_judgment")} className="text-sm font-bold text-[var(--color-text)]">
          {note.judgmentName}
        </p>
      )}
      {note.kind === "literature" ? (
        <>
          <p className="text-[13px] text-[var(--color-muted)]">{messages.label}</p>
          <p data-ux-key={sourceNoteUxKey("source_title")} className="text-base font-semibold break-words text-[var(--color-text)]">
            {note.title}
          </p>
          <p data-ux-key={sourceNoteUxKey("source_gist")} className="text-base font-normal text-[var(--color-text)]">
            {note.gist}
          </p>
        </>
      ) : (
        <p data-ux-key={sourceNoteUxKey("self_interpretation")} className="text-base font-normal text-[var(--color-text)]">
          {messages.selfInterpretation}
        </p>
      )}
    </div>
  );
}
