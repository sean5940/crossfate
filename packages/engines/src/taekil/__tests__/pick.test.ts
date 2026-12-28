// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { TAEKIL_REASON_TEMPLATES } from "../../manse-texts";
import { computeManseTable } from "../../manse/table";
import { STEMS } from "../../saju/ganzhi";
import { isFavoredStem, pickTaekil, TAEKIL_MAX_PICKS, taekilMonthOptions, type TaekilPurpose } from "../pick";

// 한 해 음력을 처음 계산할 때 시간이 걸린다.
vi.setConfig({ testTimeout: 60_000 });

/** 갑술일에 태어난 입력. */
const GAP_DAY = { date: "1900-01-01" };
const PURPOSES: TaekilPurpose[] = ["move", "marriage", "opening", "contract"];
const MONTHS = Array.from({ length: 12 }, (_, i) => `2027-${String(i + 1).padStart(2, "0")}`);
/** 이어진 열흘이라 태어난 날 천간 열 가지가 하나씩 나온다. */
const TEN_DAY_MASTERS = Array.from({ length: 10 }, (_, i) => ({ date: `1990-05-${10 + i}` }));

function monthOf(input: { date: string }, purpose: TaekilPurpose, month: string) {
  const result = pickTaekil(input, purpose, month);
  if (!result.ok) throw new Error(`택일 결과가 나오지 않았다: ${result.error}`);
  return result;
}

