/**
 * batch 15·16 시험이 같이 쓰는 그룹 도우미다.
 *
 * - `groupWorldOf(kind, seeds)`: 그룹 저장소 한 가지(메모리·D1·파일)를 세우고 seed 그룹을 공개 메서드로 채운다.
 *   seed 가 서지 않으면(저장소가 아직 스텁일 때 등) 사유를 밝혀 expect 로 실패한다. `dispose()` 가 임시 디렉터리를 지운다.
 * - `postCreate`·`postJoin`·`postLeave`·`postDelete`: 그룹 route handler 의 `POST` 를 `Request` 로 부르고 `{ status, json, setCookie, thrown }` 을 낸다.
 *   던짐은 `thrown` 글자와 상태 0 으로 받아 시험이 값으로 단언하게 한다.
 * - `gatedCreator()`: 들어오기 동시 경우에 쓰는 `ResultCreator` 대역이다. `create` 가 두 번 불릴 때까지 첫 호출의 응답을 붙잡는다.
 *   둘째가 오지 않아도 `GATE_TIMEOUT_MS` 뒤에는 풀어 시험이 멈추지 않게 한다. 결과 id 는 입력 생년월일로 정해 어느 요청이 만든 결과인지 읽을 수 있다.
 * - `asMember(resultIds)`: 그 결과들의 소유 쿠키를 가진 세션을 고르고 Cookie 헤더 값을 낸다.
 *
 * apps/web 의 런타임 import 는 저장소 생성자 셋과 route handler 뿐이다. 나머지는 `import type` 으로만 가져온다.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { createD1GroupStore } from "@/server/groups/d1-group-store";
import { createFileGroupStore } from "@/server/groups/file-group-store";
import type { GroupStore } from "@/server/groups/group-store";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import type { MemoryGroupStore } from "@/server/groups/memory-group-store";
import type { JoinBirthInput, ResultCreator } from "@/server/groups/result-creator";

import { expect } from "vitest";

import { createRecordingD1 } from "../../open-to-unlock/support/sqlite";
import { cookieHeaderOf, ownerCookieName, ownerCookieValue, sessionP, useSession } from "../../open-to-unlock/support/sessions";

import { GROUP_CREATED_AT } from "./groups";
import { settle } from "./observe";

export type GroupStoreKind = "memory" | "d1" | "file";

export const ALL_GROUP_STORE_KINDS: readonly GroupStoreKind[] = ["memory", "d1", "file"];

export const GATE_TIMEOUT_MS = 2000;

export interface GroupSeed {
  groupId: string;
  creator: string;
  others: readonly string[];
}

export interface GroupWorld {
  kind: GroupStoreKind;
  store: GroupStore;
  dispose(): void;
}

export function describeThrown(thrown: unknown): string {
  return thrown instanceof Error ? `${thrown.name}: ${thrown.message}` : String(thrown);
}

async function seedGroups(store: GroupStore, seeds: readonly GroupSeed[]): Promise<void> {
  for (const seed of seeds) {
    const made = await store.createGroup({ id: seed.groupId, creatorResultId: seed.creator, requestId: `seed-${seed.groupId}`, now: GROUP_CREATED_AT });
    if (!made.created) throw new Error(`저장소가 그룹 행을 저장하지 않았다: ${seed.groupId} (그룹 저장소 구현이 채워지기 전이다)`);
    for (const resultId of seed.others) {
      const added = await store.addMember({ groupId: seed.groupId, resultId, requestId: `seed-${seed.groupId}-${resultId}`, now: GROUP_CREATED_AT });
      if (added.result !== "added") throw new Error(`멤버를 더하지 못했다: ${seed.groupId} ${resultId} (${added.result})`);
    }
  }
}

async function buildWorld(kind: GroupStoreKind, seeds: readonly GroupSeed[]): Promise<GroupWorld> {
  if (kind === "memory") {
    const store = createMemoryGroupStore();
    await seedGroups(store, seeds);
    return { kind, store, dispose: () => undefined };
  }
  if (kind === "d1") {
    const store = createD1GroupStore(createRecordingD1().db);
    await seedGroups(store, seeds);
    return { kind, store, dispose: () => undefined };
  }
  const dir = mkdtempSync(path.join(tmpdir(), "crossfate-fc-b15-"));
  const dispose = () => rmSync(dir, { recursive: true, force: true });
  try {
    writeFileSync(path.join(dir, "store.json"), JSON.stringify({ readings: {}, matches: {}, purchases: {} }, null, 2), "utf8");
    const store = createFileGroupStore(dir);
    await seedGroups(store, seeds);
    return { kind, store, dispose };
  } catch (error) {
    dispose();
    throw error;
  }
}

/** 메모리 구현만 `failNext` 가 있어 따로 만든다. seed 는 공개 메서드로 채운다. */
export async function memoryGroupWorld(seeds: readonly GroupSeed[]): Promise<{ store: MemoryGroupStore; world: GroupWorld }> {
  const store = createMemoryGroupStore();
  const made = await settle(() => seedGroups(store, seeds));
  expect(made.ok, `[memory] 그룹 저장소를 세우지 못했다: ${made.ok ? "" : describeThrown(made.thrown)}`).toBe(true);
  return { store, world: { kind: "memory", store, dispose: () => undefined } };
}

