import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { AXES } from "@crossfate/axes";
import { describe, expect, it } from "vitest";

import {
  JUDGMENT_AUDIT,
  auditRowOf,
  auditSystemOf,
  dependentSystems,
  fixedSystems,
  inScopeSystems,
  oppositeSentences,
  targetSystems,
  type AuditArea,
  type AuditSentence,
  type AuditSource,
  type CodeRuleRef,
  type JudgmentAuditRow,
} from "../audit/judgment-audit";
import { copyBook } from "../copy";
import { pack } from "../packs";
import type { NarrateLocale } from "../timing";

const LOCALES: readonly NarrateLocale[] = ["ko", "en"];

// packages/narrate/src/__tests__ 에서 저장소 뿌리까지 네 칸 위다.
const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

const LITERATURE = {
  kind: "literature",
  title: { ko: "『합성 문헌』", en: "Synthetic Text" },
  locator: { ko: "1장", en: "Ch. 1" },
  edition: "합성 판본",
  gist: { ko: "합성 요지예요.", en: "A synthetic gist." },
} as const satisfies AuditSource;

// 소축 영역이 대조표 area 로 옮겨지는 짝이다. 영역 C·E 는 대조표 밖이다.
const AREA_OF_DOMAIN: Readonly<Record<string, AuditArea>> = {
  A: "personality",
  B: "wealth",
  D: "business",
};

function makeRow(over: Partial<JudgmentAuditRow> & { system: string }): JudgmentAuditRow {
  return {
    area: "personality",
    subAxis: null,
    name: "합성 행",
    nameEn: "Synthetic row",
    source: null,
    codeRule: null,
    sourceRef: "",
    sourceRule: "",
    codeRuleBefore: "",
    verdict: "unverifiable",
    inputsFrom: [],
    values: [],
    evidence: [],
    ...over,
  };
}

function makeSentence(
  slot: number,
  before: string,
  over: Partial<AuditSentence> = {},
): AuditSentence {
  return { locale: "ko", slot, before, opposite: false, after: before, ...over };
}

/** 표 형식 점검. 어긋난 곳마다 한 줄을 낸다. */
function auditFormErrors(audit: readonly JudgmentAuditRow[]): string[] {
  const errors: string[] = [];
  const systems = new Set(audit.map((row) => row.system));

  if (systems.size !== audit.length) {
    for (const system of systems) {
      if (audit.filter((row) => row.system === system).length > 1) {
        errors.push(`duplicate system: ${system}`);
      }
    }
  }

  const pillarRows = audit.filter((row) => row.area === "pillars");
  if (pillarRows.length !== 1 || pillarRows[0]?.system !== "pillars") {
    errors.push(`pillars rows: ${pillarRows.length}`);
  }

  for (const row of audit) {
    if (row.verdict === "mismatch" && (row.sourceRef === "" || row.sourceRule === "")) {
      errors.push(`mismatch without source: ${row.system}`);
    }
    for (const input of row.inputsFrom) {
      if (!systems.has(input)) errors.push(`unknown inputsFrom: ${row.system} -> ${input}`);
    }
    if (row.subAxis !== null) {
      if (row.system !== `axis:${row.subAxis}`) errors.push(`subAxis mismatch: ${row.system}`);
      const domain = AXES.find((axis) => axis.id === row.subAxis)?.domain ?? "";
      if (AREA_OF_DOMAIN[domain] !== row.area) errors.push(`area mismatch: ${row.system}`);
    }
    for (const value of row.values) {
      for (const s of value.sentences) {
        const id = `${row.system}/${value.value}/${s.locale}#${s.slot}`;
        if (s.opposite && s.after === s.before) errors.push(`opposite sentence unchanged: ${id}`);
        if (!s.opposite && s.after !== s.before) errors.push(`kept sentence changed: ${id}`);
      }
      const slotsOf = (locale: NarrateLocale) =>
        value.sentences
          .filter((s) => s.locale === locale)
          .map((s) => s.slot)
          .join(",");
      if (slotsOf("ko") !== slotsOf("en")) {
        errors.push(`locale slots differ: ${row.system}/${value.value}`);
      }
    }
  }
  return errors;
}

