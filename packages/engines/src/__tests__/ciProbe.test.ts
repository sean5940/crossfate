import { describe, expect, it } from "vitest";

// CI 가 실패한 테스트를 빨간불로 띄우는지 보는 임시 파일이다. 머지하지 않는다.
describe("CI 확인용", () => {
  it("일부러 실패한다", () => {
    expect(1).toBe(2);
  });
});
