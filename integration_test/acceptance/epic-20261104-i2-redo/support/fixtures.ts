/**
 * epic-20261104-i2-redo 인수 시험이 함께 쓰는 입력 픽스처와 작은 도움 함수다(테스트 계획 1절 「출생 입력 픽스처」·「생년월일 노출 검사 문자열」).
 *
 * - P1·P2·P3 는 epic-20261104 지원 모듈의 값을 그대로 쓴다. P2′ 는 P2 에서 생년월일만 `1985-11-04` 로 바꾼 값이다.
 * - 초대 폼에 넣는 값은 출생지 칸을 뺀 꼴(`toInviteFormValues`)이다. 초대 폼에 출생지 칸이 없어서다.
 * - apps/web 모듈은 함수 안에서 동적 import 한다. 시험 파일 머리의 모듈 대체가 먼저 걸려야 해서다.
 */

import { expect } from "vitest";

import { P1, P2, P3, createResult, toInviteFormValues } from "../../epic-20261104/support/fixtures";

export { P1, P2, P3 };

/** 초대 폼에 넣는 P2 값이다. */
export const P2_INVITE: Readonly<Record<string, string>> = toInviteFormValues(P2);
/** P2′: P2 에서 생년월일만 하루 뒤로 바꾼 값이다. */
export const P2_PRIME_INVITE: Readonly<Record<string, string>> = toInviteFormValues({ ...P2, birthDate: "1985-11-04" });
/** 초대 폼에 넣는 P3 값이다. */
export const P3_INVITE: Readonly<Record<string, string>> = toInviteFormValues(P3);
/** P2 에서 생년월일 밖 한 칸(닉네임)만 바꾼 값이다. P2 에는 닉네임이 없어 그 칸 하나만 더해진다. */
export const P2_NICK_INVITE: Readonly<Record<string, string>> = { ...P2_INVITE, nickname: "QA세번째" };

/** 생년월일 노출 검사 문자열이다. 대상 값을 `JSON.stringify` 한 글에 이 문자열이 하나도 없어야 한다. */
export const BIRTH_LEAK_STRINGS = ["1990-05-17", "19900517", "1985-11-03", "19851103", "08:30", "별빛테스트"] as const;

/** 대상 값을 JSON 글로 바꿔 그 안에 든 노출 검사 문자열을 낸다. 없으면 빈 배열이다. */
export function birthLeaks(value: unknown): string[] {
  const text = JSON.stringify(value) ?? "";
  return BIRTH_LEAK_STRINGS.filter((needle) => text.includes(needle));
}

/** P1 결과를 만들고 그 결과로 초대 하나를 만든다. */
export async function seedP1Invite(): Promise<{ resultId: string; inviteId: string }> {
  const { seedInviteForTest } = await import("@/test-support/epic-20261104");
  const { resultId } = await createResult(P1);
  const { inviteId } = await seedInviteForTest("ko", resultId);
  expect(inviteId, "초대 아이디").not.toBe("");
  return { resultId, inviteId };
}
