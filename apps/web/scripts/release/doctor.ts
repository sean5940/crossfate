/**
 * 배포 자격 사전 점검 (ADR-0043 2.3). 권한 범위는 미리 보지 않는다.
 */

export type CredentialName = "wrangler 인증" | "계정 id";

/** `missing` 은 위 순서다. */
export interface DoctorResult {
  ok: boolean;
  missing: CredentialName[];
}

function filled(value: string | undefined | null): boolean {
  return value !== undefined && value !== null && value !== "";
}

export async function checkDeployCredentials(
  env: Readonly<Record<string, string | undefined>>,
  deps: { whoami(): Promise<boolean>; configAccountId: string | null },
): Promise<DoctorResult> {
  const missing: CredentialName[] = [];
  // 토큰이 있으면 로그인 상태는 물어볼 필요가 없다.
  const authed = filled(env.CLOUDFLARE_API_TOKEN) || (await deps.whoami());
  if (!authed) missing.push("wrangler 인증");
  if (!filled(env.CLOUDFLARE_ACCOUNT_ID) && !filled(deps.configAccountId)) missing.push("계정 id");
  return { ok: missing.length === 0, missing };
}

/** ok 면 `['deploy_doctor ok']`, 아니면 빠진 항목마다 `deploy_doctor missing=<이름>` 이다. */
export function formatDoctor(result: DoctorResult): string[] {
  if (result.ok) return ["deploy_doctor ok"];
  return result.missing.map((name) => `deploy_doctor missing=${name}`);
}
