// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createFront, FRONT_ERROR_HEADER, FRONT_HEADER, type FrontEnv } from "../front";
import { PASS_HEADERS } from "../rules";
import { OFF_TABLE, type FrontTable } from "../table";
import front from "../worker";

const NOW = Date.UTC(2027, 0, 12, 3, 0, 0);
const HTML = "<!doctype html><html><head><title>저장본</title></head><body>글</body></html>";
const STYLED = HTML.replace("</head>", "<style>b{}</style></head>");

const TABLE: FrontTable = {
  state: "on",
  build: "build-a",
  key: "key-a",
  expiresAt: NOW + 86_400_000,
  hosts: ["crossfate.app"],
  switches: { ENABLED_LOCALES: "ko,en,ja,zh-hant,th", GLOBAL_LAUNCH: "on" },
  headers: [[["content-type", "text/html; charset=utf-8"], ["cache-control", "private, no-store"], ["vary", "rsc"]]],
  pages: Object.fromEntries(
    ["/ko", "/en", "/guides", "/santong", "/birth"].map((path) => [
      path,
      [{ from: NOW - 1000, until: NOW + 86_400_000, file: "plain", styled: "styled", headers: 0 }],
    ]),
  ),
};

type Asked = Request & { cf?: unknown };

function world(table: FrontTable = TABLE, options: { back?: (request: Request) => Promise<Response>; assetStatus?: number } = {}) {
  let now = NOW;
  const toBack: Request[] = [];
  const landing: unknown[] = [];
  const crawl: unknown[] = [];
  const visit: { blobs?: string[] }[] = [];
  const back =
    options.back ??
    (async (request: Request) =>
      new URL(request.url).pathname === "/api/snap-key"
        ? Response.json({ build: "build-a", key: "key-a" })
        : new Response("뒤가 그린 글", { status: 200, headers: { "content-type": "text/html" } }));
  const env: FrontEnv = {
    BACK: {
      fetch: async (request) => {
        toBack.push(request);
        return back(request);
      },
    },
    ASSETS: {
      fetch: async (request) => {
        const name = new URL(request.url).pathname;
        if (options.assetStatus) return new Response(null, { status: options.assetStatus });
        return new Response(name === "/_snap/styled.snap" ? STYLED : HTML, { headers: { etag: '"x"', "content-type": "application/octet-stream" } });
      },
    },
    LANDING: { writeDataPoint: (point) => void landing.push(point) },
    CRAWL: { writeDataPoint: (point) => void crawl.push(point) },
    VISIT: { writeDataPoint: (point) => void visit.push(point) },
  };
  const target = createFront(table, () => now);
  const ask = async (path: string, init: RequestInit = {}, country: string | undefined = "KR") => {
    const request: Asked = new Request(`https://crossfate.app${path}`, init);
    Object.defineProperty(request, "cf", { value: { country } });
    const pending: Promise<unknown>[] = [];
    const response = await target.fetch(request as never, env, { waitUntil: (promise) => void pending.push(promise) });
    const text = await response.text();
    await Promise.all(pending);
    return { request, response, text, front: response.headers.get(FRONT_HEADER) };
  };
  return { ask, env, toBack, landing, crawl, visit, tick: (ms: number) => void (now += ms) };
}

const pagesAsked = (requests: readonly Request[]) => requests.filter((request) => !request.url.endsWith("/api/snap-key"));

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => void vi.restoreAllMocks());

describe("꺼진 앞단", () => {
  it.each([
    ["/guides", {}, "KR"],
    ["/", { headers: { "accept-language": "en" } }, "KR"],
    ["/omikuji", {}, "KR"],
    ["/guides", {}, "CN"],
    ["/api/front-probe", { method: "POST", body: "본문" }, "TW"],
  ] as const)("%s 를 판정하지 않고 받은 요청 그대로 넘긴다", async (path, init, country) => {
    const w = world(OFF_TABLE);
    const { request, front: mark, text } = await w.ask(path, init, country);
    expect(w.toBack).toEqual([request]);
    expect(w.toBack[0]).toBe(request);
    expect(mark).toBe("off");
    expect(text).toBe("뒤가 그린 글");
    expect(w.landing).toHaveLength(0);
    expect(w.visit).toHaveLength(0);
    expect(w.crawl).toHaveLength(0);
  });

  it("저장소의 진입점은 꺼진 판이다", async () => {
    const w = world(OFF_TABLE);
    const response = await front.fetch(new Request("https://crossfate.app/guides") as never, w.env, { waitUntil: () => {} });
    expect(response.headers.get(FRONT_HEADER)).toBe("off");
  });

  it("쿠키 여러 줄과 이동 응답을 그대로 돌려주고 머리글 하나만 더한다", async () => {
    const headers = new Headers({ location: "/next", "content-type": "text/plain" });
    headers.append("set-cookie", "a=1; Path=/");
    headers.append("set-cookie", "b=2; Path=/");
    const w = world(OFF_TABLE, { back: async () => new Response(null, { status: 303, headers }) });
    const { response } = await w.ask("/guides", { method: "POST", body: "x" });
    expect(response.status).toBe(303);
    expect(response.headers.getSetCookie()).toEqual(["a=1; Path=/", "b=2; Path=/"]);
    const names = [...response.headers.keys()].filter((name) => name !== "set-cookie").sort();
    expect(names).toEqual(["content-type", "location", FRONT_HEADER].sort());
  });

  it("뒤에 닿지 못하면 표지를 단 502 를 내고 다시 부르지 않는다", async () => {
    const w = world(OFF_TABLE, {
      back: async () => {
        throw new Error("끊김");
      },
    });
    const { response } = await w.ask("/guides", { method: "POST", body: "x" });
    expect(response.status).toBe(502);
    expect(response.headers.get(FRONT_ERROR_HEADER)).toBe("1");
    expect(w.toBack).toHaveLength(1);
  });
});

