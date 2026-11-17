/**
 * 보상형 광고 서버 측 확인(SSV) 콜백의 모양이다 (ADR-0037 2.4·6절).
 *
 * 상수와 타입은 실제 값이고 함수는 스텁이다. 서명 확인은 TASK-1 이 채운다.
 */

import type { Clock } from "@/server/time";

export const SSV_VERIFIER_KEYS_URL = "https://www.gstatic.com/admob/reward/verifier-keys.json";

/** P-256 공개 키다. */
export interface SsvKey {
  keyId: string;
  spkiBase64: string;
}

export interface SsvKeySource {
  keys(options?: { refresh?: boolean }): Promise<readonly SsvKey[]>;
}

export interface SsvCallback {
  customData: string | null;
  transactionId: string | null;
  keyId: string;
  adUnit: string | null;
}

/** 스텁이다. 키 출처는 빈 목록을 낸다. */
export function createFetchSsvKeySource(deps?: { fetchImpl?: typeof fetch; clock?: Clock }): SsvKeySource {
  void deps;
  return { keys: async () => [] };
}

/** 스텁이다. 항상 null 이다. */
export function parseSsvQuery(
  rawQuery: string,
): { signedContent: string; signature: Uint8Array; callback: SsvCallback } | null {
  void rawQuery;
  return null;
}

/** 스텁이다. 항상 던진다. */
export function derToP1363(der: Uint8Array): Uint8Array {
  void der;
  throw new Error("not implemented");
}

/** 스텁이다. 항상 null 이다. */
export async function verifySsvCallback(rawQuery: string, keys: SsvKeySource): Promise<SsvCallback | null> {
  void rawQuery;
  void keys;
  return null;
}
