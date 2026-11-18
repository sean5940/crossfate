import type { JSX } from "react";

import type { AppLocale } from "@/i18n/config";
import type { SourceNoteModel } from "@/server/result-view/source-notes";

export interface SourceNoteProps {
  note: SourceNoteModel;
  locale: AppLocale;
}

/** 근거 보기의 출처 줄 한 줄. 스텁이라 아직 아무것도 그리지 않는다(TASK-1 이 채운다). */
export function SourceNote(_props: SourceNoteProps): JSX.Element | null {
  return null;
}
