/**
 * 배포 자격 사전 점검 (ADR-0043 2.3, ADR-0058 2.6).
 *
 * 지금은 인증과 계정 id 둘만 본다. 쓰기 권한·미리보기 설정 확인과 `warnings` 는 TASK-1 이 채운다.
 * 운영자가 Node 로 직접 읽는 파일이다. 상대 import 에 `.ts` 확장자를 붙이고 지워도 남는 문법만 쓴다.
 */

import type { PermissionCheck, ReleaseConfig } from "./types.ts";

export type CredentialName = "wrangler 인증" | "계정 id" | "Workers 쓰기 권한" | "D1 쓰기 권한" | "미리보기 설정";

/** `missing` 은 위 순서다. `warnings` 는 멈추지 않는 경고 이름이다. */
export interface DoctorResult {
  ok: boolean;
  missing: CredentialName[];
  warnings: string[];
}

function filled(value: string | undefined | null): boolean {
  return value !== undefined && value !== null && value !== "";
}

export async function checkDeployCredentials(
  env: Readonly<Record<string, string | undefined>>,
  deps: {
    whoami(): Promise<boolean>;
    configAccountId: string | null;
    checkPermissions(): Promise<PermissionCheck>;
    config: ReleaseConfig;
    previewDatabaseId: string | null;
  },
): Promise<DoctorResult> {
  const missing: CredentialName[] = [];
  // 토큰이 있으면 로그인 상태는 물어볼 필요가 없다.
  const authed = filled(env.CLOUDFLARE_API_TOKEN) || (await deps.whoami());
  if (!authed) missing.push("wrangler 인증");
  if (!filled(env.CLOUDFLARE_ACCOUNT_ID) && !filled(deps.configAccountId)) missing.push("계정 id");
  return { ok: missing.length === 0, missing, warnings: [] };
}

/** ok 면 `['deploy_doctor ok']`, 아니면 빠진 항목마다 `deploy_doctor missing=<이름>` 이다. */
export function formatDoctor(result: DoctorResult): string[] {
  if (result.ok) return ["deploy_doctor ok"];
  return result.missing.map((name) => `deploy_doctor missing=${name}`);
}

/** 빈 값·`TODO`·`<…>`·`REPLACE` 꼴인가. 스텁이다(TASK-1 이 채운다). */
export function isPlaceholder(value: string | null | undefined): boolean {
  void value;
  return false;
}
