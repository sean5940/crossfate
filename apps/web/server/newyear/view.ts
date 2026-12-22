/** 신년 결과 화면이 받는 값이다(ADR-0077 6절). 순수 모듈이고 아직 결과를 만들지 않는다. */
import type { SamjaeStage } from "@crossfate/engines";

import type { DdiSlug } from "./constants";
import type { NewyearFieldErrors, NewyearFormInput } from "./input";
import type { NewyearLocale } from "./texts";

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

/** 던지지 않고 입력을 어디에도 쓰지 않는다. 아직 늘 실패를 낸다. */
export function buildNewyearView(locale: NewyearLocale, input: NewyearFormInput): NewyearSubmitResult {
  void locale;
  void input;
  return { ok: false, errors: {} };
}

/** 읽지 못하는 토큰이면 null 이다. 아직 늘 null 이다. */
export function buildSharedNewyearView(locale: NewyearLocale, token: string): NewyearView | null {
  void locale;
  void token;
  return null;
}
