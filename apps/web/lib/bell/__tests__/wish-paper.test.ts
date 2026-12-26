// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { bellPaperCopy } from "@/content/bell";
import { BELL_LOCALES } from "@/i18n/bell-locales";
import { FRIEND_PAPERS, MY_PAPERS, PAPER_LINE_HEIGHT, friendBeside, hangFriends, hangMine, hungOn, keepShared, myPapers, paperLayout, readPapers, writePapers, type HungPaper } from "@/lib/bell/wish-paper";

const KEY = "bell:paper:2027";
const day = (i: number) => new Date(Date.UTC(2026, 11, 25 + i)).toISOString().slice(0, 10);

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("줄에 거는 규칙", () => {
  it("하루에 한 장이고 날이 바뀌면 또 건다", () => {
    const first = hangMine([], 3, day(0));
    expect(hangMine(first, 5, day(0))).toBe(first);
    expect(hangMine(first, 3, day(1))).toEqual([{ wish: 3, day: day(0) }, { wish: 3, day: day(1) }]);
  });

  it("친구가 보낸 장은 내 하루 한 장을 쓰지 않고 같은 소원은 한 번만 건다", () => {
    const sent = hangFriends([], 2, day(0));
    expect(hungOn(sent, day(0))).toBe(-1);
    expect(hangFriends(sent, 2, day(4))).toBe(sent);
    const both = hangMine(sent, 2, day(0));
    expect(both).toEqual([{ wish: 2, day: day(0), from: "friend" }, { wish: 2, day: day(0) }]);
    expect([friendBeside(both, 0), friendBeside(both, 1), friendBeside(hangMine(both, 1, day(1)), 2)]).toEqual([null, "left", null]);
  });

  it("내 것은 서른세 장, 친구 것은 석 장까지만 남고 오래된 것부터 내린다", () => {
    let papers: readonly HungPaper[] = [];
    for (let i = 0; i < 40; i += 1) papers = hangMine(i < 5 ? hangFriends(papers, i + 1, day(i)) : papers, (i % 12) + 1, day(i));
    const mine = papers.filter(({ from }) => from === undefined), friends = papers.filter(({ from }) => from === "friend");
    expect([mine.length, mine[0]?.day, mine.at(-1)?.day]).toEqual([MY_PAPERS, day(7), day(39)]);
    expect(friends.map(({ wish }) => wish)).toEqual([3, 4, 5]);
    expect(friends).toHaveLength(FRIEND_PAPERS);
  });
});

describe("모두의 줄에 건 장", () => {
  it("같은 날 내 줄에 걸었어도 함께 남고 같은 장은 두 번 남지 않는다", () => {
    const own = hangMine(hangFriends([], 9, day(0)), 3, day(0));
    const both = keepShared(own, 5, day(0));
    expect(both.slice(-2)).toEqual([{ wish: 3, day: day(0) }, { wish: 5, day: day(0) }]);
    expect(keepShared(both, 5, day(0))).toBe(both);
    expect(hangMine(both, 1, day(0))).toBe(both);
    expect(myPapers(both).map(({ wish }) => wish)).toEqual([5, 3]);
  });
});

describe("브라우저 저장소", () => {
  it("쓴 대로 읽고 모르는 모양은 버린다", () => {
    const papers: HungPaper[] = [{ wish: 2, day: day(0), from: "friend" }, { wish: 3, day: day(0) }];
    expect(writePapers(papers)).toBe(true);
    expect(readPapers()).toEqual(papers);
    localStorage.setItem(KEY, JSON.stringify([...papers, { wish: 13, day: day(1) }, { wish: 1, day: "어제" }, { wish: 1, day: day(1), from: "x" }, null, 7]));
    expect(readPapers()).toEqual(papers);
    for (const broken of ["{", "7", "null"]) {
      localStorage.setItem(KEY, broken);
      expect(readPapers()).toEqual([]);
    }
  });

  it("막힌 브라우저에서도 던지지 않는다", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("막힘", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("막힘", "QuotaExceededError");
    });
    expect([readPapers(), writePapers([])]).toEqual([null, false]);
  });
});

