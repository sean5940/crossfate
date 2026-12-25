/**
 * 저장소 고르기.
 *
 * Cloudflare 위에서는 D1 바인딩이 있으므로 그쪽에 쓰고, 없으면(로컬
 * `next dev`) 파일에 쓴다. 로컬에서도 계정 없이 서비스가 온전히 돌아가야
 * 처음 받아 본 사람이 바로 열어볼 수 있다.
 *
 * 부르는 쪽은 어느 것이 물려 있는지 몰라도 된다.
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";

import { d1Store, type D1Database } from "./d1";
import { fileStore } from "./file";
import type { Store } from "./types";

/**
 * Cloudflare 실행 맥락에서 D1 바인딩을 꺼낸다.
 *
 * `getCloudflareContext` 는 Worker 밖(로컬 `next dev`)에서 던지므로, 그때는
 * 바인딩이 없다고 보고 파일 저장소로 물러선다.
 */
export function d1Binding(): D1Database | null {
  try {
    const env = getCloudflareContext().env as { DB?: D1Database };
    return env.DB ?? null;
  } catch {
    return null;
  }
}

let cached: Store | null = null;

export function store(): Store {
  if (cached) return cached;
  const db = d1Binding();
  cached = db ? d1Store(db) : fileStore();
  return cached;
}

/** 지금 어디에 쓰고 있는지. 문제를 찾을 때 쓴다. */
export function storeKind(): Store["kind"] {
  return store().kind;
}

export type { MatchWithReadings, Purchase, Store, StoredMatch, StoredReading } from "./types";
