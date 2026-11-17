/**
 * 뽑기 발급 기록 저장소의 모양이다 (ADR-0035 2.3·6절).
 *
 * 표 `omikuji_draws` 의 칸은 여덟뿐이고 IP·센서 값·생년월일·입력 방식 칸이 없다.
 * `getDrawStore` 는 지금 모듈 안에 하나 만든 메모리 저장소를 돌려준다. 호출마다 새로 만들면 발급 기록이
 * 사라지기 때문이다. D1·파일 구현을 고르는 일은 TASK-1 이 `getReactionStore` 와 같은 꼴로 바꾼다.
 */

import type { DateKey } from "@/server/fortune-calendar/kst-period";

import { OMIKUJI_DAILY_LIMIT, type OmikujiDrawIndex, type OmikujiGrade } from "./grades";
import { createMemoryDrawStore } from "./memory-draw-store";
import type { DrawKey } from "./visit";

export const OMIKUJI_DRAW_COLUMNS = [
  "draw_id",
  "request_key",
  "draw_token",
  "kst_day",
  "draw_index",
  "grade",
  "verse_no",
  "issued_at",
] as const;

export const OMIKUJI_RETENTION_DAYS = 130;

export interface DrawRecord {
  drawId: string;
  requestKey: string;
  token: string;
  kstDay: DateKey;
  drawIndex: OmikujiDrawIndex;
  grade: OmikujiGrade;
  verseNo: number;
  issuedAt: Date;
}

export interface IssueDrawInput {
  drawId: string;
  requestKey: string;
  token: string;
  kstDay: DateKey;
  grade: OmikujiGrade;
  verseNo: number;
  issuedAt: Date;
}

export type IssueDrawResult = { kind: "issued"; record: DrawRecord; fresh: boolean } | { kind: "exhausted" };

export interface DrawStore {
  /** 넣기 한 문장 뒤 다시 읽는다. 실패하면 던진다. */
  issueDraw(input: IssueDrawInput): Promise<IssueDrawResult>;
  findDraw(token: string, kstDay: DateKey, drawIndex: OmikujiDrawIndex): Promise<DrawRecord | null>;
  /** 0~3 */
  countDraws(token: string, kstDay: DateKey): Promise<number>;
  /** 그 토큰의 모든 행의 날짜·회차. 순서는 정하지 않는다. */
  listTokenDraws(token: string): Promise<readonly DrawKey[]>;
  /** 지운 행 수 */
  purgeIssuedBefore(cutoff: Date): Promise<number>;
  /** 시험·운영 확인용 전체 행 */
  listDrawRows(): Promise<DrawRecord[]>;
}

let cached: DrawStore | null = null;

export function getDrawStore(): DrawStore {
  cached ??= createMemoryDrawStore();
  return cached;
}

/** 토큰이 없으면 하루 한도 그대로이고 있으면 그날 쓴 횟수를 뺀다. */
export async function remainingFor(store: DrawStore, token: string | null, kstDay: DateKey): Promise<number> {
  if (token === null) return OMIKUJI_DAILY_LIMIT;
  return OMIKUJI_DAILY_LIMIT - (await store.countDraws(token, kstDay));
}
