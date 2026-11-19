// @vitest-environment node
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { TYPE_KEYS, computeAxes, type TypeKey } from "@crossfate/axes";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { isDividedType } from "../../../../packages/axes/src/subtypes";
import type { TypePageFixes } from "../../../../packages/narrate/src/subtypes/type-page-fixes";
import { isTypeSentenceSource } from "../../server/result-view/subtypes";
import {
  PINNED_NODE_VERSION,
  acceptanceTestSha256,
  buildSubtypeRegression,
  changedAcceptanceTests,
  diffUndivided,
  diffUnchangedReactions,
  type RegressionRenderer,
  type SubtypeRegressionBase,
} from "../subtype-regression";
import { subtypeKindFixtures, type SubtypeKindFixture } from "../subtype-sample";

// 기준 값을 만들려고 픽스처 결과 읽기를 만든다. 병렬 부하에서 기본 한도를 넘길 수 있어 시험과 훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

type Mutable<T> = { -readonly [K in keyof T]: Mutable<T[K]> };

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const ZERO_HASH = "0".repeat(64);
const NO_FIXES: TypePageFixes = { ko: {}, en: {} };

// 그리는 쪽은 고정 값을 낸다. 기준 값의 나머지(문장·반응 항목·유형 페이지 문장)는 실제 코드가 만든다.
const renderer: RegressionRenderer = {
  personalShareImageSha256: () => Promise.resolve(ZERO_HASH),
  compat: () => Promise.resolve({ bodyText: "궁합 본문", shareImageSha256: ZERO_HASH }),
  typePageText: (typeKey, locale) => Promise.resolve(locale === "ko" ? `${typeKey} 본문` : null),
};

let base: SubtypeRegressionBase;
let fixtures: readonly SubtypeKindFixture[];

beforeAll(async () => {
  base = await buildSubtypeRegression(renderer, "test-sha");
  fixtures = await subtypeKindFixtures();
});

const clone = () => structuredClone(base) as Mutable<SubtypeRegressionBase>;

/** 기준 값 사본에서 `id` 개인 칸(ko)의 한 칸 글을 바꾼다. */
function withChanged(id: string, field: "subtypeSections" | "reactionItems"): SubtypeRegressionBase {
  const copy = clone();
  const entry = copy.personal[id]!.ko!;
  const target = field === "subtypeSections" ? entry.subtypeSections.personality[0]! : entry.reactionItems[0]!;
  target.text = `${target.text} 바뀜`;
  return copy;
}

function fixtureOf(predicate: (fixture: SubtypeKindFixture) => boolean): SubtypeKindFixture {
  const found = fixtures.find(predicate);
  if (found === undefined) throw new Error("조건에 맞는 갈래 픽스처가 없다");
  return found;
}

const undivided = () => fixtureOf((fixture) => !isDividedType(computeAxes(fixture.input).typeKey));
const ofKind = (kind: SubtypeKindFixture["kind"]) => () => fixtureOf((fixture) => fixture.kind === kind);

/** 나눌 수 없는 대유형 픽스처 하나와 그 유형 키다. */
function undividedFixture(): { id: string; typeKey: TypeKey } {
  const fixture = undivided();
  return { id: fixture.id, typeKey: computeAxes(fixture.input).typeKey };
}

/** 그 위치에 새 글이 있는 기록이다(ko). */
function fixesAt(typeKey: TypeKey, section: "personality" | "wealth", index: number, text: string): TypePageFixes {
  return { ko: { [typeKey]: { [section]: { [index]: text } } }, en: {} };
}

