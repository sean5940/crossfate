// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { createTestSsvSigner } from "@/test-support/ad-unlock";

import { SSV_VERIFIER_KEYS_URL, createFetchSsvKeySource, parseSsvQuery, verifySsvCallback, type SsvKey, type SsvKeySource } from "../ssv";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REQUEST_ID = "fedcba9876543210fedcba9876543210";
const OTHER_REQUEST_ID = "0123456789abcdef0123456789abcdef";
const TEST_UNIT_PATH = "/1234567/crossfate_test_rewarded";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("SSV 쿼리 읽기", () => {
  it("서명 쿼리를 읽으면 custom_data·transaction_id·ad_unit·key_id 를 풀어 내고 서명 앞 글은 받은 그대로 둔다", async () => {
    const signer = await createTestSsvSigner();
    const query = signer.signedQuery({ customData: REQUEST_ID, transactionId: "tx 1/a" });

    const parsed = parseSsvQuery(query);

    expect(parsed?.callback).toEqual({
      customData: REQUEST_ID,
      transactionId: "tx 1/a",
      keyId: signer.keyId,
      adUnit: TEST_UNIT_PATH,
    });
    expect(parsed?.signedContent).toBe(query.split("&signature=")[0]);
    expect(parsed?.signature.length).toBeGreaterThan(0);
  });

  const malformed: Array<[string, (good: string) => string]> = [
    ["서명 칸이 없다", (good) => good.split("&signature=")[0] ?? ""],
    ["서명 뒤에 custom_data 를 덧붙였다", (good) => `${good}&custom_data=${OTHER_REQUEST_ID}`],
    ["key_id 칸이 없다", (good) => good.replace(/&key_id=.*$/, "")],
    ["서명과 key_id 사이에 다른 칸이 끼었다", (good) => good.replace("&key_id=", "&extra=1&key_id=")],
    ["서명이 base64 글자가 아니다", (good) => `${good.split("&signature=")[0]}&signature=!!!&key_id=1`],
    ["서명이 비었다", (good) => `${good.split("&signature=")[0]}&signature=&key_id=1`],
  ];

  it.each(malformed)("쿼리 꼴이 틀리면 null 이다: %s", async (_label, mutate) => {
    const signer = await createTestSsvSigner();
    const good = signer.signedQuery({ customData: REQUEST_ID, transactionId: "tx-1" });

    expect(parseSsvQuery(mutate(good))).toBeNull();
  });
});

describe("SSV 서명 확인", () => {
  /** 처음에는 `before` 를, `refresh` 로 부르면 `after` 를 내고 부른 방식을 쌓는 키 출처다. */
  function recordingKeys(before: readonly SsvKey[], after: readonly SsvKey[] = before) {
    const refreshFlags: boolean[] = [];
    const source: SsvKeySource = {
      keys: async (options) => {
        const refresh = options?.refresh === true;
        refreshFlags.push(refresh);
        return refresh ? after : before;
      },
    };
    return { source, refreshFlags };
  }

  it("맞는 서명이면 콜백 값을 내고 키 목록을 새로 받지 않는다", async () => {
    const signer = await createTestSsvSigner();
    const { source, refreshFlags } = recordingKeys(await signer.keySource.keys());

    const result = await verifySsvCallback(signer.signedQuery({ customData: REQUEST_ID, transactionId: "tx-1" }), source);

    expect(result).toEqual({ customData: REQUEST_ID, transactionId: "tx-1", keyId: signer.keyId, adUnit: TEST_UNIT_PATH });
    expect(refreshFlags).toEqual([false]);
  });

  it("서명된 내용을 바꾸거나 서명 바이트를 뒤집으면 null 이다", async () => {
    const signer = await createTestSsvSigner();
    const input = { customData: REQUEST_ID, transactionId: "tx-1" };
    const swapped = signer.signedQuery(input).replace(REQUEST_ID, OTHER_REQUEST_ID);

    expect(await verifySsvCallback(swapped, signer.keySource)).toBeNull();
    expect(await verifySsvCallback(signer.badSignatureQuery(input), signer.keySource)).toBeNull();
  });

  it("key_id 가 같아도 다른 키 쌍의 공개 키로는 확인되지 않아 null 이다", async () => {
    const signer = await createTestSsvSigner();
    const stranger = await createTestSsvSigner();

    const result = await verifySsvCallback(signer.signedQuery({ customData: REQUEST_ID, transactionId: "tx-1" }), stranger.keySource);

    expect(result).toBeNull();
  });

  it("서명이 base64 로는 맞아도 DER 꼴이 아니면 던지지 않고 null 이다", async () => {
    const signer = await createTestSsvSigner();
    const signed = signer.signedQuery({ customData: REQUEST_ID, transactionId: "tx-1" }).split("&signature=")[0];

    const result = await verifySsvCallback(`${signed}&signature=AAAA&key_id=${signer.keyId}`, signer.keySource);

    expect(result).toBeNull();
  });

  it("목록에 없는 key_id 는 키 목록을 새로 받아 한 번 더 찾고 새 목록에 있으면 통과한다", async () => {
    const signer = await createTestSsvSigner();
    const { source, refreshFlags } = recordingKeys([], await signer.keySource.keys());

    const result = await verifySsvCallback(signer.signedQuery({ customData: REQUEST_ID, transactionId: "tx-1" }), source);

    expect(result?.customData).toBe(REQUEST_ID);
    expect(refreshFlags).toEqual([false, true]);
  });

  it("새로 받아도 key_id 가 목록에 없으면 null 이고 새로 받기는 한 번뿐이다", async () => {
    const signer = await createTestSsvSigner();
    const { source, refreshFlags } = recordingKeys([]);

    const result = await verifySsvCallback(signer.signedQuery({ customData: REQUEST_ID, transactionId: "tx-1" }), source);

    expect(result).toBeNull();
    expect(refreshFlags).toEqual([false, true]);
  });

  it("키 목록을 받다 던지면 null 로 바꾸지 않고 그대로 올린다", async () => {
    const signer = await createTestSsvSigner();
    const source: SsvKeySource = {
      keys: async () => {
        throw new Error("키 목록 서버 오류");
      },
    };

    await expect(verifySsvCallback(signer.signedQuery({ customData: REQUEST_ID, transactionId: "tx-1" }), source)).rejects.toThrow("키 목록 서버 오류");
  });
});

