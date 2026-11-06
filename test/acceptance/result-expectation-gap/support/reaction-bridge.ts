/**
 * 반응 다리(`reactionBridge`)다. 위젯 시험이 전역 `fetch` 를 이 다리로 바꿔 끼우면
 * 화면의 반응 요청이 `handleReactionRequest(request, deps)` 에 닿는다.
 *
 * bridgeFetch(url, init) 는 `new Request("http://localhost" + url, { method, headers: { ...init.headers, cookie }, body })` 를 만들어
 * 처리기에 `(request, { store, clock, creators, readings })` 를 넘기고
 * `new Response(JSON.stringify(result), { status: statusOf(result) })` 를 돌려준다. `cookie()` 가 null 이면 cookie 헤더를 달지 않는다.
 *
 * - `hold()`: 켜진 동안 처리기는 요청이 닿는 즉시 부르되 응답은 `release()` 까지 미룬다.
 * - `release()`: 미룬 응답을 모두 푼다.
 * - `offline()`: 처리기를 부르지 않고 `TypeError("Failed to fetch")` 로 reject 하며 `navigator.onLine` 을 false 로 둔다.
 * - `online()`: 위 둘을 되돌린다.
 * - `received[itemKey]`: 본문의 itemKey 마다 다리에 닿은 수다. 오프라인으로 막힌 요청도 센다.
 * - `handled[itemKey]`: 처리기를 부른 수다.
 * - `bodies`: 닿은 요청 본문 목록이다(JSON 으로 읽을 수 없으면 원문 문자열).
 * - `clockCalls`: 기록하는 Clock 이 `now()` 로 낸 실제 시각들이다.
 *
 * 처리기·상태 코드 함수·창작자 판정·읽기 원천의 기본값은 호출 시점에 동적 import 로 얻는다.
 * 구현이 `server-only` 를 끌어와도 이 모듈만 불러서는 깨지지 않게 하려는 것이다.
 * 이 기본값을 쓰는 시험 파일은 머리에서 server-only 를 대체한다.
 * 모든 인자를 주입하면 서버 모듈을 불러오지 않는다.
 *
 * `uninstall()` 은 전역 대체를 풀고 `navigator.onLine` 도 되돌린다. 시험 파일은 afterEach 에서 부른다.
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import { vi } from "vitest";

import type { CreatorCheck } from "@/server/result-view/creator-check";
import type { ResultReadingSource } from "@/server/result-view/result-reading-source";
import type { ReactionDeps, ReactionResult } from "@/server/reactions/handle-reaction";
import type { ReactionStore } from "@/server/reactions/reaction-store";
import type { Clock } from "@/server/time";

type Handler = (request: Request, deps: ReactionDeps) => Promise<ReactionResult>;
type StatusOf = (result: ReactionResult) => number;

export interface ReactionBridgeOptions {
  store: ReactionStore;
  /** 그 TC 의 문맥 Cookie 헤더다. null 이면 cookie 헤더를 달지 않는다. */
  cookie: () => string | null;
  handler?: Handler;
  statusOf?: StatusOf;
  creators?: CreatorCheck;
  readings?: ResultReadingSource;
  clock?: Clock;
}

/** 부를 때마다 실제 시각을 내고 `calls` 에 쌓는 Clock 이다. */
export function createRecordingClock(): { clock: Clock; calls: Date[] } {
  const calls: Date[] = [];
  return {
    clock: {
      now: () => {
        const now = new Date();
        calls.push(now);
        return now;
      },
    },
    calls,
  };
}

function itemKeyOfBody(body: unknown): string | null {
  if (typeof body !== "object" || body === null) return null;
  const itemKey = (body as { itemKey?: unknown }).itemKey;
  return typeof itemKey === "string" ? itemKey : null;
}

function parseBody(raw: string | undefined): unknown {
  if (raw === undefined) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

export function createReactionBridge(options: ReactionBridgeOptions) {
  const recording = createRecordingClock();
  const clock = options.clock ?? recording.clock;
  const received: Record<string, number> = {};
  const handled: Record<string, number> = {};
  const bodies: unknown[] = [];
  let gate: Promise<void> | null = null;
  let openGate: (() => void) | null = null;
  let isOffline = false;

  const count = (table: Record<string, number>, key: string | null) => {
    if (key !== null) table[key] = (table[key] ?? 0) + 1;
  };

  async function resolveDeps(): Promise<{ handler: Handler; statusOf: StatusOf; deps: ReactionDeps }> {
    const needsModule = options.handler === undefined || options.statusOf === undefined;
    const reaction = needsModule ? await import("@/server/reactions/handle-reaction") : null;
    const creators = options.creators ?? (await import("@/server/result-view/creator-check")).getCreatorCheck();
    const readings = options.readings ?? (await import("@/server/result-view/result-reading-source")).getResultReadingSource();
    return {
      handler: options.handler ?? (reaction as NonNullable<typeof reaction>).handleReactionRequest,
      statusOf: options.statusOf ?? (reaction as NonNullable<typeof reaction>).httpStatusOfReaction,
      deps: { store: options.store, clock, creators, readings },
    };
  }

  async function bridgeFetch(url: string | URL | Request, init: RequestInit = {}): Promise<Response> {
    const raw = typeof init.body === "string" ? init.body : undefined;
    const body = parseBody(raw);
    bodies.push(body);
    count(received, itemKeyOfBody(body));
    if (isOffline) throw new TypeError("Failed to fetch");

    const headers = new Headers(init.headers);
    const cookie = options.cookie();
    if (cookie !== null) headers.set("cookie", cookie);
    const request = new Request(`http://localhost${String(url)}`, { method: init.method, headers, body: raw });

    const waitFor = gate;
    const { handler, statusOf, deps } = await resolveDeps();
    count(handled, itemKeyOfBody(body));
    const result = await handler(request, deps);
    if (waitFor !== null) await waitFor;
    return new Response(JSON.stringify(result), { status: statusOf(result) });
  }

  return {
    install: () => {
      vi.stubGlobal("fetch", bridgeFetch);
    },
    uninstall: () => {
      vi.unstubAllGlobals();
      Reflect.deleteProperty(navigator, "onLine");
    },
    hold: () => {
      if (gate !== null) return;
      gate = new Promise<void>((resolve) => {
        openGate = resolve;
      });
    },
    release: () => {
      openGate?.();
      gate = null;
      openGate = null;
    },
    offline: () => {
      isOffline = true;
      Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false });
    },
    online: () => {
      isOffline = false;
      Reflect.deleteProperty(navigator, "onLine");
    },
    received,
    handled,
    bodies,
    clock,
    clockCalls: recording.calls,
  };
}
