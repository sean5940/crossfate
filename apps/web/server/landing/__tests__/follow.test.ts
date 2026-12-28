// @vitest-environment node
/** 화면만 받고 간 요청과 브라우저가 이어서 `rsc` 를 부른 방문을 가르는지 본다. 25초는 가짜 시계로 넘긴다. */
import { afterEach, describe, expect, it, vi } from "vitest";

import { capturingLandingDataset, htmlResponse, landingRequest, throwingLandingDataset } from "@/test-support/landing";

import { LANDING_SKIP_HEADERS } from "../decide";
import { cacheFollowStore, type FollowStore } from "../follow";
import { type FetchHandler, type LandingDeps, type LandingSink, withLanding } from "../landing-fetch";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.1 Mobile/15E148 Safari/604.1";
const COMMON = { "user-agent": IPHONE, "accept-language": "ko-KR", "cf-connecting-ip": "203.0.113.7", cookie: "cf_locale=ko; probe=cookie_marker_9" };
const KT = { asn: 4766, asOrganization: "Korea Telecom", country: "KR" };
const HOST = "https://crossfate.app";
const PERSON = ["person", ""];
const PAGE_ONLY = ["hidden_bot", "page_only"];

type Env = { LANDING?: LandingSink; VISIT?: LandingSink; LANDING_MODE?: string };
interface Ask {
  path?: string;
  host?: string;
  method?: string;
  headers?: Record<string, string>;
  cf?: Record<string, unknown>;
  env?: Env;
  /** 화면을 내준 곳의 표시를 볼 수 없는 다른 접속 지점으로 온다. */
  away?: boolean;
}

/** 운영 Worker 하나와 표시 저장소와 시계다. 시계는 `run` 을 부른 뒤에만 간다. */
function world(options: { store?: Partial<FollowStore> | null; visit?: LandingSink } = {}) {
  const visit = capturingLandingDataset();
  const landing = capturingLandingDataset();
  const env: Env = { LANDING: landing, VISIT: options.visit ?? visit };
  /** 뒤따른 요청이 둔 표시와 화면을 내준 표시다. */
  const marks = new Set<string>();
  const opened = new Set<string>();
  const awayMarks = new Set<string>();
  /** 화면을 내준 쪽이 표시를 찾은 때다. */
  const looked: number[] = [];
  let noting = 0;
  const log: string[] = [];
  const order: string[] = [];
  const events: { at: number; run(): Promise<unknown> }[] = [];
  const visits: Promise<unknown>[] = [];
  let now = 0;
  let release = () => {};
  const running = new Promise<void>((resolve) => (release = resolve));

  const overrides: Partial<LandingDeps> = {
    log: (line) => log.push(line),
    follow:
      options.store === null
        ? null
        : {
            put: async (url) => void (url.includes("/opened/") ? opened : marks).add(url),
            has: async (url) => {
              if (noting === 0) looked.push(now);
              return marks.has(url) || opened.has(url);
            },
            ...options.store,
          },
    wait: async (ms) => {
      await running;
      const until = now + ms;
      for (const event of events.filter(({ at }) => at > now && at <= until)) await event.run();
      now = until;
    },
  };
  const answer = htmlResponse();
  const page: FetchHandler<Env> = async () => {
    order.push("화면");
    return answer;
  };
  const handler = withLanding<Env>(page, overrides);
  const awayStore: FollowStore = { put: async (url) => void awayMarks.add(url), has: async (url) => awayMarks.has(url) };
  const awayHandler = withLanding<Env>(page, { ...overrides, follow: awayStore });

  async function ask({ path = "/guides", host = HOST, method, headers, cf = KT, env: own, away = false }: Ask) {
    const waited: Promise<unknown>[] = [];
    const waitUntil = (promise: Promise<unknown>) => {
      order.push("뒷일");
      waited.push(promise);
    };
    const request = landingRequest({ url: `${host}${path}`, method, headers: { ...COMMON, ...headers }, cf });
    const response = await (away ? awayHandler : handler)(request, { ...env, ...own }, { waitUntil });
    return { same: response === answer, waited };
  }

  /** 화면에서 뒤따른 요청 하나다. 표시를 다 둘 때까지 기다린다. */
  async function follow(options: Ask): Promise<boolean> {
    noting += 1;
    const { same, waited } = await ask(options);
    await Promise.all(waited);
    noting -= 1;
    return same;
  }
  const rowsOf = (kind: (kind: string) => boolean) => visit.points().map(({ blobs }) => blobs).filter(([name]) => kind(name ?? ""));

  return {
    marks,
    opened,
    looked,
    log,
    order,
    landing: () => landing.points(),
    visit: () => rowsOf((kind) => kind !== "followed"),
    kinds: () => rowsOf((kind) => kind !== "followed").map((blobs) => blobs.slice(0, 2)),
    /** 다른 접속 지점에서 뒤따랐다고 적은 줄이다. */
    elsewhere: () => rowsOf((kind) => kind === "followed"),
    async open(options: Ask = {}) {
      const headers = { "sec-fetch-mode": "navigate", "sec-fetch-dest": "document", ...options.headers };
      const { same, waited } = await ask({ ...options, headers });
      visits.push(...waited);
      return same;
    },
    rsc: (options: Ask = {}) => follow({ path: "/type?_rsc=1a2b", ...options, headers: { rsc: "1", ...options.headers } }),
    /** 화면의 폼을 낸다. */
    submit: (options: Ask = {}) => follow({ method: "POST", ...options, headers: { "next-action": "40ab", ...options.headers } }),
    /** 링크를 눌러 우리 화면을 통째로 연다. */
    click: (options: Ask = {}) =>
      follow({ path: "/age", ...options, headers: { "sec-fetch-site": "same-origin", "sec-fetch-mode": "navigate", "sec-fetch-dest": "document", ...options.headers } }),
    at: (ms: number, run: () => Promise<unknown>) => void events.push({ at: ms, run }),
    async run() {
      release();
      await Promise.all(visits);
    },
  };
}