describe("켜진 앞단이 저장본을 내는 요청", () => {
  it("저장본을 뜰 때의 머리글로 내고 착지를 한 번 적는다", async () => {
    const w = world();
    const { response, text, front: mark } = await w.ask("/guides?utm_source=threads&fbclid=x", { headers: { cookie: "cf_locale=ko; _ga=1; _ga_AB12=2" } });
    expect(mark).toBe("hit");
    expect(text).toBe(HTML);
    expect(response.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.has("etag")).toBe(false);
    expect(response.headers.has("x-robots-tag")).toBe(false);
    expect(pagesAsked(w.toBack)).toHaveLength(0);
    expect(w.landing).toHaveLength(1);
    expect(w.visit).toHaveLength(1);
  });

  describe("방문에 사람인지와 화면 주소를 적는 일", () => {
    const visitor = {
      "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.1 Mobile/15E148 Safari/604.1",
      "accept-language": "ko-KR",
    };
    const opening = { headers: { ...visitor, "sec-fetch-mode": "navigate", "sec-fetch-dest": "document" } };
    const following = { headers: { ...visitor, rsc: "1", referer: "https://crossfate.app/guides", "next-url": "/ko/guides" } };
    const marks = new Set<string>();
    /** 화면을 내준 표시를 뺀, 뒤따른 요청의 표시다. */
    const followed = () => [...marks].filter((url) => !url.includes("/opened/"));

    beforeEach(() => {
      marks.clear();
      vi.useFakeTimers({ toFake: ["setTimeout"] });
      vi.stubGlobal("caches", { default: { put: async (url: string) => void marks.add(url), match: async (url: string) => (marks.has(url) ? new Response() : undefined) } });
    });
    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    });

    // 나라는 비워 둔다. Node 의 Request 는 복사할 때 cf 를 잃지만 workerd 는 남긴다.
    it("저장본을 낸 뒤 rsc 가 뒤로 넘어가면 사람으로 적는다", async () => {
      const w = world();
      const visit = w.ask("/guides", opening, "");
      // 브라우저는 화면을 받은 뒤에야 다음 요청을 보낸다.
      await vi.waitFor(() => expect(marks.size).toBe(1));
      expect((await w.ask("/type?_rsc=1a2b", following, "")).front).toBe("skip:header");
      expect(followed()).toHaveLength(1);
      expect(w.visit).toHaveLength(0);
      await vi.waitFor(() => expect(vi.getTimerCount()).toBe(1));
      await vi.advanceTimersByTimeAsync(3000);
      expect((await visit).front).toBe("hit");
      expect(w.visit.map(({ blobs }) => blobs?.slice(0, 6))).toEqual([["person", "", "unknown", "guides", "ko", "/guides"]]);
    });

    it("링크를 눌러 통째로 연 요청에도 표시를 두고 띠를 연 횟수는 뒤에 맡긴다", async () => {
      const click = { headers: { ...opening.headers, "sec-fetch-site": "same-origin", referer: "https://crossfate.app/guides" } };
      const w = world();
      expect((await w.ask("/newyear/ddi/dragon", click, "")).front).not.toBe("hit");
      expect(w.toBack).toHaveLength(1);
      expect(followed()).toHaveLength(1);
      // 앞단이 내준 화면에서 누른 것이 아니라 뒤따랐다는 줄만 남는다. 띠를 연 횟수는 적지 않는다.
      await vi.waitFor(() => expect(w.visit.map(({ blobs }) => blobs?.slice(0, 2))).toEqual([["followed", "elsewhere"]]));
    });

    it("꺼진 앞단은 rsc 를 넘기면서 표시를 두지 않는다", async () => {
      const w = world(OFF_TABLE);
      expect((await w.ask("/type?_rsc=1a2b", following, "")).front).toBe("off");
      expect(marks.size).toBe(0);
    });
  });

  it("운영자 기기에도 저장본을 내고 방문만 적지 않는다", async () => {
    const w = world();
    expect((await w.ask("/guides", { headers: { cookie: "visit_mine=1; cf_locale=ko" } })).front).toBe("hit");
    expect(w.landing).toHaveLength(1);
    expect(w.visit).toHaveLength(0);
  });

  it("모양을 넣은 글은 사람이 여는 브라우저에만 준다", async () => {
    const w = world();
    expect((await w.ask("/guides", { headers: { "sec-fetch-dest": "document" } })).text).toBe(STYLED);
    expect((await w.ask("/guides", { headers: { "user-agent": "kakaotalk-scrap/1.0" } })).text).toBe(HTML);
  });

  it("언어 주소에는 뒤와 같은 언어 쿠키를 굽는다", async () => {
    const { response, front: mark } = await world().ask("/en", { headers: { "sec-fetch-dest": "document" } });
    expect(mark).toBe("hit");
    expect(response.headers.getSetCookie()).toEqual([expect.stringContaining("cf_locale=en;")]);
  });

  it("언어를 바꾼 요청에는 바꿈 신호를 글에 싣는다", async () => {
    const { text } = await world().ask("/en", { headers: { "sec-fetch-dest": "document", cookie: "cf_locale=ja" } });
    expect(text).toContain('content="switch.ja.en"');
  });

  it("로봇이 읽으면 로봇 기록만 한 번 적는다", async () => {
    const w = world();
    await w.ask("/guides", { headers: { "user-agent": "Mozilla/5.0 (compatible; Yeti/1.1)" } });
    expect(w.crawl).toHaveLength(1);
    expect(w.landing).toHaveLength(0);
  });

  it("운영이 아닌 호스트의 저장본에는 색인 막기를 붙인다", async () => {
    const host = "crossfate-front-preview.example.workers.dev";
    const target = createFront({ ...TABLE, hosts: [host] }, () => NOW);
    const response = await target.fetch(new Request(`https://${host}/guides`) as never, world().env, { waitUntil: () => {} });
    expect(response.headers.get(FRONT_HEADER)).toBe("hit");
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
  });
});

