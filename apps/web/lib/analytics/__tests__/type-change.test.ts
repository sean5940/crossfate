// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  TYPE_SEEN_MAX_ENTRIES,
  TYPE_SEEN_STORAGE_KEY,
  localStorageTypeSeenStore,
  resultPathKey,
  typeChangeFlag,
  type TypeSeenRecord,
  type TypeSeenStore,
} from "../type-change";

const 가 = "유형가";
const 나 = "유형나";
const PATH = "/result/abc";

function memoryStore(initial: Record<string, TypeSeenRecord> | null) {
  let current = initial;
  const store: TypeSeenStore = {
    read: () => current,
    write: (records) => {
      current = { ...records };
    },
  };
  return { store, records: () => current };
}

describe("resultPathKey", () => {
  it("로캘 앞머리가 붙은 주소에서 앞머리를 뗀 결과 경로를 돌려준다", () => {
    expect(resultPathKey("/en/result/abc")).toBe(PATH);
    expect(resultPathKey("/result/abc")).toBe(PATH);
  });

  it("쿼리와 해시가 붙은 주소에서 그 뒤를 뗀 결과 경로를 돌려준다", () => {
    expect(resultPathKey("/result/abc?x=1")).toBe(PATH);
    expect(resultPathKey("/en/result/abc#top")).toBe(PATH);
  });
});

describe("typeChangeFlag", () => {
  it("앞서 2026년에 다른 유형으로 본 결과를 2027-01-01 0시(한국 시각)에 열면 true 를 돌려준다", () => {
    const seen = memoryStore({ [PATH]: { typeKey: 가, kstYear: 2026 } });
    const flag = typeChangeFlag({ pathKey: PATH, typeKey: 나, now: new Date("2027-01-01T00:00:00+09:00"), store: seen.store });
    expect(flag).toBe("true");
    expect(seen.records()?.[PATH]).toEqual({ typeKey: 나, kstYear: 2027 });
  });

  it("앞서 2026년에 다른 유형으로 본 결과를 2026-12-31 23:59:59(한국 시각)에 열면 false 를 돌려준다", () => {
    const seen = memoryStore({ [PATH]: { typeKey: 가, kstYear: 2026 } });
    const flag = typeChangeFlag({ pathKey: PATH, typeKey: 나, now: new Date("2026-12-31T23:59:59+09:00"), store: seen.store });
    expect(flag).toBe("false");
  });

  it("해가 바뀌어도 같은 유형이면 false 를 돌려준다", () => {
    const seen = memoryStore({ [PATH]: { typeKey: 가, kstYear: 2026 } });
    const flag = typeChangeFlag({ pathKey: PATH, typeKey: 가, now: new Date("2027-03-01T00:00:00+09:00"), store: seen.store });
    expect(flag).toBe("false");
  });

  it("기록된 해가 지금보다 뒤인 시계 역행이면 유형이 달라도 false 를 돌려준다", () => {
    const seen = memoryStore({ [PATH]: { typeKey: 가, kstYear: 2028 } });
    const flag = typeChangeFlag({ pathKey: PATH, typeKey: 나, now: new Date("2027-03-01T00:00:00+09:00"), store: seen.store });
    expect(flag).toBe("false");
  });

  it("저장소 읽기가 null 이면 false 를 돌려주고 이번 기록을 쓴다", () => {
    const seen = memoryStore(null);
    const flag = typeChangeFlag({ pathKey: PATH, typeKey: 나, now: new Date("2027-03-01T00:00:00+09:00"), store: seen.store });
    expect(flag).toBe("false");
    expect(seen.records()).toEqual({ [PATH]: { typeKey: 나, kstYear: 2027 } });
  });

  it("저장소 읽기가 던지면 던지지 않고 false 를 돌려준다", () => {
    const store: TypeSeenStore = {
      read: () => {
        throw new Error("읽기 실패");
      },
      write: () => {},
    };
    expect(typeChangeFlag({ pathKey: PATH, typeKey: 나, now: new Date("2027-03-01T00:00:00+09:00"), store })).toBe("false");
  });

  it("저장소 쓰기가 던져도 던지지 않고 기록으로 가른 true 를 돌려준다", () => {
    const store: TypeSeenStore = {
      read: () => ({ [PATH]: { typeKey: 가, kstYear: 2026 } }),
      write: () => {
        throw new Error("쓰기 실패");
      },
    };
    expect(typeChangeFlag({ pathKey: PATH, typeKey: 나, now: new Date("2027-03-01T00:00:00+09:00"), store })).toBe("true");
  });

  it("서로 다른 경로를 201개 보면 가장 먼저 본 경로가 빠지고 200개가 남는다", () => {
    const seen = memoryStore({});
    const now = new Date("2027-03-01T00:00:00+09:00");
    for (let i = 0; i < TYPE_SEEN_MAX_ENTRIES + 1; i += 1) {
      typeChangeFlag({ pathKey: `/result/p${i}`, typeKey: 가, now, store: seen.store });
    }
    const paths = Object.keys(seen.records() ?? {});
    expect(paths).toHaveLength(TYPE_SEEN_MAX_ENTRIES);
    expect(paths).not.toContain("/result/p0");
    expect(paths).toContain(`/result/p${TYPE_SEEN_MAX_ENTRIES}`);
  });

  it("200개가 찬 뒤 처음 경로를 다시 보면 그 경로는 남고 다음으로 오래된 경로가 빠진다", () => {
    const seen = memoryStore({});
    const now = new Date("2027-03-01T00:00:00+09:00");
    for (let i = 0; i < TYPE_SEEN_MAX_ENTRIES; i += 1) {
      typeChangeFlag({ pathKey: `/result/p${i}`, typeKey: 가, now, store: seen.store });
    }
    typeChangeFlag({ pathKey: "/result/p0", typeKey: 가, now, store: seen.store });
    typeChangeFlag({ pathKey: "/result/new", typeKey: 가, now, store: seen.store });
    const paths = Object.keys(seen.records() ?? {});
    expect(paths).toHaveLength(TYPE_SEEN_MAX_ENTRIES);
    expect(paths).toContain("/result/p0");
    expect(paths).not.toContain("/result/p1");
  });
});