const from = (path: string) => ({ referer: `${HOST}${path}` });

afterEach(() => void vi.unstubAllGlobals());

describe("화면을 내준 뒤 지켜보기", () => {
  it("화면은 바로 나가고 방문은 확인한 뒤에 한 줄만 적는다", async () => {
    const w = world();
    w.at(1500, () => w.rsc({ headers: from("/guides") }));
    w.at(1600, () => w.rsc({ headers: from("/guides") }));
    expect(await w.open()).toBe(true);
    expect(w.landing()).toHaveLength(1);
    expect(w.kinds()).toEqual([]);
    await w.run();
    expect(w.kinds()).toEqual([PERSON]);
    expect(w.log).toEqual([]);
  });

  it("뒤따르는 요청이 끝까지 없으면 화면만 받고 간 것으로 한 줄 적는다", async () => {
    const w = world();
    expect(await w.open()).toBe(true);
    expect(w.kinds()).toEqual([]);
    await w.run();
    expect(w.visit()).toEqual([["hidden_bot", "page_only", "unknown", "guides", "ko", "/guides", "", "", "", "", "KR", "phone"]]);
    expect(w.looked).toEqual([3000, 8000, 15000, 25000]);
  });

  it.each([
    [1500, [3000]],
    [3500, [3000, 8000]],
    [8500, [3000, 8000, 15000]],
    [24000, [3000, 8000, 15000, 25000]],
  ])("%i 밀리초에 뒤따르면 찾은 뒤로는 더 찾지 않는다", async (at, looked) => {
    const w = world();
    w.at(at, () => w.rsc({ headers: from("/guides") }));
    await w.open();
    await w.run();
    expect(w.kinds()).toEqual([PERSON]);
    expect(w.looked).toEqual(looked);
  });

  it("표시 두기는 안쪽 처리기를 부르기 전에 시작한다", async () => {
    const w = world();
    expect(await w.rsc({ headers: from("/guides") })).toBe(true);
    expect(w.order).toEqual(["뒷일", "화면"]);
  });
});

