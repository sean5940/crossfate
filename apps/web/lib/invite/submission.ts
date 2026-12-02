/**
 * 초대 제출을 한 번만 궁합으로 만들기 위한 입력 지문과 결과 꼴 (ADR-0060 2.2·6절).
 *
 * 지문은 검증을 거친 폼 값 전부를 키 이름순 JSON 으로 만든 뒤 sha256 을 구해 `"v1:" + hex` 로 낸다.
 * 원문 값은 지문 밖으로 나가지 않는다. 같은 생년월일이라도 다른 칸이 다르면 다른 지문이다.
 * Worker 에서도 돌아야 해서 Web Crypto 를 쓴다.
 */

export async function inviteInputKey(values: Record<string, string>): Promise<string> {
  const sorted = Object.keys(values)
    .sort()
    .map((key) => [key, values[key]] as const);
  const json = JSON.stringify(Object.fromEntries(sorted));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(json));
  const hex = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `v1:${hex}`;
}

export type InviteClaimResult = { kind: "created"; matchId: string } | { kind: "existing"; matchId: string };