const isBlank = (text: string): boolean => text.trim() === "";

/** 출처·코드 규칙 칸 점검(ADR-0040 2.2). 어긋난 곳마다 한 줄을 낸다. */
function sourceFormErrors(audit: readonly JudgmentAuditRow[]): string[] {
  const errors: string[] = [];
  for (const row of audit) {
    if (isBlank(row.nameEn)) errors.push(`empty nameEn: ${row.system}`);

    if (row.area === "pillars") {
      if (row.source !== null || row.codeRule !== null) errors.push(`pillars with source: ${row.system}`);
      continue;
    }

    const { source, codeRule } = row;
    if (source === null) {
      errors.push(`no source: ${row.system}`);
    } else {
      if ((source.kind === "none") !== (row.verdict === "unverifiable")) {
        errors.push(`source kind vs verdict: ${row.system}`);
      }
      if (source.kind === "none") {
        if (isBlank(source.reason)) errors.push(`empty reason: ${row.system}`);
      } else {
        const fields: readonly (readonly [string, string])[] = [
          ["title.ko", source.title.ko],
          ["title.en", source.title.en],
          ["locator.ko", source.locator.ko],
          ["locator.en", source.locator.en],
          ["gist.ko", source.gist.ko],
          ["gist.en", source.gist.en],
          ["edition", source.edition],
        ];
        for (const [name, text] of fields) {
          if (isBlank(text)) errors.push(`empty ${name}: ${row.system}`);
        }
        if (!source.title.ko.includes("『") || !source.title.ko.includes("』")) {
          errors.push(`title.ko not quoted: ${row.system}`);
        }
      }
    }

    if (codeRule === null) errors.push(`no codeRule: ${row.system}`);
    else {
      if (codeRule.symbols.length === 0) errors.push(`empty codeRule symbols: ${row.system}`);
      if (codeRule.file !== SAJU_RULE_FILE) errors.push(`codeRule not saju: ${row.system}`);
      if (codeRule.symbols.some((symbol) => FOUR_SYSTEM_SYMBOLS.includes(symbol))) {
        errors.push(`codeRule reads four systems: ${row.system}`);
      }
    }
  }
  return errors;
}

/** 사주 규칙 파일(ADR-0063 2.2). 범위 안 행의 코드 규칙은 이 파일만 가리킨다. */
const SAJU_RULE_FILE = "packages/axes/src/rules/saju.ts";

/** 네 체계 점수를 모으는 심볼. 사주 판정 값의 코드 규칙에 들면 안 된다. */
const FOUR_SYSTEM_SYMBOLS: readonly string[] = ["scoresFor", "crossRead"];

/**
 * `ref.file` 에 없는 심볼 이름. 심볼은 최상위 선언(function·const) 이름이거나
 * `<최상위 const>.<속성>` 이다. 뒤의 것은 그 const 선언 뒤에 `  <속성>:` 줄이 있어야 한다.
 */
function missingSymbols(ref: CodeRuleRef): string[] {
  const text = readFileSync(`${REPO_ROOT}${ref.file}`, "utf8");
  const declared = (name: string) =>
    new RegExp(`^(?:export )?(?:async )?(?:function|const) ${name}\\b`, "m").exec(text);
  return ref.symbols.filter((symbol) => {
    const [head, prop] = symbol.split(".");
    if (head === undefined) return true;
    const found = declared(head);
    if (found === null) return true;
    if (prop === undefined) return false;
    return !new RegExp(`^  ${prop}:`, "m").test(text.slice(found.index));
  });
}

