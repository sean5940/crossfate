// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0012 6절 그대로.
export const ACCESS_COUNTRY_HEADER = "x-crossfate-access-country";
export const TEST_COUNTRY_HEADER = "x-crossfate-test-country";

export interface AccessCountryEnv {
  ALLOW_TEST_COUNTRY?: string;
}

export function withAccessCountryHeader(
  request: Request,
  cfCountry: string | undefined,
  env: AccessCountryEnv,
): Request {
  void cfCountry;
  void env;
  return request;
}

export function readAccessCountry(headers: Headers): string | null {
  void headers;
  return null;
}
