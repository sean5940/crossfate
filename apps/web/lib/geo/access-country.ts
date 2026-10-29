/**
 * Worker 진입점이 Next 서버에 접속 나라를 넘기는 내부 헤더(ADR-0012 2절 「나라 헤더」).
 *
 * 손님이 같은 이름 헤더를 보내도 진입점이 늘 지우고 다시 넣으므로 서버에 닿지 않는다.
 * 시험 나라 헤더는 환경 값 ALLOW_TEST_COUNTRY 가 '1' 일 때만 읽는다. 운영 배포에는
 * 이 값을 두지 않는다.
 *
 * Worker 진입점(worker.ts)이 쓰므로 `@/` 별칭 없이 가져올 수 있게 의존이 없다.
 */
export const ACCESS_COUNTRY_HEADER = "x-crossfate-access-country";
export const TEST_COUNTRY_HEADER = "x-crossfate-test-country";

export interface AccessCountryEnv {
  ALLOW_TEST_COUNTRY?: string;
}

/**
 * 나라 헤더를 다시 쓴 새 요청을 돌려준다. 원래 요청을 첫 인자로 넘겨 메서드·본문·cf 를
 * 그대로 잇는다. 시험 헤더가 비었거나 공백뿐이면 없는 것으로 보고 cfCountry 를 넣는다.
 */
export function withAccessCountryHeader(
  request: Request,
  cfCountry: string | undefined,
  env: AccessCountryEnv,
): Request {
  const headers = new Headers(request.headers);
  const testCountry = env.ALLOW_TEST_COUNTRY === "1" ? headers.get(TEST_COUNTRY_HEADER)?.trim() : undefined;
  headers.delete(ACCESS_COUNTRY_HEADER);
  headers.delete(TEST_COUNTRY_HEADER);

  const country = testCountry || cfCountry?.trim();
  if (country) headers.set(ACCESS_COUNTRY_HEADER, country.toUpperCase());
  return new Request(request, { headers });
}

/** 진입점이 넣은 나라 값. 없거나 비었으면 null 이다. */
export function readAccessCountry(headers: Headers): string | null {
  return headers.get(ACCESS_COUNTRY_HEADER) || null;
}
