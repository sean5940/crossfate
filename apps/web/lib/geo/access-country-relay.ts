/**
 * Worker 진입점이 정한 접속 나라를 Next 의 내부 요청에 그대로 넘기는 서명이다.
 *
 * 서버 액션이 `redirect()` 로 같은 앱 주소에 보내면 Next 는 그 화면을 같은 요청 안에서 그리지 않는다.
 * 원래 요청 머리를 실어 그 주소로 내부 `fetch` 를 새로 보낸다(next `action-handler.js` 의 `createRedirectRenderResult`).
 * 이 내부 요청은 Worker 진입점을 다시 지난다. 진입점은 손님이 보낸 값을 버리려고 나라 머리를 늘 지우고 그 요청의
 * `cf.country` 로 다시 쓴다. 그런데 내부 요청의 `cf.country` 는 손님이 아니라 Worker 가 도는 곳을 가리킨다.
 * 시험 나라 머리도 첫 요청에서 지워져 따라오지 않는다. 그래서 결과 만들기·성별 고르기·궁합 만들기 뒤 첫 화면이
 * 손님과 다른 나라의 판매 제안으로 그려질 수 있었다. 결제 시작은 브라우저가 보낸 요청이라 손님 나라를 써서 화면과 청구가 어긋났다.
 *
 * 진입점은 넘기는 나라에 서명(HMAC-SHA256)과 시각을 붙인다. 다시 들어온 요청에 서명이 맞고 시각이 가까우면
 * 그 나라를 쓴다. 열쇠가 없는 손님은 서명을 만들 수 없으므로 손님이 보낸 나라 머리는 지금처럼 버려진다.
 * 서명 열쇠는 Worker 비밀값 `OWNER_SECRET` 이다. 서명하는 글 앞에 이 용도의 표지를 붙여 소유 쿠키 서명과 섞이지 않는다.
 * 열쇠가 없으면 서명하지 않고 이 수정 전처럼 동작한다.
 *
 * Worker 진입점이 쓰므로 `@/` 별칭 없이 가져올 수 있게 의존이 없다.
 */

export const ACCESS_COUNTRY_RELAY_HEADER = "x-crossfate-access-country-relay";

export interface AccessCountryRelayEnv {
  OWNER_SECRET?: string;
}

/** 내부 요청은 곧바로 이어 오므로 이보다 오래된 서명은 받지 않는다. */
export const RELAY_MAX_AGE_MS = 60_000;

const LABEL = "crossfate-access-country-relay:v1:";

/** 나라를 모를 때(머리 없음)도 그 사실을 넘긴다. 내부 요청이 Worker 위치 나라로 바뀌지 않게 한다. */
const UNKNOWN = "-";

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function mac(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${LABEL}${message}`)));
}

/** 길이가 같은 두 글을 글자마다 견준다. 앞에서 어긋난 곳까지의 시간이 드러나지 않게 한다. */
function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** 넘길 나라(모르면 null)의 서명 머리 값. `나라.시각.서명` 꼴이다. */
export async function signAccessCountryRelay(country: string | null, secret: string, nowMs: number): Promise<string> {
  const payload = `${country ?? UNKNOWN}.${nowMs}`;
  return `${payload}.${await mac(secret, payload)}`;
}

/**
 * 다시 들어온 요청의 서명 머리를 읽는다. 서명이 맞고 시각이 가까우면 `{ country }`(모르면 null)를,
 * 머리가 없거나 틀리거나 오래됐으면 null 을 돌려준다.
 */
export async function readAccessCountryRelay(
  value: string | null,
  secret: string,
  nowMs: number,
): Promise<{ country: string | null } | null> {
  if (!value) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [country, at, signature] = parts as [string, string, string];
  const atMs = Number(at);
  if (!/^\d+$/.test(at) || !Number.isSafeInteger(atMs)) return null;
  if (nowMs - atMs > RELAY_MAX_AGE_MS || atMs - nowMs > RELAY_MAX_AGE_MS) return null;
  if (!sameText(signature, await mac(secret, `${country}.${at}`))) return null;
  return { country: country === UNKNOWN ? null : country };
}
