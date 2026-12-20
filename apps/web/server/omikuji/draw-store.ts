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
import type { SlipOutcome } from "./draw";
import { createFileDrawStore } from "./file-draw-store";
import { OMIKUJI_DAILY_LIMIT, type OmikujiDrawIndex, type OmikujiGrade } from "./grades";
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

/** 쪽지 발급 표 `omikuji_slips` 의 칸이다(ADR-0069 6절, 이관 0013). 생년월일·IP·센서 값 칸은 없다. */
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
] as const;

/** 쪽지 발급 한 행이다. `issuedAt` 은 ISO 문자열이다. */
export interface SlipRecord extends SlipOutcome {
  drawId: string;
  requestKey: string;
  drawToken: string;
  kstDay: DateKey;
  drawIndex: OmikujiDrawIndex;
  issuedAt: string;
}

export interface IssueSlipInput {
  drawToken: string;
  requestKey: string;
  kstDay: DateKey;
  issuedAt: string;
  outcome: SlipOutcome;
}

export interface DrawStore {
  /** 쪽지 한 장을 발급한다. 같은 요청 키면 처음 행을 돌려주고 그날 세 장을 다 썼으면 exhausted 다. ADR-0069 스텁. */
  issueSlip(input: IssueSlipInput): Promise<SlipRecord | { status: "exhausted" }>;
  /** ADR-0069 스텁. */
  findSlipByDay(drawToken: string, kstDay: DateKey, drawIndex: OmikujiDrawIndex): Promise<SlipRecord | null>;
  /** ADR-0069 스텁. */
  findSlipByRequestKey(drawToken: string, requestKey: string): Promise<SlipRecord | null>;
  /** 넣기 한 문장 뒤 다시 읽는다. 실패하면 던진다. */
  issueDraw(input: IssueDrawInput): Promise<IssueDrawResult>;
  findDraw(token: string, kstDay: DateKey, drawIndex: OmikujiDrawIndex): Promise<DrawRecord | null>;
  /** 0~3 */
  countDraws(token: string, kstDay: DateKey): Promise<number>;
  /** 그 토큰의 모든 행의 날짜·회차. 순서는 정하지 않는다. */
  listTokenDraws(token: string): Promise<readonly DrawKey[]>;
  /**
   * 그 뽑기의 공유 ID. 있으면 그 값이고 없으면 `newId` 로 만들어 넣고 읽는다(같은 뽑기는 늘 같은 ID).
   * 공유 ID 가 다른 뽑기와 겹치면 새 ID 로 `SHARE_ID_MAX_ATTEMPTS` 번까지 해 보고 그래도 안 되면
   * `ShareIdConflictError` 를 던진다. 저장 실패도 던진다.
   */
  ensureShareId(drawId: string, newId?: () => string): Promise<string>;
  /** 공유 ID 로 뽑기 행을 읽는다. 꼴이 틀린 ID 는 저장소를 부르지 않고 null 이다. */
  findByShareId(shareId: string): Promise<DrawRecord | null>;
  /** 시험·운영 확인용 전체 공유 행 */
  listShareRows(): Promise<{ drawId: string; shareId: string; createdAt: Date }[]>;
  /** 지운 행 수(뽑기 행만 센다). 지울 뽑기의 공유 행도 함께 지운다. */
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