describe("diffUndivided", () => {
  it("기준 값을 그대로 견주면 빈 목록이다", () => {
    expect(diffUndivided(base, structuredClone(base))).toEqual([]);
  });

  it("나눌 수 없는 대유형 픽스처의 성격 문장 한 칸을 바꾼 사본에서 그 칸의 경로를 낸다", () => {
    const { id } = undivided();

    expect(diffUndivided(base, withChanged(id, "subtypeSections"))).toEqual([`personal.${id}.ko.subtypeSections`]);
  });

  describe("유형 단위 성격 문장 하나가 새 글로 바뀔 때", () => {
    /** 그 문장의 위치에 새 글이 있는 기록과, 그 문장 글만 `text` 로 바꾼 `after` 다. */
    function setup(text: string) {
      const { id, typeKey } = undividedFixture();
      const sentences = base.personal[id]!.ko!.subtypeSections.personality;
      const index = sentences.findIndex((item) => isTypeSentenceSource(item.source, "personality"));
      if (index === -1) throw new Error("나눌 수 없는 대유형 픽스처에 유형 단위 성격 문장이 없다");
      const after = clone();
      after.personal[id]!.ko!.subtypeSections.personality[index]!.text = text;
      return { id, after, fixes: fixesAt(typeKey, "personality", sentences[index]!.source.slot, "새로 쓴 성격 문장") };
    }

    it("글이 그 위치의 새 글과 같으면 빈 목록이다", () => {
      const { after, fixes } = setup("새로 쓴 성격 문장");

      expect(diffUndivided(base, after, fixes)).toEqual([]);
    });

    it("글이 그 위치의 새 글과 다르면 그 칸의 경로를 낸다", () => {
      const { id, after, fixes } = setup("기록에 없는 글");

      expect(diffUndivided(base, after, fixes)).toEqual([`personal.${id}.ko.subtypeSections`]);
    });

    it("새 문장 기록이 비어 있으면 같은 변경에서 그 칸의 경로를 낸다", () => {
      const { id, after } = setup("새로 쓴 성격 문장");

      expect(diffUndivided(base, after, NO_FIXES)).toEqual([`personal.${id}.ko.subtypeSections`]);
    });
  });

  it("나눌 수 없는 대유형 픽스처의 반응 항목 한 칸을 바꾼 사본은 보지 않아 빈 목록이다", () => {
    const { id } = undivided();

    expect(diffUndivided(base, withChanged(id, "reactionItems"))).toEqual([]);
  });

  it("나눌 수 있는 대유형 픽스처의 성격 문장을 바꾼 사본은 보지 않아 빈 목록이다", () => {
    const { id } = ofKind("subtype-trait")();

    expect(diffUndivided(base, withChanged(id, "subtypeSections"))).toEqual([]);
  });
});

describe("diffUnchangedReactions", () => {
  it("나눌 수 없는 대유형 픽스처의 항목 순서를 바꾼 사본에서 그 칸의 경로를 낸다", () => {
    const { id } = undivided();
    const copy = clone();
    copy.personal[id]!.ko!.reactionItems.reverse();

    expect(diffUnchangedReactions(base, copy, fixtures)).toEqual([`personal.${id}.ko.reactionItems`]);
  });

  it("나눌 수 없는 대유형 픽스처의 항목 하나를 지운 사본에서 그 칸의 경로를 낸다", () => {
    const { id } = undivided();
    const copy = clone();
    copy.personal[id]!.ko!.reactionItems.pop();

    expect(diffUnchangedReactions(base, copy, fixtures)).toEqual([`personal.${id}.ko.reactionItems`]);
  });

  describe("첫 항목이 유형 단위 성격 문장(영역 A 문장 3번째 자리)일 때", () => {
    // 표본의 나눌 수 없는 대유형 픽스처에는 그 항목이 없을 수 있어 첫 항목의 키를 손으로 바꿔 둔다.
    const KEY = "domain:A_positive:3";

    /** 첫 항목의 키를 `KEY` 로 두고 `text` 로 글을 바꾼 `after` 와 그 위치에 새 글 `새로 쓴 성격 문장` 이 있는 기록이다. */
    function setup(text: string) {
      const { id, typeKey } = undividedFixture();
      const before = clone();
      before.personal[id]!.ko!.reactionItems[0]!.itemKey = KEY;
      const after = structuredClone(before) as Mutable<SubtypeRegressionBase>;
      after.personal[id]!.ko!.reactionItems[0]!.text = text;
      return { id, before, after, fixes: fixesAt(typeKey, "personality", 3, "새로 쓴 성격 문장") };
    }

    it("글이 그 위치의 새 글로 바뀌면 빈 목록이다", () => {
      const { before, after, fixes } = setup("새로 쓴 성격 문장");

      expect(diffUnchangedReactions(before, after, fixtures, fixes)).toEqual([]);
    });

    it("글이 그 위치의 새 글과 다르면 그 칸의 경로를 낸다", () => {
      const { id, before, after, fixes } = setup("기록에 없는 글");

      expect(diffUnchangedReactions(before, after, fixtures, fixes)).toEqual([`personal.${id}.ko.reactionItems`]);
    });
  });

  it("나눌 수 없는 대유형 픽스처의 시기 항목 글을 바꾼 사본에서 그 칸의 경로를 낸다", () => {
    const { id } = undivided();
    const copy = clone();
    const items = copy.personal[id]!.ko!.reactionItems;
    items[items.length - 1]!.text = "바꾼 시기 글";

    expect(diffUnchangedReactions(base, copy, fixtures)).toEqual([`personal.${id}.ko.reactionItems`]);
  });

  it("나눌 수 있는 대유형 픽스처는 axis-only 든 subtype-trait 든 반응 항목을 바꿔도 보지 않아 빈 목록이다", () => {
    for (const kind of ["axis-only", "subtype-trait"] as const) {
      const { id } = ofKind(kind)();

      expect(diffUnchangedReactions(base, withChanged(id, "reactionItems"), fixtures), kind).toEqual([]);
    }
  });
});

