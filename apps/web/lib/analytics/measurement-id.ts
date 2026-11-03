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

/** 동의 제공자가 prop 으로 받은 측정 ID. 브라우저 코드(client.ts·consent-client.ts)가 환경값보다 먼저 쓴다. */
let activeMeasurementId: string | null = null;

export function setActiveMeasurementId(id: string | null): void {
  activeMeasurementId = id;
}

/** 제공자가 정한 측정 ID 가 있으면 그것을, 없으면 환경값을 돌려준다. 둘 다 없으면 null 이다. */
export function currentMeasurementId(): string | null {
  return activeMeasurementId ?? measurementIdFromEnv();
}
