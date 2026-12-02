/**
 * 배포 자격 사전 점검 (ADR-0043 2.3, ADR-0058 2.6).
 *
 * 다섯 항목(인증·계정 id·Workers 쓰기·D1 쓰기·미리보기 설정)을 이 순서로 보고 측정 기록 비밀이 없으면 경고만 낸다.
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
  const account = filled(env.CLOUDFLARE_ACCOUNT_ID) || filled(deps.configAccountId);
  if (!account) missing.push("계정 id");

  // 인증과 계정 id 가 없으면 권한을 물을 수 없다. 그때는 3·4 를 보지 않는다.
  if (authed && account) {
    let permissions: PermissionCheck;
    try {
      permissions = await deps.checkPermissions();
    } catch {
      permissions = { workersWrite: false, d1Write: false, method: "unknown" };
    }
    if (permissions.workersWrite !== true) missing.push("Workers 쓰기 권한");
    if (permissions.d1Write !== true) missing.push("D1 쓰기 권한");
  }

  const config = deps.config as Partial<ReleaseConfig> | undefined;
  if (isPlaceholder(config?.previewOrigin) || isPlaceholder(config?.d1?.preview) || isPlaceholder(deps.previewDatabaseId)) {
    missing.push("미리보기 설정");
  }

  // 측정 기록 비밀이 없으면 보내기만 못 한다. 배포는 멈추지 않는다.
  const warnings = filled(env.GA4_MP_API_SECRET) ? [] : ["측정 기록 비밀"];
  return { ok: missing.length === 0, missing, warnings };
}

/** ok 면 `deploy_doctor ok`, 아니면 빠진 항목마다 `deploy_doctor missing=<이름>` 이다. 경고는 그 뒤에 `deploy_doctor warn=<이름>` 이다. */
export function formatDoctor(result: DoctorResult): string[] {
  const head = result.ok ? ["deploy_doctor ok"] : result.missing.map((name) => `deploy_doctor missing=${name}`);
  return [...head, ...(result.warnings ?? []).map((name) => `deploy_doctor warn=${name}`)];
}

/** 빈 값·`TODO`·`<…>`·`REPLACE` 꼴인가. 대소문자를 가리지 않는다. */
export function isPlaceholder(value: string | null | undefined): boolean {
  if (value === null || value === undefined) return true;
  const text = value.trim();
  if (text === "") return true;
  return /(^|[^a-z])(todo|replace)([^a-z]|$)/i.test(text) || /<[^<>]*>/.test(text);
}
