/**
 * 세 화면이 함께 쓰는 출생 입력의 검사와 저장(ADR-0081 6절). 검사와 저장은 아직 자리만 있다.
 */
import type { BirthInput } from "@crossfate/engines";
import type { DateKey } from "@crossfate/engines/date-tools";

/** 입력 칸의 값 그대로다. 고르지 않은 값은 빈 문자열이다. */
export interface DateToolBirthDraft {
  year: string;
  month: string;
  day: string;
  /** `parseTime` 이 받는 네 자리 `HHmm` 이다. */
  time: string;
  /**
   * 출생지 칸이 보내는 `PlaceFields` 여섯 값을 `나라|도시 아이디|이름|위도|경도|시간대` 차례로 이은 글이다.
   * 도시 아이디만 담으면 검사 함수가 도시 파일을 받아야 좌표를 안다.
   */
  place: string;
  gender: "" | "female" | "male";
}

export type BirthDraftError = "empty" | "invalid_date" | "future" | "out_of_range";

/** 아직 자리만 있어 어떤 입력도 통과시키지 않는다. 태어난 해의 한계는 엔진이 판정하므로 `parseDate` 를 부르지 않는다. */
export function checkBirthDraft(
  draft: DateToolBirthDraft,
  today: DateKey,
):
  | { ok: true; input: BirthInput }
  | { ok: false; error: Exclude<BirthDraftError, "out_of_range">; field: "year" | "month" | "day" } {
  void draft;
  void today;
  return { ok: false, error: "empty", field: "year" };
}

export const DATE_TOOL_BIRTH_STORAGE_KEY = "crossfate:date-tools:birth:v1";

/** 꼴이 틀리거나 읽다 예외가 나면 null 이다. 아직 자리만 있어 늘 null 이다. */
export function readStoredBirth(storage: Pick<Storage, "getItem"> | null): DateToolBirthDraft | null {
  void storage;
  return null;
}

/** 저장하지 못해도 예외를 던지지 않는다. 아직 자리만 있어 아무것도 쓰지 않는다. */
export function storeBirth(storage: Pick<Storage, "setItem"> | null, draft: DateToolBirthDraft): void {
  void storage;
  void draft;
}
