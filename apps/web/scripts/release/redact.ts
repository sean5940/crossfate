/**
 * 기록·리포트 줄에서 비밀 값을 가린다 (ADR-0043 2.10, ADR-0058 6절).
 */

export const SECRET_ENV_NAMES: readonly string[] = ["CLOUDFLARE_API_TOKEN", "GA4_MP_API_SECRET"];

/** 비밀 값이 든 자리를 `[redacted]` 로 바꾼다. 빈 값은 가릴 것이 없어 건너뛴다. */
export function redactSecrets(text: string, env: Readonly<Record<string, string | undefined>>): string {
  let out = text;
  for (const name of SECRET_ENV_NAMES) {
    const value = env[name];
    if (value === undefined || value === "") continue;
    out = out.split(value).join("[redacted]");
  }
  return out;
}
