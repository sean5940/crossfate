/**
 * 만세력·오늘의 일진·택일의 공개 진입점이다. 하위 경로 `@crossfate/engines/date-tools` 로 부른다(Product ADR-0071 2절 7).
 * 루트 진입점 `index.ts` 는 고치지 않는다. 같은 이름의 `solarToLunar` 가 거기에 이미 있고 받는 인자가 다르다.
 */

export type { DateKey } from "./lunar/types";
export * from "./lunar/solar-to-lunar";
export * from "./manse/table";
export * from "./iljin/daily";
export * from "./taekil/pick";
export { listAllTextTemplates, MANSE_RULE_LINES, taekilRuleLines, type RuleLine } from "./manse-texts";

/**
 * 만세력·일진·택일이 `packages/engines` 아래에 새로 더한 파일. 저장소 루트 기준 경로다.
 * 이 목록 밖의 기존 파일은 고치지 않는다. 예외는 `packages/engines/package.json` 의 `exports` 에 더한 `./date-tools` 한 줄뿐이다.
 */
export const MANSE_DAILY_TAEKIL_NEW_PATHS: readonly string[] = [
  "packages/engines/src/date-tools.ts",
  "packages/engines/src/iljin/__tests__/daily.test.ts",
  "packages/engines/src/iljin/daily.ts",
  "packages/engines/src/lunar/__tests__/solar-to-lunar.test.ts",
  "packages/engines/src/lunar/solar-to-lunar.ts",
  "packages/engines/src/lunar/types.ts",
  "packages/engines/src/manse-texts/__tests__/texts.test.ts",
  "packages/engines/src/manse-texts/index.ts",
  "packages/engines/src/manse/__tests__/date-tools-exports.test.ts",
  "packages/engines/src/manse/__tests__/new-paths.test.ts",
  "packages/engines/src/manse/__tests__/table.test.ts",
  "packages/engines/src/manse/table.ts",
  "packages/engines/src/manse/types.ts",
  "packages/engines/src/taekil/__tests__/pick.test.ts",
  "packages/engines/src/taekil/pick.ts",
];
