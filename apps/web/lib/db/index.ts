/**
 * 저장소 고르기.
 *
 * Supabase 설정이 갖춰져 있으면 그쪽을 쓰고, 없으면 파일에 쓴다. 설정 없이도
 * 서비스가 온전히 돌아가야 처음 받아 본 사람이 바로 열어볼 수 있다.
 *
 * 부르는 쪽은 어느 것이 물려 있는지 몰라도 된다.
 */

import { fileStore } from "./file";
import { supabaseConfigured, supabaseStore } from "./supabase";
import type { Store } from "./types";

let cached: Store | null = null;

export function store(): Store {
  if (cached) return cached;
  cached = supabaseConfigured() ? supabaseStore() : fileStore();
  return cached;
}

/** 지금 어디에 쓰고 있는지. 문제를 찾을 때 쓴다. */
export function storeKind(): Store["kind"] {
  return store().kind;
}

export type { Purchase, Store, StoredMatch, StoredReading } from "./types";
