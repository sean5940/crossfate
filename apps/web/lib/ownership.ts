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

const PREFIX = "own_";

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

async function sign(id: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(id));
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

/** 이 브라우저가 그 결과를 만들었는가. */
export async function isOwner(id: string): Promise<boolean> {
  const key = secret();
  if (!key) return false;
  const token = (await cookies()).get(`${PREFIX}${id}`)?.value;
  return Boolean(token) && token === (await sign(id, key));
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
