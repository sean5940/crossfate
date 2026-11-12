import { describe, expect, it } from "vitest";

import { loadCopyReview83 } from "../epic-20261104/fixtures";

const rows = loadCopyReview83();

const ALLOWED_SCREENS = [
  "home",
  "birth",
  "result",
  "checkout",
  "invite",
  "match",
  "type",
  "group",
  "receipt",
];

describe("copy-review-83.json", () => {
  it("검토 대상 문장은 83행이다", () => {
    expect(rows).toHaveLength(83);
  });

  it("행마다 id 가 서로 다르다", () => {
    expect(new Set(rows.map((row) => row.id)).size).toBe(rows.length);
  });

  it("행마다 지금 글(before)이 비어 있지 않다", () => {
    expect(rows.filter((row) => row.before.trim() === "")).toEqual([]);
  });

  it("행마다 화면 값이 허용 목록 안에 있다", () => {
    expect(rows.filter((row) => !ALLOWED_SCREENS.includes(row.screen))).toEqual([]);
  });

  it("행마다 로캘이 ko 다", () => {
    expect(rows.filter((row) => row.locale !== "ko")).toEqual([]);
  });
});
