/**
 * 카카오 JavaScript 키를 읽는 곳이다(ADR-0077 2.6·6절).
 * Worker 바인딩 `KAKAO_JS_KEY` 를 먼저 보고 Worker 밖에서는 같은 이름의 환경값을 볼 자리다. 아직 읽지 않고 늘 null 이다.
 */
export function kakaoJsKey(): string | null {
  return null;
}
