import { yearGanji } from "@crossfate/engines/birth-year";
import { describe, expect, it, vi } from "vitest";

import { yearStory } from "@/content/birth-year/year-name.ko";
import { GANJI_EVENTS } from "@/content/ganji/events";
import { YEAR_INFO_YEARS } from "@/lib/birth-year/years";
import { yearNameView } from "@/server/birth-year/year-name";

vi.mock("server-only", () => ({}));

const answers = (year: number) => yearNameView("ko", year).faq.items.map(({ q, a }) => `${q} ${a}`);

describe("해 이름의 뜻", () => {
  const { meaning } = yearNameView("ko", 2027);

  it("두 글자의 차례와 색, 띠와 시각을 셈으로 채운다", () => {
    expect(meaning.title).toBe("정미년의 뜻");
    expect(meaning.letters.map(({ glyph, sound, text }) => [glyph, sound, text])).toEqual([
      ["\u4e01", "정", "앞 글자로 쓰는 열 글자를 천간이라고 해요. 정은 그 가운데 넷째예요. 불을 뜻하고 색은 붉은색이에요."],
      [
        "\u672a",
        "미",
        "뒤 글자로 쓰는 열두 글자를 지지라고 해요. 미는 그 가운데 여덟째예요. 띠로는 양이에요. 이 글자는 시간과 달도 가리켜요. 하루에서는 오후 1시부터 3시까지, 한 해에서는 음력 6월이에요.",
      ],
    ]);
    expect(yearNameView("ko", 2028).meaning.letters.map(({ text }) => text)).toEqual([
      "앞 글자로 쓰는 열 글자를 천간이라고 해요. 무는 그 가운데 다섯째예요. 흙을 뜻하고 색은 누런색이에요.",
      "뒤 글자로 쓰는 열두 글자를 지지라고 해요. 신은 그 가운데 아홉째예요. 띠로는 원숭이예요. 이 글자는 시간과 달도 가리켜요. 하루에서는 오후 3시부터 5시까지, 한 해에서는 음력 7월이에요.",
    ]);
  });

  it("끝자리 표가 실제 해 이름과 맞고 그해의 색에만 표시한다", () => {
    const { columns } = meaning.digits;
    expect(columns.map(({ name, digits, stems }) => `${name} ${digits.join("·")} ${stems.join("·")}`)).toEqual([
      "푸른 4·5 갑·을",
      "붉은 6·7 병·정",
      "누런 8·9 무·기",
      "흰 0·1 경·신",
      "검은 2·3 임·계",
    ]);
    for (let year = 1984; year < 2044; year += 1) {
      const column = columns.find(({ digits }) => digits.includes(year % 10));
      expect(column?.stems, String(year)).toContain(yearGanji(year).label.charAt(0));
    }
    expect(columns.filter(({ current }) => current).map(({ name }) => name)).toEqual(["붉은"]);
    expect(yearNameView("ko", 2028).meaning.digits.columns.filter(({ current }) => current).map(({ name }) => name)).toEqual(["누런"]);
  });

  it("같은 색이 이어지는 짝을 앞이나 뒤에서 찾는다", () => {
    expect(meaning.pair).toBe("앞 해인 2026년 병오년도 붉은 말의 해예요. 병과 정이 둘 다 불을 뜻해 두 해 이어서 붉은색이에요.");
    expect(yearNameView("ko", 2028).meaning.pair).toBe("다음 해인 2029년 기유년도 누런 닭의 해예요. 무와 기가 둘 다 흙을 뜻해 두 해 이어서 누런색이에요.");
  });
});

describe("지난 같은 이름의 해", () => {
  it("적은 해는 모두 간지가 같고 가까운 해부터 적는다", () => {
    for (const year of YEAR_INFO_YEARS) {
      const { past } = yearStory(year);
      if (past === null) continue;
      const years = past.years.map((item) => item.year);
      for (const at of years) expect(yearGanji(at).label, String(at)).toBe(yearGanji(year).label);
      expect(years).toEqual([...years].sort((a, b) => b - a));
      expect(yearNameView("ko", year).past?.lead).toContain(`정미년은 ${years[0]}년이었고 다음은 ${year + 60}년이에요`);
    }
  });

  it("이름에 간지가 든 사건은 육십갑자 표와 해, 근거가 같다", () => {
    const events = yearStory(2027).past?.years.flatMap(({ year, events: items }) => items.map(({ name, links }) => ({ year, name, source: links[0]?.href })));
    const named = events?.filter(({ name }) => name !== undefined) ?? [];
    expect(named).toHaveLength(4);
    for (const event of named) expect(GANJI_EVENTS).toContainEqual(event);
  });
});

describe("자주 묻는 것", () => {
  it("다음 띠 해와 윤달, 단기와 불기가 그해에 맞다", () => {
    expect(answers(2027).slice(1)).toEqual([
      "다음 양띠 해는 언제예요? 2039년이에요. 띠는 열두 해마다 돌아와요. 지난번은 2015년이었어요.",
      "2027년에 윤달이 있어요? 없어요. 다음 윤달은 2028년 윤5월이에요. 양력으로 6월 23일부터 7월 21일까지예요.",
      "2027년은 단기와 불기로 몇 년이에요? 단기 4360년, 불기 2571년이에요. 단기는 서기에 2333을 더하고 불기는 544를 더해요.",
    ]);
    expect(answers(2028).slice(1)).toEqual([
      "다음 원숭이띠 해는 언제예요? 2040년이에요. 띠는 열두 해마다 돌아와요. 지난번은 2016년이었어요.",
      "2028년에 윤달이 있어요? 윤5월이 있어요. 양력으로 6월 23일부터 7월 21일까지예요.",
      "2028년은 단기와 불기로 몇 년이에요? 단기 4361년, 불기 2572년이에요. 단기는 서기에 2333을 더하고 불기는 544를 더해요.",
    ]);
  });

  it("색을 말하는 글에 적은 해 이름이 셈과 같다", () => {
    const written = YEAR_INFO_YEARS.flatMap((year) => [yearStory(year).colorNote ?? "", yearStory(year).gold.a]).join(" ");
    const named = [...written.matchAll(/(\d{4})년 (..)년/g)].map(([, year, name]) => [Number(year), name] as const);
    expect(named.map(([year]) => year)).toEqual([2039, 2018]);
    for (const [year, name] of named) expect(yearGanji(year).label, String(year)).toBe(name);
    expect(yearGanji(2007).label).toBe("정해");
  });

  it("쪽이 있는 해마다 글이 있고 없는 해는 던진다", () => {
    for (const year of YEAR_INFO_YEARS) expect(yearStory(year).sources.length).toBeGreaterThan(2);
    expect(() => yearStory(2029)).toThrow(RangeError);
  });
});