describe("어느 화면에서 나온 요청인지", () => {
  it.each<[string, string, Record<string, string>]>([
    ["접두어 없는 화면", "/match/X", { "next-url": "/ko/match/X" }],
    ["첫 화면", "/", { "next-url": "/ko" }],
    ["접두어를 적은 한국어 화면", "/ko/age", from("/age")],
    ["다른 언어", "/en/age", { "next-url": "/en/age" }],
    ["질의가 붙은 화면", "/age?utm_source=x", from("/age?utm_source=x")],
    ["앞 주소에 경로가 없는 소원지", "/wish/secret_id_42", { ...from("/"), "next-url": "/ko/wish/secret_id_42" }],
    ["앞 주소가 맞고 next-url 이 다른 화면", "/age", { ...from("/age"), "next-url": "/ko/birth" }],
  ])("%s(%s)은 사람이다", async (_name, path, headers) => {
    const w = world();
    w.at(1500, () => w.rsc({ headers }));
    await w.open({ path });
    await w.run();
    expect(w.kinds()).toEqual([PERSON]);
  });

  it.each<[string, Ask]>([
    ["다른 화면", { headers: from("/birth") }],
    ["다른 언어의 같은 화면", { headers: { "next-url": "/en/guides" } }],
    ["다른 나라", { headers: from("/guides"), cf: { ...KT, country: "JP" } }],
    ["다른 망", { headers: from("/guides"), cf: { ...KT, asn: 9318 } }],
    ["다른 User-Agent", { headers: { ...from("/guides"), "user-agent": IPHONE.replace("18_7", "18_6") } }],
    ["다른 사이트", { headers: { referer: "https://example.com/guides" } }],
    ["앞 주소를 모르는 요청", {}],
    ["읽을 수 없는 앞 주소", { headers: { referer: "https://", "next-url": "https://" } }],
  ])("%s에서 온 rsc 는 이 방문을 사람으로 만들지 않는다", async (_name, options) => {
    const w = world();
    w.at(1500, () => w.rsc(options));
    await w.open();
    await w.run();
    expect(w.kinds()).toEqual([PAGE_ONLY]);
  });

  it("두 머리글이 같은 화면을 가리키면 표시를 하나만 둔다", async () => {
    const w = world();
    await w.rsc({ headers: { ...from("/guides"), "next-url": "/ko/guides" } });
    expect(w.marks.size).toBe(1);
    await w.rsc({ headers: { ...from("/age"), "next-url": "/ko/birth" } });
    expect(w.marks.size).toBe(3);
  });
});

describe("스크립트가 붙기 전에 링크를 누른 방문", () => {
  it("다음 화면을 통째로 열어도 떠나온 화면의 방문은 사람이다", async () => {
    const w = world();
    w.at(1500, () => w.click({ headers: from("/guides") }));
    await w.open();
    await w.run();
    expect(w.kinds()).toEqual([PERSON]);
    expect(w.landing()).toHaveLength(1);
  });

  it.each<[string, Ask]>([
    ["다른 사이트에서 연 것", { headers: { ...from("/guides"), "sec-fetch-site": "cross-site" } }],
    ["다른 화면에서 누른 것", { headers: from("/birth") }],
    ["앞 주소만 우리 것으로 꾸민 것", { headers: { ...from("/guides"), "sec-fetch-site": "none" } }],
    ["우리 점검", { headers: { ...from("/guides"), "x-crossfate-smoke": "1" } }],
  ])("%s은 이 방문을 사람으로 만들지 않는다", async (_name, options) => {
    const w = world();
    w.at(1500, () => w.click(options));
    await w.open();
    await w.run();
    expect(w.kinds()).toEqual([PAGE_ONLY]);
  });
});

