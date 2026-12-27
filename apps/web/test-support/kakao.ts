// 시험 도움 모듈이라 운영 코드가 import 하지 않는다(ADR-0060·ADR-0077 6절).

/** 시험에서만 쓰는 가짜 키다. 카카오에 등록된 값이 아니다. */
export const KAKAO_TEST_JS_KEY = "kakao-test-js-key";

/** `run` 이 도는 동안 서버 환경값 `KAKAO_JS_KEY` 를 시험 키로 두고 끝나면 되돌린다. 겹쳐 부르지 않는다. */
export async function withKakaoKeyForTest<T>(run: () => T | Promise<T>): Promise<T> {
  const previous = process.env.KAKAO_JS_KEY;
  process.env.KAKAO_JS_KEY = KAKAO_TEST_JS_KEY;
  try {
    return await run();
  } finally {
    if (previous === undefined) delete process.env.KAKAO_JS_KEY;
    else process.env.KAKAO_JS_KEY = previous;
  }
}

/** 카카오 SDK 의 대역이다. 2.8.5 원본처럼 `Share` 는 `init` 을 부른 뒤에야 붙고 등록되지 않은 키나 도메인에는 던지지 않는다. */
export function fakeKakao(sendDefault: (args: unknown) => unknown = () => undefined) {
  let ready = false;
  const sdk: { init(key: string): void; isInitialized(): boolean; Share?: { sendDefault(args: unknown): unknown } } = {
    init: () => {
      if (ready) throw new Error("Kakao.init: Already initialized");
      ready = true;
      sdk.Share = { sendDefault };
    },
    isInitialized: () => ready,
  };
  return sdk;
}
