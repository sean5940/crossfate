/**
 * 문구 시험(TC-026·052)이 자식 프로세스로 부르는 vitest 설정이다.
 * apps/web 에서 `--config` 로 넘길 때만 쓰이고 파일 이름이 기본 수집 패턴과 설정 자동 탐색에 걸리지 않는다.
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

const here = dirname(fileURLToPath(import.meta.url));
const webRoot = resolve(here, "../../../../apps/web");

export default defineConfig({
  root: webRoot,
  resolve: { alias: { "@": webRoot } },
  test: {
    setupFiles: [resolve(here, "copy-fixture.setup.ts")],
    include: ["server/guides/__tests__/guide-copy.test.ts"],
  },
});