/** 문장 데이터에서 그 행·값이 매인 글을 slot 순으로 뽑는다. 문장 데이터를 대조표와 따로 읽는다. */
function expectedTexts(system: string, value: string, locale: NarrateLocale): readonly string[] | null {
  const [kind, id] = system.split(":");
  const side = value.endsWith("_negative") ? "negative" : "positive";

  if (kind === "axis" && id !== undefined) {
    const copy = (copyBook(locale) as unknown as Record<
      string,
      Record<"positive" | "negative", { points: string[] }>
    >)[id];
    return copy?.[side].points.slice(0, 2) ?? null;
  }
  if (kind === "domain" && id !== undefined) {
    const domains = pack(locale).domains;
    if (value.endsWith("_nuance")) {
      return [(domains.nuance as Record<string, string>)[id] ?? ""];
    }
    const copy = (
      domains.copy as unknown as Record<
        string,
        Record<"positive" | "negative", { headline: string; copy: string; points: string[] }>
      >
    )[id]?.[side];
    return copy ? [copy.headline, copy.copy, ...copy.points] : null;
  }
  return null;
}

/** 뜻이 반대가 아닌 문장이 문장 데이터와 글자 단위로 같은지 본다. 어긋난 곳마다 한 줄을 낸다. */
function transcriptionErrors(audit: readonly JudgmentAuditRow[]): string[] {
  const errors: string[] = [];
  for (const row of audit) {
    for (const value of row.values) {
      for (const locale of LOCALES) {
        const expected = expectedTexts(row.system, value.value, locale);
        if (expected === null) {
          errors.push(`no sentence data: ${row.system}/${value.value}/${locale}`);
          continue;
        }
        const actual = value.sentences
          .filter((s) => s.locale === locale)
          .sort((a, b) => a.slot - b.slot);
        if (actual.length !== expected.length) {
          errors.push(
            `sentence count: ${row.system}/${value.value}/${locale} ${actual.length} != ${expected.length}`,
          );
        }
        actual.forEach((s, i) => {
          if (s.slot !== i) errors.push(`slot order: ${row.system}/${value.value}/${locale}#${s.slot}`);
          if (!s.opposite && (s.before !== expected[i] || s.after !== expected[i])) {
            errors.push(`sentence text: ${row.system}/${value.value}/${locale}#${s.slot}`);
          }
        });
      }
    }
  }
  return errors;
}