export async function groupWorldOf(kind: GroupStoreKind, seeds: readonly GroupSeed[]): Promise<GroupWorld> {
  const made = await settle(() => buildWorld(kind, seeds));
  expect(made.ok, `[${kind}] 그룹 저장소를 세우지 못했다: ${made.ok ? "" : describeThrown(made.thrown)}`).toBe(true);
  return (made as { ok: true; value: GroupWorld }).value;
}

export interface RouteReading {
  status: number;
  json: Record<string, unknown> | null;
  setCookie: string | null;
  thrown: string | null;
}

async function readRoute(run: () => Promise<Response>): Promise<RouteReading> {
  const settled = await settle(async () => {
    const response = await run();
    const text = await response.text();
    let json: Record<string, unknown> | null = null;
    try {
      json = JSON.parse(text) as Record<string, unknown>;
    } catch {
      json = null;
    }
    return { status: response.status, json, setCookie: response.headers.get("set-cookie"), thrown: null };
  });
  return settled.ok ? settled.value : { status: 0, json: null, setCookie: null, thrown: describeThrown(settled.thrown) };
}

function headersOf(cookie: string | null, extra: Record<string, string> = {}): Headers {
  const headers = new Headers(extra);
  if (cookie !== null) headers.set("cookie", cookie);
  return headers;
}

export function postCreate(body: { resultId: string; requestId: string; locale: string }, cookie: string | null): Promise<RouteReading> {
  return readRoute(async () => {
    const { POST } = await import("@/app/api/groups/route");
    return POST(new Request("http://localhost/api/groups", { method: "POST", headers: headersOf(cookie, { "content-type": "application/json" }), body: JSON.stringify(body) }));
  });
}

export function postJoin(groupId: string, form: FormData, cookie: string | null = null): Promise<RouteReading> {
  return readRoute(async () => {
    const { POST } = await import("@/app/api/groups/[id]/join/route");
    return POST(new Request(`http://localhost/api/groups/${groupId}/join`, { method: "POST", headers: headersOf(cookie), body: form }), { params: Promise.resolve({ id: groupId }) });
  });
}

export function postLeave(groupId: string, cookie: string | null): Promise<RouteReading> {
  return readRoute(async () => {
    const { POST } = await import("@/app/api/groups/[id]/leave/route");
    return POST(new Request(`http://localhost/api/groups/${groupId}/leave`, { method: "POST", headers: headersOf(cookie) }), { params: Promise.resolve({ id: groupId }) });
  });
}

export function postDelete(groupId: string, cookie: string | null): Promise<RouteReading> {
  return readRoute(async () => {
    const { POST } = await import("@/app/api/groups/[id]/delete/route");
    return POST(new Request(`http://localhost/api/groups/${groupId}/delete`, { method: "POST", headers: headersOf(cookie) }), { params: Promise.resolve({ id: groupId }) });
  });
}

/** 그 결과들의 소유 쿠키를 가진 세션을 고르고 Cookie 헤더 값을 낸다. 세션은 시험 파일의 afterEach 가 되돌린다. */
export function asMember(resultIds: readonly string[]): string | null {
  const session = sessionP(resultIds);
  useSession(session);
  return cookieHeaderOf(session);
}

export interface GatedCreator {
  creator: ResultCreator;
  creates: { input: JoinBirthInput; locale: string; resultId: string }[];
  removes: string[];
  /** 둘이 모이지 못해 `GATE_TIMEOUT_MS` 뒤에 첫 호출을 자동으로 풀었으면 참이다. 동시 경우를 검증하는 시험은 이 값이 거짓임을 단언한다. */
  readonly timedOut: boolean;
}

/** `create` 둘이 모일 때까지 첫 호출을 붙잡는 대역이다. 결과 id 는 `r-new-<생년월일>` 이다. */
export function gatedCreator(): GatedCreator {
  const creates: GatedCreator["creates"] = [];
  const removes: string[] = [];
  let timedOut = false;
  let open: () => void = () => undefined;
  const bothArrived = new Promise<void>((resolve) => {
    open = resolve;
  });
  const creator: ResultCreator = {
    create: async (input, locale) => {
      const resultId = `r-new-${input.date}`;
      creates.push({ input, locale, resultId });
      if (creates.length >= 2) open();
      else {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const expired = new Promise<void>((resolve) => {
          timer = setTimeout(() => {
            timedOut = true;
            resolve();
          }, GATE_TIMEOUT_MS);
        });
        await Promise.race([bothArrived, expired]);
        clearTimeout(timer);
      }
      return { resultId, setCookie: `${ownerCookieName(resultId)}=${ownerCookieValue(resultId)}` };
    },
    remove: async (resultId) => {
      removes.push(resultId);
    },
  };
  return {
    creator,
    creates,
    removes,
    get timedOut() {
      return timedOut;
    },
  };
}
