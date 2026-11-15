/**
 * 연기 테스트가 끝에 부르는 표지 확인 경로의 판정이다 (ADR-0031 6절).
 *
 * 토큰·시크릿 판정이 거짓이면 저장소를 부르지 않고 404 를 낸다.
 * 처리 순서는 토큰 판정(404), 본문 꼴(400), 표지 조회(200), 저장소 오류(500)다.
 */
import { resolveSmokeMarker } from "./marker";
import { getSmokeMarkerStore, type SmokeMarkerStore } from "./smoke-marker-store";

export const SMOKE_MARKER_CHECK_ENDPOINT = "/api/smoke-markers/check";
export const SMOKE_MARKER_CHECK_MAX_IDS = 200;

export type SmokeMarkerCheckResult =
  | { status: 200; unmarked: string[] }
  | { status: 400 }
  | { status: 404 }
  | { status: 500 };

export interface SmokeMarkerCheckDeps {
  store: SmokeMarkerStore;
  secret: string | null;
}

/** 본문이 `{ resultIds: 문자열 1~200개 }` 꼴이면 그 목록을, 아니면 null 을 낸다. */
async function readResultIds(request: Request): Promise<string[] | null> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return null;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return null;
  }
  const ids = typeof body === "object" && body !== null ? (body as { resultIds?: unknown }).resultIds : undefined;
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > SMOKE_MARKER_CHECK_MAX_IDS) return null;
  if (!ids.every((id): id is string => typeof id === "string")) return null;
  return ids;
}

/** `deps` 를 빼면 `getSmokeMarkerStore()` 와 `getSmokeMarkerSecret()` 기본값을 쓴다. */
export async function handleSmokeMarkerCheck(
  request: Request,
  deps?: SmokeMarkerCheckDeps,
): Promise<SmokeMarkerCheckResult> {
  // 단위 시험이 next/headers·@opennextjs/cloudflare 를 끌어오지 않게 기본값일 때만 불러온다.
  const secret = deps ? deps.secret : (await import("./smoke-marker-source")).getSmokeMarkerSecret();

  // 저장소는 토큰 판정을 통과한 뒤에 고른다. 토큰 없는 요청은 저장소 상태와 상관없이 404 다.
  if ((await resolveSmokeMarker(request.headers, secret)) === null) return { status: 404 };

  const resultIds = await readResultIds(request);
  if (resultIds === null) return { status: 400 };

  try {
    const store = deps ? deps.store : getSmokeMarkerStore();
    return { status: 200, unmarked: await store.findUnmarked(resultIds) };
  } catch {
    // 운영자가 5xx 원인을 찾을 수 있게 이름만 남긴다. 아이디와 헤더 값은 적지 않는다.
    console.error("smoke_marker_check_failed");
    return { status: 500 };
  }
}