describe("localStorageTypeSeenStore", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it("쓴 기록을 같은 저장 키에서 그대로 읽어 온다", () => {
    const store = localStorageTypeSeenStore();
    store.write({ [PATH]: { typeKey: 가, kstYear: 2026 } });
    expect(window.localStorage.getItem(TYPE_SEEN_STORAGE_KEY)).not.toBeNull();
    expect(store.read()).toEqual({ [PATH]: { typeKey: 가, kstYear: 2026 } });
  });

  it("저장된 기록이 없으면 빈 기록을 돌려준다", () => {
    expect(localStorageTypeSeenStore().read()).toEqual({});
  });

  it("저장된 값이 깨진 JSON 이면 null 을 돌려준다", () => {
    window.localStorage.setItem(TYPE_SEEN_STORAGE_KEY, "{깨짐");
    expect(localStorageTypeSeenStore().read()).toBeNull();
  });

  it("저장된 값이 객체가 아니면 null 을 돌려준다", () => {
    window.localStorage.setItem(TYPE_SEEN_STORAGE_KEY, JSON.stringify(["a"]));
    expect(localStorageTypeSeenStore().read()).toBeNull();
  });

  it("저장된 기록 가운데 모양이 틀린 항목만 빼고 돌려준다", () => {
    window.localStorage.setItem(
      TYPE_SEEN_STORAGE_KEY,
      JSON.stringify({
        [PATH]: { typeKey: 가, kstYear: 2026 },
        "/result/year-as-text": { typeKey: 가, kstYear: "2026" },
        "/result/no-type": { kstYear: 2026 },
      }),
    );
    expect(localStorageTypeSeenStore().read()).toEqual({ [PATH]: { typeKey: 가, kstYear: 2026 } });
  });

  it("저장소 접근이 막혀 읽기가 던지면 null 을 돌려준다", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("접근 거부");
    });
    expect(localStorageTypeSeenStore().read()).toBeNull();
  });

  it("저장소 쓰기가 던져도 던지지 않는다", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("용량 초과");
    });
    expect(() => localStorageTypeSeenStore().write({ [PATH]: { typeKey: 가, kstYear: 2026 } })).not.toThrow();
  });
});
