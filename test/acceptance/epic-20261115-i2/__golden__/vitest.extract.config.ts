import { mergeConfig } from "vitest/config";

import rootConfig from "../../../../vitest.config";

/**
 * epic-20261115-i2 골든 추출 전용 설정이다. 루트 설정을 이어받고 `include` 를 `*.qextract.{ts,tsx}` 로 정한다.
 * 일반 `vitest run` 의 기본 `include`(`*.test.*`)에는 이 파일들이 잡히지 않는다.
 */
export default mergeConfig(rootConfig, {
  test: {
    include: ["test/acceptance/epic-20261115-i2/__golden__/*.qextract.{ts,tsx}"],
  },
});
