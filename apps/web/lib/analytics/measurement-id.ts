/**
 * GA4 측정 ID 읽기. 지금은 몸체 없는 스텁이라 늘 null 이다.
 */
export const GA4_MEASUREMENT_ENV = "GA4_MEASUREMENT_ID";

export function measurementIdFromEnv(
  env?: Readonly<Record<string, string | undefined>>,
): string | null {
  void env;
  return null;
}
