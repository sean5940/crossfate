/**
 * 반응 저장·취소 요청 처리기다 (ADR-0017 3~4절).
 *
 * 처리 순서는 형식이 값싼 것부터다. (1) content-type (2) 본문 꼴 (3) 창작자 (4) 결과 읽기와 항목 키.
 * 어느 단계에서 걸리든 저장소 쓰기는 부르지 않는다. 창작자 판정이나 결과 읽기에서 던진 오류도
 * `store_failed` 로 묶는다. 의존 객체는 요청마다 만들어 모듈 대체가 통하게 한다.
 */
import { getResultReadingSource } from "../result-view/result-reading-source";
import type { ResultReadingSource } from "../result-view/result-reading-source";
import { getCreatorCheck } from "../result-view/creator-check";
import type { CreatorCheck } from "../result-view/creator-check";
import { ITEM_KEY_PATTERN, pickReactionItems } from "../result-view/reaction-items";
import { systemClock } from "../time";
import type { Clock } from "../time";
import { getReactionStore } from "./reaction-store";
import type { ReactionStore, ReactionValue } from "./reaction-store";

export type ReactionRequest =
  | { resultId: string; itemKey: string; op: "save"; value: ReactionValue }
  | { resultId: string; itemKey: string; op: "clear" };

export type ReactionErrorCode =
  | "invalid_input"
  | "unsupported_media_type"
  | "forbidden"
  | "not_found"
  | "unknown_item"
  | "store_failed";

export type ReactionResult =
  | { status: "saved"; itemKey: string; value: ReactionValue; reactedAt: string }
  | { status: "cleared"; itemKey: string }
  | { status: "error"; code: ReactionErrorCode };

export interface ReactionDeps {
  store: ReactionStore;
  clock: Clock;
  creators: CreatorCheck;
  readings: ResultReadingSource;
}

export const RESULT_REACTIONS_ENDPOINT = "/api/result-reactions";

const RESULT_ID_MAX = 64;
const ITEM_KEY_MAX = 128;

/** 본문이 저장·취소 요청 꼴이면 값을 내고 아니면 null 이다. */
export function parseReactionRequest(body: unknown): ReactionRequest | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const { resultId, itemKey, op, value } = body as Record<string, unknown>;
  if (typeof resultId !== "string" || resultId === "" || resultId.length > RESULT_ID_MAX) return null;
  if (typeof itemKey !== "string" || itemKey.length > ITEM_KEY_MAX || !ITEM_KEY_PATTERN.test(itemKey)) return null;
  if (op === "clear") return { resultId, itemKey, op };
  if (op === "save" && (value === "yes" || value === "no")) return { resultId, itemKey, op, value };
  return null;
}

const failure = (code: ReactionErrorCode): ReactionResult => ({ status: "error", code });

export async function handleReactionRequest(request: Request, deps?: ReactionDeps): Promise<ReactionResult> {
  const mediaType = (request.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase();
  if (mediaType !== "application/json") return failure("unsupported_media_type");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure("invalid_input");
  }
  const parsed = parseReactionRequest(body);
  if (parsed === null) return failure("invalid_input");

  try {
    const { store, clock, creators, readings } = deps ?? {
      store: getReactionStore(),
      clock: systemClock,
      creators: getCreatorCheck(),
      readings: getResultReadingSource(),
    };

    if (!(await creators.isCreator(parsed.resultId, request.headers.get("cookie")))) return failure("forbidden");

    const reading = await readings.reading(parsed.resultId, "ko", clock.now());
    if (reading === null) return failure("not_found");
    const known = pickReactionItems(reading.personality.features).some((item) => item.itemKey === parsed.itemKey);
    if (!known) return failure("unknown_item");

    if (parsed.op === "clear") {
      await store.clearReaction(parsed.resultId, parsed.itemKey);
      return { status: "cleared", itemKey: parsed.itemKey };
    }
    const record = await store.saveReaction(parsed.resultId, parsed.itemKey, parsed.value, clock.now());
    return {
      status: "saved",
      itemKey: record.itemKey,
      value: record.value,
      reactedAt: record.reactedAt.toISOString(),
    };
  } catch {
    return failure("store_failed");
  }
}

const STATUS_OF_ERROR = {
  invalid_input: 400,
  unknown_item: 400,
  forbidden: 403,
  not_found: 404,
  unsupported_media_type: 415,
  store_failed: 500,
} as const satisfies Record<ReactionErrorCode, 400 | 403 | 404 | 415 | 500>;

export function httpStatusOfReaction(result: ReactionResult): 200 | 400 | 403 | 404 | 415 | 500 {
  return result.status === "error" ? STATUS_OF_ERROR[result.code] : 200;
}
