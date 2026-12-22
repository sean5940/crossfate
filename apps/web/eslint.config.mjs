import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-stretch/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // OpenNext·wrangler 빌드 산출물. 빌드하는 동안 lint 를 돌리면 생성 코드까지 걸린다.
    ".open-next/**",
    ".wrangler/**",
  ]),
]);

export default eslintConfig;
