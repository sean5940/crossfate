/**
 * 결제 대조의 포트원 목록 조회: 기간 안에 결제 완료(PAID)가 된 결제를 GET 으로만 읽는다.
 * 취소 함수는 여기에 두지 않는다. 취소는 사람이 refund.mjs --orphan 으로 한다.
 *
 * 다건 조회의 요청(page·filter)과 응답(items·page) 모양은 포트원 V2 문서와 대조해 맞췄다.
 * 실물이 다르면 LIST_SPEC 과 요청 본문을 만드는 부분만 고친다.
 */

import { PORTONE_BASE } from "./refund-adapters.mjs";

const LIST_SPEC = {
  path: "/payments",
  firstPageNumber: 0,
  timestampType: "STATUS_CHANGED_AT",
  statuses: ["PAID"],
};

/**
 * 오류 메시지에는 상태 코드와 일반 설명만 담고 비밀은 담지 않는다.
 * @returns {{ listPaidPayments: (range: { from: string, until: string }) => Promise<{ kind: "ok", payments: object[] } | { kind: "error", message: string }> }}
 */
export function createPortoneLister({ apiSecret, storeId = null, fetchImpl = fetch, pageSize = 100, maxPages = 50 }) {
  const headers = { Authorization: `PortOne ${apiSecret}` };

  async function readPage(number, from, until) {
    const requestBody = {
      page: { number, size: pageSize },
      filter: {
        ...(storeId ? { storeId } : {}),
        timestampType: LIST_SPEC.timestampType,
        from,
        until,
        status: LIST_SPEC.statuses,
      },
    };
    const url = `${PORTONE_BASE}${LIST_SPEC.path}?requestBody=${encodeURIComponent(JSON.stringify(requestBody))}`;
    let response;
    try {
      response = await fetchImpl(url, { headers, signal: AbortSignal.timeout(30000) });
    } catch {
      return { kind: "error", message: "네트워크 오류" };
    }
    if (!response.ok) return { kind: "error", message: `HTTP ${response.status}` };
    let body;
    try {
      body = await response.json();
    } catch {
      return { kind: "error", message: "응답 본문을 읽을 수 없다" };
    }
    // 모양이 어긋난 응답을 빈 목록으로 읽으면 D1 에 없는 결제가 없다고 잘못 보고하게 된다.
    if (!Array.isArray(body?.items) || typeof body?.page?.totalCount !== "number") {
      return { kind: "error", message: "목록 응답의 모양이 다르다" };
    }
    return { kind: "ok", items: body.items, totalCount: body.page.totalCount };
  }

  return {
    async listPaidPayments({ from, until }) {
      const payments = [];
      for (let number = LIST_SPEC.firstPageNumber; number < LIST_SPEC.firstPageNumber + maxPages; number += 1) {
        const page = await readPage(number, from, until);
        if (page.kind === "error") return page;
        payments.push(...page.items);
        // 받은 쪽이 쪽 크기보다 작으면 마지막 쪽이다. 꽉 찬 쪽이면 다음 쪽을 한 번 더 읽고 빈 쪽이 오면 끝난다.
        // totalCount 로 끝을 정하지 않는다. 포트원 문서는 PageInfo 를 "반환된 페이지 결과 정보"라고만 적어
        // totalCount 가 전체 건수인지 이 쪽의 건수인지 알 수 없다. 쪽 단위 값이면 첫 쪽에서 멈춰 뒤쪽 결제를 놓친다.
        // 쪽 크기 비교는 두 해석 모두에서 맞고 포트원 CLI(portone-io/cli)의 쪽 넘김도 같은 방식이다.
        if (page.items.length < pageSize) return { kind: "ok", payments };
      }
      return { kind: "error", message: `결제 목록이 ${maxPages}쪽을 넘어 끝까지 읽지 못했다` };
    },
  };
}