describe("changedAcceptanceTests", () => {
  const original = { "test/acceptance/a.test.ts": "1", "test/acceptance/b.test.ts": "2" };

  it.each([
    ["해시가 바뀐 경로", { ...original, "test/acceptance/b.test.ts": "9" }, ["test/acceptance/b.test.ts"]],
    ["지워진 경로", { "test/acceptance/a.test.ts": "1" }, ["test/acceptance/b.test.ts"]],
    ["새로 생긴 경로", { ...original, "test/acceptance/c.test.ts": "3" }, ["test/acceptance/c.test.ts"]],
  ])("%s 하나만 낸다", (_name, current, expected) => {
    expect(changedAcceptanceTests(original, current)).toEqual(expected);
  });

  it("같으면 빈 목록이고 여럿이면 경로 순서로 낸다", () => {
    expect(changedAcceptanceTests(original, { ...original })).toEqual([]);
    expect(changedAcceptanceTests({ z: "1", a: "1" }, { z: "2", a: "2" })).toEqual(["a", "z"]);
  });
});

describe("인수 시험 해시 범위", () => {
  const sha = (text: string) => createHash("sha256").update(text).digest("hex");
  const root = mkdtempSync(join(tmpdir(), "subtype-regression-"));
  afterAll(() => rmSync(root, { recursive: true, force: true }));

  it("두 인수 시험 뿌리의 시험 파일만 원본 바이트 해시로 담고 이 에픽 경로와 시험이 아닌 파일은 뺀다", () => {
    const files: Record<string, string> = {
      "test/acceptance/epic-a/one.test.ts": "하나",
      "test/acceptance/epic-a/two.test.tsx": "둘",
      "test/acceptance/epic-a/support/helper.ts": "도움",
      "integration_test/acceptance/epic-b/three.test.ts": "셋",
      "integration_test/acceptance/epic-20261116-i2/four.test.ts": "이 에픽",
      "integration_test/acceptance/epic-20261116/five.test.ts": "앞 에픽",
    };
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(join(root, path, ".."), { recursive: true });
      writeFileSync(join(root, path), text);
    }

    expect(acceptanceTestSha256(root)).toEqual({
      "integration_test/acceptance/epic-20261116/five.test.ts": sha("앞 에픽"),
      "integration_test/acceptance/epic-b/three.test.ts": sha("셋"),
      "test/acceptance/epic-a/one.test.ts": sha("하나"),
      "test/acceptance/epic-a/two.test.tsx": sha("둘"),
    });
  });
});

describe("기준 값에 새로 들어간 칸", () => {
  it("저장소 인수 시험을 경로 순서로 담고 이 에픽 경로는 없으며 해시가 실제 파일 바이트와 같다", () => {
    const paths = Object.keys(base.acceptanceTestSha256);
    const [first] = paths;

    expect(paths.length).toBeGreaterThan(0);
    expect(paths).toEqual([...paths].sort());
    expect(paths.filter((path) => path.includes("epic-20261116-i2"))).toEqual([]);
    expect(base.acceptanceTestSha256[first!]).toBe(createHash("sha256").update(readFileSync(join(REPO_ROOT, first!))).digest("hex"));
  });

  it("실행한 Node 판과 환경, 유형 32개 × 로캘 둘의 유형 페이지 문장 목록이 들어간다", () => {
    expect(base.nodeVersion).toBe(process.versions.node);
    expect(base.platform).toBe(process.platform);
    expect(base.arch).toBe(process.arch);
    for (const locale of ["ko", "en"] as const) {
      expect(Object.keys(base.typePageSentences[locale])).toEqual([...TYPE_KEYS]);
      for (const typeKey of TYPE_KEYS) {
        expect(base.typePageSentences[locale][typeKey].personality, `${locale} ${typeKey}`).toHaveLength(7);
        expect(base.typePageSentences[locale][typeKey].wealth, `${locale} ${typeKey}`).toHaveLength(7);
      }
    }
  });

  it("반응 항목마다 세부형 문장 항목은 세부형 코드를 그 밖은 null 을 variant 로 담는다", () => {
    const items = Object.values(base.personal).flatMap((byLocale) => Object.values(byLocale).flatMap((entry) => entry.reactionItems));
    const subtypeItems = items.filter((item) => item.itemKey.startsWith("subtype32:"));

    expect(subtypeItems.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item.variant, item.itemKey).toBe(item.itemKey.startsWith("subtype32:") ? item.itemKey.split(":")[1] : null);
    }
  });
});

describe("고정 Node 판", () => {
  it("저장소 .nvmrc 의 판에서 앞 v 와 줄바꿈을 지운 값이다", () => {
    const raw = readFileSync(join(REPO_ROOT, ".nvmrc"), "utf8");

    expect(PINNED_NODE_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(raw.replace(/^v/, "").trim()).toBe(PINNED_NODE_VERSION);
  });
});
