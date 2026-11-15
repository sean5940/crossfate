/**
 * 판정 집계가 읽는 개인 결과·결제 시작 행·표지를 D1·파일에서 꺼내는 읽기 전용 소스다 (ADR-0036 2.8).
 *
 * 읽기 전용이라 쓰기 메서드가 없다. 함수는 아직 뼈대이고 빈 목록을 돌려준다.
 * 운영자가 Node 로 직접 읽는 파일이라 값 import 에 `@/` 별칭을 쓰지 않는다.
 */
import type { D1Database } from "@/lib/db/d1";
import type { IsoDate } from "../age-gate/age.ts";

/**
 * 읽는 칸이다. 결과 표 이름은 `readings` 이고 생년월일 칸이 없어 `input` JSON 의 `$.date` 에서 꺼낸다.
 * 궁합 상대(`matches.reading_b`)와 그룹으로 들어온 사람(`work_group_members.join_request_id` 가 있는 행)을
 * 개인 결과에서 빼려고 두 표를 더 읽는다.
 */
export const JUDGMENT_TALLY_READ_COLUMNS = {
  results: ["id", "created_at", "input"],
  purchases: ["product_id", "target_id"],
  smoke_markers: ["result_id"],
  matches: ["reading_b"],
  work_group_members: ["result_id", "join_request_id"],
} as const;

export interface PersonalResultBirthRow {
  id: string;
  createdAt: Date;
  birthDate: IsoDate;
}

export interface PaymentStartRow {
  product: string;
  targetId: string;
}

export interface JudgmentTallySource {
  listPersonalResultBirths(): Promise<PersonalResultBirthRow[]>;
  listPaymentStartRows(products: readonly string[]): Promise<PaymentStartRow[]>;
  listMarkedResultIds(): Promise<ReadonlySet<string>>;
}

function emptySource(): JudgmentTallySource {
  return {
    listPersonalResultBirths: async () => [],
    listPaymentStartRows: async () => [],
    listMarkedResultIds: async () => new Set<string>(),
  };
}

export function getJudgmentTallySource(): JudgmentTallySource {
  return emptySource();
}

export function createD1JudgmentTallySource(db: D1Database): JudgmentTallySource {
  void db;
  return emptySource();
}

export function createFileJudgmentTallySource(dir: string): JudgmentTallySource {
  void dir;
  return emptySource();
}
