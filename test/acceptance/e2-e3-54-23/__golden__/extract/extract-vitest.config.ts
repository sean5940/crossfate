/**
 * 골든 뽑기 스크립트만 집는 vitest 설정이다. 시험 실행(CIC-0002)은 이 설정을 읽지 않는다.
 *
 * 루트 설정(`@` 별칭)을 이어받고 `include` 만 바꾼다. 기본 `include` 는 `*.test.*` 만 모아서
 * 이름에 `.test.` 가 없는 뽑기 스크립트를 못 돌린다. 스크립트 경로를 위치 인자로 받아 파일 하나만 돈다.
 * 이름에 `.test.` 를 넣지 않으므로 `test/acceptance` 를 훑는 CIC-0002 도 이 스크립트를 집지 않는다.
 */

import { mergeConfig } from "vitest/config";

import rootConfig from "../../../../../vitest.config";

export default mergeConfig(rootConfig, {
  test: {
    include: ["test/acceptance/e2-e3-54-23/__golden__/extract/extract-*.ts"],
    environment: "node",
    reporters: ["default"],
  },
});