describe("judgment audit rows are well formed", () => {
  it("합성 표에서 형식 점검이 어긋난 곳마다 오류 한 줄을 낸다", () => {
    const defective: JudgmentAuditRow[] = [
      makeRow({ system: "axis:A1", subAxis: "A1", verdict: "mismatch" }),
      makeRow({ system: "axis:A1", subAxis: "A1" }),
      makeRow({ system: "axis:A2", subAxis: "A3" }),
      makeRow({ system: "axis:B1", subAxis: "B1", area: "personality" }),
      makeRow({ system: "axis:A4", subAxis: "A4", inputsFrom: ["missing"] }),
      makeRow({
        system: "axis:A3",
        subAxis: "A3",
        values: [
          {
            value: "A3_positive",
            sourceMeaning: "",
            sentences: [
              makeSentence(0, "같은 글", { opposite: true }),
              makeSentence(1, "앞 글", { after: "뒤 글" }),
            ],
          },
        ],
      }),
    ];

    expect(auditFormErrors(defective).sort()).toEqual(
      [
        "area mismatch: axis:B1",
        "duplicate system: axis:A1",
        "kept sentence changed: axis:A3/A3_positive/ko#1",
        "locale slots differ: axis:A3/A3_positive",
        "mismatch without source: axis:A1",
        "opposite sentence unchanged: axis:A3/A3_positive/ko#0",
        "pillars rows: 0",
        "subAxis mismatch: axis:A2",
        "unknown inputsFrom: axis:A4 -> missing",
      ].sort(),
    );
  });

  it("실제 JUDGMENT_AUDIT 은 형식 오류가 없다", () => {
    expect(auditFormErrors(JUDGMENT_AUDIT)).toEqual([]);
  });

  it("합성 표에서 출처·코드 규칙 칸이 어긋난 곳마다 오류 한 줄을 낸다", () => {
    const codeRule: CodeRuleRef = { file: SAJU_RULE_FILE, symbols: ["x"] };
    const defective: JudgmentAuditRow[] = [
      makeRow({ system: "pillars", area: "pillars", source: { kind: "none", reason: "x" } }),
      makeRow({ system: "axis:A1", subAxis: "A1", nameEn: "" }),
      makeRow({
        system: "axis:A2",
        subAxis: "A2",
        source: { kind: "none", reason: " " },
        verdict: "match",
        codeRule,
      }),
      makeRow({
        system: "axis:A3",
        subAxis: "A3",
        source: {
          ...LITERATURE,
          title: { ko: "합성 문헌", en: "Synthetic Text" },
          gist: { ko: "요지", en: "" },
        },
        codeRule: { file: SAJU_RULE_FILE, symbols: [] },
      }),
      makeRow({
        system: "axis:A4",
        subAxis: "A4",
        source: LITERATURE,
        verdict: "match",
        codeRule: { file: "packages/axes/src/index.ts", symbols: ["scoresFor"] },
        values: [
          {
            value: "A4_positive",
            sourceMeaning: "",
            sentences: [makeSentence(0, "앞 글", { opposite: true, after: "뒤 글" })],
          },
        ],
      }),
    ];

    // 규칙이 맞아도 문장 뜻이 반대일 수 있어(ADR-0063 2.4) match 행의 반대 문장은 오류가 아니다.
    expect(sourceFormErrors(defective).sort()).toEqual(
      [
        "codeRule not saju: axis:A4",
        "codeRule reads four systems: axis:A4",
        "empty codeRule symbols: axis:A3",
        "empty gist.en: axis:A3",
        "empty nameEn: axis:A1",
        "empty reason: axis:A2",
        "no codeRule: axis:A1",
        "no source: axis:A1",
        "pillars with source: pillars",
        "source kind vs verdict: axis:A2",
        "source kind vs verdict: axis:A3",
        "title.ko not quoted: axis:A3",
      ].sort(),
    );
  });

  it("실제 JUDGMENT_AUDIT 은 범위 안 열다섯 행마다 출처와 코드 규칙이 있고 기둥 행은 둘 다 null 이다", () => {
    const inScope = JUDGMENT_AUDIT.filter((row) => row.area !== "pillars");
    const pillars = JUDGMENT_AUDIT.filter((row) => row.area === "pillars");

    expect(inScope).toHaveLength(15);
    expect(inScope.every((row) => row.source !== null && row.codeRule !== null)).toBe(true);
    expect(pillars.map((row) => [row.source, row.codeRule])).toEqual([[null, null]]);
    expect(sourceFormErrors(JUDGMENT_AUDIT)).toEqual([]);
  });

  it("범위 안 행의 코드 규칙 심볼은 사주 규칙 파일에 있다", () => {
    const refs = JUDGMENT_AUDIT.flatMap((row) => (row.codeRule === null ? [] : [row.codeRule]));

    expect(refs).toHaveLength(15);
    expect(refs.every((ref) => ref.file === SAJU_RULE_FILE)).toBe(true);
    expect(refs.flatMap(missingSymbols)).toEqual([]);
    expect(
      missingSymbols({
        file: SAJU_RULE_FILE,
        symbols: ["diff", "SAJU_RULES.B2", "SAJU_RULES.Z9", "noSuchRule"],
      }),
    ).toEqual(["SAJU_RULES.Z9", "noSuchRule"]);
  });

  it("소축 행은 자기 소축 규칙을, 영역 행은 그 영역 소축 규칙 전부를 가리킨다", () => {
    for (const row of JUDGMENT_AUDIT) {
      if (row.codeRule === null) continue;
      const ids = row.subAxis !== null ? [row.subAxis] : row.inputsFrom.map((s) => s.split(":")[1]);
      expect(row.codeRule.symbols, row.system).toEqual([...ids.map((id) => `SAJU_RULES.${id}`), "diff"]);
    }
  });
});

