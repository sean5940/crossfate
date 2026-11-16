import { ageGateConfigFrom, type AgeGateConfig } from "./age-gate-config.ts";

/**
 * 서버가 쓰는 기준 나이 설정을 돌려준다. 시험이 모듈째 대체하는 지점이다 (ADR-0036 2.2).
 * 부를 때마다 `process.env` 를 읽는다. 모듈 최상위에서 읽으면 요청 사이에 바뀐 값을 못 본다.
 * 틀린 값은 이름만 한 줄 남기고 값 글자는 남기지 않는다.
 */
export function getAgeGateConfig(): AgeGateConfig {
  const { config, invalid } = ageGateConfigFrom(process.env);
  for (const name of invalid) console.error(`age_gate_invalid ${name}`);
  return config;
}
