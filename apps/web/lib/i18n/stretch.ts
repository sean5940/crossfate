/**
 * 화면 문구를 일부러 길게 늘려 넘침을 보는 시험 판의 순수 모듈이다(ADR-0078 2.4).
 * `build:stretch` 만 이 환경 변수를 넘긴다. 운영 빌드에는 들어가지 않는다.
 */
export const TEXT_STRETCH_ENV = "CF_TEXT_STRETCH" as const;

/** 문구마다 글자 수를 `factor` 배로 늘린다. 아직 받은 값을 그대로 돌려준다. */
export function stretchMessages<T>(messages: T, factor: number): T {
  void factor;
  return messages;
}

/** 환경 변수에서 배수를 읽는다. 없거나 꼴이 틀리면 1 이다. 아직 늘 1 을 낸다. */
export function textStretchFactor(env: Record<string, string | undefined>): number {
  void env;
  return 1;
}
