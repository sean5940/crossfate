/** 적용 전인 약관 판이 둘일 때 첫 화면 띠가 어느 판을 알리는지 본다. */
import { describe, expect, it } from "vitest";

import { nearestEditionToNotify, type LegalDocument } from "../legal";

const version = (updatedAt: string) => ({
  title: updatedAt,
  updatedAt,
  intro: "",
  sections: [],
  notice: { message: `${updatedAt} 알림`, linkLabel: "보기" },
});
const doc: LegalDocument = {
  slug: "terms",
  description: "",
  ...version("2027-01-08"),
  previous: [version("2026-12-30"), version("2026-10-23")],
};
const pick = (at: string) => nearestEditionToNotify(doc, new Date(`${at}+09:00`))?.updatedAt ?? null;

describe("첫 화면 띠가 알릴 판", () => {
  it.each([
    ["2026-10-23T23:59:59", "2026-10-23"],
    ["2026-10-24T00:00:00", "2026-12-30"],
    ["2026-12-30T23:59:59", "2026-12-30"],
    ["2026-12-31T00:00:00", "2027-01-08"],
    ["2027-01-08T23:59:59", "2027-01-08"],
    ["2027-01-09T00:00:00", null],
  ])("%s 에는 %s 판이다", (at, expected) => {
    expect(pick(at)).toBe(expected);
  });

  it("읽을 수 없는 시각이면 고르지 않는다", () => {
    expect(nearestEditionToNotify(doc, new Date(Number.NaN))).toBeNull();
  });
});
