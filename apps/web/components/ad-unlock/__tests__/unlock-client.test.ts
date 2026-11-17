// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { AD_REQUESTS_ENDPOINT } from "@/server/ad-unlock/handlers";

import { getAdRequestStatus, postAdRequest, waitForGrant } from "../unlock-client";

vi.mock("server-only", () => ({}));

type Reply = { json: unknown } | { text: string } | "reject";

interface FetchCall {
  input: string;
  init: RequestInit | undefined;
}

/** 부를 때마다 차례로 답을 내고 답이 떨어지면 마지막 답을 되풀이하는 fetch 대역이다. */
function scriptedFetch(first: Reply, ...rest: Reply[]) {
  const all = [first, ...rest];
  const calls: FetchCall[] = [];
  const fetchImpl = (async (input: string, init?: RequestInit) => {
    const reply = all[Math.min(calls.length, all.length - 1)] ?? first;
    calls.push({ input, init });
    if (reply === "reject") throw new TypeError("Failed to fetch");
    if ("text" in reply) return new Response(reply.text);
    return new Response(JSON.stringify(reply.json));
  }) as typeof fetch;
  return { fetchImpl, calls };
}

/** 기다리는 만큼 시각이 앞서가는 가상 시계다. 실제로는 기다리지 않는다. */
function virtualClock() {
  let elapsed = 0;
  const sleeps: number[] = [];
  return {
    now: () => elapsed,
    sleep: async (ms: number) => {
      sleeps.push(ms);
      elapsed += ms;
    },
    sleeps,
  };
}

const INPUT = { product: "luck-deep", subjectId: "abc123", locale: "ko" } as const;

describe("광고 열기 요청 보내기", () => {
  it("요청 발급이 created 로 돌아오면 요청 ID 를 내고 서버 처리기 주소로 JSON 본문을 보낸다", async () => {
    const { fetchImpl, calls } = scriptedFetch({ json: { status: "created", requestId: "r1" } });

    const result = await postAdRequest(INPUT, fetchImpl);

    expect(result).toEqual({ kind: "created", requestId: "r1" });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.input).toBe(AD_REQUESTS_ENDPOINT);
    expect(calls[0]?.init?.method).toBe("POST");
    expect(calls[0]?.init?.headers).toEqual({ "content-type": "application/json" });
    expect(JSON.parse(String(calls[0]?.init?.body))).toEqual(INPUT);
  });

  it("이미 열려 있다는 응답이 오면 already_open 을 낸다", async () => {
    const { fetchImpl } = scriptedFetch({ json: { status: "already_open" } });

    expect(await postAdRequest(INPUT, fetchImpl)).toEqual({ kind: "already_open" });
  });

  it("created 응답에 요청 ID 가 문자열로 없으면 server_failed 다", async () => {
    const { fetchImpl } = scriptedFetch({ json: { status: "created" } });

    expect(await postAdRequest(INPUT, fetchImpl)).toEqual({ kind: "server_failed" });
  });

  it("서버가 오류 꼴을 돌려주면 server_failed 다", async () => {
    const { fetchImpl } = scriptedFetch({ json: { status: "error", code: "ad_mode_off" } });

    expect(await postAdRequest(INPUT, fetchImpl)).toEqual({ kind: "server_failed" });
  });

  it("응답 본문이 JSON 이 아니면 던지지 않고 server_failed 다", async () => {
    const { fetchImpl } = scriptedFetch({ text: "<html>502</html>" });

    expect(await postAdRequest(INPUT, fetchImpl)).toEqual({ kind: "server_failed" });
  });

  it("요청이 네트워크에서 실패하면 던지지 않고 network_failed 다", async () => {
    const { fetchImpl } = scriptedFetch("reject");

    expect(await postAdRequest(INPUT, fetchImpl)).toEqual({ kind: "network_failed" });
  });
});

