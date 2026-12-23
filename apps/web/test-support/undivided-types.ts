// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 지금 세부형 표에는 나눌 수 없는 대유형(`null` 칸)이 없다. 표를 다시 만들면 또 생길 수 있어 그 갈래의 검사를 남긴다.
// 시험은 `packages/axes/src/subtypes.generated` 를 `vi.mock` 으로 바꿔 끼우고 그 안에서 이 함수를 부른다.
// 표를 읽는 모듈을 여기서 가져오면 모듈 대체가 돌고 도니 타입만 가져온다.
import type { TypeKey } from "@crossfate/axes";

/** 시험이 나눌 수 없는 대유형으로 바꿔 끼우는 유형 키다. */
export const NULLED_TYPE_KEYS: readonly TypeKey[] = [
  "축적-순환-속전-심화-만기",
  "축적-축적-속전-심화-만기",
  "축적-축적-속전-심화-조기",
];

/** 세부형 표 모듈에서 `NULLED_TYPE_KEYS` 칸만 `null` 로 바꾼 사본을 낸다. */
export function withNulledTypes<T extends { SUBTYPE_SPEC: object }>(actual: T): T {
  return {
    ...actual,
    SUBTYPE_SPEC: { ...actual.SUBTYPE_SPEC, ...Object.fromEntries(NULLED_TYPE_KEYS.map((typeKey) => [typeKey, null])) },
  };
}
