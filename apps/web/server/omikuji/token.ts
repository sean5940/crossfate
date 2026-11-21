/**
 * 뽑기 토큰 쿠키다 (ADR-0035 2.2·6절). 순수 모듈이다.
 *
 * 토큰은 Web Crypto 16바이트를 소문자 hex 32자로 쓴 값이고 생년월일·결과 문구·IP 와 잇지 않는다.
 * 쿠키는 `POST /api/omikuji/draws` 응답만 쓰고 클라이언트 스크립트는 읽지 못한다(HttpOnly).
 */

export const DRAW_TOKEN_COOKIE = "omikuji_token";

/** 130일. 발급·소진 응답마다 같은 값으로 다시 써서 마지막 뽑기부터 센다. */
export const DRAW_TOKEN_MAX_AGE_S = 11_232_000;

const TOKEN_PATTERN = /^[0-9a-f]{32}$/;

export function newDrawToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** 요청의 Cookie 헤더에서 토큰을 읽는다. 값이 32자 소문자 hex 가 아니면 없는 것으로 본다. */
export function readDrawToken(cookieHeader: string | null): string | null {
  if (cookieHeader === null) return null;
  for (const part of cookieHeader.split(";")) {
    const pair = part.trim();
    const eq = pair.indexOf("=");
    if (eq === -1 || pair.slice(0, eq) !== DRAW_TOKEN_COOKIE) continue;
    const value = pair.slice(eq + 1);
    return TOKEN_PATTERN.test(value) ? value : null;
  }
  return null;
}

/** 요청이 https 면 `secure` 를 참으로 넘겨 `Secure` 를 붙인다. */
export function drawTokenCookieString(token: string, secure: boolean): string {
  const base = `${DRAW_TOKEN_COOKIE}=${token}; Path=/; Max-Age=${DRAW_TOKEN_MAX_AGE_S}; HttpOnly; SameSite=Lax`;
  return secure ? `${base}; Secure` : base;
}