describe("화면과 다른 접속 지점으로 온 뒤따른 요청", () => {
  const AD = "/newyear/ddi?utm_source=naver&utm_medium=cpc&utm_campaign=ddi";
  const NAVER = { referer: "https://m.search.naver.com/search.naver?query=x" };

  it("화면을 내준 쪽은 바로 나감으로 적고 온 쪽은 견줄 수 있는 한 줄을 남긴다", async () => {
    const w = world();
    w.at(1500, () => w.rsc({ away: true, headers: from(AD) }));
    w.at(1600, () => w.rsc({ away: true, headers: from(AD) }));
    await w.open({ path: AD, headers: NAVER });
    await w.run();
    expect(w.kinds()).toEqual([PAGE_ONLY]);
    expect(w.elsewhere()).toHaveLength(1);
    const [pageOnly] = w.visit(), [followed] = w.elsewhere();
    expect(followed?.slice(0, 2)).toEqual(["followed", "elsewhere"]);
    // 들어온 길과 앞 호스트는 화면을 내준 쪽만 안다. 나머지 칸으로 두 줄을 견준다.
    const compared = (row: string[] | undefined) => row?.filter((_, i) => ![0, 1, 2, 6].includes(i));
    expect(compared(followed)).toEqual(compared(pageOnly));
    expect(compared(followed)).toEqual(["other", "ko", "/newyear/ddi", "naver", "cpc", "ddi", "KR", "phone"]);
  });

  it("같은 지점이면 남기지 않는다", async () => {
    const w = world();
    w.at(1500, () => w.rsc({ headers: from("/guides") }));
    w.at(9000, () => w.click({ headers: from("/guides") }));
    await w.open();
    await w.run();
    expect([w.kinds(), w.elsewhere()]).toEqual([[PERSON], []]);
  });

  it("지켜보기가 끝난 뒤에 처음 이어 온 요청도 남긴다", async () => {
    const kept = new Map<string, number>();
    let now = 0;
    const store: FollowStore = {
      put: async (url, seconds) => void kept.set(url, now + seconds * 1000),
      has: async (url) => (kept.get(url) ?? 0) > now,
    };
    const w = world({ store });
    await w.open();
    await w.run();
    now = 24_000;
    await w.rsc({ headers: from("/age") });
    now = 45_000;
    await w.submit({ headers: from("/guides") });
    expect(w.kinds()).toEqual([PAGE_ONLY]);
    expect(w.elsewhere().map((row) => row[5])).toEqual(["/age", "/guides"]);
  });

  it("망이 바뀐 사람도 남긴다", async () => {
    const w = world();
    w.at(1500, () => w.rsc({ headers: from("/guides"), cf: { ...KT, asn: 9318 } }));
    await w.open();
    await w.run();
    expect([w.kinds(), w.elsewhere().length]).toEqual([[PAGE_ONLY], 1]);
  });

  it("저장소가 실패하면 남기지 않는다", async () => {
    const has = async () => {
      throw new Error("저장소 실패");
    };
    const w = world({ store: { has } });
    expect(await w.rsc({ headers: from("/guides") })).toBe(true);
    expect(w.elsewhere()).toEqual([]);
  });
});

