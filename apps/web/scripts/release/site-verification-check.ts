/**
 * 운영 빌드의 소유 확인 값 검사다 (ADR-0064 2.4·6절). 순수 모듈이고 파일은 인자로 받은 경로만 읽는다.
 * 배포 스크립트가 `node` 로 바로 돌리므로 `@/` 별칭 없이 상대 경로로 가져온다(`measurement-id-check.ts` 와 같은 꼴).
 *
 * 지금은 스텁이다. `assertReleaseSiteVerification` 은 던지지 않고 `homeHtmlHasVerification` 은 null(건너뜀)이다.
 * 몸체와 `build.mjs` 연결은 TASK-1 이 둔다.
 */

/** 두 소유 확인 값 가운데 비어 있는 것이 있으면 ReleaseBuildEnvError(missing)를 던진다. 스텁. */
export function assertReleaseSiteVerification(_env: Readonly<Record<string, string | undefined>>): void {
  return;
}

/** outputDir 아래 미리 그린 첫 화면 HTML 이 있으면 두 `<meta>` 가 들었는지, 없으면 null(건너뜀). 스텁. */
export async function homeHtmlHasVerification(_outputDir: string): Promise<boolean | null> {
  return null;
}