describe("종이가 걸리는 자리", () => {
  it.each([320, 360, 390, 430, 600, 838, 920])("폭 %i 에서 한 장부터 서른여섯 장까지 겹치지 않고 높이도 그대로다", (width) => {
    for (let seats = 1; seats <= MY_PAPERS + FRIEND_PAPERS; seats += 1) {
      const { slots, paper, height, strip = 1, letter } = paperLayout(width, seats);
      const wide = paper.width * strip;
      expect(height).toBe(PAPER_LINE_HEIGHT);
      expect(slots).toHaveLength(seats);
      expect(letter !== undefined).toBe(seats <= 2);
      for (const [i, slot] of slots.entries()) {
        expect(slot.x - wide / 2).toBeGreaterThanOrEqual(0);
        expect(slot.x + wide / 2).toBeLessThanOrEqual(width);
        expect(slot.y + paper.length).toBeLessThan(height);
        for (const other of slots.slice(i + 1)) {
          if (other.tier === slot.tier) expect(other.x - slot.x).toBeGreaterThan(wide);
          else if (Math.abs(other.x - slot.x) < wide) expect(other.y).toBeGreaterThan(slot.y + paper.length);
        }
      }
    }
  });
});

describe("글", () => {
  /** 복을 약속하거나 돈·종교로 읽히는 말이다. 부정하는 안내 글(`disclaimer`)은 뺀다. */
  const PROMISES = {
    ko: /이루어집니다|이루어져요|빌어 드립니다|빌어 드려요|부적|시주|기부|합격|대박|모두의/,
    en: /come true|guarantee|we(?:'|’)ll pray|talisman|charm|donat|offering|jackpot|everyone/i,
    ja: /必ず|叶います|かないます|お守り|護符|お布施|寄付|寄附|合格|みんなの/,
    // 꼭 이루어진다, 보장한다, 영험하다, 대신 빌어 준다, 부적, 시주, 기부, 합격, 당첨, 모두의 이다.
    "zh-hant": /\u4e00\u5b9a(?:\u6703|\u80fd)|(?<!\u4e0d)\u4fdd\u8b49|\u9748\u9a57|(?:\u5e6b|\u66ff)\u4f60\u7948|\u5fc3\u60f3\u4e8b\u6210|\u8b77\u8eab\u7b26|\u9999\u6cb9\u9322|\u6350\u6b3e|\u8003\u4e0a|\u4e2d\u734e|\u5927\u5bb6\u7684/,
    // 꼭 이루어진다, 보장한다, 신통하다, 대신 빌어 준다, 부적, 기부, 공덕, 합격, 복권, 모두의 이다.
    th: /สมหวังแน่นอน|เป็นจริงแน่|รับประกัน|รับรองว่า|ศักดิ์สิทธิ์|ขอพรแทน|เครื่องราง|บริจาค|ทำบุญ|สอบติด|ถูกหวย|ของทุกคน/,
  };
  const leaves = (value: unknown): string[] => (typeof value === "string" ? [value] : typeof value === "object" && value !== null ? Object.values(value).flatMap(leaves) : []);

  it.each(BELL_LOCALES)("%s: 약속하는 말도 모두의 줄 이야기도 없고 빈자리가 한국어와 같다", (locale) => {
    const { line, hang, picture, about } = bellPaperCopy(locale);
    const { disclaimer, ...rest } = hang;
    const own = leaves([line, rest, picture, about]);
    expect(own.filter((text) => PROMISES[locale].test(text) || text.trim() === "")).toEqual([]);
    expect(disclaimer.length).toBeGreaterThan(0);
    const korean = bellPaperCopy("ko");
    const holes = (copy: typeof korean) => leaves([copy.line, copy.hang, copy.picture, copy.about]).map((text) => (text.match(/\{\w+\}/g) ?? []).sort());
    expect(holes(bellPaperCopy(locale))).toEqual(holes(korean));
    expect(Object.keys(line)).toEqual(Object.keys(korean.line));
  });
});
