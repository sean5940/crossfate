import "server-only";
import type { AgeGateConfig } from "./age-gate-config.ts";

/**
 * 서버가 쓰는 기준 나이 설정을 돌려준다. 시험이 모듈째 대체하는 지점이다 (ADR-0036 2.2).
 * 뼈대라 환경값을 읽지 않고 기본값을 고정으로 돌려준다.
 */
export function getAgeGateConfig(): AgeGateConfig {
  return { ko: null, en: 13 };
}
