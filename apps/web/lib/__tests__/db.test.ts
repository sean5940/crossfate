import { rm } from "node:fs/promises";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { fileStore } from "../db/file";
import { supabaseConfigured } from "../db/supabase";

const DATA = path.join(process.cwd(), ".data");

/**
 * 파일 저장소는 Supabase 설정이 없을 때 쓰는 길이다. 이 길이 막히면 계정
 * 없이 받아 본 사람이 아무것도 못 하게 된다.
 */
describe("파일 저장소", () => {
  afterEach(async () => {
    await rm(path.join(DATA, "store.json"), { force: true });
  });

  it("결과를 저장하고 다시 읽는다", async () => {
    const s = fileStore();
    const saved = await s.saveReading(
      { date: "1994-03-15", time: "07:20" },
      "지민",
    );

    expect(saved.id.length).toBeGreaterThan(4);
    const found = await s.getReading(saved.id);
    expect(found?.nickname).toBe("지민");
    expect(found?.input.date).toBe("1994-03-15");
  });

  // 결과 주소에 생년월일이 들어가면 링크만으로 남의 생일을 알 수 있다.
  it("아이디에 생년월일이 들어가지 않는다", async () => {
    const s = fileStore();
    const saved = await s.saveReading({ date: "1994-03-15" });
    expect(saved.id).not.toContain("1994");
    expect(saved.id).not.toContain("0315");
  });

  it("없는 결과를 찾으면 비어 있다", async () => {
    expect(await fileStore().getReading("없는아이디")).toBeNull();
  });

  it("궁합을 저장하고 다시 읽는다", async () => {
    const s = fileStore();
    const a = await s.saveReading({ date: "1994-03-15" }, "지민");
    const b = await s.saveReading({ date: "1991-08-23" }, "현우");
    const m = await s.saveMatch(a.id, b.id);

    const found = await s.getMatch(m.id);
    expect(found?.a).toBe(a.id);
    expect(found?.b).toBe(b.id);
  });

  // 개인정보처리방침에 삭제 요청을 받겠다고 적었다.
  it("결과를 지우면 그것을 쓴 궁합도 사라진다", async () => {
    const s = fileStore();
    const a = await s.saveReading({ date: "1994-03-15" });
    const b = await s.saveReading({ date: "1991-08-23" });
    const m = await s.saveMatch(a.id, b.id);

    expect(await s.deleteReading(a.id)).toBe(true);
    expect(await s.getReading(a.id)).toBeNull();
    expect(await s.getMatch(m.id)).toBeNull();
    // 다른 쪽 결과는 남는다.
    expect(await s.getReading(b.id)).not.toBeNull();
  });

  it("없는 결과를 지우면 거짓을 낸다", async () => {
    expect(await fileStore().deleteReading("없는아이디")).toBe(false);
  });

  it("구매를 기록하고 다시 찾는다", async () => {
    const s = fileStore();
    expect(await s.findPurchase("luck-deep", "abc")).toBeNull();

    await s.recordPurchase("luck-deep", "abc", null, false);
    const found = await s.findPurchase("luck-deep", "abc");
    expect(found?.productId).toBe("luck-deep");
    // 결제 수단이 없는 동안에는 실제 결제가 아니었음을 남긴다.
    expect(found?.settled).toBe(false);
  });

  it("상품이 다르면 구매도 따로 센다", async () => {
    const s = fileStore();
    await s.recordPurchase("luck-deep", "abc", null, false);
    expect(await s.findPurchase("match-deep", "abc")).toBeNull();
  });
});

describe("저장소 고르기", () => {
  it("설정이 없으면 Supabase 를 쓰지 않는다", () => {
    // 시험 환경에는 열쇠가 없다. 없으면 파일로 물러서야 한다.
    expect(supabaseConfigured()).toBe(false);
  });

  // Supabase 가 열쇠 이름을 바꾸는 중이다. 새 이름과 예전 이름을 모두
  // 받아야 이미 쓰던 프로젝트가 갑자기 멈추지 않는다.
  it("새 이름과 예전 이름을 모두 받는다", () => {
    const before = { ...process.env };
    try {
      process.env.SUPABASE_URL = "https://example.supabase.co";

      process.env.SUPABASE_SECRET_KEY = "sb_secret_test";
      expect(supabaseConfigured()).toBe(true);

      delete process.env.SUPABASE_SECRET_KEY;
      process.env.SUPABASE_SERVICE_ROLE_KEY = "eyJtest";
      expect(supabaseConfigured()).toBe(true);

      delete process.env.SUPABASE_SERVICE_ROLE_KEY;
      expect(supabaseConfigured()).toBe(false);
    } finally {
      process.env = before;
    }
  });
});