describe("새로 고치거나 뒤로 가서 다시 연 화면", () => {
  const AD = "/newyear/ddi?utm_source=naver&utm_medium=cpc&utm_campaign=ddi";
  /** 브라우저는 처음 들어올 때의 앞 주소를 다시 보낸다. */
  const again = { referer: "https://m.search.naver.com/search.naver?query=x", "sec-fetch-site": "same-origin", "sec-fetch-mode": "navigate", "sec-fetch-dest": "document" };

  it("새로 들어온 방문으로 세지 않는다", async () => {
    const w = world();
    w.at(1500, () => w.rsc({ headers: from(AD) }));
    await w.open({ path: AD, headers: again });
    await w.run();
    expect([w.kinds(), w.elsewhere()]).toEqual([[], []]);
    // 유입 기록은 뜻을 바꾸지 않는다.
    expect(w.landing()).toHaveLength(1);
  });

  it("밖에서 누르고 들어온 것은 센다", async () => {
    const w = world();
    w.at(1500, () => w.rsc({ headers: from(AD) }));
    await w.open({ path: AD, headers: { ...again, "sec-fetch-site": "cross-site" } });
    await w.run();
    expect(w.kinds()).toEqual([PERSON]);
  });

  it("머리글로 드러난 봇은 그대로 봇으로 적는다", async () => {
    const w = world();
    await w.open({ path: AD, headers: { ...again, "user-agent": "curl/8.7.1" } });
    await w.run();
    expect(w.kinds()).toEqual([["hidden_bot", "tool"]]);
  });
});

describe("화면에서 폼을 낸 방문", () => {
  it("미리 받기가 없었어도 사람이다", async () => {
    const w = world();
    w.at(20_000, () => w.submit({ path: "/newyear", headers: from("/newyear") }));
    await w.open({ path: "/newyear" });
    await w.run();
    expect([w.kinds(), w.elsewhere()]).toEqual([[PERSON], []]);
  });

  it("다른 지점으로 내면 그 사실을 남긴다", async () => {
    const w = world();
    w.at(20_000, () => w.submit({ path: "/newyear", headers: from("/newyear"), away: true }));
    await w.open({ path: "/newyear" });
    await w.run();
    expect([w.kinds(), w.elsewhere().length]).toEqual([[PAGE_ONLY], 1]);
  });
});

describe("표시를 두지 않는 요청", () => {
  const visitor = from("/guides");

  it("견줄 요청은 표시를 둔다", async () => {
    const w = world();
    await w.rsc({ headers: visitor });
    expect(w.marks.size).toBe(1);
  });

  it.each<[string, Ask]>([
    ["폼 제출이 아닌 POST", { method: "POST", headers: visitor }],
    ["운영이 아닌 호스트", { host: "https://crossfate-preview.example.workers.dev", headers: { referer: "https://crossfate-preview.example.workers.dev/guides" } }],
    ...LANDING_SKIP_HEADERS.map((name): [string, Ask] => [`점검 머리글 ${name}`, { headers: { ...visitor, [name]: "1" } }]),
    ["확인된 봇", { headers: visitor, cf: { ...KT, verifiedBotCategory: "Search Engine Crawler" } }],
    ["이름을 밝힌 봇", { headers: { ...visitor, "user-agent": "Mozilla/5.0 (compatible; Yeti/1.1)" } }],
    ["운영자 기기", { headers: { ...visitor, cookie: "visit_mine=1" } }],
    ["기록을 끈 때", { headers: visitor, env: { LANDING_MODE: "off" } }],
    ["시험용 capture 모드", { headers: visitor, env: { LANDING_MODE: "capture" } }],
    ["VISIT 바인딩이 없음", { headers: visitor, env: { VISIT: undefined } }],
  ])("%s", async (_name, options) => {
    const w = world();
    expect(await w.rsc(options)).toBe(true);
    expect(w.marks.size).toBe(0);
    expect(w.order).toEqual(["화면"]);
  });

  it("rsc 머리글이 없는 요청", async () => {
    const w = world();
    await w.open({ path: "/age", headers: visitor });
    expect(w.marks.size).toBe(0);
  });
});

