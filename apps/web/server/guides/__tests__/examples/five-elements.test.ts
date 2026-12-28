// @vitest-environment node
/** 해설 글 「사주 오행이란」 의 표와 본문 숫자를 엔진에서 다시 얻어 견준다. */
import { computeSajuBirth, type BirthInput, type Branch, type Element, type Pillar, type Stem } from "@crossfate/engines";
import { HIDDEN_STEMS } from "@crossfate/engines/date-tools";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { BRANCHES, branchElement, STEMS, stemElement, stemPolarity } from "../../../../../../packages/engines/src/saju/ganzhi";
import { tenGod, type TenGod } from "../../../../../../packages/engines/src/saju/tenGods";
import { getGuideArticles } from "@/server/guides/guide-source";

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];
const SEOUL = {
  place: { country: "KR", city: 1835848, name: "서울", tz: "Asia/Seoul" },
  lat: 37.5665,
  lon: 126.978,
} as const satisfies Partial<BirthInput>;
const EXAMPLE: BirthInput = { date: "1994-11-23", time: "18:10", ...SEOUL };
const DAY_MS = 86_400_000;

const article = getGuideArticles().find((a) => a.lang === "ko" && a.slug === "five-elements");
const body = article?.body ?? [];
const tables = body.flatMap((block) => (block.kind === "table" ? [block] : []));
const text = [article?.shortAnswer ?? "", ...body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : []))].join("\n");

const pillarsOf = (raw: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar | null }): Pillar[] =>
  [raw.year, raw.month, raw.day, raw.hour].filter((p): p is Pillar => p !== null);
const hiddenOf = (branch: Branch): Element[] => HIDDEN_STEMS[branch].map((stem: Stem) => stemElement(stem));

interface Tally {
  people: number;
  /** 든 오행이 몇 가지인지로 나눈 사람 수다. 자리 번호가 가짓수다. */
  kinds: number[];
  missing: Record<Element, number>;
  /** 다섯 가지가 다 있고 셋 이상인 오행이 없는 사람 수다. */
  even: number;
  /** 숨은 글자까지 세어 다섯 가지가 다 있는 사람 수다. */
  fullWithHidden: number;
}

function tally(times: readonly (string | undefined)[]): Tally {
  const out: Tally = { people: 0, kinds: [0, 0, 0, 0, 0, 0], missing: { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 }, even: 0, fullWithHidden: 0 };
  for (let ms = Date.parse("1960-01-01"); ms <= Date.parse("2019-12-31"); ms += DAY_MS) {
    const date = new Date(ms).toISOString().slice(0, 10);
    for (const time of times) {
      const { raw } = computeSajuBirth(time === undefined ? { date, ...SEOUL } : { date, time, ...SEOUL });
      const present = new Set(ELEMENTS.filter((e) => raw.elements[e] > 0));
      out.people += 1;
      out.kinds[present.size] = (out.kinds[present.size] ?? 0) + 1;
      for (const e of ELEMENTS) if (!present.has(e)) out.missing[e] += 1;
      if (present.size === 5 && ELEMENTS.every((e) => raw.elements[e] < 3)) out.even += 1;
      for (const { branch } of pillarsOf(raw)) for (const e of hiddenOf(branch)) present.add(e);
      if (present.size === 5) out.fullWithHidden += 1;
    }
  }
  return out;
}

const percent = (part: number, whole: number): string => `${((part / whole) * 100).toFixed(1)}%`;

