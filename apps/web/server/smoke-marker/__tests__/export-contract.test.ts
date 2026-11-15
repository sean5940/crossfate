// @vitest-environment node
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { BACKFILL_RUN_ID_PREFIX, DEPLOY_WINDOW_MS } from "../../metrics/smoke-backfill";
import { RESULT_COUNT_SCRIPTS, SMOKE_MARKER_READ_COLUMNS } from "../../metrics/smoke-exclusion";
import { RUN_WINDOW_TAIL_MS } from "../../metrics/smoke-run-check";
import { SMOKE_MARKER_CHECK_ENDPOINT, SMOKE_MARKER_CHECK_MAX_IDS } from "../handle-check";
import {
  BACKFILL_RUN_ID_PREFIX as MARKER_BACKFILL_RUN_ID_PREFIX,
  SMOKE_MARKER_COLUMNS,
  SMOKE_MARKER_MIN_SECRET_LENGTH,
  SMOKE_MARKER_SECRET_ENV,
  SMOKE_RUN_HEADER,
  SMOKE_RUN_ID_PATTERN,
  SMOKE_TOKEN_HEADER,
} from "../marker";

// 첫 시험이 apps/web 소스를 모두 읽는다. 전체 게이트의 병렬 부하에서 기본 5초를 넘긴 적이 있다.
vi.setConfig({ testTimeout: 60_000 });

/** 이 파일에서 저장소 뿌리까지 올라간다(`apps/web/server/smoke-marker/__tests__`). */
const ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const WEB = path.join(ROOT, "apps/web");

const SKIPPED_DIRS = new Set([
  "__tests__",
  "test-support",
  "node_modules",
  ".next",
  ".open-next",
  ".wrangler",
  ".data",
]);

/** 다른 route·스크립트에도 같은 이름이 있어 그 파일 안에서만 한 곳인지 본다. */
const NAMES_SHARED_WITH_OTHER_FILES = new Set(["POST", "main"]);

/** ADR-0031 6절 export 를 정의하는 파일과 이름이다. 파일 경로는 저장소 뿌리 기준이다. */
const EXPORTS_BY_FILE: ReadonlyArray<{ file: string; names: readonly string[] }> = [
  {
    file: "apps/web/server/smoke-marker/marker.ts",
    names: [
      "SMOKE_TOKEN_HEADER",
      "SMOKE_RUN_HEADER",
      "SMOKE_MARKER_SECRET_ENV",
      "SMOKE_MARKER_MIN_SECRET_LENGTH",
      "SMOKE_RUN_ID_PATTERN",
      "SMOKE_MARKER_COLUMNS",
      "BACKFILL_RUN_ID_PREFIX",
      "SmokeMarker",
      "tokenMatches",
      "resolveSmokeMarker",
    ],
  },
  {
    file: "apps/web/server/smoke-marker/smoke-marker-source.ts",
    names: ["getSmokeMarkerSecret", "getRequestSmokeMarker"],
  },
  {
    file: "apps/web/server/smoke-marker/smoke-marker-store.ts",
    names: [
      "SmokeMarkerRow",
      "SmokeMarkerStore",
      "getSmokeMarkerStore",
      "createD1SmokeMarkerStore",
      "createFileSmokeMarkerStore",
      "smokeMarkerInsertStatement",
    ],
  },
  {
    file: "apps/web/server/smoke-marker/result-row-writers.ts",
    names: ["RESULT_ROW_WRITERS"],
  },
  {
    file: "apps/web/server/smoke-marker/handle-check.ts",
    names: [
      "SMOKE_MARKER_CHECK_ENDPOINT",
      "SMOKE_MARKER_CHECK_MAX_IDS",
      "SmokeMarkerCheckResult",
      "SmokeMarkerCheckDeps",
      "handleSmokeMarkerCheck",
    ],
  },
  {
    file: "apps/web/app/api/smoke-markers/check/route.ts",
    names: ["POST"],
  },
  {
    file: "apps/web/server/metrics/smoke-exclusion.ts",
    names: [
      "RESULT_COUNT_SCRIPTS",
      "SMOKE_MARKER_READ_COLUMNS",
      "excludeSmokeMarked",
      "MarkedConversionResult",
      "computeConversionExcludingMarked",
      "formatMarkedConversion",
      "MarkedYearlyRevisitResult",
      "computeYearlyRevisitExcludingMarked",
      "formatMarkedYearlyRevisit",
    ],
  },
  {
    file: "apps/web/server/metrics/smoke-run-check.ts",
    names: [
      "SmokeRunSummary",
      "parseSmokeRunSummary",
      "LeakBucket",
      "SmokeCheckMode",
      "SmokeRunWindow",
      "RUN_WINDOW_TAIL_MS",
      "SmokeRunCheckResult",
      "checkSmokeRun",
      "inRunWindow",
      "checkSmokeWindow",
      "formatSmokeRunCheck",
    ],
  },
  {
    file: "apps/web/server/metrics/smoke-backfill.ts",
    names: [
      "DEPLOY_WINDOW_MS",
      "backfillRunId",
      "parseDeployTimes",
      "inDeployWindow",
      "SettledPurchaseTargetSource",
      "getSettledPurchaseTargetSource",
      "createD1SettledPurchaseTargetSource",
      "UnmarkedResultWindow",
      "BackfillCandidates",
      "selectBackfillCandidates",
      "formatCandidateList",
      "parseCandidateList",
      "formatBackfillCandidates",
      "BackfillApplyResult",
      "BackfillApplyDeps",
      "applyBackfill",
      "formatBackfillApply",
      "BackfillRemoveResult",
      "removeBackfill",
      "formatBackfillRemove",
    ],
  },
  {
    file: "apps/web/scripts/ops/smoke-marker-check.ts",
    names: ["main"],
  },
  {
    file: "apps/web/scripts/ops/backfill-smoke-markers.ts",
    names: ["main"],
  },
];

