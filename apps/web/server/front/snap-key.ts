/**
 * 앞단(`front/`)이 저장본을 내도 되는지 가리는 열쇠다. 빌드 번호나 운영 값이 하나라도 바뀌면 열쇠가 달라진다.
 *
 * 스위치 이름을 골라 적지 않고 Worker 의 글자 값을 모두 넣는다. 목록으로 두면 새 스위치를 만들고 더하는 것을 잊을 수 있다.
 * 값은 `OWNER_SECRET` 으로 서명한 결과로만 나가므로 되짚을 수 없다.
 */

const LABEL = "crossfate-snap-key:v1:";

/** 글자가 아닌 바인딩(D1·자산)은 견줄 값이 없어 뺀다. */
export function snapKeyMessage(buildId: string, env: Readonly<Record<string, unknown>>): string {
  const values = Object.entries(env)
    .filter((entry): entry is [string, string] => typeof entry[1] === "string")
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `${LABEL}${JSON.stringify([buildId, values])}`;
}

/** 빌드 번호나 서명 열쇠를 모르면 null 이다. */
export async function snapKeyOf(
  buildId: string | undefined,
  env: Readonly<Record<string, unknown>> | null,
): Promise<string | null> {
  const secret = env?.OWNER_SECRET;
  if (!env || !buildId || typeof secret !== "string" || secret === "") return null;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(snapKeyMessage(buildId, env)));
  return Array.from(new Uint8Array(signed).slice(0, 16), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
