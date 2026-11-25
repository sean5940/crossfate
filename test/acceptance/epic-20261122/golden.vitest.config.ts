import { mergeConfig } from "vitest/config";

import rootConfig from "../../../vitest.config";

/**
 * 되돌리기 전 골든 추출 전용 설정이다. 루트 설정의 `@` 별칭을 이어받고 `include` 를 추출 파일 하나로 정한다.
 * 루트 설정의 기본 `include`(`*.test.*`)에는 추출 파일(`*.golden.ts`)이 잡히지 않는다.
 * 추출은 파일 하나가 같은 DB·같은 전역을 쓰므로 파일을 나란히 돌리지 않는다.
 */
export default mergeConfig(rootConfig, {
  test: {
    include: ["test/acceptance/epic-20261122/support/extract-pre-revert.golden.ts"],
    fileParallelism: false,
  },
});
