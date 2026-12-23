// @vitest-environment node
import { describe, expect, it } from "vitest";

import { computeSajuBirth } from "../../saju";
import { BRANCHES, STEMS, type Branch, type Stem } from "../../saju/ganzhi";
import type { BirthInput } from "../../types";
import { computeManseTable, stemTenGod } from "../table";

function tableOf(input: BirthInput) {
  const table = computeManseTable(input);
  if (!table.ok) throw new Error(`만세력 표가 나오지 않았다: ${table.error}`);
  return table;
}

describe("만세력 표", () => {
  // 1900-01-01 은 엔진이 일주를 세는 기준일(갑술일)이다. 술의 본기는 무라서 갑에게 편재다.
  it("일주 지지의 십신을 본기 천간으로 낸다", () => {
    const { dayMaster, day } = tableOf({ date: "1900-01-01", time: "12:00" });
    expect(dayMaster).toBe("갑");
    expect(day).toEqual({
      pillar: { stem: "갑", branch: "술" },
      stemTenGod: "day_master",
      branchTenGod: "편재",
      hiddenStems: [
        { stem: "신", tenGod: "정관" },
        { stem: "정", tenGod: "상관" },
        { stem: "무", tenGod: "편재" },
      ],
    });
  });

  // 이어진 열흘과 열두 시진이면 일간 열과 시지 열둘이 모두 짝지어진다.
  it("일간 열과 지지 열둘의 120칸에서 지지 십신이 개인 결과와 같고 정기 천간의 십신이다", () => {
    const mainStems: Record<Branch, Stem> = {
      자: "계", 축: "기", 인: "갑", 묘: "을", 진: "무", 사: "병",
      오: "정", 미: "기", 신: "경", 유: "신", 술: "무", 해: "임",
    };
    const seen = new Set<string>();
    for (let day = 10; day < 20; day += 1) {
      for (let hour = 0; hour < 24; hour += 2) {
        const input = { date: `1990-05-${day}`, time: `${String(hour).padStart(2, "0")}:30`, tzOffsetMinutes: 540 };
        const table = tableOf(input);
        const columns = [table.year, table.month, table.day, table.hour!];
        const { stages } = computeSajuBirth(input).raw;
        expect(columns.map((column) => column.branchTenGod)).toEqual(stages.map((stage) => stage.tenGod));
        for (const { pillar, branchTenGod } of columns) {
          const cell = `${table.dayMaster}${pillar.branch}`;
          expect(branchTenGod, cell).toBe(stemTenGod(table.dayMaster, mainStems[pillar.branch]));
          seen.add(cell);
        }
      }
    }
    expect(seen.size).toBe(120);
  });

  // 결과 화면의 대운은 여덟 줄이다. 만세력이 다른 대운을 보여 주면 같은 사람에게 두 답이 나간다.
  it.each([
    ["순행", { date: "1990-05-15", time: "14:30", gender: "male" }, "forward"],
    ["역행", { date: "1990-05-15", time: "14:30", gender: "female" }, "backward"],
    ["서머타임", { date: "1987-07-10", time: "00:30", gender: "male", tzOffsetMinutes: 600, dstMinutes: 60 }, "backward"],
  ] as const)("%s 대운은 열 줄이고 앞 여덟 줄이 기존 사주 결과와 같다", (_, input, direction) => {
    const { daewoon } = tableOf(input);
    const luck = computeSajuBirth(input).raw.luck;
    expect(daewoon?.direction).toBe(direction);
    expect(daewoon?.rows).toHaveLength(10);
    expect(luck).toHaveLength(8);
    expect(daewoon?.rows.slice(0, 8)).toEqual(
      luck?.map((period, index) => ({ index, startAge: period.fromAge, pillar: period.pillar })),
    );
  });

  // 아홉째·열째 줄은 기존 결과에 없어 견줄 값이 없다. 앞줄에서 이어지는지로 본다.
  it.each([
    ["male", 1],
    ["female", -1],
  ] as const)("%s 대운은 열째 줄까지 열 살마다 간지가 %i 칸씩 간다", (gender, step) => {
    const rows = tableOf({ date: "1990-05-15", time: "14:30", gender }).daewoon?.rows ?? [];
    expect(rows).toHaveLength(10);
    const first = rows[0]!;
    expect(rows).toEqual(
      rows.map((_, index) => ({
        index,
        startAge: first.startAge + index * 10,
        pillar: {
          stem: STEMS[(STEMS.indexOf(first.pillar.stem) + step * index + 60) % 10],
          branch: BRANCHES[(BRANCHES.indexOf(first.pillar.branch) + step * index + 60) % 12],
        },
      })),
    );
  });

  it("출생 시각과 성별이 없으면 시주와 대운을 비우고 까닭을 단다", () => {
    const table = tableOf({ date: "1990-05-15" });
    expect(table.hour).toBeNull();
    expect(table.daewoon).toBeNull();
    expect(table.daewoonMissingReason).toBe("no_gender");
  });

  it.each([
    ["1990-5-15", "invalid_date"],
    ["2023-02-29", "invalid_date"],
    ["1990-05-00", "invalid_date"],
    ["", "invalid_date"],
    ["1899-12-31", "out_of_range"],
    ["2101-01-01", "out_of_range"],
  ])("출생일 %j 는 %s 를 낸다", (date, error) => {
    expect(computeManseTable({ date })).toEqual({ ok: false, error });
  });
});
