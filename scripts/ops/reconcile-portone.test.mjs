import { describe, expect, it, vi } from "vitest";

import { createPortoneLister } from "./reconcile-portone.mjs";

const RANGE = { from: "2026-10-01T00:00:00.000Z", until: "2026-10-09T00:00:00.000Z" };

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

function requestBodyOf(url) {
  return JSON.parse(new URL(url).searchParams.get("requestBody"));
}

function payments(count) {
  return Array.from({ length: count }, (_, index) => ({ id: `pay-${index + 1}`, status: "PAID" }));
}

// 요청한 쪽 번호와 크기에 맞춰 전체 목록을 잘라 돌려주는 모의 포트원
function pagedFetch(all) {
  return vi.fn(async (url) => {
    const { number, size } = requestBodyOf(url).page;
    return jsonResponse({ items: all.slice(number * size, (number + 1) * size), page: { totalCount: all.length } });
  });
}

describe("포트원 결제 목록 조회", () => {
  // 대조 스크립트는 읽기 전용이라 몇 쪽을 읽어도 GET 만 보내야 한다(V4: 취소 호출이 어디에도 없다).
  it("여러 쪽을 읽어도 요청이 모두 GET 이고 취소 주소가 없으며 어댑터에 취소 함수도 없다", async () => {
    const fetchImpl = pagedFetch(payments(3));
    const lister = createPortoneLister({ apiSecret: "s", fetchImpl, pageSize: 2 });
    await lister.listPaidPayments(RANGE);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    for (const [url, init] of fetchImpl.mock.calls) {
      expect([undefined, "GET"]).toContain(init.method);
      expect(url).not.toContain("/cancel");
    }
    expect(Object.keys(lister)).toEqual(["listPaidPayments"]);
  });

  // 요청 본문의 모양은 포트원 V2 문서와 대조해 맞춘 것이다. 모양을 고치면 이 테스트도 같이 고친다.
  // 인증 헤더도 한 요청의 모양이라 함께 본다.
  it("기간·결제 완료 상태·상점 아이디를 담은 requestBody 와 PortOne 인증 헤더로 요청한다", async () => {
    const fetchImpl = pagedFetch([]);
    await createPortoneLister({ apiSecret: "s3cret", storeId: "store-1", fetchImpl, pageSize: 50 }).listPaidPayments(RANGE);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url.startsWith("https://api.portone.io/payments?requestBody=")).toBe(true);
    expect(requestBodyOf(url)).toEqual({
      page: { number: 0, size: 50 },
      filter: { storeId: "store-1", timestampType: "STATUS_CHANGED_AT", from: RANGE.from, until: RANGE.until, status: ["PAID"] },
    });
    expect(init.headers.Authorization).toBe("PortOne s3cret");
  });

  // storeId 는 있을 때만 필터에 싣는다. null 을 그대로 실으면 문서에 없는 값이 요청에 섞인다.
  it("상점 아이디를 주지 않으면 filter 에 storeId 를 싣지 않는다", async () => {
    const fetchImpl = pagedFetch([]);
    await createPortoneLister({ apiSecret: "s", fetchImpl }).listPaidPayments(RANGE);
    expect(requestBodyOf(fetchImpl.mock.calls[0][0]).filter).not.toHaveProperty("storeId");
  });

  // 한 쪽에 다 담기지 않으면 받은 쪽이 쪽 크기보다 작아질 때까지 쪽 번호를 0 부터 올려 읽어야 뒤쪽 결제를 놓치지 않는다.
  it("3건이 쪽 크기 2 로 나뉘어 있으면 두 쪽을 읽고 짧은 둘째 쪽에서 끝내 3건을 모두 돌려준다", async () => {
    const fetchImpl = pagedFetch(payments(3));
    const result = await createPortoneLister({ apiSecret: "s", fetchImpl, pageSize: 2 }).listPaidPayments(RANGE);
    expect(result).toEqual({ kind: "ok", payments: payments(3) });
    expect(fetchImpl.mock.calls.map(([url]) => requestBodyOf(url).page.number)).toEqual([0, 1]);
  });

  // 오류 메시지가 로그에 남아도 비밀이 새지 않도록 상태 코드만 담는다.
  it("401 응답은 상태 코드만 담은 error 이고 비밀은 담지 않는다", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({}, 401));
    const result = await createPortoneLister({ apiSecret: "s3cret", fetchImpl }).listPaidPayments(RANGE);
    expect(result).toEqual({ kind: "error", message: "HTTP 401" });
    expect(result.message).not.toContain("s3cret");
  });

  // 모양이 어긋난 응답을 빈 목록으로 읽으면 D1 에 없는 결제가 없다고 잘못 보고하게 된다.
  it.each([
    ["totalCount 가 없는", { items: [], page: {} }],
    ["items 가 배열이 아닌", { items: "x", page: { totalCount: 0 } }],
  ])("%s 응답은 빈 목록이 아니라 error 이다", async (_, body) => {
    const fetchImpl = vi.fn(async () => jsonResponse(body));
    const result = await createPortoneLister({ apiSecret: "s", fetchImpl }).listPaidPayments(RANGE);
    expect(result.kind).toBe("error");
  });

  // 쪽마다 꽉 차서 와도 요청은 maxPages 번에서 멈추고 끝까지 못 읽었다고 알려야 한다.
  it("maxPages 쪽이 모두 꽉 차 있으면 error 이고 요청은 maxPages 번에서 멈춘다", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ items: payments(1), page: { totalCount: 100 } }));
    const result = await createPortoneLister({ apiSecret: "s", fetchImpl, pageSize: 1, maxPages: 3 }).listPaidPayments(RANGE);
    expect(result.kind).toBe("error");
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  // 건수가 쪽 크기의 배수면 마지막 꽉 찬 쪽만 보고는 끝인지 모른다. 다음 쪽을 한 번 더 읽어 빈 쪽이 오면 끝낸다.
  it("4건이 쪽 크기 2 로 꽉 찬 두 쪽이면 셋째 쪽이 비어 올 때 끝내고 4건을 모두 돌려준다", async () => {
    const fetchImpl = pagedFetch(payments(4));
    const result = await createPortoneLister({ apiSecret: "s", fetchImpl, pageSize: 2 }).listPaidPayments(RANGE);
    expect(result).toEqual({ kind: "ok", payments: payments(4) });
    expect(fetchImpl.mock.calls.map(([url]) => requestBodyOf(url).page.number)).toEqual([0, 1, 2]);
  });

  // 문서는 totalCount 가 전체 건수인지 그 쪽의 건수인지 밝히지 않는다. 쪽 단위 값으로 와도 첫 쪽에서 멈추면 안 된다.
  it("totalCount 가 그 쪽의 건수로 와도 짧은 쪽이 올 때까지 읽어 3건을 모두 돌려준다", async () => {
    const all = payments(3);
    const fetchImpl = vi.fn(async (url) => {
      const { number, size } = requestBodyOf(url).page;
      const items = all.slice(number * size, (number + 1) * size);
      return jsonResponse({ items, page: { totalCount: items.length } });
    });
    const result = await createPortoneLister({ apiSecret: "s", fetchImpl, pageSize: 2 }).listPaidPayments(RANGE);
    expect(result).toEqual({ kind: "ok", payments: all });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
});
