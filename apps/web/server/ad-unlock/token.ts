/**
 * 광고로 열기 브라우저 토큰 쿠키와 요청 ID 다 (ADR-0037 2.3·6절). 순수 모듈이다.
 *
 * 토큰은 Web Crypto 16바이트를 소문자 hex 32자로 쓴 값이고 결과 ID·생년월일·이름·출생지·IP 와 잇지 않는다.
 * 쿠키는 광고 모드의 `POST /api/ad-unlock/requests` 응답만 쓰고 클라이언트 스크립트는 읽지 못한다(HttpOnly).
 */

export const AD_UNLOCK_COOKIE = "ad_unlock_token";

/** 30일 */
export const AD_UNLOCK_COOKIE_MAX_AGE_S = 2_592_000;

export const HEX32_PATTERN = /^[0-9a-f]{32}$/;

function randomHex32(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function newAdUnlockToken(): string {
  return randomHex32();
}

export function newAdRequestId(): string {
  return randomHex32();
}

/** 요청의 Cookie 헤더에서 토큰을 읽는다. 값이 32자 소문자 hex 가 아니면 없는 것으로 본다. */
export function readAdUnlockToken(cookieHeader: string | null): string | null {
  if (cookieHeader === null) return null;
  for (const part of cookieHeader.split(";")) {
    const pair = part.trim();
    const eq = pair.indexOf("=");
    if (eq === -1 || pair.slice(0, eq) !== AD_UNLOCK_COOKIE) continue;
    const value = pair.slice(eq + 1);
    return HEX32_PATTERN.test(value) ? value : null;
  }
  return null;
}

/** 요청이 https 면 `secure` 를 참으로 넘겨 `Secure` 를 붙인다. */
export function adUnlockCookieString(token: string, secure: boolean): string {
  const base = `${AD_UNLOCK_COOKIE}=${token}; Path=/; Max-Age=${AD_UNLOCK_COOKIE_MAX_AGE_S}; HttpOnly; SameSite=Lax`;
  return secure ? `${base}; Secure` : base;
}
