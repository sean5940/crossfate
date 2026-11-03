/**
 * GA4 측정 ID 읽기. 꼴이 맞지 않거나 없으면 null 이다.
 */
export const GA4_MEASUREMENT_ENV = "GA4_MEASUREMENT_ID";

const MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{4,}$/;

export function measurementIdFromEnv(
  env: Readonly<Record<string, string | undefined>> = {
    GA4_MEASUREMENT_ID: process.env.GA4_MEASUREMENT_ID,
  },
): string | null {
  const value = env[GA4_MEASUREMENT_ENV];
  return value !== undefined && MEASUREMENT_ID_PATTERN.test(value) ? value : null;
}