describe("대조표에서 끌어내는 함수", () => {
  const audit: JudgmentAuditRow[] = [
    makeRow({ system: "pillars", area: "pillars" }),
    makeRow({ system: "axis:A1", subAxis: "A1", verdict: "mismatch", inputsFrom: ["axis:A2"] }),
    makeRow({ system: "axis:A2", subAxis: "A2", verdict: "mismatch" }),
    makeRow({ system: "domain:A", inputsFrom: ["axis:A1", "axis:A3"] }),
    makeRow({ system: "axis:A3", subAxis: "A3" }),
  ];

  it("fixedSystems 는 mismatch 행의 system 만 낸다", () => {
    expect(fixedSystems(audit)).toEqual(["axis:A1", "axis:A2"]);
  });

  it("fixedSystems 는 규칙이 맞아도 반대 문장이 있는 문헌 행을 넣고 자체 해석 행은 넣지 않는다", () => {
    const flip = makeSentence(0, "반대 글", { opposite: true, after: "고친 글" });
    const withFlip = { value: "A3_positive", sourceMeaning: "", sentences: [flip] };
    const rows = [
      makeRow({ system: "axis:A3", subAxis: "A3", source: LITERATURE, verdict: "match", values: [withFlip] }),
      makeRow({ system: "axis:A4", subAxis: "A4", source: LITERATURE, verdict: "match" }),
      makeRow({ system: "axis:A1", subAxis: "A1", source: { kind: "none", reason: "x" }, values: [withFlip] }),
    ];

    expect(fixedSystems(rows)).toEqual(["axis:A3"]);
  });

  it("dependentSystems 는 고친 판정을 입력으로 읽는 행만 내고 고친 판정 자신은 뺀다", () => {
    expect(dependentSystems(audit)).toEqual(["domain:A"]);
  });

  describe("범위와 대상 목록", () => {
    const pillarsWithSource = makeRow({ system: "pillars", area: "pillars", source: LITERATURE });
    const a1 = makeRow({ system: "axis:A1", subAxis: "A1", source: LITERATURE, verdict: "match" });
    const a2 = makeRow({ system: "axis:A2", subAxis: "A2", source: { kind: "none", reason: "찾지 못했다" } });
    const b = makeRow({ system: "domain:B", area: "wealth", source: LITERATURE, verdict: "mismatch" });
    const scoped = [pillarsWithSource, a1, a2, b];

    it("inScopeSystems 는 기둥 행을 뺀 성격·재물·사업 행의 system 을 낸다", () => {
      expect(inScopeSystems(scoped)).toEqual(["axis:A1", "axis:A2", "domain:B"]);
    });

    it("targetSystems 는 범위 안 행 가운데 출처가 문헌인 행만 낸다", () => {
      expect(targetSystems(scoped)).toEqual(["axis:A1", "domain:B"]);
    });

    it("auditRowOf 는 system 열쇠의 행을 내고 없는 열쇠면 null 을 낸다", () => {
      expect(auditRowOf("axis:A2", scoped)).toBe(a2);
      expect(auditRowOf("axis:C1", scoped)).toBeNull();
    });
  });

  it("oppositeSentences 는 뜻이 반대인 문장만 행과 값을 붙여 낸다", () => {
    const keep = makeSentence(0, "그대로");
    const flip = makeSentence(1, "반대 글", { opposite: true, after: "고친 글" });
    const withValues = [
      makeRow({
        system: "axis:A1",
        subAxis: "A1",
        values: [{ value: "A1_positive", sourceMeaning: "", sentences: [keep, flip] }],
      }),
    ];

    expect(oppositeSentences(withValues)).toEqual([
      { system: "axis:A1", value: "A1_positive", sentence: flip },
    ]);
  });

  it("auditSystemOf 는 verdict 의 첫 밑줄 앞을 판정 id 로 붙인다", () => {
    expect(auditSystemOf({ system: "axis", verdict: "A1_positive" })).toBe("axis:A1");
    expect(auditSystemOf({ system: "domain", verdict: "D_nuance" })).toBe("domain:D");
    expect(auditSystemOf({ system: "axis_e2", verdict: "early" })).toBe("axis_e2:early");
  });
});