async function listSourceFiles(dir: string): Promise<string[]> {
  const found: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRS.has(entry.name)) found.push(...(await listSourceFiles(full)));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
      found.push(full);
    }
  }
  return found;
}

function definitionCount(source: string, name: string): number {
  const pattern = new RegExp(`^export (?:async )?(?:function|const|interface|type) ${name}\\b`, "gm");
  return source.match(pattern)?.length ?? 0;
}

describe("ADR-0031 6절 export 계약", () => {
  it("6절 export 이름마다 정의가 적힌 파일에 한 곳뿐이고 다른 소스에는 없다", async () => {
    const sources = new Map<string, string>();
    for (const full of await listSourceFiles(WEB)) {
      sources.set(path.relative(ROOT, full).split(path.sep).join("/"), await readFile(full, "utf8"));
    }

    for (const { file, names } of EXPORTS_BY_FILE) {
      for (const name of names) {
        const where = [...sources]
          .filter(([, source]) => definitionCount(source, name) > 0)
          .map(([relative]) => relative);
        const expected = NAMES_SHARED_WITH_OTHER_FILES.has(name) ? where.filter((relative) => relative === file) : where;
        expect(expected, `${name} 정의 위치`).toEqual([file]);
        expect(definitionCount(sources.get(file) ?? "", name), `${file} 안의 ${name} 정의 수`).toBe(1);
      }
    }
  });

  it("표지 상수는 ADR 이 정한 값이다", () => {
    expect(SMOKE_TOKEN_HEADER).toBe("x-crossfate-smoke-token");
    expect(SMOKE_RUN_HEADER).toBe("x-crossfate-smoke-run");
    expect(SMOKE_MARKER_SECRET_ENV).toBe("SMOKE_MARKER_TOKEN");
    expect(SMOKE_MARKER_MIN_SECRET_LENGTH).toBe(32);
    expect([...SMOKE_MARKER_COLUMNS]).toEqual(["result_id", "marked_at", "run_id"]);
  });

  it("실행 아이디 패턴은 64자까지 받고 65자는 받지 않는다", () => {
    expect(SMOKE_RUN_ID_PATTERN.test("smoke-20261114T120000Z-a1b2c3")).toBe(true);
    expect(SMOKE_RUN_ID_PATTERN.test("a".repeat(64))).toBe(true);
    expect(SMOKE_RUN_ID_PATTERN.test("a".repeat(65))).toBe(false);
  });

  it("확인 경로 상수는 ADR 이 정한 값이다", () => {
    expect(SMOKE_MARKER_CHECK_ENDPOINT).toBe("/api/smoke-markers/check");
    expect(SMOKE_MARKER_CHECK_MAX_IDS).toBe(200);
  });

  it("결과 수 스크립트 이름과 표지 표 읽기 칸은 ADR 이 정한 값이다", () => {
    expect([...RESULT_COUNT_SCRIPTS]).toEqual(["conversion-rate", "yearly-revisit"]);
    expect(SMOKE_MARKER_READ_COLUMNS).toEqual({ smoke_markers: ["result_id"] });
  });

  it("배포 창은 30분이고 과거분 실행 아이디는 backfill- 로 시작한다", () => {
    expect(DEPLOY_WINDOW_MS).toBe(1_800_000);
    expect(BACKFILL_RUN_ID_PREFIX).toBe("backfill-");
  });

  it("과거분 접두는 marker.ts 값을 smoke-backfill.ts 가 그대로 다시 내보낸다(ADR-0038 6절)", () => {
    expect(MARKER_BACKFILL_RUN_ID_PREFIX).toBe("backfill-");
    expect(BACKFILL_RUN_ID_PREFIX).toBe(MARKER_BACKFILL_RUN_ID_PREFIX);
  });

  it("점검 창 꼬리는 15분이다(ADR-0038 6절)", () => {
    expect(RUN_WINDOW_TAIL_MS).toBe(900_000);
  });
});
