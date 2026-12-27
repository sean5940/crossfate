/**
 * 결과를 만든 사람 알아보기.
 *
 * 회원가입이 없어서 누가 만들었는지 따로 기록하지 않는다. 대신 결과를 만든
 * 브라우저에 결과 아이디의 서명(HMAC-SHA256)을 쿠키로 준다. 그 쿠키가 있는
 * 브라우저에서만 결과를 지울 수 있다. 링크를 공유받은 사람은 쿠키가 없어서
 * 지울 수 없다.
 *
 * 서명 열쇠는 Worker 비밀값 `OWNER_SECRET` 이다(`wrangler secret put`). 없으면
 * 쿠키를 주지 않고 지우기 버튼도 보이지 않는다. 그때는 문의 메일로 지운다.
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cookies } from "next/headers";

import { READING_RETENTION_YEARS } from "./db/retention";
import { WISH_ERASE_AT } from "./wish/product";

const PREFIX = "own_";

/** 소유 쿠키가 있을 법한 헤더인가. 서명은 보지 않는다. 거짓이면 저장소를 읽을 까닭이 없다. */
export function mayHoldOwnership(cookieHeader: string | null): boolean {
  return cookieHeader?.includes(PREFIX) ?? false;
}

/** 로컬 `next dev` 에서만 쓰는 열쇠. 배포 빌드는 개발 모드가 아니라서 이 값을 쓰지 않는다. */
const DEV_KEY = "crossfate-local-dev-only";

function secret(): string | null {
  try {
    const env = getCloudflareContext().env as { OWNER_SECRET?: string };
    if (env.OWNER_SECRET) return env.OWNER_SECRET;
  } catch {
    // Worker 밖(로컬 next dev)이다. 아래 환경 변수를 본다.
  }
  if (process.env.OWNER_SECRET) return process.env.OWNER_SECRET;
  return process.env.NODE_ENV === "development" ? DEV_KEY : null;
}

function hmacKey(key: string, usage: "sign" | "verify"): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    [usage],
  );
}

async function sign(id: string, key: string): Promise<string> {
  const mac = await crypto.subtle.sign("HMAC", await hmacKey(key, "sign"), new TextEncoder().encode(id));
  return Buffer.from(mac).toString("base64url");
}

/** 방금 만든 결과의 소유 쿠키를 준다. 보관 기간 동안 남는다. */
export async function grantOwnership(id: string): Promise<void> {
  const key = secret();
  if (!key) return;
  (await cookies()).set(`${PREFIX}${id}`, await sign(id, key), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: READING_RETENTION_YEARS * 365 * 24 * 60 * 60,
  });
}

/** 쿠키 값이 그 결과 id 의 서명과 같은가. 열쇠가 없으면 거짓이다. */
async function verifyToken(id: string, token: string | undefined): Promise<boolean> {
  const key = secret();
  if (!key || !token) return false;
  // base64url 해석은 모르는 글자를 건너뛰므로 다시 인코딩해 같은 꼴인 값만 받는다.
  // 이 비교는 요청이 보낸 값끼리라 열쇠에 관한 시간 정보가 새지 않는다.
  const mac = Buffer.from(token, "base64url");
  if (mac.toString("base64url") !== token) return false;
  // 서명 비교는 Web Crypto 의 verify 에 맡겨 응답 시간으로 서명을 맞춰 보지 못하게 한다.
  return crypto.subtle.verify("HMAC", await hmacKey(key, "verify"), mac, new TextEncoder().encode(id));
}

/** 이 브라우저가 그 결과를 만들었는가. */
export async function isOwner(id: string): Promise<boolean> {
  return verifyToken(id, (await cookies()).get(`${PREFIX}${id}`)?.value);
}

/**
 * Cookie 헤더 문자열에서 그 결과의 소유 쿠키를 찾아 검증한다.
 * 이름이 정확히 `own_<id>` 인 항목만 보고 같은 이름이 여럿이면 하나라도 맞으면 참이다.
 */
export async function isOwnerInCookieHeader(id: string, header: string | null): Promise<boolean> {
  return hasToken(`${PREFIX}${id}`, id, header);
}

/** 이름이 `name` 인 쿠키 가운데 `subject` 의 서명과 같은 것이 있는가. */
async function hasToken(name: string, subject: string, header: string | null): Promise<boolean> {
  if (!header) return false;
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq < 0 || trimmed.slice(0, eq) !== name) continue;
    if (await verifyToken(subject, trimmed.slice(eq + 1))) return true;
  }
  return false;
}

/** 결과 id 마다 `own_<id>=<서명>` 을 `; ` 로 이은 Cookie 헤더 값이다. 열쇠가 없으면 빈 문자열이다. */
export async function ownerCookieHeader(ids: readonly string[]): Promise<string> {
  const key = secret();
  if (!key) return "";
  const parts = await Promise.all(ids.map(async (id) => `${PREFIX}${id}=${await sign(id, key)}`));
  return parts.join("; ");
}

/**
 * `Cookie` 헤더 문자열에서 서명이 맞는 소유 쿠키의 결과 id 만 낸다.
 * `cookies()` 를 못 쓰는 곳(헤더 문자열만 받는 판정)을 위한 것이다. 열쇠가 없으면 빈 배열이다.
 */
export async function ownedIdsFromCookieHeader(header: string | null): Promise<string[]> {
  const key = secret();
  if (!key || !header) return [];
  const owned: string[] = [];
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    const name = part.slice(0, eq).trim();
    if (!name.startsWith(PREFIX)) continue;
    const id = name.slice(PREFIX.length);
    if (id && part.slice(eq + 1).trim() === (await sign(id, key))) owned.push(id);
  }
  return owned;
}

/** 새 결과의 소유 쿠키를 `Set-Cookie` 헤더 값 한 줄로 만든다. 열쇠가 없으면 null 이다. */
export async function ownershipSetCookieValue(id: string): Promise<string | null> {
  const key = secret();
  if (!key) return null;
  const maxAge = READING_RETENTION_YEARS * 365 * 24 * 60 * 60;
  return `${PREFIX}${id}=${await sign(id, key)}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

export async function revokeOwnership(id: string): Promise<void> {
  (await cookies()).delete(`${PREFIX}${id}`);
}

/** 1,000원 소원지를 쓴 브라우저의 쿠키다. `own_` 으로 시작하면 내 자리가 결과 아이디로 읽으므로 앞에 이름을 더 붙인다. */
const WISH_PREFIX = "wish_own_";
/** 결과 아이디의 서명과 겹치지 않게 앞에 붙인다. */
const wishSubject = (id: string) => `wish:${id}`;

/** 소원지의 소유 쿠키를 `Set-Cookie` 헤더 값 한 줄로 만든다. 글을 지우는 날까지 둔다. 열쇠가 없으면 null 이다. */
export async function wishSetCookieValue(id: string, now: Date): Promise<string | null> {
  const key = secret();
  if (!key) return null;
  const maxAge = Math.max(0, Math.floor((WISH_ERASE_AT.getTime() - now.getTime()) / 1000));
  return `${WISH_PREFIX}${id}=${await sign(wishSubject(id), key)}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

/** Cookie 헤더에 이 소원지의 맞는 소유 쿠키가 있는가. */
export async function ownsWish(id: string, header: string | null): Promise<boolean> {
  return hasToken(`${WISH_PREFIX}${id}`, wishSubject(id), header);
}
