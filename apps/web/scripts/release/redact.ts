/**
 * 기록·리포트 줄에서 비밀 값을 가린다 (ADR-0043 2.10). `SECRET_ENV_NAMES` 는 실제 값이고
 * `redactSecrets` 는 스텁이다. 본문은 TASK-1 이 채운다.
 */

export const SECRET_ENV_NAMES: readonly string[] = ["CLOUDFLARE_API_TOKEN"];

/** 비밀 값이 든 자리를 `[redacted]` 로 바꾼다. 스텁은 받은 글을 그대로 돌려준다. */
export function redactSecrets(text: string, _env: Readonly<Record<string, string | undefined>>): string {
  return text;
}
