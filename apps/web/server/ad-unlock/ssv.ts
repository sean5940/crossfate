/**
 * 보상형 광고 서버 측 확인(SSV) 콜백의 서명 확인이다 (ADR-0037 2.4·6절).
 *
 * 서명은 `&signature=` 앞의 글자 그대로(`signedContent`)에 대한 ECDSA P-256/SHA-256 이고 DER 로 온다.
 * Web Crypto 는 `r‖s` 64바이트(P1363)만 받으므로 `derToP1363` 으로 바꾼 뒤 확인한다.
 * Worker 경로라 `node:crypto` 를 쓰지 않는다.
 */

import { systemClock, type Clock } from "@/server/time";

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

const KEY_CACHE_MS = 24 * 60 * 60 * 1000;
const KEY_REFRESH_MIN_INTERVAL_MS = 60 * 1000;

const SIGNATURE_MARKER = "&signature=";
/** `&signature=` 뒤는 `<서명>&key_id=<키 ID>` 정확히 이 두 칸이고 그 뒤에 아무것도 없어야 한다. */
const SIGNATURE_TAIL_PATTERN = /^([A-Za-z0-9_-]+={0,2})&key_id=([^&=]+)$/;
const PEM_LINE_PATTERN = /-----[^-]+-----|\s+/g;

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function webSafeBase64ToBytes(text: string): Uint8Array<ArrayBuffer> {
  const standard = text.replace(/-/g, "+").replace(/_/g, "/");
  return base64ToBytes(standard.padEnd(Math.ceil(standard.length / 4) * 4, "="));
}

function toSsvKeys(json: unknown): SsvKey[] {
  const list = typeof json === "object" && json !== null ? (json as { keys?: unknown }).keys : undefined;
  if (!Array.isArray(list)) throw new Error("ssv: 키 목록 꼴이 틀립니다");
  const keys: SsvKey[] = [];
  for (const entry of list as unknown[]) {
    if (typeof entry !== "object" || entry === null) continue;
    const { keyId, base64, pem } = entry as { keyId?: unknown; base64?: unknown; pem?: unknown };
    if (typeof keyId !== "number" && typeof keyId !== "string") continue;
    const spkiBase64 =
      typeof base64 === "string" && base64 !== ""
        ? base64
        : typeof pem === "string"
          ? pem.replace(PEM_LINE_PATTERN, "")
          : "";
    if (spkiBase64 === "") continue;
    keys.push({ keyId: String(keyId), spkiBase64 });
  }
  if (keys.length === 0) throw new Error("ssv: 키 목록이 비었습니다");
  return keys;
}

/**
 * Google 키 목록을 받아 24시간 캐시한다. 부를 때마다 새 인스턴스라 상태는 클로저에 있다.
 * `refresh: true` 와 24시간이 지난 캐시는 마지막 시도 후 60초 안에는 다시 받지 않는다(캐시가 있을 때).
 * 동시 호출은 진행 중인 요청 하나를 함께 기다린다.
 */
export function createFetchSsvKeySource(deps?: { fetchImpl?: typeof fetch; clock?: Clock }): SsvKeySource {
  const fetchImpl: (url: string) => Promise<Response> = deps?.fetchImpl ?? ((url) => fetch(url));
  const clock = deps?.clock ?? systemClock;
  let cache: { keys: readonly SsvKey[]; fetchedAtMs: number } | null = null;
  let lastAttemptMs: number | null = null;
  let inflight: Promise<readonly SsvKey[]> | null = null;

  async function load(nowMs: number): Promise<readonly SsvKey[]> {
    try {
      const response = await fetchImpl(SSV_VERIFIER_KEYS_URL);
      if (!response.ok) throw new Error(`ssv: 키 목록 응답이 ${response.status} 입니다`);
      const keys = toSsvKeys(await response.json());
      cache = { keys, fetchedAtMs: nowMs };
      return keys;
    } catch (error) {
      if (cache === null) throw error;
      console.warn("ad-unlock: 키 목록을 받지 못해 받아 둔 목록을 계속 씁니다", error);
      return cache.keys;
    }
  }

  return {
    async keys(options) {
      const nowMs = clock.now().getTime();
      const refresh = options?.refresh === true;
      if (cache !== null && !refresh && nowMs - cache.fetchedAtMs < KEY_CACHE_MS) return cache.keys;
      if (inflight !== null) return inflight;
      if (cache !== null && lastAttemptMs !== null && nowMs - lastAttemptMs < KEY_REFRESH_MIN_INTERVAL_MS) {
        return cache.keys;
      }
      lastAttemptMs = nowMs;
      // fetchImpl 이 동기로 던져도 inflight 가 먼저 채워진 뒤 비워지도록 `finally` 를 체인으로 건다.
      inflight = load(nowMs).finally(() => {
        inflight = null;
      });
      return inflight;
    },
  };
}

