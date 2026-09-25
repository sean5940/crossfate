import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

/**
 * 웹 코드는 "@/..." 경로로 서로를 부른다(apps/web/tsconfig.json). 테스트도
 * 같은 경로를 풀 수 있게 맞춰 둔다. 나머지는 vitest 기본값을 쓴다.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./apps/web", import.meta.url)),
    },
  },
});
