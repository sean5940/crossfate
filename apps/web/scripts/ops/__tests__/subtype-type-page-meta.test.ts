import { describe, expect, it } from "vitest";

import { typePageMetaEntry } from "../subtype-type-page-meta";

describe("typePageMetaEntry", () => {
  it("제목과 설명이 문자열이면 주소와 함께 담는다", () => {
    expect(typePageMetaEntry({ title: "제목", description: "설명" }, "/type/a")).toEqual({
      path: "/type/a",
      title: "제목",
      description: "설명",
    });
  });

  it("제목이 비어 있으면 던진다", () => {
    expect(() => typePageMetaEntry({ title: "", description: "설명" }, "/type/a")).toThrow("제목");
  });

  it("설명이 비어 있으면 던진다", () => {
    expect(() => typePageMetaEntry({ title: "제목", description: "" }, "/type/a")).toThrow("설명");
  });

  it("제목이 문자열이 아니면 던진다", () => {
    expect(() => typePageMetaEntry({ title: { absolute: "제목" }, description: "설명" }, "/type/a")).toThrow("제목");
  });

  it("설명이 없으면 던진다", () => {
    expect(() => typePageMetaEntry({ title: "제목" }, "/type/a")).toThrow("설명");
  });
});
