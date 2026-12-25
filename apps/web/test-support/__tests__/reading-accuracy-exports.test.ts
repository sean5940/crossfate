/**
 * 결과 정확도 수정(ADR 6절)이 이름을 정한 export 가 그 자리에 있고
 * 상수와 표본과 시험용 공유 결과가 약속한 값을 내는지 본다.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { connect } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import * as axes from "@crossfate/axes";
import * as engines from "@crossfate/engines";
import * as narrate from "@crossfate/narrate";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { isDividedType } from "../../../../packages/axes/src/subtypes";
import { kstYear } from "../../server/fortune-calendar/kst-period";
import { FIXED_READING_REFERENCE_TIME } from "../../server/reading-reference-time";
import { buildResultReading } from "../../server/result-view/result-reading";
import * as dumpBase from "../../scripts/dump-reading-base";
import * as dumpReadings from "../../scripts/dump-readings";
import * as regenerate from "../../scripts/regenerate-reading-data";
import * as support from "../reading-accuracy";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const LOCALES = ["ko", "en"] as const;
const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

function expectExports(module: object, names: readonly string[]) {
  const actual = Object.keys(module);
  for (const name of names) expect(actual, name).toContain(name);
}

describe("ADR 6절 export 이름", () => {
  it("패키지 진입점이 새 심볼을 내보낸다", () => {
    expectExports(engines, [
      "BRANCH_MAIN_STEM", "branchTenGod", "THAI_DAY_START_HOUR", "thaiDayKeyOf",
      "sunLongitude", "moonLongitude", "ascendant",
    ]);
    expectExports(axes, [
      "TIMING_SIGN_TABLE", "TIMING_SIGN_MEANING", "TIMING_DOMAIN_SUB_AXES",
      "alignedSubAxis", "alignedTimingValue", "timingDirectionOf",
      "TIMING_BAND_CUTS", "E2_E3_SCALE",
    ]);
    expectExports(narrate, [
      "TIMING_SENTENCE_DIRECTION", "TIMING_NEUTRAL_SENTENCES",
      "reconcileTimingBand", "reconcileTimingSentence", "timingTitleDirection",
    ]);
  });

  it("시험 도움과 스크립트가 약속한 이름을 내보낸다", () => {
    expectExports(support, [
      "AUDIT_SAMPLE_SIZE", "auditSample", "loadBaseDump", "resultSentences", "readingFingerprint",
      "moonLongitudeAt", "sunLongitudeAt", "ascendantAt", "zodiacIndexOf", "loadReferenceSet",
      "blockNetwork", "findEphemerisArtifacts", "seedLegacyShares", "openSharedResult", "regenerateTwice",
    ]);
    expectExports(regenerate, [
      "READING_REGEN_OUTPUTS", "READING_REGEN_GOLDEN_BASE", "regenerateReadingData", "formatImpactLine",
    ]);
    expectExports(dumpBase, ["main"]);
    expectExports(dumpReadings, ["main"]);
  });
});

describe("시기 부호 표", () => {
  it("E2 만 부호가 뒤집혀 있다", () => {
    expect(axes.TIMING_SIGN_TABLE).toEqual({ E1: 1, E2: -1, E3: 1 });
    expect(axes.TIMING_DOMAIN_SUB_AXES).toEqual(["E1", "E2", "E3"]);
    expect(axes.TIMING_SIGN_MEANING.E1.positive).toBe("late");
    expect(axes.TIMING_SIGN_MEANING.E2.positive).toBe("early");
    expect(axes.TIMING_SIGN_MEANING.E3.positive).toBe("widening");
  });

  it("부호를 맞춘 값의 평균으로 방향을 정하고 0 은 늦은 쪽이다", () => {
    const zero = Object.fromEntries(axes.SUB_AXIS_IDS.map((id) => [id, 0])) as Record<axes.SubAxisId, number>;
    expect(axes.alignedSubAxis("E2", 0.4)).toBe(-0.4);
    expect(axes.alignedSubAxis("E2", 0)).toBe(0);
    expect(axes.alignedTimingValue({ ...zero, E1: 0.3, E2: 0.9, E3: 0.3 })).toBeCloseTo(-0.1, 12);
    expect(axes.timingDirectionOf(0)).toBe("late");
    expect(axes.timingDirectionOf(-0.01)).toBe("early");
  });

  it("판정 목록에서 옮긴 소축 값이 축 계산 결과와 같다", () => {
    const { input } = support.auditSample()[0]!;
    const { verdicts } = axes.crossRead(engines.computeAll(input, FIXED_READING_REFERENCE_TIME));
    expect(axes.subAxisValuesOf(verdicts)).toEqual(axes.computeAxes(input).subAxes);
  });

  it("보정 상수는 지금 값 그대로이고 축 스펙이 그 값을 쓴다", () => {
    expect(axes.TIMING_BAND_CUTS).toEqual({ withGender: [0.2, 0.356] });
    expect(axes.E2_E3_SCALE).toBe(0.5);
    expect(axes.TIMING_AXIS_SPEC.bandCutsWithGender).toEqual([0.2, 0.356]);
    expect(axes.TIMING_AXIS_SPEC.scale).toBe(0.5);
  });
});

describe("시기 문장 맞춤", () => {
  it("중립 문장에 지금 국면 낱말이 없고 코드가 소축을 가리킨다", () => {
    for (const locale of LOCALES) {
      for (const id of axes.TIMING_DOMAIN_SUB_AXES) {
        const { code, text } = narrate.TIMING_NEUTRAL_SENTENCES[locale][id];
        expect(code).toBe(`neutral.${id}`);
        expect(text.length).toBeGreaterThan(0);
        expect(narrate.findCurrentPhaseWords(text, locale)).toEqual([]);
      }
    }
  });

  it("구간은 제목과 반대 끝일 때만 가운데로 옮긴다", () => {
    const table = (["early", "mid", "late"] as const).map((band) => [
      narrate.reconcileTimingBand(band, "early"),
      narrate.reconcileTimingBand(band, "late"),
    ]);
    expect(table).toEqual([["early", "mid"], ["mid", "mid"], ["mid", "late"]]);
  });

  it("방향 표가 문장 목록을 빠짐없이 덮는다", () => {
    for (const locale of LOCALES) {
      const codes = support.timingSentenceCatalog(locale).map((s) => s.code);
      expect(Object.keys(narrate.TIMING_SENTENCE_DIRECTION).sort()).toEqual([...codes].sort());
    }
  });

  it("제목과 반대인 문장만 같은 소축의 중립 문장으로 바꾼다", () => {
    for (const locale of LOCALES) {
      for (const title of ["late", "early"] as const) {
        for (const { code, text } of support.timingSentenceCatalog(locale)) {
          const direction = narrate.TIMING_SENTENCE_DIRECTION[code]!;
          const keeps = direction === "neutral" || direction === title;
          expect(narrate.reconcileTimingSentence(code, "E1", title, locale), `${code} ${title}`).toEqual(
            keeps ? { code, text } : narrate.TIMING_NEUTRAL_SENTENCES[locale].E1,
          );
        }
      }
    }
    expect(() => narrate.reconcileTimingSentence("e9.x.0", "E1", "late", "ko")).toThrow(/모르는/);
  });

  it("결과의 시기 문장이 제목과 반대를 말하지 않고 구간 판정은 그대로다", async () => {
    const swapped = new Set<string>();
    for (const { input } of support.auditSample().slice(0, 200)) {
      const now = FIXED_READING_REFERENCE_TIME;
      const reading = await buildResultReading(input, "ko", now, kstYear(now));
      const { timingTitle, codes } = await support.resultSentences(input, "ko");
      const opposite = timingTitle === "late" ? "early" : "late";
      expect(codes.filter((code) => narrate.TIMING_SENTENCE_DIRECTION[code] === opposite)).toEqual([]);
      expect(reading.timing.band).toBe(axes.computeAxes(input).e2.band);
      for (const code of codes) if (code.startsWith("neutral.")) swapped.add(code);
    }
    expect([...swapped].sort()).toEqual(["neutral.E1", "neutral.E2", "neutral.E3"]);
  });

  it("시기 제목 방향은 유형 키의 시기 칸과 같다", () => {
    for (const { input } of support.auditSample().slice(0, 200)) {
      const result = axes.computeAxes(input);
      const expected = result.typeKey.endsWith("만기") ? "late" : "early";
      expect(narrate.timingTitleDirection(result)).toBe(expected);
    }
  });
});

describe("엔진 새 심볼", () => {
  it("지지 정기 천간 표가 열두 글자를 덮는다", () => {
    expect(engines.BRANCH_MAIN_STEM).toEqual({
      자: "계", 축: "기", 인: "갑", 묘: "을", 진: "무", 사: "병",
      오: "정", 미: "기", 신: "경", 유: "신", 술: "무", 해: "임",
    });
  });

  it("지지 십신은 정기 천간의 음양으로 고른다", () => {
    // 자수의 정기는 음수인 계수라 갑목 일간에게 정인이다.
    expect(engines.branchTenGod("갑", "자")).toBe("정인");
    expect(engines.branchTenGod("갑", "인")).toBe("비견");
  });

  it("태국 요일 도우미가 엔진 결과와 모든 표본에서 같다", () => {
    expect(engines.THAI_DAY_START_HOUR).toBe(6);
    for (const { input } of support.auditSample()) {
      expect(engines.thaiDayKeyOf(input.date, input.time)).toBe(engines.computeThai(input).raw.day.key);
    }
    expect(engines.thaiDayKeyOf("2024-01-03", "18:00")).toBe("wedNight");
    expect(engines.thaiDayKeyOf("2024-01-03")).toBe("wed");
  });
});

describe("표본과 시험 도움", () => {
  it("표본 1200건 가운데 900건에 시각이 있고 300건에 없다", () => {
    const sample = support.auditSample();
    expect(support.AUDIT_SAMPLE_SIZE).toBe(1200);
    expect(sample).toHaveLength(1200);
    expect(new Set(sample.map((s) => s.id)).size).toBe(1200);
    expect(sample.filter((s) => s.input.time !== undefined)).toHaveLength(900);
    expect(sample.filter((s) => s.input.time === undefined)).toHaveLength(300);
    expect(sample[0]!.id).toBe("audit-0000");
    expect(sample[0]!.input.date).toBe("1920-01-01");
  });

  it("망을 막으면 fetch 와 소켓이 던지고 되돌리면 원래 함수다", async () => {
    const before = globalThis.fetch;
    const restore = support.blockNetwork();
    try {
      await expect((async () => fetch("http://127.0.0.1:9/"))()).rejects.toThrow(/막/);
      expect(() => connect(9, "127.0.0.1")).toThrow(/막/);
    } finally {
      restore();
    }
    expect(globalThis.fetch).toBe(before);
  });

  it("저장소에 천문력 라이브러리나 자료 파일이 없다", async () => {
    expect(await support.findEphemerisArtifacts(REPO_ROOT)).toEqual([]);
  });

  it("천문력 의존성과 자료 파일이 있으면 찾는다", async () => {
    const dir = mkdtempSync(join(tmpdir(), "ephemeris-"));
    try {
      writeFileSync(join(dir, "package.json"), JSON.stringify({ devDependencies: { swisseph: "1.0.0", vitest: "3.0.0" } }));
      writeFileSync(join(dir, "pnpm-lock.yaml"), "  sweph@2.0.0:\n    resolution: {integrity: sha512-swe_}\n");
      writeFileSync(join(dir, "libswe.a"), "");
      const found = await support.findEphemerisArtifacts(dir);
      expect(found.map((f) => f.file).sort()).toEqual(["libswe.a", "package.json", "pnpm-lock.yaml"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("황경을 별자리 번호로 옮긴다", () => {
    expect([0, 29.99, 30, 359.9].map(support.zodiacIndexOf)).toEqual([0, 0, 1, 11]);
    const at = new Date("2000-01-01T12:00:00Z");
    expect(support.sunLongitudeAt(at)).toBeCloseTo(280.37, 1);
    expect(support.moonLongitudeAt(at)).toBeGreaterThanOrEqual(0);
    expect(support.ascendantAt(at, 37.5665, 126.978)).toBeLessThan(360);
  });

  it("지문은 같은 입력이면 같고 다른 입력이면 다르다", async () => {
    const [first, second] = support.auditSample();
    const fingerprint = await support.readingFingerprint(first!.input);
    expect(await support.readingFingerprint({ ...first!.input })).toBe(fingerprint);
    expect(await support.readingFingerprint(second!.input)).not.toBe(fingerprint);
    expect(fingerprint).toContain(axes.computeAxes(first!.input).typeKey);
  });

  it("재생성은 설계 스펙 문서의 표지 블록에서 컷과 척도만 바꾼다", () => {
    const block = (cuts: string, scale: string) =>
      `"scale": 9\n<!-- timing-axis-spec:begin -->\n  "bandCutsWithGender": [${cuts}],\n  "scale": ${scale},\n<!-- timing-axis-spec:end -->\n"scale": 9\n`;
    expect(regenerate.rewriteTimingSpecDoc(block("0.2, 0.356", "0.5"), [0.1, 0.3], 1.25)).toBe(block("0.1, 0.3", "1.25"));
    expect(() => regenerate.rewriteTimingSpecDoc("표지 없음", [0.1, 0.3], 1)).toThrow(/표지/);
  });

  it("커밋한 생성 파일이 다시 만든 것과 바이트까지 같다", async () => {
    const dir = mkdtempSync(join(tmpdir(), "regen-check-"));
    try {
      const result = await regenerate.main(["--check", "--report", join(dir, "impact.json")]);
      expect(result.exitCode, result.lines.join("\n")).toBe(0);
      expect(JSON.parse(readFileSync(join(dir, "impact.json"), "utf8"))).toMatchObject({
        sampleSize: 1200,
        typePagePathsUnchanged: true,
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("영향 보고 줄은 비율을 소수 넷째 자리까지 적는다", () => {
    const none = { resultChanged: 0, typeKeyChanged: 0 };
    expect(regenerate.formatImpactLine({
      sampleSize: 0,
      typeKeyChangedRatio: 0.12345,
      axisFlippedRatio: Object.fromEntries([...axes.SUB_AXIS_IDS, "E"].map((id) => [id, 0])) as
        regenerate.ReadingRegenImpact["axisFlippedRatio"],
      typePagePathsUnchanged: true,
      total: none,
      branches: { thai_source: none, lunar_ut: none, clock_history: none, longitude: none, late_zi_rule: none, term_table: none, lunar_year_seam: none },
    })).toMatch(/^READING_REGEN_IMPACT sample=0 typeKeyChanged=0\.1235 axisFlipped=A1:0\.0000,/);
  });
});

describe("결과 문장과 공유 결과", () => {
  let dump: support.ReadingBaseDump;
  beforeAll(async () => {
    dump = await dumpBase.buildReadingBaseDump({ baseCommit: "0".repeat(40) });
  });

  it("덤프가 약속한 개수를 담는다", () => {
    const count = (kind: string) => dump.legacyShares.filter((s) => s.kind === kind).length;
    expect(dump.samples).toHaveLength(1200);
    expect(dump.branchTenGods).toHaveLength(120);
    expect(dump.moonTimes).toHaveLength(240);
    expect(new Set(dump.typePagePaths).size).toBe(32);
    expect([count("personal"), count("group"), count("compat")]).toEqual([12, 10, 10]);
  });

  it("제목은 늦은 쪽인데 E2 는 이른 쪽인 셋이 개인과 앞 세 그룹·궁합의 첫 사람이다", () => {
    const members = (kind: string) =>
      dump.legacyShares
        .filter((s) => s.kind === kind)
        .map((s) => s.rows.filter((row) => row.table === "readings").map((row) => String(row.id)));
    const personal = members("personal").flat();
    const conflicts = personal.slice(0, 3);
    for (const id of conflicts) {
      const sample = dump.samples.find((s) => s.id === id)!;
      expect(sample.timingTitle, id).toBe("late");
      expect(sample.subAxes.E2, id).toBeGreaterThan(0);
    }
    expect(new Set(personal).size).toBe(12);

    const groups = members("group");
    expect(groups.slice(0, 3)).toEqual([
      [conflicts[0], "audit-0001", "audit-0002", "audit-0003"],
      [conflicts[1], "audit-0041", "audit-0042", "audit-0043"],
      [conflicts[2], "audit-0081", "audit-0082", "audit-0083"],
    ]);
    expect(groups[9]).toEqual(["audit-0360", "audit-0361", "audit-0362", "audit-0363"]);

    const compats = members("compat");
    expect(compats.slice(0, 3)).toEqual([
      [conflicts[0], "audit-0002"],
      [conflicts[1], "audit-0102"],
      [conflicts[2], "audit-0202"],
    ]);
    expect(compats[9]).toEqual(["audit-0901", "audit-0902"]);
  });

  it("시간대가 없는 --moon-times 시각은 받지 않는다", async () => {
    const dir = mkdtempSync(join(tmpdir(), "moon-times-"));
    try {
      const file = join(dir, "times.json");
      writeFileSync(file, JSON.stringify([{ utc: "2000-01-01T12:00:00" }]));
      const result = await dumpBase.main(["--out", join(dir, "o.json"), "--base-commit", "x", "--moon-times", file]);
      expect(result.exitCode).toBe(1);
      expect(result.lines.join()).toContain("시간대");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("나눌 수 있는 유형의 결과에서 시기 문장의 글이 카탈로그의 글과 같다", async () => {
    for (const locale of LOCALES) {
      const texts = new Map(support.timingSentenceCatalog(locale).map((s) => [s.code, s.text]));
      const seen = new Set<string>();
      for (const { input } of support.auditSample().slice(0, 200)) {
        const now = FIXED_READING_REFERENCE_TIME;
        const reading = await buildResultReading(input, locale, now, kstYear(now));
        if (!isDividedType(reading.typeKey)) continue;
        const sentences = [
          ...reading.personality.features,
          ...reading.personality.others,
          ...reading.sections.flatMap((s) => (s.kind === "sentences" ? s.sentences : [])),
          reading.timing,
        ];
        for (const { source, text } of sentences) {
          const code = support.sentenceCodeOf(source);
          if (!support.isTimingCode(code)) continue;
          seen.add(code);
          expect(text, code).toBe(texts.get(code));
        }
      }
      expect([...seen]).toEqual(expect.arrayContaining(["timing.early", "timing.late"]));
    }
  });

  it("덤프 명령을 두 번 돌리면 바이트가 같은 파일을 쓰고 종료 코드 0 이다", async () => {
    const dir = mkdtempSync(join(tmpdir(), "reading-base-"));
    try {
      const outs = [join(dir, "a", "base.json"), join(dir, "b", "base.json")] as const;
      for (const out of outs) {
        const result = await dumpBase.main(["--out", out, "--base-commit", "0".repeat(40)]);
        expect(result.exitCode, result.lines.join("\n")).toBe(0);
      }
      const [a, b] = outs.map((out) => readFileSync(out));
      expect(a!.equals(b!)).toBe(true);
      expect(JSON.parse(a!.toString("utf8"))).toEqual(JSON.parse(JSON.stringify(dump)));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("인자가 모자라거나 서로 맞지 않는 명령은 종료 코드 1 이다", async () => {
    expect((await dumpBase.main([])).exitCode).toBe(1);
    expect((await dumpBase.main(["--모름"])).exitCode).toBe(1);
    expect((await dumpReadings.main(["--sample", "audit"])).exitCode).toBe(1);
    expect((await dumpReadings.main(["--sample", "모름", "--out", "x.json"])).exitCode).toBe(1);
    expect((await regenerate.main(["--모름"])).exitCode).toBe(1);
    expect((await regenerate.main(["--check", "--out-dir", "x"])).exitCode).toBe(1);
  });

  it("결과가 내는 시기 코드가 모두 카탈로그에 있고 시기 문장이 한 건 이상이다", async () => {
    for (const locale of LOCALES) {
      const known = new Set(support.timingSentenceCatalog(locale).map((s) => s.code));
      for (const { input } of support.auditSample().slice(0, 40)) {
        const { codes } = await support.resultSentences(input, locale);
        const timing = codes.filter((code) => support.isTimingCode(code));
        expect(timing.length).toBeGreaterThan(0);
        for (const code of timing) expect(known, code).toContain(code);
      }
    }
  });

  it("카탈로그 코드는 겹치지 않는다", () => {
    for (const locale of LOCALES) {
      const codes = support.timingSentenceCatalog(locale).map((s) => s.code);
      expect(new Set(codes).size).toBe(codes.length);
    }
  });

  it("덤프의 공유 행을 심으면 같은 유형 키와 문장으로 열린다", async () => {
    const pick = (["personal", "group", "compat"] as const).map((kind) => dump.legacyShares.find((s) => s.kind === kind)!);
    await support.seedLegacyShares(pick);
    const byId = new Map(dump.samples.map((s) => [s.id, s]));
    for (const { kind, id, rows } of pick) {
      const opened = await support.openSharedResult(kind, id, "ko");
      const members = rows.filter((row) => row.table === "readings").map((row) => byId.get(String(row.id))!);
      expect(opened.typeKeys).toEqual(members.map((m) => m.typeKey));
      expect(opened.sentenceCodes).toEqual(members.flatMap((m) => m.sentenceCodes));
    }
  });
});
