// @vitest-environment node
/**
 * 기준 표본이 인수 시험의 전제에 맞는지 엔진만 불러 본다.
 * 화면이 없어도 통과해야 한다. 실패하면 화면이 아니라 표본을 바꾼다.
 */
import { expect, it } from "vitest";

import { computeManseTable, pickTaekil } from "../../../packages/engines/src/date-tools";
import type { BirthInput } from "../../../packages/engines/src/index";
import { BIRTH_PLACE_VALUES } from "../../../apps/web/test-support/manse-daily-taekil-i2";
import { B1, BIRTHS, branchTenGodByHand, type BirthSample } from "./fixtures/births";
import { COLUMNS, MONTHS, PURPOSES, type Purpose } from "./support/results";
import { BASE_TODAY } from "./support/screen";

const THIS_MONTH = BASE_TODAY.slice(0, 7);

/** 화면의 변환을 부르지 않고 표본을 엔진 입력으로 적는다. 표본의 날짜에는 서머타임이 없다. */
function inputOf(birth: BirthSample): BirthInput {
  const input: BirthInput = {
    date: `${birth.year}-${birth.month.padStart(2, "0")}-${birth.day.padStart(2, "0")}`,
    tzOffsetMinutes: 540,
    dstMinutes: 0,
  };
  if (birth.time !== "") input.time = `${birth.time.slice(0, 2)}:${birth.time.slice(2)}`;
  if (birth.gender !== "") input.gender = birth.gender;
  if (birth.place !== "") {
    const value = birth.place === "서울" ? BIRTH_PLACE_VALUES.seoul : BIRTH_PLACE_VALUES.busan;
    const [, , , lat, lon] = value.split("|");
    input.lat = Number(lat);
    input.lon = Number(lon);
  }
  return input;
}

function picksOf(birth: BirthSample, purpose: Purpose, month: string, from?: string): string[] {
  const result = pickTaekil(inputOf(birth), purpose, month, from === undefined ? undefined : { from });
  if (!result.ok) throw new Error(`${birth.name} ${purpose} ${month}: ${result.error}`);
  return result.picks.map((pick) => pick.date);
}

it("env: 표본 여섯의 지지에 자·사·오·해가 모두 있고 지지 십신이 손으로 적은 표와 같다", () => {
  const branches = new Set<string>();
  for (const birth of BIRTHS) {
    const table = computeManseTable(inputOf(birth));
    if (!table.ok) throw new Error(`${birth.name}: ${table.error}`);
    expect(table.hour === null, `${birth.name}: 시주`).toBe(birth.time === "");
    for (const name of COLUMNS) {
      const column = table[name];
      if (column === null) continue;
      branches.add(column.pillar.branch);
      expect(column.branchTenGod, `${birth.name} ${name}`).toBe(branchTenGodByHand(table.dayMaster, column.pillar.branch));
    }
  }
  expect([...branches]).toEqual(expect.arrayContaining(["자", "사", "오", "해"]));
});

it("env: 표본에 고른 날이 없는 달과 있는 달을 함께 가진 짝이 있고 이번 달의 지난 날이 실제로 빠진다", () => {
  const pairs = BIRTHS.flatMap((birth) => PURPOSES.map((purpose) => ({ birth, purpose })));
  const withEmptyMonth = pairs.filter(({ birth, purpose }) => {
    const counts = MONTHS.map((month) => picksOf(birth, purpose, month, month === THIS_MONTH ? BASE_TODAY : `${month}-01`).length);
    return counts.includes(0) && counts.some((count) => count > 0);
  });
  expect(withEmptyMonth.length, "고른 날이 없는 달이 있는 짝").toBeGreaterThan(0);

  const narrowed = pairs.filter(({ birth, purpose }) => picksOf(birth, purpose, THIS_MONTH).some((date) => date < BASE_TODAY));
  expect(narrowed.length, "시작 날을 주지 않으면 지난 날이 나오는 짝").toBeGreaterThan(0);
  for (const { birth, purpose } of narrowed) {
    const kept = picksOf(birth, purpose, THIS_MONTH).filter((date) => date >= BASE_TODAY);
    expect(picksOf(birth, purpose, THIS_MONTH, BASE_TODAY), `${birth.name} ${purpose}`).toEqual(expect.arrayContaining(kept));
  }
  expect(picksOf(B1, "move", THIS_MONTH, BASE_TODAY).length, "B1·이사의 이번 달").toBeGreaterThan(0);
});
