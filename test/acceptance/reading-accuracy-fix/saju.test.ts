/** 지지 십신(TC-004·005). 기대값은 이 파일의 표와 fixture 에서만 읽는다. */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { Branch, Stem, TenGod } from "@crossfate/engines";

import type { ReadingBaseDump, ReferenceSet } from "@/test-support/reading-accuracy";

import { branchTenGodMismatches, loadGanzhi, loadReadingAccuracy, type BranchTenGodRow } from "./support/reference";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const BRANCH_ORDER: readonly Branch[] = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];

/** PRD N절 정기 표의 음양이다. */
const MAIN_STEM_POLARITY: Readonly<Record<Branch, "양" | "음">> = {
  자: "음", 축: "음", 인: "양", 묘: "음", 진: "양", 사: "양", 오: "음", 미: "음", 신: "양", 유: "음", 술: "양", 해: "양",
};

/** 테스트 계획 2.1 표다. 줄은 일간이고 칸은 `BRANCH_ORDER` 순서다. */
const TEN_GOD_TABLE: Readonly<Record<Stem, readonly TenGod[]>> = {
  갑: ["정인", "정재", "비견", "겁재", "편재", "식신", "상관", "정재", "편관", "정관", "편재", "편인"],
  을: ["편인", "편재", "겁재", "비견", "정재", "상관", "식신", "편재", "정관", "편관", "정재", "정인"],
  병: ["정관", "상관", "편인", "정인", "식신", "비견", "겁재", "상관", "편재", "정재", "식신", "편관"],
  정: ["편관", "식신", "정인", "편인", "상관", "겁재", "비견", "식신", "정재", "편재", "상관", "정관"],
  무: ["정재", "겁재", "편관", "정관", "비견", "편인", "정인", "겁재", "식신", "상관", "비견", "편재"],
  기: ["편재", "비견", "정관", "편관", "겁재", "정인", "편인", "비견", "상관", "식신", "겁재", "정재"],
  경: ["상관", "정인", "편재", "정재", "편인", "편관", "정관", "정인", "비견", "겁재", "편인", "식신"],
  신: ["식신", "편인", "정재", "편재", "정인", "정관", "편관", "편인", "겁재", "비견", "정인", "상관"],
  임: ["겁재", "정관", "식신", "상관", "편관", "편재", "정재", "정관", "편인", "정인", "편관", "비견"],
  계: ["비견", "편관", "상관", "식신", "정관", "정재", "편재", "편관", "정인", "편인", "정관", "겁재"],
};

const TABLE_ROWS: readonly BranchTenGodRow[] = (Object.entries(TEN_GOD_TABLE) as [Stem, readonly TenGod[]][]).flatMap(
  ([dayMaster, row]) => row.map((tenGod, index) => ({ dayMaster, branch: BRANCH_ORDER[index] as Branch, tenGod })),
);

/** 음양이 원래 맞던 여덟 지지다. 자·사·오·해는 뺀다. */
const UNCHANGED_BRANCHES: readonly Branch[] = ["축", "인", "묘", "진", "미", "신", "유", "술"];

const cellOf = ({ dayMaster, branch, tenGod }: BranchTenGodRow) => `${dayMaster}${branch} ${tenGod}`;

let restoreNetwork: () => void = () => undefined;
let baseDump: ReadingBaseDump;
let reference: ReferenceSet<BranchTenGodRow>;

beforeAll(async () => {
  const support = await loadReadingAccuracy();
  restoreNetwork = support.blockNetwork();
  baseDump = await support.loadBaseDump();
  reference = await support.loadReferenceSet<BranchTenGodRow>("saju-branch-ten-gods");
});

afterAll(() => restoreNetwork());

describe("지지 십신", () => {
  it("TC-reading-accuracy-fix-004 지지 열둘의 음양이 정기 표와 같고 120칸 십신이 기준값과 같다", async () => {
    expect(reference.source.trim(), "묶음 source").not.toBe("");
    expect(reference.extractedAt.trim(), "묶음 extractedAt").not.toBe("");
    expect(TABLE_ROWS, "시험 파일의 표 칸 수").toHaveLength(120);
    expect(reference.values.map(cellOf).sort(), "묶음이 시험 파일의 표와 같다").toEqual(TABLE_ROWS.map(cellOf).sort());

    const { branchPolarity } = await loadGanzhi();
    const polarity = Object.fromEntries(BRANCH_ORDER.map((branch) => [branch, branchPolarity(branch)]));
    expect.soft(polarity, "지지 열둘의 음양").toEqual(MAIN_STEM_POLARITY);
    expect.soft(await branchTenGodMismatches(TABLE_ROWS), "표와 다른 십신 칸").toEqual([]);
  });

  it("TC-reading-accuracy-fix-005 자·사·오·해를 뺀 여덟 지지가 든 칸은 바꾸기 전과 같다", async () => {
    const before = baseDump.branchTenGods.filter(({ branch }) => UNCHANGED_BRANCHES.includes(branch));
    expect(new Set(before.map(({ dayMaster, branch }) => `${dayMaster}${branch}`)).size, "덤프에서 고른 칸 수").toBe(80);
    expect(await branchTenGodMismatches(before), "바꾸기 전과 다른 칸").toEqual([]);
  });
});