describe("택일", () => {
  // 2027년 2월의 손 없는 날은 5·6·15·16·25·26일이다. 갑에게 을의 날(5·15·25일)은 겁재, 병의 날(6·16·26일)은 식신이다.
  it.each([
    ["move", ["2027-02-06", "2027-02-16", "2027-02-26"]],
    ["marriage", ["2027-02-01", "2027-02-03", "2027-02-09", "2027-02-11", "2027-02-13"]],
    ["opening", ["2027-02-06", "2027-02-16", "2027-02-26", "2027-02-08", "2027-02-09"]],
  ] as const)("%s 는 손 없는 날을 먼저, 그다음 이른 날을 다섯까지 고른다", (purpose, dates) => {
    expect(monthOf(GAP_DAY, purpose, "2027-02").picks.map((pick) => pick.date)).toEqual(dates);
  });

  it("열 일간과 열 천간의 이사 짝이 손으로 푼 표와 같다", () => {
    const favored = Object.fromEntries(STEMS.map((mine) => [mine, STEMS.filter((day) => isFavoredStem("move", mine, day)).join("")]));
    // 식신은 내가 낳는 같은 음양, 정재는 내가 이기는 다른 음양, 편인과 정인은 나를 낳는 두 글자다.
    expect(favored).toEqual({
      갑: "병기임계", 을: "정무임계", 병: "갑을무신", 정: "갑을기경", 무: "병정경계",
      기: "병정신임", 경: "을무기임", 신: "갑무기계", 임: "갑정경신", 계: "을병경신",
    });
  });

  it("이사 날은 일간과 맞는 손 없는 날을 앞에서 다섯까지 고른 것이다", () => {
    const seen = new Set<string>();
    for (const input of TEN_DAY_MASTERS) {
      const table = computeManseTable(input);
      if (!table.ok) throw new Error(table.error);
      seen.add(table.dayMaster);
      for (const month of ["2026-12", ...MONTHS]) {
        const { days, picks } = monthOf(input, "move", month);
        const fits = days.filter(({ sonFree, iljin }) => sonFree && isFavoredStem("move", table.dayMaster, iljin.stem));
        expect(picks.map(({ date }) => date), `${table.dayMaster} ${month}`).toEqual(fits.slice(0, TAEKIL_MAX_PICKS).map(({ date }) => date));
      }
    }
    expect(seen.size).toBe(10);
  });

  it("손 없는 날과 아닌 날에 다른 까닭을 단다", () => {
    const { picks } = monthOf(GAP_DAY, "opening", "2027-02");
    expect(picks[0]?.reason).toBe(TAEKIL_REASON_TEMPLATES.opening.식신?.sonFree);
    expect(picks[3]?.reason).toBe(TAEKIL_REASON_TEMPLATES.opening.편재?.plain);
  });

  it("이사는 손 없는 날만 고르고 겁재·상관·편관의 날은 어느 목적에서도 고르지 않는다", () => {
    const all = TEN_DAY_MASTERS.flatMap((input) =>
      PURPOSES.flatMap((purpose) =>
        MONTHS.flatMap((month) => monthOf(input, purpose, month).picks.map((pick) => ({ purpose, ...pick }))),
      ),
    );
    expect(new Set(all.map((pick) => pick.purpose))).toEqual(new Set(PURPOSES));
    expect(all.filter((pick) => pick.purpose === "move" && !pick.sonFree)).toEqual([]);
    expect(all.filter((pick) => ["겁재", "상관", "편관"].includes(pick.relation))).toEqual([]);
    expect(all.filter((pick) => pick.reason === "")).toEqual([]);
  });

  // 서머타임을 빼면 1987-07-09(기의 날)다. 2027-02-01 은 신의 날이라 기에게 식신이고 10일의 경에게는 겁재다.
  it("서머타임을 빼서 전날이 되면 전날 천간으로 본다", () => {
    const input = { date: "1987-07-10", time: "00:30", tzOffsetMinutes: 600, dstMinutes: 60 };
    expect(monthOf(input, "opening", "2027-02").days[0]?.relation).toBe("식신");
  });

  it("그 달의 모든 날을 담는다", () => {
    const { days } = monthOf(GAP_DAY, "move", "2028-02");
    expect(days).toHaveLength(29);
    expect(days[28]?.date).toBe("2028-02-29");
  });

  it.each([
    ["1900-01-01", "2027-13", "invalid_month"],
    ["1900-01-01", "2027-00", "invalid_month"],
    ["1900-01-01", "2027-2", "invalid_month"],
    ["1900-01-01", "2027-02-01", "invalid_month"],
    ["1900-01-01", "1899-12", "out_of_range"],
    // 음력 변환이 1900-01-31 부터라 이 달은 날마다 음력을 채울 수 없다.
    ["1900-01-01", "1900-01", "out_of_range"],
    ["1900-01-01", "2101-01", "out_of_range"],
    ["1990-02-30", "2027-02", "invalid_date"],
    ["2101-01-01", "2027-02", "out_of_range"],
  ])("출생일 %s 과 달 %s 이면 %s 를 낸다", (date, month, error) => {
    expect(pickTaekil({ date }, "move", month)).toEqual({ ok: false, error });
  });

  // 이 달의 개업 후보는 손 없는 날 6·16·26일과 그 밖의 8·9일 뒤로도 더 있다.
  it("from 을 주면 앞선 날을 뺀 뒤 다섯을 채우고 그 달의 날은 그대로 둔다", () => {
    const all = monthOf(GAP_DAY, "opening", "2027-02");
    const later = pickTaekil(GAP_DAY, "opening", "2027-02", { from: "2027-02-09" });
    if (!later.ok) throw new Error(later.error);
    expect(later.picks.map((pick) => pick.date)).toEqual([
      "2027-02-16", "2027-02-26", "2027-02-09", "2027-02-18", "2027-02-19",
    ]);
    expect(later.days).toEqual(all.days);
  });

  it("from 이 없거나 그 달보다 앞서면 결과가 같다", () => {
    const all = pickTaekil(GAP_DAY, "marriage", "2027-02");
    expect(pickTaekil(GAP_DAY, "marriage", "2027-02", {})).toEqual(all);
    expect(pickTaekil(GAP_DAY, "marriage", "2027-02", { from: "2027-02-01" })).toEqual(all);
    expect(pickTaekil(GAP_DAY, "marriage", "2027-02", { from: "2026-12-31" })).toEqual(all);
  });

  it("from 이 그 달보다 뒤면 고른 날이 없다", () => {
    expect(pickTaekil(GAP_DAY, "marriage", "2027-02", { from: "2027-03-01" })).toMatchObject({
      ok: true,
      picks: [],
      emptyReason: "no_pick",
    });
  });

  it.each(["2027-02-30", "2027-2-1", ""])("from 이 없는 날짜 %j 면 invalid_month 를 낸다", (from) => {
    expect(pickTaekil(GAP_DAY, "move", "2027-02", { from })).toEqual({ ok: false, error: "invalid_month" });
  });

  it("고를 수 있는 달은 오늘이 든 달부터 열세 개다", () => {
    expect(taekilMonthOptions("2027-01-15")).toEqual([...MONTHS, "2028-01"]);
    expect(taekilMonthOptions("2027-12-31").slice(0, 2)).toEqual(["2027-12", "2028-01"]);
    expect(taekilMonthOptions("2027-12-31")).toHaveLength(13);
  });

  it.each(["1900-02", "2100-12"])("약속한 범위의 끝 달 %s 도 고른다", (month) => {
    expect(pickTaekil(GAP_DAY, "contract", month).ok).toBe(true);
  });
});
