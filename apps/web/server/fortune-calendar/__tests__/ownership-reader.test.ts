// @vitest-environment node
import { createHmac } from "node:crypto";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

import { getOwnershipReader } from "../ownership";

const SECRET = "test-owner-secret";

function sig(id: string, secret = SECRET): string {
  return createHmac("sha256", secret).update(id).digest("base64url");
}

describe("getOwnershipReader", () => {
  beforeEach(() => {
    vi.stubEnv("OWNER_SECRET", SECRET);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("서명이 맞는 소유 쿠키의 결과 id 만 낸다", async () => {
    const header = `theme=dark; own_r1=${sig("r1")}; own_r2=${sig("r2", "다른열쇠")}; own_r3=${sig("r3")}`;

    const ids = await getOwnershipReader().ownedResultIds(header);

    expect(ids).toEqual(["r1", "r3"]);
  });

  it("다른 결과 id 의 서명을 붙인 쿠키는 뺀다", async () => {
    const ids = await getOwnershipReader().ownedResultIds(`own_r1=${sig("r2")}`);

    expect(ids).toEqual([]);
  });

  it("헤더가 null 이면 빈 배열이다", async () => {
    expect(await getOwnershipReader().ownedResultIds(null)).toEqual([]);
  });

  it("열쇠가 없으면 서명이 맞아 보여도 빈 배열이다", async () => {
    vi.stubEnv("OWNER_SECRET", "");
    vi.stubEnv("NODE_ENV", "production");

    const ids = await getOwnershipReader().ownedResultIds(`own_r1=${sig("r1")}`);

    expect(ids).toEqual([]);
  });
});