describe("기다리지 않고 바로 적는 방문", () => {
  it("데이터를 아끼는 브라우저는 미리 받지 않으므로 머리글만 보고 사람으로 적는다", async () => {
    const w = world();
    await w.open({ headers: { "save-data": "on" } });
    expect(w.kinds()).toEqual([PERSON]);
    expect(w.order).toEqual(["화면"]);
  });

  it("데이터를 아낀다고 해도 머리글로 드러난 봇은 봇이다", async () => {
    const w = world();
    await w.open({ headers: { "save-data": "on", "user-agent": "curl/8.7.1" } });
    expect(w.kinds()).toEqual([["hidden_bot", "tool"]]);
  });

  it("머리글로 드러난 봇은 뒤에 rsc 를 불러도 한 줄만 바로 적는다", async () => {
    const w = world();
    const cf = { asn: 14618, asOrganization: "Amazon.com, Inc.", country: "US" };
    await w.open({ cf });
    expect(w.kinds()).toEqual([["hidden_bot", "datacenter"]]);
    await w.rsc({ headers: from("/guides"), cf });
    await w.run();
    expect(w.kinds()).toHaveLength(1);
  });

  it("표시 저장소가 없으면 사람으로 적지 않는다", async () => {
    const w = world({ store: null });
    expect(await w.rsc({ headers: from("/guides") })).toBe(true);
    await w.open();
    expect(w.kinds()).toEqual([PAGE_ONLY]);
    expect(w.log).toEqual([]);
  });
});

describe("저장소나 쓰기가 실패할 때", () => {
  const fail = async () => {
    throw new Error("저장소 실패");
  };

  it("찾기가 던지면 로그를 한 번 남기고 사람으로 적지 않는다", async () => {
    const w = world({ store: { has: fail } });
    expect(await w.open()).toBe(true);
    await w.run();
    expect(w.kinds()).toEqual([PAGE_ONLY]);
    expect(w.log).toEqual(["visit_follow_failed"]);
  });

  it("표시 두기가 던져도 응답은 그대로 나간다", async () => {
    const w = world({ store: { put: fail } });
    expect(await w.rsc({ headers: from("/guides") })).toBe(true);
    expect(w.log).toEqual([]);
  });

  it("기다린 뒤의 쓰기가 던져도 착지는 남고 로그만 남긴다", async () => {
    const w = world({ visit: throwingLandingDataset() });
    expect(await w.open()).toBe(true);
    await w.run();
    expect(w.landing()).toHaveLength(1);
    expect(w.log).toEqual(["visit_write_failed"]);
  });
});

describe("표시에 남는 것", () => {
  it("주소는 해시뿐이고 IP·쿠키·User-Agent·망·나라·화면 경로가 없다", async () => {
    const w = world();
    await w.open({ path: "/match/secret_id_42" });
    await w.run();
    for (const url of w.opened) expect(url).toMatch(/^https:\/\/crossfate\.app\/__visit\/opened\/[0-9a-f]{64}$/);
    expect(w.opened.size).toBe(1);
    await w.rsc({ headers: { ...from("/wish/secret_id_42"), "next-url": "/ko/match/secret_id_42" } });
    expect(w.marks.size).toBe(2);
    for (const url of w.marks) expect(url).toMatch(/^https:\/\/crossfate\.app\/__visit\/[0-9a-f]{64}$/);
    expect(w.log).toEqual([]);
  });

  it("Workers 의 기본 캐시에 빈 본문으로 정한 초만큼만 둔다", async () => {
    const saved = new Map<string, Response>();
    vi.stubGlobal("caches", { default: { put: async (url: string, response: Response) => void saved.set(url, response), match: async (url: string) => saved.get(url) } });
    const store = cacheFollowStore()!;
    const url = `${HOST}/__visit/a`;
    expect(await store.has(url)).toBe(false);
    await store.put(url, 60);
    expect(await store.has(url)).toBe(true);
    expect(saved.get(url)!.body).toBeNull();
    expect([...saved.get(url)!.headers]).toEqual([["cache-control", "max-age=60"]]);
  });

  it("기본 캐시가 없는 곳에서는 저장소도 없다", () => {
    vi.stubGlobal("caches", undefined);
    expect(cacheFollowStore()).toBeNull();
  });
});
