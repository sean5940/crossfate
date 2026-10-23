// @vitest-environment node
/**
 * `unlockReport` 대상 확인 저장 대체 값이 고른 id 만 있다고 답하는지 확인한다.
 */

import { describe, expect, it } from "vitest";

import { libDbModule } from "../open-to-unlock/support/page-env";

import { unlockTargetsModule } from "./support/target-seed";

describe("env: 대상 확인 저장 대체 값", () => {
  const store = unlockTargetsModule({ matches: ["m-fc-x"], results: ["r-x"] }).store();

  it("env: 든 궁합 id 는 궁합을 내고 안 든 궁합 id 는 null 을 낸다", async () => {
    expect(await store.getMatch("m-fc-x")).toMatchObject({ id: "m-fc-x" });
    expect(await store.getMatch("m-fc-y")).toBeNull();
  });

  it("env: 든 결과 id 는 결과를 내고 안 든 결과 id 는 null 을 낸다", async () => {
    expect(await store.getReading("r-x")).toMatchObject({ id: "r-x" });
    expect(await store.getReading("r-b")).toBeNull();
  });

  it("env: 궁합 목록과 결과 목록을 서로 섞어 읽지 않는다", async () => {
    expect(await store.getMatch("r-x")).toBeNull();
    expect(await store.getReading("m-fc-x")).toBeNull();
  });

  it("env: 대상 확인 밖의 메서드는 libDbModule 의 것과 같은 값을 낸다", async () => {
    const base = libDbModule.store();

    expect(await store.deleteReading("r-y")).toBe(await base.deleteReading("r-y"));
    expect(await store.purgeExpired("a", "b")).toEqual(await base.purgeExpired("a", "b"));
    expect(store.kind).toBe(base.kind);
  });
});
