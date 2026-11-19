/**
 * 배포 자격 사전 점검 (ADR-0043 2.3). TASK-0a 는 스텁이다. 본문은 TASK-1 이 채운다.
 * 스텁은 던지지 않고 타입 기본값을 돌려준다.
 */

export type CredentialName = "wrangler 인증" | "계정 id";

/** `missing` 은 위 순서다. */
export interface DoctorResult {
  ok: boolean;
  missing: CredentialName[];
}

export function checkDeployCredentials(
  _env: Readonly<Record<string, string | undefined>>,
  _deps: { whoami(): Promise<boolean>; configAccountId: string | null },
): Promise<DoctorResult> {
  return Promise.resolve({ ok: false, missing: [] });
}

/** ok 면 `['deploy_doctor ok']`, 아니면 빠진 항목마다 `deploy_doctor missing=<이름>` 이다. */
export function formatDoctor(_result: DoctorResult): string[] {
  return [];
}
