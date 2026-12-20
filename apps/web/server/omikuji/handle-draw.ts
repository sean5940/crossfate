/**
 * 뽑기 요청 처리다 (ADR-0035 2.4·6절).
 *
 * 처리 순서는 형식이 값싼 것부터다. (1) content-type (2) 본문 꼴 (3) 토큰 (4) 단계·글 (5) 발급 (6) 방문 구분.
 * 단계·글은 `drawOutcome(random)` 이 정하고 그 난수의 첫 소비자다. 토큰·뽑기 ID 는 `deps.random` 을 쓰지 않는다.
 * 응답은 단계·글을 싣지 않는다. 쿠키는 200·409 응답에만 쓴다.
 */

import { kstDateKey, type DateKey } from "@/server/fortune-calendar/kst-period";
import { systemClock, type Clock } from "@/server/time";

import { OMIKUJI_RETENTION_DAYS, getDrawStore, type DrawStore } from "./draw-store";
import { OMIKUJI_DAILY_LIMIT, type OmikujiDrawIndex, type OmikujiGrade, type OmikujiVisit } from "./grades";
import { omikujiResultPath } from "./paths";
import { cryptoRandom, drawOutcome, type RandomSource } from "./random";
import { drawTokenCookieString, newDrawToken, readDrawToken } from "./token";
import { drawVisit } from "./visit";

export const OMIKUJI_DRAWS_ENDPOINT = "/api/omikuji/draws";

export const REQUEST_KEY_PATTERN = /^[A-Za-z0-9-]{16,64}$/;

export type DrawErrorCode = "invalid_input" | "unsupported_media_type" | "store_failed";

export type DrawResponse =
  | {
      status: "issued";
      kstDay: DateKey;
      drawIndex: OmikujiDrawIndex;
      remaining: number;
      resultPath: string;
      replay: boolean;
      visit: OmikujiVisit;
      /** 쪽지 발급 길(ADR-0069)에서만 싣는 막대 번호. 옛 원통 길은 싣지 않는다. */
      stickNo?: number;
    }
  | { status: "exhausted"; kstDay: DateKey; remaining: 0; lastResultPath: string }
  | { status: "error"; code: DrawErrorCode };

export type DrawIssuedResponse = Extract<DrawResponse, { status: "issued" }>;

/** newId 기본은 crypto.randomUUID, newToken 기본은 newDrawToken 이다. */
export interface DrawDeps {
  store: DrawStore;
  clock: Clock;
  random: RandomSource;
  newId(): string;
  newToken(): string;
}

/**
 * `grade` 는 발급(새 발급·다시 받기) 때만 값이 있다. 본문 칸(ADR-0035 6절)은 늘리지 않고 `drawResponse` 가 머리글
 * `OMIKUJI_GRADE_HEADER` 로 싣는다. 3D 산통이 뽑힌 막대를 고르는 데만 쓴다(ADR-0057 2.5).
 */
type DrawHandled = { body: DrawResponse; status: 200 | 400 | 409 | 415 | 500; setCookie: string | null; grade?: OmikujiGrade };

/** 발급 응답이 등급을 싣는 머리글 이름이다. 클라이언트 `postDraw` 가 같은 값을 읽는다. */
export const OMIKUJI_GRADE_HEADER = "x-omikuji-grade";

const MS_PER_DAY = 86_400_000;

/** requestKey 밖의 칸은 버린다. */
export function parseDrawRequest(body: unknown): { requestKey: string } | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const { requestKey } = body as Record<string, unknown>;
  if (typeof requestKey !== "string" || !REQUEST_KEY_PATTERN.test(requestKey)) return null;
  return { requestKey };
}

const failure = (status: 400 | 415 | 500, code: DrawErrorCode): DrawHandled => ({
  body: { status: "error", code },
  status,
  setCookie: null,
});

/** 415 응답은 setCookie 가 null 이다. */
export async function handleDrawRequest(request: Request, deps: Partial<DrawDeps> = {}): Promise<DrawHandled> {
  const mediaType = (request.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase();
  if (mediaType !== "application/json") return failure(415, "unsupported_media_type");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure(400, "invalid_input");
  }
  const parsed = parseDrawRequest(body);
  if (parsed === null) return failure(400, "invalid_input");

  const clock = deps.clock ?? systemClock;
  const random = deps.random ?? cryptoRandom;
  const token = readDrawToken(request.headers.get("cookie")) ?? (deps.newToken ?? newDrawToken)();
  const cookie = drawTokenCookieString(token, new URL(request.url).protocol === "https:");
  const now = clock.now();
  const kstDay = kstDateKey(now);
  const outcome = drawOutcome(random);

  try {
    const store = deps.store ?? getDrawStore();
    const issued = await store.issueDraw({
      drawId: (deps.newId ?? (() => crypto.randomUUID()))(),
      requestKey: parsed.requestKey,
      token,
      kstDay,
      grade: outcome.grade,
      verseNo: outcome.verseNo,
      issuedAt: now,
    });
    if (issued.kind === "exhausted") {
      return {
        body: { status: "exhausted", kstDay, remaining: 0, lastResultPath: omikujiResultPath(kstDay, OMIKUJI_DAILY_LIMIT) },
        status: 409,
        setCookie: cookie,
      };
    }

    const { record, fresh } = issued;
    const visit = drawVisit(await store.listTokenDraws(token), { kstDay: record.kstDay, drawIndex: record.drawIndex });
    const remaining = OMIKUJI_DAILY_LIMIT - (await store.countDraws(token, kstDay));
    if (fresh) await purgeExpired(store, now);
    return {
      body: {
        status: "issued",
        kstDay: record.kstDay,
        drawIndex: record.drawIndex,
        remaining,
        resultPath: omikujiResultPath(record.kstDay, record.drawIndex),
        replay: !fresh,
        visit,
      },
      status: 200,
      setCookie: cookie,
      // 다시 받기면 처음 발급한 행의 등급이다.
      grade: record.grade,
    };
  } catch {
    return failure(500, "store_failed");
  }
}

/** 새 발급 뒤 보관 기간이 지난 행을 지운다. 실패해도 발급 응답은 그대로 두고 로그 한 줄만 남긴다. */
async function purgeExpired(store: DrawStore, now: Date): Promise<void> {
  try {
    await store.purgeIssuedBefore(new Date(now.getTime() - OMIKUJI_RETENTION_DAYS * MS_PER_DAY));
  } catch (error) {
    console.warn("omikuji: 보관 기간이 지난 발급 기록을 지우지 못했습니다", error);
  }
}

/** JSON 본문에 Cache-Control no-store 와 Set-Cookie 를 단다. */
export function drawResponse(result: Awaited<ReturnType<typeof handleDrawRequest>>): Response {
  const headers = new Headers({ "cache-control": "no-store", "content-type": "application/json" });
  if (result.setCookie !== null) headers.append("set-cookie", result.setCookie);
  if (result.grade !== undefined) headers.set(OMIKUJI_GRADE_HEADER, result.grade);
  return new Response(JSON.stringify(result.body), { status: result.status, headers });
}
