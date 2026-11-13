// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import * as creatorCheck from "../../result-view/creator-check";
import { getInviteRoleCheck } from "../invite-role";

const KEY = "invite-role-test-key";
const INVITER_RESULT_ID = "r-inviter";

let savedSecret: string | undefined;
beforeEach(() => {
  savedSecret = process.env.OWNER_SECRET;
  process.env.OWNER_SECRET = KEY;
});
afterEach(() => {
  vi.restoreAllMocks();
  if (savedSecret === undefined) delete process.env.OWNER_SECRET;
  else process.env.OWNER_SECRET = savedSecret;
});

const roleOf = (inviterResultId: string | null, cookieHeader: string | null) =>
  getInviteRoleCheck().roleOf({ inviteId: INVITER_RESULT_ID, inviterResultId }, cookieHeader);

describe("초대 화면 역할 판정", () => {
  it("초대한 사람의 결과 소유 쿠키가 있으면 만든 사람이다", async () => {
    const cookie = await creatorCheck.creatorCookieHeader([INVITER_RESULT_ID]);
    expect(cookie).not.toBe("");
    expect(await roleOf(INVITER_RESULT_ID, cookie)).toBe("owner");
  });

  it("다른 결과의 소유 쿠키만 있으면 받은 사람이다", async () => {
    const cookie = await creatorCheck.creatorCookieHeader(["r-other"]);
    expect(cookie).not.toBe("");
    expect(await roleOf(INVITER_RESULT_ID, cookie)).toBe("guest");
  });

  it("쿠키 헤더가 null 이면 받은 사람이다", async () => {
    expect(await roleOf(INVITER_RESULT_ID, null)).toBe("guest");
  });

  it("소유 확인이 던져도 던지지 않고 받은 사람이다", async () => {
    const cookie = await creatorCheck.creatorCookieHeader([INVITER_RESULT_ID]);
    vi.spyOn(creatorCheck, "getCreatorCheck").mockReturnValue({
      isCreator: async () => {
        throw new Error("소유 확인 실패");
      },
    });
    expect(await roleOf(INVITER_RESULT_ID, cookie)).toBe("guest");
  });

  it("초대한 사람의 결과 아이디가 없으면 소유 쿠키가 있어도 받은 사람이다", async () => {
    const cookie = await creatorCheck.creatorCookieHeader([INVITER_RESULT_ID]);
    expect(await roleOf(null, cookie)).toBe("guest");
  });
});