describe("해설 글 five-elements 의 보기", () => {
  it("글자마다 붙은 오행이 엔진과 같다", () => {
    const expected = ELEMENTS.map((e) => [
      STEMS.filter((s) => stemElement(s) === e).join("·"),
      BRANCHES.filter((b) => branchElement(b) === e).join("·"),
    ]);
    expect(tables[0]?.rows.map((row) => row[0]?.slice(0, 1))).toEqual(ELEMENTS);
    expect(tables[0]?.rows.map((row) => [row[1], row[2]])).toEqual(expected);
  });

  it("지어낸 생일의 여덟 글자와 오행 개수가 엔진과 같다", () => {
    const { raw } = computeSajuBirth(EXAMPLE);
    const cells = pillarsOf(raw).map(({ stem, branch }) => [`${stem}${branch}`, stem, stemElement(stem), branch, branchElement(branch)]);
    const shown = tables[1]?.rows.map((row) => {
      const [upper = "", lower = ""] = [row[2], row[3]];
      return [row[1], upper[0], upper.at(-1), lower[0], lower.at(-1)];
    });
    expect(shown).toEqual(cells);
    expect(raw.elements).toEqual({ 목: 2, 화: 0, 토: 2, 금: 2, 수: 2 });
    expect(text).toContain("목이 둘, 토가 둘, 금이 둘, 수가 둘이에요. 화는 하나도 없어요.");

    const noTime = computeSajuBirth({ date: EXAMPLE.date, ...SEOUL }).raw.elements;
    expect(noTime).toEqual({ 목: 2, 화: 0, 토: 2, 금: 0, 수: 2 });
  });

  it("숨은 글자 열한 개를 더하면 금이 여섯이다", () => {
    const { raw } = computeSajuBirth(EXAMPLE);
    const hidden = pillarsOf(raw).flatMap(({ branch }) => hiddenOf(branch));
    const sum = Object.fromEntries(ELEMENTS.map((e) => [e, raw.elements[e] + hidden.filter((h) => h === e).length]));
    expect(HIDDEN_STEMS.술).toEqual(["신", "정", "무"]);
    expect(stemElement("정")).toBe("화");
    expect(hidden).toHaveLength(11);
    expect(hidden.filter((h) => h === "화")).toHaveLength(1);
    expect(sum).toEqual({ 목: 3, 화: 1, 토: 5, 금: 6, 수: 4 });
    expect(text).toContain("숨은 글자는 모두 열한 개예요. 겉 글자와 더하면 금이 여섯으로 가장 많아져요.");
  });

  it("낳는 차례와 누르는 차례, 일간에서 본 사이가 엔진과 같다", () => {
    const from = (a: Element, b: Element): TenGod => tenGod(a, "양", b, "양");
    ELEMENTS.forEach((e, i) => {
      expect(from(e, ELEMENTS[(i + 1) % 5]!)).toBe("식신");
      expect(from(e, ELEMENTS[(i + 2) % 5]!)).toBe("편재");
    });
    const { raw } = computeSajuBirth(EXAMPLE);
    expect([raw.dayStem, raw.dayElement]).toEqual(["계", "수"]);
    expect(raw.groups).toMatchObject({ 인성: 2, 식상: 2, 관성: 2 });
    expect(tenGod("목", stemPolarity("갑"), "금", "양")).toBe("편관");
    expect(text).toContain("지어낸 생일의 일간은 계, 오행으로는 수예요.");
  });

  describe("1960~2019년을 돌려 센 값", () => {
    let known: Tally;
    let unknown: Tally;
    beforeAll(() => {
      known = tally(Array.from({ length: 12 }, (_, i) => `${String(i * 2).padStart(2, "0")}:00`));
      unknown = tally([undefined]);
    });

    it("가짓수 표가 센 값과 같다", () => {
      const column = ({ people, kinds: [, one = 0, two = 0, three = 0, four = 0, five = 0] }: Tally): string[] =>
        [five, four, three, two + one].map((n) => percent(n, people));
      expect(tables[2]?.rows.map((row) => row[1])).toEqual(column(known));
      expect(tables[2]?.rows.map((row) => row[2])).toEqual(column(unknown));
    });

    it("본문에 적은 사람 수와 비율이 센 값과 같다", () => {
      expect(text).toContain(`모두 ${known.people.toLocaleString("en-US")}명`);
      expect(text).toContain(`${unknown.people.toLocaleString("en-US")}명을 여섯 글자로`);
      expect(text).toContain(`토가 없는 사람은 ${percent(known.missing.토, known.people)}이고`);
      for (const e of ["목", "화", "금", "수"] as const) expect(Math.abs(known.missing[e] / known.people - 0.2)).toBeLessThan(0.01);
      expect(text).toContain(`모자란 것도 없는 사람은 ${percent(known.even, known.people)}였어요`);
      expect(text).toContain(`${percent(known.kinds[5] ?? 0, known.people)}에서 ${percent(known.fullWithHidden, known.people)}로 늘어요`);
    });
  });
});
