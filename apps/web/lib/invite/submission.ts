/**
 * 초대 제출을 한 번만 궁합으로 만들기 위한 입력 키와 결과 꼴 (ADR-0060 6절).
 * `inviteInputKey` 는 아직 스텁이다. 중복 거르기를 넣는 task 가 `"v1:" + sha256 hex` 로 채운다.
 */

/** 스텁: 빈 문자열을 돌려준다. */
export async function inviteInputKey(values: Record<string, string>): Promise<string> {
  void values;
  return "";
}

export type InviteClaimResult = { kind: "created"; matchId: string } | { kind: "existing"; matchId: string };
