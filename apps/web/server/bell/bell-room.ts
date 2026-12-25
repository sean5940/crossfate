/**
 * 여럿이 치는 종의 요청 처리다. 이름·글·쿠키를 받지 않고 접속 주소를 남기지 않는다.
 * 한 사람이 치는 횟수는 브라우저 저장소로만 세므로 여기서는 막지 않는다. 서버는 종이 넘치지 않는 것과
 * 새 종을 쏟아 내지 않는 것만 지킨다. 접속 주소마다 막는 일은 `guard.ts` 가 한다.
 */
import { BELL_GOAL } from "@/lib/bell/pieces";
import { newShareId } from "@/server/omikuji/share-id";

import { BELL_RETENTION_DAYS, getBellStore, type BellRecord, type BellStore } from "./bell-store";
import { tooMany } from "./guard";
import { isTogetherOn } from "./switches";

const BELL_ID_PATTERN = /^[0-9A-Za-z]{10}$/;
const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;
/** 한 시간에 새로 걸 수 있는 종의 수다. 접속 주소마다 막는 것이 뚫렸을 때 DB 를 지키는 안전띠라 사이트 전체로 센다. */
export const NEW_BELLS_PER_HOUR = 10_000;
const GOALS: ReadonlySet<unknown> = new Set(Object.values(BELL_GOAL));

/** 뽑기 공유 ID 와 같은 무작위 글자의 앞 열 자다. */
export function newBellId(): string {
  return newShareId().slice(0, 10);
}

/** 표(`schema/bells.sql`)가 아직 없는 DB 다. 이때도 혼자 치는 종은 그대로 된다. */
function isMissingTable(error: unknown): boolean {
  return error instanceof Error && /no such table/i.test(error.message);
}

function json(status: number, body: object): Response {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

/** 스위치를 켜지 않은 곳에서는 없는 주소다. DB 에 닿기 전에 답한다. */
const off = () => json(404, { code: "not_found" });

function failed(error: unknown): Response {
  if (isMissingTable(error)) {
    console.warn("[bell] 종 표가 없습니다. schema/bells.sql 을 이관으로 적용해야 여럿이 칠 수 있습니다");
    return json(503, { code: "solo_only" });
  }
  console.error("[bell] 종 저장소가 실패했습니다", error);
  return json(500, { code: "store_failed" });
}

/** 다른 사이트의 폼이 대신 치지 못하게 JSON 요청만 받는다. */
function isJson(request: Request): boolean {
  return (request.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase() === "application/json";
}

function parseNewBell(body: unknown): { goal: number; strikes: number } | null {
  if (typeof body !== "object" || body === null) return null;
  const { goal, strikes } = body as Record<string, unknown>;
  if (typeof goal !== "number" || !GOALS.has(goal)) return null;
  if (typeof strikes !== "number" || !Number.isInteger(strikes) || strikes < 0 || strikes >= goal) return null;
  return { goal, strikes };
}

/** 혼자 치던 횟수를 이어받아 새 종을 건다. */
export async function handleCreateBell(request: Request, store: BellStore = getBellStore(), now: Date = new Date()): Promise<Response> {
  if (!isTogetherOn()) return off();
  if (!isJson(request)) return json(415, { code: "unsupported_media_type" });
  const input = parseNewBell(await request.json().catch(() => null));
  if (input === null) return json(400, { code: "invalid_input" });
  if (await tooMany(request, "room")) return json(429, { code: "too_many_bells" });
  const id = newBellId();
  try {
    const recent = await store.countCreatedSince(new Date(now.getTime() - MS_PER_HOUR));
    if (recent >= NEW_BELLS_PER_HOUR) {
      console.warn("[bell] 한 시간에 만들 수 있는 종의 수를 다 썼습니다");
      return json(429, { code: "too_many_bells" });
    }
    await store.createBell({ id, ...input, now });
  } catch (error) {
    return failed(error);
  }
  try {
    await store.purgeCreatedBefore(new Date(now.getTime() - BELL_RETENTION_DAYS * MS_PER_DAY));
  } catch (error) {
    console.warn("[bell] 보관 기간이 지난 종을 지우지 못했습니다", error);
  }
  return json(201, { id });
}

export async function handleReadBell(id: string, store: BellStore = getBellStore()): Promise<Response> {
  if (!isTogetherOn()) return off();
  if (!BELL_ID_PATTERN.test(id)) return json(404, { code: "not_found" });
  try {
    const bell = await store.findBell(id);
    return bell === null ? json(404, { code: "not_found" }) : json(200, { goal: bell.goal, strikes: bell.strikes });
  } catch (error) {
    return failed(error);
  }
}

export async function handleStrikeBell(request: Request, id: string, store: BellStore = getBellStore(), now: Date = new Date()): Promise<Response> {
  if (!isTogetherOn()) return off();
  if (!isJson(request)) return json(415, { code: "unsupported_media_type" });
  if (!BELL_ID_PATTERN.test(id)) return json(404, { code: "not_found" });
  try {
    const struck = await store.strikeBell(id, now);
    return struck === null ? json(404, { code: "not_found" }) : json(200, struck);
  } catch (error) {
    return failed(error);
  }
}

/** 화면이 읽는 종이다. 꺼진 스위치, 꼴이 틀린 아이디, 없는 종, 표가 아직 없는 DB 는 모두 null 이다. */
export async function loadBell(id: string, store: BellStore = getBellStore()): Promise<BellRecord | null> {
  if (!isTogetherOn()) return null;
  if (!BELL_ID_PATTERN.test(id)) return null;
  try {
    return await store.findBell(id);
  } catch (error) {
    if (isMissingTable(error)) return null;
    throw error;
  }
}
