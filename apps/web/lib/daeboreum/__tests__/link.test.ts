import { describe, expect, it } from "vitest";

import { readRegion, regionUrl, SENT_ATTR, SENT_SCRIPT } from "../link";
import { shortTime, spokenTime } from "../time";

describe("지역을 싣는 링크", () => {
  it("1부터 167까지만 읽는다", () => {
    for (let id = 1; id <= 167; id += 1) expect(readRegion(`#c${id}`)).toBe(id);
    for (const hash of ["", "#", "#c", "#c0", "#c01", "#c168", "#c170", "#c200", "#c1000", "#1", "#C1", "#c1.", "#c1&a", "#h1", "c1"]) expect(readRegion(hash), hash).toBeNull();
  });

  it("보내는 주소에는 번호가 # 뒤에만 든다", () => {
    const url = new URL(regionUrl("https://crossfate.app/daeboreum", 162));
    expect(url.hash).toBe("#c162");
    expect(url.search).toBe("?utm_source=moon_share&utm_medium=share");
    expect(readRegion(url.hash)).toBe(162);
  });

  it("먼저 도는 스크립트가 화면 코드와 같은 꼴만 받은 링크로 본다", () => {
    const marked = (hash: string): boolean => {
      const set: string[] = [];
      new Function("location", "document", "setTimeout", SENT_SCRIPT)({ hash }, { currentScript: { parentElement: { setAttribute: (name: string) => set.push(name) } } }, () => 0);
      return set.includes(SENT_ATTR);
    };
    for (const hash of ["#c1", "#c99", "#c160", "#c167"]) expect(marked(hash), hash).toBe(true);
    for (const hash of ["", "#c0", "#c168", "#times"]) expect(marked(hash), hash).toBe(false);
  });
});

describe("시각을 적는 꼴", () => {
  it("열두 시간으로 적고 분의 앞 0을 말에서만 뗀다", () => {
    expect([spokenTime("1845"), spokenTime("1905"), spokenTime("1900"), spokenTime("0712")]).toEqual(["6시 45분", "7시 5분", "7시", "7시 12분"]);
    expect([shortTime("1845"), shortTime("0705"), shortTime("1905")]).toEqual(["6:45", "7:05", "7:05"]);
  });
});
