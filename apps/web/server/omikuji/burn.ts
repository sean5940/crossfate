/**
 * 불태우기 요청 처리와 묶음이 보이는 조건이다 (ADR-0041 2.6·6절).
 *
 * `burnOfferVisible` 은 실제 판정이다. 두 처리기는 TASK-3 이 채우기 전까지 500 `store_failed` 를 돌려주는 스텁이다.
 * 이 파일은 브라우저 번들이 읽을 수 있어 저장소 구현(`node:fs` 를 쓰는 파일 저장소)을 값으로 import 하지 않는다.
 */

import type { MonetizationConfig } from "@/server/ad-unlock/mode";
import type { Clock } from "@/server/time";

import type { OmikujiBurnStore, BurnRequestStatus } from "./burn-store";
import type { DrawStore } from "./draw-store";
import { HYUNG_GRADES, type OmikujiGrade } from "./grades";

export const OMIKUJI_BURNS_ENDPOINT = "/api/omikuji/burns";

/** 광고 모드이고 흉 단계이고 아직 태우지 않은 뽑기에만 불태우기 묶음을 보인다. */
export function burnOfferVisible(input: {
  config: MonetizationConfig;
  grade: OmikujiGrade;
  burnedAt: Date | null;
}): boolean {
  return input.config.mode === "ad" && (HYUNG_GRADES as readonly OmikujiGrade[]).includes(input.grade) && input.burnedAt === null;
}

export type BurnRequestErrorCode =
  | "invalid_input"
  | "unsupported_media_type"
  | "ad_mode_off"
  | "not_found"
  | "not_hyung"
  | "store_failed";

export type BurnRequestResponse =
  | { status: "created"; requestId: string }
  | { status: "already_burned" }
  | { status: "error"; code: BurnRequestErrorCode };

export type BurnStatusResponse =
  | { status: BurnRequestStatus }
  | { status: "error"; code: "invalid_input" | "store_failed" };

export interface BurnDeps {
  draws: DrawStore;
  burns: OmikujiBurnStore;
  clock: Clock;
  config: MonetizationConfig;
  newRequestId(): string;
}

export async function handleBurnRequest(
  request: Request,
  deps?: Partial<BurnDeps>,
): Promise<{ body: BurnRequestResponse; status: 200 | 400 | 404 | 409 | 415 | 500 }> {
  void request;
  void deps;
  return { body: { status: "error", code: "store_failed" }, status: 500 };
}

export async function handleBurnStatus(
  request: Request,
  requestId: string,
  deps?: Partial<BurnDeps>,
): Promise<{ body: BurnStatusResponse; status: 200 | 400 | 500 }> {
  void request;
  void requestId;
  void deps;
  return { body: { status: "error", code: "store_failed" }, status: 500 };
}