/**
 * `?` 없는 쿼리 원문에서 서명 대상과 서명, 콜백 값을 읽는다. 꼴이 틀리면 null 이다.
 * 값은 서명된 앞부분에서만 읽는다. 서명 뒤에 붙인 값으로 `custom_data` 를 바꿀 수 없다.
 */
export function parseSsvQuery(
  rawQuery: string,
): { signedContent: string; signature: Uint8Array; callback: SsvCallback } | null {
  const markerAt = rawQuery.indexOf(SIGNATURE_MARKER);
  if (markerAt < 0) return null;
  const signedContent = rawQuery.slice(0, markerAt);
  const tail = rawQuery.slice(markerAt + SIGNATURE_MARKER.length).match(SIGNATURE_TAIL_PATTERN);
  if (tail === null) return null;
  const [, signatureText, keyId] = tail;
  if (signatureText === undefined || keyId === undefined) return null;

  let signature: Uint8Array;
  try {
    signature = webSafeBase64ToBytes(signatureText);
  } catch {
    return null;
  }
  if (signature.length === 0) return null;

  const params = new URLSearchParams(signedContent);
  return {
    signedContent,
    signature,
    callback: {
      customData: params.get("custom_data"),
      transactionId: params.get("transaction_id"),
      keyId,
      adUnit: params.get("ad_unit"),
    },
  };
}

const P1363_INTEGER_BYTES = 32;

/** DER 정수 하나를 읽어 앞 0 을 떼고 32바이트로 왼쪽을 0 으로 채운다. 읽은 뒤 위치도 함께 낸다. */
function readDerInteger(der: Uint8Array, offset: number): { value: Uint8Array; next: number } {
  if (der[offset] !== 0x02) throw new Error("derToP1363: 정수 태그가 아닙니다");
  const length = der[offset + 1];
  if (length === undefined || length === 0 || length >= 0x80) throw new Error("derToP1363: 정수 길이가 틀립니다");
  const start = offset + 2;
  const end = start + length;
  if (end > der.length) throw new Error("derToP1363: 정수가 시퀀스를 넘습니다");
  if (((der[start] ?? 0) & 0x80) !== 0) throw new Error("derToP1363: 음수 정수입니다");
  let first = start;
  while (first < end - 1 && der[first] === 0) first += 1;
  const digits = der.subarray(first, end);
  if (digits.length > P1363_INTEGER_BYTES) throw new Error("derToP1363: 정수가 32바이트를 넘습니다");
  const value = new Uint8Array(P1363_INTEGER_BYTES);
  value.set(digits, P1363_INTEGER_BYTES - digits.length);
  return { value, next: end };
}

/** ECDSA DER 서명(`30 len 02 r 02 s`)을 Web Crypto 가 받는 `r‖s` 64바이트로 바꾼다. 꼴이 틀리면 던진다. */
export function derToP1363(der: Uint8Array): Uint8Array<ArrayBuffer> {
  if (der[0] !== 0x30) throw new Error("derToP1363: 시퀀스 태그가 아닙니다");
  const length = der[1];
  if (length === undefined || length >= 0x80) throw new Error("derToP1363: 시퀀스 길이가 틀립니다");
  if (2 + length !== der.length) throw new Error("derToP1363: 시퀀스 길이가 맞지 않습니다");
  const r = readDerInteger(der, 2);
  const s = readDerInteger(der, r.next);
  if (s.next !== der.length) throw new Error("derToP1363: 서명 뒤에 남은 바이트가 있습니다");
  const out = new Uint8Array(P1363_INTEGER_BYTES * 2);
  out.set(r.value, 0);
  out.set(s.value, P1363_INTEGER_BYTES);
  return out;
}

/**
 * 쿼리의 서명을 키 목록으로 확인한다. 맞으면 콜백 값을, 서명이 틀리거나 꼴이 틀리면 null 이다.
 * 모르는 `key_id` 는 키 목록을 새로 받아(`refresh`) 한 번 더 찾는다. 키 목록을 받다 던진 오류는 그대로 올린다.
 */
export async function verifySsvCallback(rawQuery: string, keys: SsvKeySource): Promise<SsvCallback | null> {
  const parsed = parseSsvQuery(rawQuery);
  if (parsed === null) return null;
  const { signedContent, signature, callback } = parsed;

  let key = (await keys.keys()).find((candidate) => candidate.keyId === callback.keyId);
  if (key === undefined) key = (await keys.keys({ refresh: true })).find((candidate) => candidate.keyId === callback.keyId);
  if (key === undefined) return null;

  try {
    const publicKey = await crypto.subtle.importKey(
      "spki",
      base64ToBytes(key.spkiBase64),
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"],
    );
    const valid = await crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      publicKey,
      derToP1363(signature),
      new TextEncoder().encode(signedContent),
    );
    return valid ? callback : null;
  } catch {
    return null;
  }
}
