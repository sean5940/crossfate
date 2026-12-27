import { afterEach, describe, expect, it, vi } from "vitest";

const context = vi.hoisted(() => ({ cf: null as unknown, db: null as unknown }));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => {
    if (context.cf === null) throw new Error("Worker 밖");
    return { cf: context.cf };
  },
}));
vi.mock("@/lib/db", () => ({ d1Binding: () => context.db }));

afterEach(() => {
  context.cf = null;
  context.db = null;
  vi.restoreAllMocks();
});

const URL_PROBE = "https://crossfate.app/api/front-probe";
const HEADERS = {
  "cf-connecting-ip": "203.0.113.7",
  "cf-ipcountry": "TW",
  "accept-language": "zh-TW",
  cookie: "cf_locale=zh-hant; owner=secret-value",
};

describe("앞단을 지난 요청을 견주는 자리", () => {
  it("나라와 쿠키 이름은 내고 접속 주소와 쿠키 값은 내지 않는다", async () => {
    context.cf = { country: "TW", colo: "TPE", botManagement: {} };
    const { GET } = await import("@/app/api/front-probe/route");
    const response = await GET(new Request(URL_PROBE, { headers: HEADERS }));
    const text = await response.text();
    expect(JSON.parse(text)).toMatchObject({
      method: "GET", country: "TW", headerCountry: "TW", hasIp: true, colo: "TPE", acceptLanguage: "zh-TW",
      cookieNames: ["cf_locale", "owner"], hasBotInfo: true, bodyBytes: null,
    });
    expect(text).not.toContain("203.0.113.7");
    expect(text).not.toContain("secret-value");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("Worker 밖에서는 나라를 모른다고 답한다", async () => {
    const { GET } = await import("@/app/api/front-probe/route");
    expect(await (await GET(new Request(URL_PROBE))).json()).toMatchObject({ country: null, hasIp: false, hasBotInfo: false });
  });

  it("본문 길이를 세고 쿠키 두 줄을 따로 굽는다", async () => {
    const { POST } = await import("@/app/api/front-probe/route");
    const body = "가나다";
    const response = await POST(new Request(URL_PROBE, { method: "POST", body, headers: { "content-length": "9" } }));
    expect(await response.json()).toMatchObject({ method: "POST", bodyBytes: 9 });
    expect(response.headers.getSetCookie()).toHaveLength(2);
    for (const cookie of response.headers.getSetCookie()) expect(cookie).toContain("Path=/api/front-probe");
  });

  it.each(["", "10001", "abc"])("본문 길이가 %j 이면 읽지 않는다", async (length) => {
    const { POST } = await import("@/app/api/front-probe/route");
    const response = await POST(new Request(URL_PROBE, { method: "POST", body: "x", headers: { "content-length": length } }));
    expect(response.status).toBe(413);
  });
});

describe("배포 감시가 보는 자리", () => {
  const dbOf = (first: () => Promise<unknown>) => ({ prepare: () => ({ first }) });

  it("저장소를 읽으면 비어 있어도 200 이다", async () => {
    context.db = dbOf(async () => null);
    const { GET } = await import("@/app/api/release-probe/route");
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("저장소가 없거나 던지면 까닭 없이 503 이다", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { GET } = await import("@/app/api/release-probe/route");
    expect((await GET()).status).toBe(503);
    context.db = dbOf(async () => {
      throw new Error("D1_ERROR secret detail");
    });
    const response = await GET();
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("secret detail");
  });
});
