/**
 * 유형 가르기와 자기 칸(ADR-0079 6절)이 이름을 정한 export 가 그 자리에 있고
 * 표본과 지문 덤프 명령이 약속한 값을 내는지 본다.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import * as axes from "@crossfate/axes";
import * as engines from "@crossfate/engines";
import * as narrate from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import * as dumpReadings from "../../scripts/dump-readings";
import * as dumpBase from "../../scripts/dump-type-variety-base";
import { auditSample } from "../reading-accuracy";
import * as support from "../type-variety";
import * as base from "../type-variety-base";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 120_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

describe("ADR-0079 6절 export 이름", () => {
  const modules: Record<string, [module: object, names: readonly string[]]> = {
    axes: [axes, [
      "DOMAIN_SUB_AXES", "ZERO_DOMAIN_CUTS", "CUT_TIE_EPSILON", "CUT_GAIN_EPSILON", "CUT_MIN_MINOR_SHARE",
      "TYPE_DOMAIN_CUTS", "domainValuesOf", "domainSideOf", "timingLetterDirection", "typeKeyFromSubAxes",
      "medianOf", "roundCut", "deriveDomainCuts", "domainLetterShares", "effectiveTypeCount", "typeKeyOf",
    ]],
    engines: [engines, [
      "BIRTH_CELL_COUNT", "UNREACHABLE_BIRTH_CELLS", "dateIndexOf", "cellIndexOf", "birthCellOf",
      "allBirthCells", "ipchunDdiOf",
    ]],
    narrate: [narrate, [
      "DATE_PROFILES", "DDI_PROFILES", "CELL_BRIDGES", "CELL_BASIS_TEXT", "CELL_IPCHUN_TEXT",
      "BIRTH_CELL_FORBIDDEN_WORDS", "birthCellText", "birthCellView", "longestCommonRun",
    ]],
    "type-variety": [support, [
      "AUDIT_SAMPLE_A_SIZE", "auditSampleA", "auditSamplesDisjoint", "loadTypeVarietyBaseDump",
      "typeKeyWithoutBirthCell", "typeKeyFromResult", "birthCellOutput", "typeVarietyFingerprint",
      "openSharedResult", "findAxesImportsOfBirthCell",
    ]],
    "type-variety-base": [base, ["resultPageObservation", "sitemapPaths", "typePagePaths"]],
    "dump-type-variety-base": [dumpBase, ["main"]],
    "dump-readings": [dumpReadings, ["main"]],
  };
  const cases = Object.entries(modules).flatMap(([name, [module, names]]) =>
    names.map((symbol) => ({ name, module, symbol })),
  );

  it.each(cases)("$name 이 $symbol 을 내보낸다", ({ module, symbol }) => {
    expect((module as Record<string, unknown>)[symbol]).toBeDefined();
  });
});

describe("표본 A", () => {
  it("1,200건 가운데 900건에 시각이 있고 300건에 없다", () => {
    const sample = support.auditSampleA();
    expect(support.AUDIT_SAMPLE_A_SIZE).toBe(1200);
    expect(sample).toHaveLength(1200);
    expect(new Set(sample.map(({ id }) => id)).size).toBe(1200);
    expect(sample.filter(({ input }) => input.time !== undefined)).toHaveLength(900);
    expect(sample.filter(({ input }) => input.time === undefined)).toHaveLength(300);
  });

  it("표본 B 와 겹치는 입력이 없다", () => {
    expect(support.auditSamplesDisjoint()).toBe(0);
    // 세는 함수가 늘 0 을 내도 잡히게 날짜로 따로 센다.
    const dates = [...support.auditSampleA(), ...auditSample()].map(({ input }) => input.date);
    expect(new Set(dates).size).toBe(2400);
  });
});

describe("주소 목록", () => {
  it("사이트 주소 환경값이 없어도 두 언어의 사이트맵 경로와 유형 페이지 32개를 낸다", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
    try {
      const [sitemap, typePages] = [await base.sitemapPaths(), await base.typePagePaths()];
      expect(new Set(typePages).size).toBe(32);
      expect(sitemap).toEqual(expect.arrayContaining([...typePages]));
      expect(sitemap.some((path) => path.startsWith("/en"))).toBe(true);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe("패키지 경계", () => {
  it("축 판정이 자기 칸을 가져오지 않는다", async () => {
    expect(await support.findAxesImportsOfBirthCell(REPO_ROOT)).toEqual([]);
  });

  it("축 판정이 자기 칸을 경로나 이름으로 가져오면 찾아낸다", async () => {
    const root = mkdtempSync(join(tmpdir(), "type-variety-axes-"));
    try {
      const src = join(root, "packages/axes/src");
      mkdirSync(src, { recursive: true });
      writeFileSync(join(src, "a.ts"), 'import { x } from "../../engines/src/birth-cell";\n');
      writeFileSync(join(src, "b.ts"), 'import { cellIndexOf } from "@crossfate/engines";\n');
      writeFileSync(join(src, "c.ts"), 'import { computeAll } from "@crossfate/engines";\n');
      expect(await support.findAxesImportsOfBirthCell(root)).toEqual([
        { file: "packages/axes/src/a.ts", specifier: "../../engines/src/birth-cell" },
        { file: "packages/axes/src/b.ts", specifier: "@crossfate/engines" },
      ]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("지문 덤프 명령", () => {
  it("--sample type-variety-b 는 표본 B 마다 유형 키와 문장 코드와 자기 칸의 지문을 쓴다", async () => {
    const dir = mkdtempSync(join(tmpdir(), "type-variety-readings-"));
    try {
      const out = join(dir, "readings.json");
      const result = await dumpReadings.main(["--sample", "type-variety-b", "--out", out]);
      expect(result.exitCode, result.lines.join("\n")).toBe(0);
      const written = JSON.parse(readFileSync(out, "utf8")) as Record<string, string>;
      const sample = auditSample();
      expect(Object.keys(written)).toEqual(sample.map(({ id }) => id));
      const { id, input } = sample[0]!;
      expect(written[id]).toBe(await support.typeVarietyFingerprint(input));
      const fields = JSON.parse(written[id]!) as Record<string, unknown>;
      expect(Object.keys(fields)).toEqual(["birthCell", "codes", "typeKey"]);
      expect(fields.typeKey).toBe(axes.computeAxes(input).typeKey);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
