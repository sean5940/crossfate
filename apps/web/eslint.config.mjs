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
  {
    files: ["app/**/*.tsx", "components/**/*.tsx"],
    ignores: ["**/__tests__/**", "components/ui/{Link,LinkWait,NavLink}.tsx"],
    rules: {
      "no-restricted-imports": ["error", { name: "next/link", message: "누른 표시가 있는 @/components/ui/Link 를 쓴다." }],
    },
  },
]);

export default eslintConfig;