describe("켜진 앞단이 스스로 답하는 이동과 막기", () => {
  it("막는 나라에는 451 을 내고 뒤를 부르지 않는다", async () => {
    const w = world();
    const { response, front: mark } = await w.ask("/guides", {}, "CN");
    expect(response.status).toBe(451);
    expect(mark).toBe("block");
    expect(w.toBack).toHaveLength(0);
  });

  it("브라우저 언어로 옮기고 유입 표시를 지킨다", async () => {
    const w = world();
    const { response, front: mark } = await w.ask("/?utm_source=x", { headers: { "accept-language": "ja", "sec-fetch-dest": "document" } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://crossfate.app/ja?utm_source=x#cf-lr=ja.ja");
    expect(mark).toBe("move");
    expect(w.landing).toHaveLength(0);
  });

  it.each([["/zodiac", "th", "/th/zodiac"], ["/zodiac", "zh-TW", "/zh-hant/zodiac"], ["/newyear", "th", "/th/newyear"]])("번체와 태국어에도 생긴 %s 를 %s 브라우저에 맞춰 옮긴다", async (path, language, to) => {
    const { response } = await world().ask(path, { headers: { "accept-language": language, "sec-fetch-dest": "document" } });
    expect(new URL(response.headers.get("location")!).pathname).toBe(to);
  });

  it("옛 산통 주소를 옮긴다", async () => {
    const { response, front: mark } = await world().ask("/omikuji?utm_source=x");
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("/santong?utm_source=x");
    expect(mark).toBe("move");
  });
});

describe("켜진 앞단이 넘기는 요청", () => {
  it.each(PASS_HEADERS)("머리글 %s 가 있으면 넘긴다", async (name) => {
    const w = world();
    const { request, front: mark, text } = await w.ask("/guides", { headers: { [name]: "1" } });
    expect(mark).toBe("skip:header");
    expect(text).toBe("뒤가 그린 글");
    expect(w.toBack[0]).toBe(request);
    expect(w.landing).toHaveLength(0);
    expect(w.crawl).toHaveLength(0);
  });

  it.each([
    ["/guides?_rsc=1a2b", {}, "header"],
    ["/guides?page=2", {}, "query"],
    ["/guides?utm_source=a&open=1", {}, "query"],
    ["/guides", { headers: { cookie: "cf_locale=ko; owner_x=1" } }, "cookie"],
    ["/guides", { headers: { cookie: "age_ok=1" } }, "cookie"],
    ["/guides", { method: "HEAD" }, "method"],
    ["/guides", { method: "POST", body: "x" }, "method"],
    ["/guides/", {}, "page"],
    ["/constructor", {}, "page"],
    ["/santong/result/2027-01-12/3", {}, "page"],
    ["/santong/s/abc123", {}, "page"],
    ["/omikuji/s/abc123", {}, "page"],
    // 쿠키를 두는 주소다. 저장본으로 답하면 쿠키가 가지 않는다.
    ["/api/visit/mine", {}, "page"],
    ["/api/visit/mine?off=1", {}, "page"],
    ["/bell/wish", {}, "page"],
    ["/bell/wish?pay=ready", {}, "page"],
    ["/wish/AbCdEf0123456789", {}, "page"],
    ["/guides", { headers: { "x-crossfate-access-country-relay": "signed"} }, "relay"],
  ] as const)("%s %j 는 %s 때문에 넘긴다", async (path, init, reason) => {
    const w = world();
    const { request, front: mark } = await w.ask(path, init as RequestInit);
    expect(mark).toBe(`skip:${reason}`);
    expect(w.toBack).toEqual([request]);
    expect(w.landing).toHaveLength(0);
  });

  it("날마다 다른 화면은 그날의 저장본만 내고 빠진 날은 넘긴다", async () => {
    const part = { styled: null, headers: 0 };
    const day = (from: number, until: number, file: string) => ({ ...part, from: NOW + from, until: NOW + until, file });
    const w = world({ ...TABLE, pages: { "/santong": [day(0, 1000, "styled"), day(1000, 2000, "plain"), day(3000, 4000, "plain")] } });
    expect((await w.ask("/santong")).text).toBe(STYLED);
    w.tick(1000);
    expect((await w.ask("/santong")).text).toBe(HTML);
    w.tick(1000);
    expect((await w.ask("/santong")).front).toBe("skip:day");
  });

  it("모르는 호스트와 끝난 저장본과 없는 파일은 넘긴다", async () => {
    expect((await world({ ...TABLE, hosts: ["other.example"] }).ask("/guides")).front).toBe("skip:host");
    expect((await world({ ...TABLE, expiresAt: NOW }).ask("/guides")).front).toBe("skip:expired");
    expect((await world(TABLE, { assetStatus: 404 }).ask("/guides")).front).toBe("skip:asset");
  });

  it("판정하다 오류가 나면 뒤로 넘긴다", async () => {
    const broken = { ...TABLE, headers: [] };
    const w = world(broken);
    const { front: mark, text } = await w.ask("/guides");
    expect(mark).toBe("skip:error");
    expect(text).toBe("뒤가 그린 글");
  });
});

describe("뒤를 깨우며 열쇠를 보는 일", () => {
  it("저장본을 보낸 뒤 1분에 한 번만 손님 머리글 없이 부른다", async () => {
    const w = world();
    await w.ask("/guides", { headers: { cookie: "cf_locale=ko", "accept-language": "ko" } });
    await w.ask("/birth");
    expect(w.toBack).toHaveLength(1);
    expect(w.toBack[0]!.url).toBe("https://crossfate.app/api/snap-key");
    expect([...w.toBack[0]!.headers]).toEqual([["user-agent", "crossfate-wake"]]);
    w.tick(60_000);
    await w.ask("/guides");
    expect(w.toBack).toHaveLength(2);
  });

  it.each([
    ["열쇠가 다르면", async () => Response.json({ build: "build-a", key: "key-b" })],
    ["빌드가 다르면", async () => Response.json({ build: "build-b", key: "key-a" })],
    ["열쇠 주소가 없으면", async () => new Response("없음", { status: 404 })],
    ["뒤가 열쇠를 못 만들면", async () => Response.json({ error: "unavailable" }, { status: 503 })],
  ])("%s 저장본과 이동을 멈추고 넘기기만 한다", async (_name, back) => {
    const w = world(TABLE, { back });
    expect((await w.ask("/guides")).front).toBe("hit");
    expect((await w.ask("/guides")).front).toBe("skip:key");
    expect((await w.ask("/", { headers: { "accept-language": "ja" } })).front).toBe("skip:key");
  });

  it("뒤에 닿지 못한 것만으로는 멈추지 않는다", async () => {
    const w = world(TABLE, {
      back: async () => {
        throw new Error("끊김");
      },
    });
    expect((await w.ask("/guides")).front).toBe("hit");
    expect((await w.ask("/guides")).front).toBe("hit");
  });
});
