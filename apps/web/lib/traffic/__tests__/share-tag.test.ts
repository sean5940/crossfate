/**
 * 공유 링크 출처 표지 함수를 본다. 인수 시험 TC-epic-20261115-2-001 은 게이트 밖이라
 * 게이트 안에서도 자리 판정·붙이기·떼기의 글자 보존을 지킨다.
 */

import { describe, expect, it } from "vitest";

import { shareCampaignOf, stripShareTag, tagShareUrl } from "../share-tag";

const O = "https://crossfate.app";

describe("shareCampaignOf", () => {
  it.each([
    ["/result/r1", "result"],
    ["/en/result/r1", "result"],
    ["/zh-hant/result/r1", "result"],
    ["/match/m1", "match"],
    ["/invite/i1", "match"],
    ["/en/invite/i1", "match"],
    ["/group/g1", "group"],
    ["/group/g1/join", "group"],
    ["/en/group/g1/join", "group"],
    ["/wish/k1", "wish"],
    ["/type/x", null],
    ["/", null],
    ["/en", null],
  ])("%s 는 %s", (path, expected) => {
    expect(shareCampaignOf(`${O}${path}`)).toBe(expected);
  });

  it("origin 없는 경로와 빈 문자열도 받는다", () => {
    expect(shareCampaignOf("/group/g1/join")).toBe("group");
    expect(shareCampaignOf("")).toBeNull();
  });
});

describe("tagShareUrl", () => {
  it("source, medium, campaign 순으로 붙인다", () => {
    for (const method of ["kakao", "copy", "native"] as const) {
      expect(tagShareUrl(`${O}/result/r1`, method)).toBe(
        `${O}/result/r1?utm_source=${method}&utm_medium=share&utm_campaign=result`,
      );
    }
  });

  it("다른 쿼리를 원문 글자 그대로 두고 해시 앞에 붙인다", () => {
    expect(tagShareUrl(`${O}/match/m1?ref=a%20b&x=1#top`, "copy")).toBe(
      `${O}/match/m1?ref=a%20b&x=1&utm_source=copy&utm_medium=share&utm_campaign=match#top`,
    );
  });

  it("이미 있는 표지는 지우고 새 값 한 벌만 둔다", () => {
    expect(tagShareUrl(`${O}/invite/i1?utm_source=kakao&keep=1&utm_medium=share&utm_campaign=match`, "copy")).toBe(
      `${O}/invite/i1?keep=1&utm_source=copy&utm_medium=share&utm_campaign=match`,
    );
  });

  it("캠페인이 없는 주소와 빈 주소는 그대로다", () => {
    expect(tagShareUrl(`${O}/type/x?y=1`, "copy")).toBe(`${O}/type/x?y=1`);
    expect(tagShareUrl("", "copy")).toBe("");
  });
});

describe("stripShareTag", () => {
  it("붙인 표지를 떼면 붙이기 전 주소와 글자까지 같다", () => {
    for (const url of [`${O}/result/r1`, `${O}/match/m1?ref=a%20b&x=1#top`, `${O}/group/g1/join`]) {
      expect(stripShareTag(tagShareUrl(url, "native"))).toBe(url);
    }
  });

  it("다른 쿼리가 남으면 그것만 두고 표지가 없으면 입력 그대로다", () => {
    expect(stripShareTag(`${O}/invite/i1?utm_source=kakao&keep=1&utm_medium=share&utm_campaign=match`)).toBe(
      `${O}/invite/i1?keep=1`,
    );
    expect(stripShareTag(`${O}/type/x?y=1`)).toBe(`${O}/type/x?y=1`);
  });
});
