// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_DRAWS_ENDPOINT, OMIKUJI_GRADE_HEADER } from "@/server/omikuji/handle-draw";

import { FRESH_DRAW_KEY, GRADE_HEADER, postDraw, rememberFreshDraw, takeFreshDraw } from "../draw-client";

const REQUEST_KEY = "0f6c2b1e-8d7a-4c3b-9e2f-5a6b7c8d9e0f";

const ISSUED = {
  status: "issued",
  kstDay: "2026-12-01",
  drawIndex: 1,
  remaining: 2,
  resultPath: "/omikuji/result/2026-12-01/1",
  replay: false,
  visit: "first",
};
const EXHAUSTED = { status: "exhausted", kstDay: "2026-12-01", remaining: 0, lastResultPath: "/omikuji/result/2026-12-01/3" };

/** 정해진 상태 코드와 본문으로 답하는 fetch 다. */
const answering = (status: number, body: unknown) => vi.fn(async () => Response.json(body, { status })) as unknown as typeof fetch;

/** 값을 메모리에 두는 sessionStorage 대역이다. */
function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => void values.delete(key),
    setItem: (key, value) => void values.set(key, value),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("postDraw", () => {
  it("fetch 가 실패하면 network_failed 이고 500 이면 server_failed 다", async () => {
    const offline = vi.fn(async () => {
      throw new TypeError("Failed to fetch");
    }) as unknown as typeof fetch;

    expect([await postDraw(REQUEST_KEY, offline), await postDraw(REQUEST_KEY, answering(500, { status: "error", code: "store_failed" }))]).toEqual([
      { kind: "network_failed" },
      { kind: "server_failed" },
    ]);
  });

  it("409 에 소진 본문이면 exhausted 이고 본문이 깨졌으면 server_failed 다", async () => {
    expect([await postDraw(REQUEST_KEY, answering(409, EXHAUSTED)), await postDraw(REQUEST_KEY, answering(409, { status: "exhausted" }))]).toEqual([
      { kind: "exhausted", body: EXHAUSTED },
      { kind: "server_failed" },
    ]);
  });

  it("200 에 발급 본문이면 issued 이고 방문 구분이 허용 밖이면 server_failed 다", async () => {
    expect([await postDraw(REQUEST_KEY, answering(200, ISSUED)), await postDraw(REQUEST_KEY, answering(200, { ...ISSUED, visit: "later" }))]).toEqual([
      { kind: "issued", body: ISSUED },
      { kind: "server_failed" },
    ]);
  });

  it("주소를 안 주면 뽑기 주소로 json 본문 { requestKey } 하나를 POST 한다", async () => {
    const fetchImpl = answering(200, ISSUED);

    await postDraw(REQUEST_KEY, fetchImpl);

    const [url, init] = vi.mocked(fetchImpl).mock.calls[0] ?? [];
    expect([url, init?.method, new Headers(init?.headers).get("content-type"), init?.body]).toEqual([
      OMIKUJI_DRAWS_ENDPOINT,
      "POST",
      "application/json",
      JSON.stringify({ requestKey: REQUEST_KEY }),
    ]);
  });

  it("fetchImpl 을 안 주면 부를 때마다 그때의 전역 fetch 로 보낸다", async () => {
    const first = answering(200, ISSUED);
    const second = answering(409, EXHAUSTED);

    vi.stubGlobal("fetch", first);
    await postDraw(REQUEST_KEY);
    vi.stubGlobal("fetch", second);
    await postDraw(REQUEST_KEY);

    expect([vi.mocked(first).mock.calls.length, vi.mocked(second).mock.calls.length]).toEqual([1, 1]);
  });
});

describe("postDraw 의 등급 머리글", () => {
  const withGrade = (grade: string | null) =>
    vi.fn(async () => Response.json(ISSUED, { status: 200, headers: grade === null ? {} : { "x-omikuji-grade": grade } })) as unknown as typeof fetch;

  it("발급 응답 머리글의 등급을 싣고 없거나 허용 밖이면 칸을 두지 않는다", async () => {
    expect([await postDraw(REQUEST_KEY, withGrade("sohyung")), await postDraw(REQUEST_KEY, withGrade(null)), await postDraw(REQUEST_KEY, withGrade("lucky"))]).toEqual([
      { kind: "issued", body: ISSUED, grade: "sohyung" },
      { kind: "issued", body: ISSUED },
      { kind: "issued", body: ISSUED },
    ]);
  });

  it("클라이언트가 읽는 머리글 이름이 처리기가 싣는 이름과 같다", () => {
    expect(GRADE_HEADER).toBe(OMIKUJI_GRADE_HEADER);
  });
});

describe("rememberFreshDraw·takeFreshDraw", () => {
  const entry = { kstDay: "2026-12-01", drawIndex: 2, input: "alt", visit: "return", render: "webgl" } as const;

  it("남긴 새 발급 표시는 같은 날짜·회차로 한 번만 꺼낼 수 있다", () => {
    const storage = memoryStorage();

    rememberFreshDraw(entry, storage);

    expect([takeFreshDraw("2026-12-01", 2, storage), takeFreshDraw("2026-12-01", 2, storage)]).toEqual([{ input: "alt", visit: "return", render: "webgl" }, null]);
  });

  it("남긴 값에 render 가 없거나 허용 밖이면 null 이다", () => {
    const storage = memoryStorage();
    const { render: _render, ...withoutRender } = entry;
    void _render;

    storage.setItem(FRESH_DRAW_KEY, JSON.stringify(withoutRender));
    const missing = takeFreshDraw("2026-12-01", 2, storage);
    storage.setItem(FRESH_DRAW_KEY, JSON.stringify({ ...entry, render: "pending" }));
    const pending = takeFreshDraw("2026-12-01", 2, storage);

    expect([missing, pending]).toEqual([null, null]);
  });

  it("날짜나 회차가 다르면 null 이고 남긴 표시는 지워진다", () => {
    const storage = memoryStorage();

    rememberFreshDraw(entry, storage);
    const otherIndex = takeFreshDraw("2026-12-01", 3, storage);
    rememberFreshDraw(entry, storage);
    const otherDay = takeFreshDraw("2026-12-02", 2, storage);

    expect([otherIndex, otherDay, storage.getItem(FRESH_DRAW_KEY)]).toEqual([null, null, null]);
  });

  it("남긴 값의 입력 방식이 허용 밖이거나 JSON 이 깨졌으면 null 이다", () => {
    const storage = memoryStorage();

    storage.setItem(FRESH_DRAW_KEY, JSON.stringify({ ...entry, input: "wish" }));
    const badInput = takeFreshDraw("2026-12-01", 2, storage);
    storage.setItem(FRESH_DRAW_KEY, "{");
    const broken = takeFreshDraw("2026-12-01", 2, storage);

    expect([badInput, broken]).toEqual([null, null]);
  });

  it("저장소가 쓰기에서 던져도 rememberFreshDraw 는 던지지 않는다", () => {
    const storage = memoryStorage();
    storage.setItem = () => {
      throw new DOMException("QuotaExceededError");
    };

    expect(() => rememberFreshDraw(entry, storage)).not.toThrow();
  });
});