describe("대조표 문장 옮김", () => {
  it("한 글자 다른 합성 행을 문장 점검이 잡아낸다", () => {
    const real = copyBook("ko").A1.positive.points;
    const typo = makeRow({
      system: "axis:A1",
      subAxis: "A1",
      values: [
        {
          value: "A1_positive",
          sourceMeaning: "",
          sentences: [makeSentence(0, `${real[0]}.`), makeSentence(1, real[1] ?? "")],
        },
      ],
    });

    expect(transcriptionErrors([typo])).toContain("sentence text: axis:A1/A1_positive/ko#0");
  });

  it("뜻이 반대가 아닌 모든 문장이 문장 데이터와 같다", () => {
    expect(transcriptionErrors(JUDGMENT_AUDIT)).toEqual([]);
  });
});

describe("대조표 행 구성", () => {
  it("성격 설명 행은 소축 A1~A4 와 영역 A 다섯 개이고 모두 근거 보기에 출처가 없어 unverifiable 이다", () => {
    const rows = JUDGMENT_AUDIT.filter((row) => row.area === "personality");

    expect(rows.map((row) => row.system)).toEqual([
      "axis:A1",
      "axis:A2",
      "axis:A3",
      "axis:A4",
      "domain:A",
    ]);
    expect(rows.every((row) => row.verdict === "unverifiable")).toBe(true);
  });

  it("재물 행은 소축 B1~B4 와 영역 B 다섯 개이고 B2 만 문헌과 어긋나 mismatch 다", () => {
    const rows = JUDGMENT_AUDIT.filter((row) => row.area === "wealth");

    expect(rows.map((row) => [row.system, row.verdict])).toEqual([
      ["axis:B1", "unverifiable"],
      ["axis:B2", "mismatch"],
      ["axis:B3", "unverifiable"],
      ["axis:B4", "unverifiable"],
      ["domain:B", "unverifiable"],
    ]);
  });

  it("B2 행은 『연해자평』 두 대목을 출처로 두고 값마다 출처 뜻과 근거 보기 고친 글이 있다", () => {
    const b2 = auditRowOf("axis:B2");

    expect(b2?.source?.kind).toBe("literature");
    expect(b2?.sourceRule).toContain("偏財主人慷慨");
    expect(b2?.sourceRule).toContain("印綬畏財");
    expect(b2?.values.map((value) => [value.value, value.sourceMeaning !== ""])).toEqual([
      ["B2_positive", true],
      ["B2_negative", true],
    ]);
    expect(b2?.evidence.map((e) => e.locale)).toEqual(["ko", "en"]);
    expect(b2?.evidence.every((e) => e.before !== e.after)).toBe(true);
    expect(oppositeSentences([b2!])).toEqual([]);
  });

  it("고칠 판정은 B2 하나이고 그 값을 읽는 행은 영역 B 다", () => {
    expect(targetSystems()).toEqual(["axis:B2"]);
    expect(fixedSystems()).toEqual(["axis:B2"]);
    expect(dependentSystems()).toEqual(["domain:B"]);
  });

  it("사업 행은 소축 D1~D4 와 영역 D 다섯 개이고 모두 unverifiable 이다", () => {
    const rows = JUDGMENT_AUDIT.filter((row) => row.area === "business");

    expect(rows.map((row) => row.system)).toEqual([
      "axis:D1",
      "axis:D2",
      "axis:D3",
      "axis:D4",
      "domain:D",
    ]);
    expect(rows.every((row) => row.verdict === "unverifiable")).toBe(true);
  });

  it("표는 기둥 1행과 성격·재물·사업 각 5행의 열여섯 행이고 B2 말고는 unverifiable 이다", () => {
    const count = (area: JudgmentAuditRow["area"]) =>
      JUDGMENT_AUDIT.filter((row) => row.area === area).length;

    expect(JUDGMENT_AUDIT).toHaveLength(16);
    expect([count("pillars"), count("personality"), count("wealth"), count("business")]).toEqual([
      1, 5, 5, 5,
    ]);
    expect(JUDGMENT_AUDIT.filter((row) => row.verdict === "unverifiable")).toHaveLength(15);
    expect(JUDGMENT_AUDIT.filter((row) => row.verdict === "match")).toHaveLength(0);
  });
});
