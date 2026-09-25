import { rm } from "node:fs/promises";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { fileStore } from "../db/file";

const DATA = path.join(process.cwd(), ".data");

/**
 * 파일 저장소는 로컬 `next dev` 에서 쓰는 길이다. 이 길이 막히면 계정 없이
 * 받아 본 사람이 아무것도 못 하게 된다. Cloudflare 에서는 D1 을 쓰는데, 그건
 * Worker 바인딩이 있어야 해서 단위 테스트가 아니라 프리뷰에서 확인한다.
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

  // 처리방침에 결과는 3년, 구매 기록은 5년 둔다고 적었다. 두 기한을 따로 센다.
  it("기한이 지난 결과와 그 궁합은 지우고 구매 기록은 제 기한까지 둔다", async () => {
    const s = fileStore();
    const a = await s.saveReading({ date: "1994-03-15" });
    const b = await s.saveReading({ date: "1991-08-23" });
    const m = await s.saveMatch(a.id, b.id);
    await s.recordPurchase("match-deep", m.id, null, false);

    // 결과 기한은 지났고 구매 기록 기한은 아직 남은 때.
    const removed = await s.purgeExpired("9999-01-01T00:00:00.000Z", "2000-01-01T00:00:00.000Z");

    // 예전 형식 파일이 남아 있으면 그 결과도 함께 지워지므로 개수는 두 건 이상이다.
    expect(removed.readings).toBeGreaterThanOrEqual(2);
    expect(removed.purchases).toBe(0);
    expect(await s.getReading(a.id)).toBeNull();
    expect(await s.getReading(b.id)).toBeNull();
    expect(await s.getMatch(m.id)).toBeNull();
    expect(await s.findPurchase("match-deep", m.id)).not.toBeNull();
  });

  it("기한이 남은 결과는 지우지 않는다", async () => {
    const s = fileStore();
    const a = await s.saveReading({ date: "1994-03-15" });
    await s.purgeExpired("2000-01-01T00:00:00.000Z", "2000-01-01T00:00:00.000Z");
    expect(await s.getReading(a.id)).not.toBeNull();
  });
});
