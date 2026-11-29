/**
 * 운영 빌드의 GA4 측정 ID 검사다 (ADR-0055 6절). 순수 모듈이고 파일은 인자로 받은 경로만 읽는다.
 * 배포 스크립트가 `node` 로 바로 돌리므로 `@/` 별칭 없이 상대 경로로 가져온다(`run.ts` 와 같은 꼴).
 *
 * TASK-0a 판: `ReleaseBuildEnvError` 만 실제다. 검사 두 함수는 스텁이고 TASK-1 이 몸체를 채워 `build.mjs` 에 잇는다.
 */

type ReleaseBuildEnvReason = "missing" | "malformed" | "not_in_bundle";

const REASON_TEXT: Readonly<Record<ReleaseBuildEnvReason, string>> = {
  missing: "GA4_MEASUREMENT_ID 가 비었다",
  malformed: "GA4_MEASUREMENT_ID 꼴이 G-로 시작하는 측정 ID 가 아니다",
  not_in_bundle: "GA4_MEASUREMENT_ID 가 빌드 산출물에 들지 않았다",
};

/** 메시지에는 변수 이름과 까닭만 싣고 값은 싣지 않는다. */
export class ReleaseBuildEnvError extends Error {
  readonly variable = "GA4_MEASUREMENT_ID" as const;
  readonly reason: ReleaseBuildEnvReason;

  constructor(reason: ReleaseBuildEnvReason) {
    super(REASON_TEXT[reason]);
    this.name = "ReleaseBuildEnvError";
    this.reason = reason;
  }
}

/**
 * 환경의 측정 ID 가 `measurementIdFromEnv` 꼴이면 그 ID 를, 아니면 `ReleaseBuildEnvError`(missing|malformed)를 던진다.
 * 스텁: 던지지 않고 빈 문자열을 돌려준다.
 */
export function assertReleaseMeasurementId(env: Readonly<Record<string, string | undefined>>): string {
  void env;
  return "";
}

/**
 * outputDir 아래 클라이언트 정적 산출물(.js)에 measurementId 글자가 하나라도 있으면 참이다.
 * 스텁: 늘 거짓이다.
 */
export async function bundleHasMeasurementId(outputDir: string, measurementId: string): Promise<boolean> {
  void outputDir;
  void measurementId;
  return false;
}