describe("요청 상태 조회", () => {
  it("서버가 돌려주는 네 가지 상태를 그대로 낸다", async () => {
    const results: unknown[] = [];
    for (const status of ["pending", "granted", "expired", "not_found"]) {
      results.push(await getAdRequestStatus("r1", scriptedFetch({ json: { status } }).fetchImpl));
    }

    expect(results).toEqual(["pending", "granted", "expired", "not_found"]);
  });

  it("모르는 상태 값이 오면 server_failed 다", async () => {
    const { fetchImpl } = scriptedFetch({ json: { status: "error", code: "store_failed" } });

    expect(await getAdRequestStatus("r1", fetchImpl)).toBe("server_failed");
  });

  it("응답 본문이 JSON 이 아니면 던지지 않고 server_failed 다", async () => {
    const { fetchImpl } = scriptedFetch({ text: "not json" });

    expect(await getAdRequestStatus("r1", fetchImpl)).toBe("server_failed");
  });

  it("요청 ID 를 주소에 인코딩해 넣고 캐시를 쓰지 않는다", async () => {
    const { fetchImpl, calls } = scriptedFetch({ json: { status: "pending" } });

    await getAdRequestStatus("a/b c", fetchImpl);

    expect(calls[0]?.input).toBe(`${AD_REQUESTS_ENDPOINT}/a%2Fb%20c`);
    expect(calls[0]?.init?.cache).toBe("no-store");
  });
});

describe("시청 확인 대기", () => {
  it("첫 조회에서 이미 확인됐으면 기다리지 않고 granted 다", async () => {
    const { fetchImpl, calls } = scriptedFetch({ json: { status: "granted" } });
    const clock = virtualClock();

    const result = await waitForGrant("r1", { fetchImpl, ...clock });

    expect(result).toBe("granted");
    expect(calls).toHaveLength(1);
    expect(clock.sleeps).toHaveLength(0);
  });

  it("20초 동안 확인이 없으면 1초 간격으로 21번 묻고 not_confirmed 다", async () => {
    const { fetchImpl, calls } = scriptedFetch({ json: { status: "pending" } });
    const clock = virtualClock();

    const result = await waitForGrant("r1", { fetchImpl, ...clock });

    expect(result).toBe("not_confirmed");
    expect(calls).toHaveLength(21);
    expect(clock.sleeps).toEqual(Array(20).fill(1000));
  });

  it("시한이 된 20초 시각의 마지막 조회에서 확인되면 granted 다", async () => {
    const pending: Reply = { json: { status: "pending" } };
    const { fetchImpl } = scriptedFetch(pending, ...Array<Reply>(19).fill(pending), { json: { status: "granted" } });

    expect(await waitForGrant("r1", { fetchImpl, ...virtualClock() })).toBe("granted");
  });

  it.each(["expired", "not_found"])("서버가 요청을 %s 로 답하면 기다리지 않고 not_confirmed 다", async (status) => {
    const { fetchImpl, calls } = scriptedFetch({ json: { status } });
    const clock = virtualClock();

    const result = await waitForGrant("r1", { fetchImpl, ...clock });

    expect(result).toBe("not_confirmed");
    expect(calls).toHaveLength(1);
    expect(clock.sleeps).toHaveLength(0);
  });

  it("연결이 연속으로 세 번 끊기면 세 번째 조회에서 멈추고 offline 이다", async () => {
    const { fetchImpl, calls } = scriptedFetch("reject");

    const result = await waitForGrant("r1", { fetchImpl, ...virtualClock() });

    expect(result).toBe("offline");
    expect(calls).toHaveLength(3);
  });

  it("연결이 두 번 끊긴 뒤 다른 응답이 끼면 끊김 횟수가 0 으로 돌아가 이어서 기다린다", async () => {
    const { fetchImpl, calls } = scriptedFetch(
      "reject",
      "reject",
      { json: { status: "pending" } },
      "reject",
      "reject",
      { json: { status: "granted" } },
    );

    const result = await waitForGrant("r1", { fetchImpl, ...virtualClock() });

    expect(result).toBe("granted");
    expect(calls).toHaveLength(6);
  });

  it("서버 오류가 계속돼도 offline 이 아니라 시한까지 묻다가 not_confirmed 다", async () => {
    const { fetchImpl, calls } = scriptedFetch({ json: { status: "error", code: "store_failed" } });

    const result = await waitForGrant("r1", { fetchImpl, ...virtualClock() });

    expect(result).toBe("not_confirmed");
    expect(calls).toHaveLength(21);
  });
});
