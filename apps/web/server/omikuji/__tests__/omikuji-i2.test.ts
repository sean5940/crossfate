// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  OMIKUJI_BURNED_PREVIEW_PATH,
  OMIKUJI_PREVIEW_SIZE,
  OMIKUJI_PREVIEW_VERSION,
  OMIKUJI_SHARE_QUERY,
  formatDrawDateKo,
  omikujiPreviewPath,
  omikujiSharePath,
  omikujiShareUrl,
} from "../paths";
import { SHARE_ID_LENGTH, SHARE_ID_PATTERN, newShareId } from "../share-id";

describe("공유 ID", () => {
  it("omikuji share id format", () => {
    const ids = Array.from({ length: 10_000 }, () => newShareId());
    expect(ids.every((id) => SHARE_ID_PATTERN.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("공유 ID 1만 개에는 62글자(0-9A-Za-z)가 모두 나온다", () => {
    const seen = new Set(Array.from({ length: 10_000 }, () => newShareId()).join(""));
    const all = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    expect([...all].filter((char) => !seen.has(char))).toEqual([]);
  });

  it("꼴 검사는 12자 base62 만 받고 11자·13자·기호·빈 글은 거절한다", () => {
    expect(SHARE_ID_LENGTH).toBe(12);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9cZZ")).toBe(true);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9cZ")).toBe(false);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9cZZZ")).toBe(false);
    expect(SHARE_ID_PATTERN.test("k7Qm2xPa9c-Z")).toBe(false);
    expect(SHARE_ID_PATTERN.test("")).toBe(false);
  });
});

describe("공유 주소와 날짜 줄", () => {
  it("공유 주소는 공유 페이지 경로에 유입 표시를 붙이고 뽑기 토큰·ID 를 싣지 않는다", () => {
    expect(omikujiSharePath("k7Qm2xPa9cZZ")).toBe("/omikuji/s/k7Qm2xPa9cZZ");
    expect(OMIKUJI_SHARE_QUERY).toBe("utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i2");
    expect(omikujiShareUrl("https://x.example", "k7Qm2xPa9cZZ")).toBe(
      "https://x.example/omikuji/s/k7Qm2xPa9cZZ?utm_source=omikuji_share&utm_medium=share&utm_campaign=omikuji-draw-i2",
    );
  });

  it("미리보기 경로는 판 이름·단계·글 번호로 만들고 재 상태는 burned.png 다", () => {
    expect(OMIKUJI_PREVIEW_VERSION).toBe("v1");
    expect(OMIKUJI_PREVIEW_SIZE).toEqual({ width: 800, height: 400 });
    expect(omikujiPreviewPath("daehyung", 7)).toBe("/omikuji/og/v1/daehyung-7.png");
    expect(OMIKUJI_BURNED_PREVIEW_PATH).toBe("/omikuji/og/v1/burned.png");
  });

  it("날짜가 1일이면 '1일', 두 자리 달·일이면 그대로 쓴다", () => {
    expect(formatDrawDateKo("2026-12-01")).toBe("2026년 12월 1일에 뽑은 운세");
    expect(formatDrawDateKo("2026-01-09")).toBe("2026년 1월 9일에 뽑은 운세");
    expect(formatDrawDateKo("2026-11-17")).toBe("2026년 11월 17일에 뽑은 운세");
  });
});
