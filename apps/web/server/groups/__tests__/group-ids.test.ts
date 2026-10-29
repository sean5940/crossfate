// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

import { groupPath, invitePath, newGroupId } from "../group-actions";

describe("그룹 id와 주소", () => {
  it("그룹 id 1000개를 뽑으면 모두 10자이고 i·l·o·0·1 이 하나도 없다", () => {
    for (let i = 0; i < 1000; i += 1) {
      const id = newGroupId();
      expect(id).toMatch(/^[a-z2-9]{10}$/);
      expect(id).not.toMatch(/[ilo01]/);
    }
  });

  it("그룹 id 1000개를 뽑으면 서로 다른 값이 여럿 나온다", () => {
    const ids = new Set(Array.from({ length: 1000 }, () => newGroupId()));
    expect(ids.size).toBe(1000);
  });

  it("ko 와 abc 로 주소를 만들면 그룹 주소와 초대 주소가 각각 나온다", () => {
    expect(groupPath("ko", "abc")).toBe("/ko/group/abc");
    expect(invitePath("ko", "abc")).toBe("/ko/group/abc/join");
  });
});
