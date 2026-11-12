/**
 * 시간대 자식 프로세스만 읽는 vitest 설정이다. 부모 실행은 이 설정을 읽지 않는다.
 *
 * 루트 설정(`@` 별칭)을 그대로 이어받고 `include` 만 넓힌다. 기본 `include` 는 `*.test.*` 만 수집해서
 * 이름에 `.test.` 가 없는 probe 를 못 돌린다. 자식은 probe 경로를 위치 인자로 받아 파일 하나만 돈다.
 */

import { mergeConfig } from "vitest/config";

import rootConfig from "../../../../vitest.config";

export default mergeConfig(rootConfig, {
  test: {
    include: ["integration_test/acceptance/e2-e3-54-23/**/*.ts"],
    reporters: ["dot"],
  },
});
