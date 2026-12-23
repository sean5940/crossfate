/**
 * ADR-0035 6절이 정한 공개 이름이 모두 그 경로에서 export 되는지 본다.
 * 이름은 `.planning/epics/omikuji-draw/context/TASK-0a.md` 2절 순서로 든다. 아무도 import 하지 않는 스텁은
 * export 가 빠져도 typecheck 가 통과하므로 소스의 export 줄을 직접 찾는다.
 * 라우트 페이지 둘은 기본 export 줄만 본다. 이름 있는 export(`dynamic`·`generateMetadata`)는 TASK-1·3 이 더한다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const WEB_ROOT = fileURLToPath(new URL("../../../", import.meta.url));

function readSource(relativePath: string): string {
  return readFileSync(`${WEB_ROOT}${relativePath}`, "utf8");
}

/** 파일(apps/web 기준)과 그 파일이 내보내야 하는 이름 */
const EXPORT_TABLE: readonly (readonly [string, readonly string[]])[] = [
  [
    "server/omikuji/grades.ts",
    [
      "OmikujiGrade",
      "OMIKUJI_GRADES",
      "HYUNG_GRADES",
      "OMIKUJI_GRADE_NAMES_KO",
      "OMIKUJI_GRADE_WEIGHTS",
      "OMIKUJI_DAILY_LIMIT",
      "OmikujiDrawIndex",
      "OmikujiInput",
      "OmikujiVisit",
      "OMIKUJI_VISITS",
    ],
  ],
  ["server/omikuji/visit.ts", ["RETURN_WINDOW_DAYS", "DrawKey", "kstDayDiff", "drawVisit"]],
  [
    "server/omikuji/random.ts",
    // 시드 난수는 ADR-0069 2.3 에 따라 시험 지원으로 옮겼다(`test-support/__tests__/adr-0069-exports.test.ts` 가 본다).
    ["RandomSource", "cryptoRandom", "uniformInt", "DrawOutcome", "drawOutcome"],
  ],
  ["content/omikuji/verses.ko.ts", ["OmikujiVerse", "OMIKUJI_VERSES_KO"]],
  [
    "server/omikuji/verses.ts",
    [
      "HYUNG_FORBIDDEN_TERMS",
      "PRICE_PATTERN",
      "verseFor",
      "validateOmikujiVerses",
      "omikujiCopyViolations",
      "readingSummary",
    ],
  ],
  [
    "server/omikuji/paths.ts",
    [
      "omikujiPath",
      "omikujiResultPath",
      "parseResultParams",
      "OMIKUJI_SHARE_QUERY",
      "omikujiShareUrl",
      "displayShareUrl",
    ],
  ],
  [
    "server/omikuji/token.ts",
    ["DRAW_TOKEN_COOKIE", "DRAW_TOKEN_MAX_AGE_S", "newDrawToken", "readDrawToken", "drawTokenCookieString"],
  ],
  [
    "server/omikuji/draw-store.ts",
    [
      "OMIKUJI_DRAW_COLUMNS",
      "OMIKUJI_RETENTION_DAYS",
      "DrawRecord",
      "IssueDrawInput",
      "IssueDrawResult",
      "DrawStore",
      "getDrawStore",
      "remainingFor",
    ],
  ],
  ["server/omikuji/d1-draw-store.ts", ["createD1DrawStore"]],
  ["server/omikuji/file-draw-store.ts", ["createFileDrawStore"]],
  ["server/omikuji/memory-draw-store.ts", ["MemoryDrawStore", "createMemoryDrawStore"]],
  [
    "server/omikuji/handle-draw.ts",
    [
      "OMIKUJI_DRAWS_ENDPOINT",
      "REQUEST_KEY_PATTERN",
      "DrawErrorCode",
      "DrawResponse",
      "DrawDeps",
      "parseDrawRequest",
      "handleDrawRequest",
      "drawResponse",
    ],
  ],
  ["app/api/omikuji/draws/route.ts", ["POST"]],
  ["server/omikuji/result-view.ts", ["OmikujiResultView", "loadResultView", "inkArtSrc"]],
  [
    "components/omikuji/copy.ts",
    ["OmikujiDrawCopy", "OMIKUJI_DRAW_COPY_KO", "OmikujiResultCopy", "OMIKUJI_RESULT_COPY_KO"],
  ],
  [
    "components/omikuji/gauge.ts",
    [
      "SHAKE_NOISE_FLOOR",
      "SHAKE_TARGET",
      "HOLD_DURATION_MS",
      "SENSOR_SILENCE_MS",
      "MotionSample",
      "ShakeState",
      "INITIAL_SHAKE",
      "shakeStep",
      "holdGauge",
      "MotionSupport",
      "motionSupport",
      "requestMotionPermission",
    ],
  ],
  [
    "components/omikuji/draw-state.ts",
    [
      "DrawPhase",
      "SensorState",
      "DrawPageState",
      "DrawPageEvent",
      "initialDrawPageState",
      "drawPageReducer",
      "gaugeValue",
    ],
  ],
  [
    "components/omikuji/draw-client.ts",
    ["PostDrawResult", "postDraw", "FRESH_DRAW_KEY", "rememberFreshDraw", "takeFreshDraw"],
  ],
  ["components/omikuji/OmikujiDrawPanel.tsx", ["OmikujiDrawPanelProps", "OmikujiDrawPanel"]],
  ["components/omikuji/OmikujiDrawTracker.tsx", ["OmikujiDrawTracker"]],
  [
    "components/omikuji/share-image.ts",
    [
      "SHARE_IMAGE_SIZE",
      "OMIKUJI_BRUSH_FONT_FAMILY",
      "ShareImageSpec",
      "buildShareImageSpec",
      "renderShareImage",
      "SaveOutcome",
      "isIosLike",
      "saveShareImage",
    ],
  ],
  ["components/omikuji/OmikujiSaveButton.tsx", ["OmikujiSaveButton"]],
  ["components/omikuji/OmikujiShareBox.tsx", ["OmikujiShareBox"]],
  ["components/omikuji/OmikujiSajuCta.tsx", ["OmikujiSajuCta"]],
  ["components/omikuji/OmikujiResult.tsx", ["OmikujiResult"]],
];

/** 기본 export 로 페이지를 내보내야 하는 라우트 파일 */
const ROUTE_PAGES: readonly string[] = [
  "app/[locale]/santong/page.tsx",
  "app/[locale]/santong/result/[day]/[n]/page.tsx",
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0035 6절 공개 이름", () => {
  it("표의 이름이 서로 겹치지 않는다", () => {
    const names = EXPORT_TABLE.flatMap(([, fileNames]) => fileNames);
    expect(names.length).toBeGreaterThan(0);
    expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
  });

  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readSource(file);
    expect(names.filter((name) => !hasExportLine(source, name))).toEqual([]);
  });

  it.each(ROUTE_PAGES)("%s 에 페이지 기본 export 줄이 있다", (file) => {
    expect(readSource(file)).toMatch(/^export default (?:async )?function \w+/m);
  });
});