describe("SSV 키 목록 출처", () => {
  const DAY_MS = 24 * 60 * 60 * 1000;
  const PEM = "-----BEGIN PUBLIC KEY-----\nQUJD\nREVG\n-----END PUBLIC KEY-----\n";
  const SPKI = "QUJDREVG";
  const OK_BODY = { keys: [{ keyId: 3335741209, base64: SPKI }] };

  function setup(body: unknown = OK_BODY) {
    let nowMs = Date.UTC(2026, 11, 1);
    const fetchImpl = vi.fn<typeof fetch>(async () => Response.json(body));
    const source = createFetchSsvKeySource({ fetchImpl, clock: { now: () => new Date(nowMs) } });
    return {
      source,
      fetchImpl,
      advance: (ms: number) => {
        nowMs += ms;
      },
    };
  }

  it("처음 부르면 정해진 주소에서 한 번 받고 숫자 key_id 는 글로, 공개 키는 base64 와 pem 어느 쪽이든 같은 값으로 낸다", async () => {
    const { source, fetchImpl } = setup({ keys: [{ keyId: 1, base64: SPKI }, { keyId: "2", pem: PEM }] });

    expect(await source.keys()).toEqual([
      { keyId: "1", spkiBase64: SPKI },
      { keyId: "2", spkiBase64: SPKI },
    ]);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledWith(SSV_VERIFIER_KEYS_URL);
  });

  it("받은 지 24시간이 되기 1밀리초 전까지는 다시 받지 않는다", async () => {
    const { source, fetchImpl, advance } = setup();
    await source.keys();
    advance(DAY_MS - 1);

    await source.keys();

    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("받은 지 정확히 24시간이 되면 다시 받는다", async () => {
    const { source, fetchImpl, advance } = setup();
    await source.keys();
    advance(DAY_MS);

    await source.keys();

    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("새로 받기(refresh)는 마지막 시도 59.999초 뒤에는 받지 않고 받아 둔 목록을 낸다", async () => {
    const { source, fetchImpl, advance } = setup();
    const first = await source.keys();
    advance(59_999);

    const again = await source.keys({ refresh: true });

    expect(again).toEqual(first);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("새로 받기(refresh)는 마지막 시도 정확히 60초 뒤에는 다시 받는다", async () => {
    const { source, fetchImpl, advance } = setup();
    await source.keys();
    advance(60_000);

    await source.keys({ refresh: true });

    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("동시에 부르면 받기 요청 하나를 함께 기다린다", async () => {
    const { source, fetchImpl } = setup();

    const results = await Promise.all([source.keys(), source.keys(), source.keys({ refresh: true })]);

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(results[1]).toEqual(results[0]);
    expect(results[2]).toEqual(results[0]);
  });

  it("받아 둔 목록이 있는데 24시간 뒤 받기가 실패하면 로그 한 줄을 남기고 낡은 목록을 낸다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { source, fetchImpl, advance } = setup();
    const first = await source.keys();
    advance(DAY_MS + 1);
    fetchImpl.mockRejectedValueOnce(new Error("offline"));

    const stale = await source.keys();

    expect(stale).toEqual(first);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("받기가 실패한 뒤 60초 안에는 낡은 목록으로 답하고 다시 받지 않는다", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { source, fetchImpl, advance } = setup();
    await source.keys();
    advance(DAY_MS + 1);
    fetchImpl.mockRejectedValueOnce(new Error("offline"));
    await source.keys();
    advance(10_000);

    await source.keys();

    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("받아 둔 목록이 없을 때 응답 코드가 실패면 던지고 다음 호출은 다시 받는다", async () => {
    const { source, fetchImpl } = setup();
    fetchImpl.mockResolvedValueOnce(new Response("", { status: 500 }));

    await expect(source.keys()).rejects.toThrow();
    const recovered = await source.keys();

    expect(recovered).toEqual([{ keyId: "3335741209", spkiBase64: SPKI }]);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("받기 함수가 동기로 던져도 다음 호출은 다시 받는다", async () => {
    const { source, fetchImpl } = setup();
    fetchImpl.mockImplementationOnce(() => {
      throw new Error("동기 오류");
    });

    await expect(source.keys()).rejects.toThrow("동기 오류");
    expect(await source.keys()).toHaveLength(1);
  });

  it.each([
    ["키가 하나도 없는 목록", { keys: [] }],
    ["keys 칸이 없는 JSON", { other: 1 }],
  ])("받아 둔 목록이 없을 때 %s 이면 던진다", async (_label, body) => {
    const { source } = setup(body);

    await expect(source.keys()).rejects.toThrow();
  });
});
