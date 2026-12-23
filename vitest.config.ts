import { fileURLToPath } from "node:url";

import { configDefaults, defineConfig } from "vitest/config";

import { deferredExcludes, deferredNamePattern, readDeferred } from "./apps/web/test-support/acceptance-deferred";

const ROOT = fileURLToPath(new URL(".", import.meta.url));

// 시간 상자가 미룬 AC 의 인수 테스트는 skip 으로 센다(.planning/epics/*/deferred-tests.json, 하네스 ADR-0081).
// 다음 증분이 목록에서 지우면 다시 돈다. ACCEPTANCE_DEFERRED=off 면 전부 돈다.
const deferred = readDeferred(ROOT);
const testNamePattern = deferredNamePattern(deferred);

/**
 * 웹 코드는 "@/..." 경로로 서로를 부른다(apps/web/tsconfig.json). 테스트도
 * 같은 경로를 풀 수 있게 맞춰 둔다. 나머지는 vitest 기본값을 쓴다.
 */
export default defineConfig({
  plugins: [
    {
      // 이 모듈의 원본은 빈 파일이고 Next 빌드가 글꼴 객체로 바꾼다. 루트 레이아웃이 글꼴을 부르므로
      // 시험에서도 같은 모양의 빈 객체를 낸다. 시험 파일이 `vi.mock` 으로 바꾼 값이 이것보다 먼저다.
      name: "crossfate-next-font-local",
      enforce: "pre",
      load(id) {
        if (!/\/next\/font\/local\/index\.js(\?|$)/.test(id)) return null;
        return 'export default () => ({ className: "", variable: "", style: { fontFamily: "" } });';
      },
    },
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./apps/web", import.meta.url)),
    },
  },
  test: {
    // 위 플러그인이 닿게 이 모듈만 Node 에 넘기지 않고 vitest 가 읽는다.
    server: { deps: { inline: [/\/next\/font\/local\//] } },
    // OpenNext 빌드가 시험 파일까지 .open-next 로 복사한다. 그 사본은 모듈 대체가 풀려 거짓 실패한다.
    exclude: [...configDefaults.exclude, "**/.open-next/**", "**/.next/**", "**/.next-stretch/**", ...deferredExcludes(deferred)],
    ...(testNamePattern === undefined ? {} : { testNamePattern }),
  },
});
