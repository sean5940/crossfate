/**
 * 배포 실행기 명령 줄 진입점 (ADR-0043 2.1). 스텁이다. 본문은 TASK-3 이 채운다.
 *
 *   run     --merge-commit <sha> --merge-commit-at <ISO 8601> [--approvals <수>] [--declared <이름,…>] [--record <파일>]  종료 코드 0·1·2·3·4
 *   doctor                                                                                                              종료 코드 0·2
 *   migrate --merge-commit <sha> [--declared <이름,…>] [--record <파일>]                                                 종료 코드 0·1
 *
 * `--record` 파일은 `{ "deployed": ReleaseDeployedRecord | null, "migration": ReleaseMigrationRecord | null, "report": string[] }` 이다.
 */

/** 스텁은 늘 종료 코드 1 이다. */
export function main(_argv: readonly string[]): Promise<number> {
  return Promise.resolve(1);
}
