/**
 * 뽑기 발급 기록 저장소의 모양이다 (ADR-0035 2.3·6절).
 *
 * 표 `omikuji_draws` 의 칸은 여덟뿐이고 IP·센서 값·생년월일·입력 방식 칸이 없다.
 * `getDrawStore` 는 `getReactionStore` 와 같은 꼴로 D1·파일 구현을 고르고 한 번 만든 저장소를 재사용한다.
 */

import { d1Binding } from "@/lib/db";
import { DATA_DIR } from "@/lib/db/file";
import type { DateKey } from "@/server/fortune-calendar/kst-period";

import { createD1DrawStore } from "./d1-draw-store";
import type { SlipOutcome, SlipOutcomeV2 } from "./draw";
import { createFileDrawStore } from "./file-draw-store";
import { OMIKUJI_DAILY_LIMIT, type OmikujiDrawIndex, type OmikujiGrade } from "./grades";
import { RETENTION_DAYS } from "./purge-issued";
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

export const OMIKUJI_RETENTION_DAYS = RETENTION_DAYS;

/** 공유 ID 를 붙일 때 새 ID 를 만들어 보는 최대 횟수(처음 한 번 포함) */
export const SHARE_ID_MAX_ATTEMPTS = 3;

/** 새 공유 ID 를 `SHARE_ID_MAX_ATTEMPTS` 번 만들었는데 모두 다른 뽑기의 ID 와 겹쳤을 때 던진다. */
export class ShareIdConflictError extends Error {
  constructor(message = `공유 ID 가 ${SHARE_ID_MAX_ATTEMPTS}번 모두 다른 뽑기와 겹쳤습니다`) {
    super(message);
    this.name = "ShareIdConflictError";
  }
}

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

/**
 * 쪽지 발급 표 `omikuji_slips` 의 칸이다(ADR-0069 6절, 이관 0013). 생년월일·IP·센서 값 칸은 없다.
 * 끝의 문구 판 칸 둘은 이관 0014 가 더했다(ADR-0075 6절).
 */
export const OMIKUJI_SLIP_COLUMNS = [
  "draw_id",
  "request_key",
  "draw_token",
  "kst_day",
  "draw_index",
  "grade",
  "stick_no",
  "poem_no",
  "art_no",
  "item_lines",
  "issued_at",
  "copy_edition",
  "extra_item_lines",
] as const;

/** 쪽지 발급 한 행이다. `issuedAt` 은 ISO 문자열이다. 문구 1판 행에는 `copyEdition`·`extraItemLines` 키가 아예 없다. */
export interface SlipRecord extends SlipOutcome {
  drawId: string;
  requestKey: string;
  drawToken: string;
  kstDay: DateKey;
  drawIndex: OmikujiDrawIndex;
  issuedAt: string;
  copyEdition?: 2;
  extraItemLines?: readonly number[];
}

export interface IssueSlipInput {
  drawToken: string;
  requestKey: string;
  kstDay: DateKey;
  issuedAt: string;
  /** 2판 값이면 문구 판 칸 둘을 함께 남기고 1판 값이면 그 두 키 없이 남긴다. */
  outcome: SlipOutcome | SlipOutcomeV2;
}

/** 공유 ID 로 읽은 한 장이다. 쪽지 행이면 `stickNo` 가 있다(`isSlipRecord`). */
export type SharedRecord = SlipRecord | DrawRecord;

export function isSlipRecord(record: SharedRecord): record is SlipRecord {
  return "stickNo" in record;
}

export interface DrawStore {
  /**
   * 쪽지 한 장을 발급한다(ADR-0069 2.3). 회차는 그날 옛 행 수 + 쪽지 행 수 + 1 이고 합이 3 이상이면 exhausted 다.
   * 같은 토큰·요청 키의 쪽지 행이 있으면 다시 뽑지 않고 그 행을 돌려준다. 뽑기 ID 는 저장소가 만든다.
   */
  issueSlip(input: IssueSlipInput): Promise<SlipRecord | { status: "exhausted" }>;
  findSlipByDay(drawToken: string, kstDay: DateKey, drawIndex: OmikujiDrawIndex): Promise<SlipRecord | null>;
  findSlipByRequestKey(drawToken: string, requestKey: string): Promise<SlipRecord | null>;
  /** 옛 원통 표에서 같은 토큰·요청 키의 행을 찾는다. 옛 기록 다시 받기를 가리는 데만 쓴다. */
  findDrawByRequestKey(token: string, requestKey: string): Promise<DrawRecord | null>;
  /** 넣기 한 문장 뒤 다시 읽는다. 실패하면 던진다. 옛 원통 길이라 옛 표만 센다. */
  issueDraw(input: IssueDrawInput): Promise<IssueDrawResult>;
  findDraw(token: string, kstDay: DateKey, drawIndex: OmikujiDrawIndex): Promise<DrawRecord | null>;
  /** 0~3. 옛 표와 쪽지 표의 그날 행을 함께 센다. */
  countDraws(token: string, kstDay: DateKey): Promise<number>;
  /** 그 토큰의 모든 행(옛 표와 쪽지 표)의 날짜·회차. 순서는 정하지 않는다. */
  listTokenDraws(token: string): Promise<readonly DrawKey[]>;
  /**
   * 그 뽑기의 공유 ID. 있으면 그 값이고 없으면 `newId` 로 만들어 넣고 읽는다(같은 뽑기는 늘 같은 ID).
   * 공유 ID 가 다른 뽑기와 겹치면 새 ID 로 `SHARE_ID_MAX_ATTEMPTS` 번까지 해 보고 그래도 안 되면
   * `ShareIdConflictError` 를 던진다. 저장 실패도 던진다.
   */
  ensureShareId(drawId: string, newId?: () => string): Promise<string>;
  /** 공유 ID 로 쪽지 행을 먼저, 없으면 옛 뽑기 행을 읽는다. 꼴이 틀린 ID 는 저장소를 부르지 않고 null 이다. */
  findByShareId(shareId: string): Promise<SharedRecord | null>;
  /** 시험·운영 확인용 전체 공유 행 */
  listShareRows(): Promise<{ drawId: string; shareId: string; createdAt: Date }[]>;
  /** 지운 행 수(옛 뽑기 행과 쪽지 행을 센다). 지울 행의 공유 행도 함께 지운다. */
  purgeIssuedBefore(cutoff: Date): Promise<number>;
  /** 시험·운영 확인용 전체 행 */
  listDrawRows(): Promise<DrawRecord[]>;
}

let cached: DrawStore | null = null;

/** D1 바인딩이 있으면 D1, 없으면(로컬 `next dev`) 파일에 둔다. 반응 저장소와 같은 기준이다. */
export function getDrawStore(): DrawStore {
  if (cached) return cached;
  const db = d1Binding();
  cached = db ? createD1DrawStore(db) : createFileDrawStore(DATA_DIR);
  return cached;
}

/** 토큰이 없으면 하루 한도 그대로이고 있으면 그날 쓴 횟수를 뺀다. */
export async function remainingFor(store: DrawStore, token: string | null, kstDay: DateKey): Promise<number> {
  if (token === null) return OMIKUJI_DAILY_LIMIT;
  return OMIKUJI_DAILY_LIMIT - (await store.countDraws(token, kstDay));
}
