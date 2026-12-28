// @vitest-environment node
import { describe, expect, it } from "vitest";

import { landingRequest } from "@/test-support/landing";

import { hiddenBotReasonOf } from "../hidden-bot";

const KT = { asn: 4766, asOrganization: "Korea Telecom" };
const AWS = { asn: 14618, asOrganization: "Amazon.com, Inc." };
const GOOGLE = { asn: 15169, asOrganization: "Google LLC" };

/** 요즘 브라우저가 주소를 열 때 늘 보내는 머리글이다. */
const MARKS = {
  "sec-fetch-mode": "navigate",
  "sec-fetch-dest": "document",
  "sec-fetch-site": "none",
  "sec-fetch-user": "?1",
  "accept-language": "ko-KR,ko;q=0.9",
};
const BRANDS = { "sec-ch-ua": '"Chromium";v="156", "Google Chrome";v="156", "Not A(Brand";v="8"' };

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";
const ANDROID_APP = "Mozilla/5.0 (Linux; Android 16; SM-S938N Build/BP2A.250605.031.A3; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/156.0.0.0 Mobile Safari/537.36";
const UA = {
  safari27: `${IPHONE} Version/27.1 Mobile/15E148 Safari/604.1`,
  safari15:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1",
  iphoneChrome: `${IPHONE} CriOS/156.0.0.0 Mobile/15E148 Safari/604.1`,
  macSafari: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15",
  macSafari163: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.3 Safari/605.1.15",
  androidChrome: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36",
  samsung: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/30.0 Chrome/146.0.0.0 Mobile Safari/537.36",
  samsung14:
    "Mozilla/5.0 (Linux; Android 11; SAMSUNG SM-G991N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/14.0 Chrome/87.0.4280.141 Mobile Safari/537.36",
  chrome: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36",
  oldChrome: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36",
  edge: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36 Edg/156.0.0.0",
  firefox: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:150.0) Gecko/20100101 Firefox/150.0",
} as const;

function reasonOf(headers: Record<string, string>, cf: Record<string, unknown> = KT) {
  return hiddenBotReasonOf(landingRequest({ url: "https://crossfate.app/age", headers, cf }));
}

/** 머리글 이름 몇 개를 뺀 사본이다. */
function without(headers: Record<string, string>, ...names: string[]) {
  return Object.fromEntries(Object.entries(headers).filter(([name]) => !names.includes(name)));
}
const bare = (userAgent: string) => ({ "user-agent": userAgent, "accept-language": "ko-KR" });

describe("사람으로 남아야 하는 브라우저", () => {
  it.each<[string, Record<string, string>]>([
    ["아이폰 사파리 27", { "user-agent": UA.safari27, ...MARKS }],
    // 16.4 아래는 sec-fetch 를 보내지 않는다.
    ["아이폰 사파리 15", bare(UA.safari15)],
    ["맥 사파리 16.3", bare(UA.macSafari163)],
    ["맥 사파리 27", { "user-agent": UA.macSafari, ...MARKS }],
    ["아이폰 크롬", { "user-agent": UA.iphoneChrome, ...MARKS }],
    ["안드로이드 크롬", { "user-agent": UA.androidChrome, ...MARKS, ...BRANDS }],
    ["삼성 인터넷", { "user-agent": UA.samsung, ...MARKS, ...BRANDS }],
    ["데스크톱 크롬", { "user-agent": UA.chrome, ...MARKS, ...BRANDS }],
    ["데스크톱 엣지", { "user-agent": UA.edge, ...MARKS, ...BRANDS }],
    ["데스크톱 파이어폭스", { "user-agent": UA.firefox, ...MARKS }],
    ["카카오톡(아이폰)", { "user-agent": `${IPHONE} Mobile/15E148 KAKAOTALK/26.11.0 (INAPP)`, ...MARKS }],
    ["카카오톡(안드로이드)", { "user-agent": `${ANDROID_APP} KAKAOTALK/26.11.0 (INAPP)`, ...MARKS }],
    ["네이버(아이폰)", { "user-agent": `${IPHONE} Mobile/15E148 NAVER(inapp; search; 2000; 13.1.0; 16PRO)`, ...MARKS }],
    ["네이버(안드로이드)", { "user-agent": `${ANDROID_APP} NAVER(inapp; search; 2000; 13.1.0)`, ...MARKS }],
    ["인스타그램(아이폰)", { "user-agent": `${IPHONE} Mobile/15E148 Instagram 410.0.0.0.1 (iPhone17,1; iOS 18_7; ko_KR)`, ...MARKS }],
    ["인스타그램(안드로이드)", { "user-agent": `${ANDROID_APP} Instagram 410.0.0.0.1 Android (36/16; 480dpi)`, ...MARKS }],
    // 크롬 89 아래는 sec-fetch 만 보내고 sec-ch-ua 는 보내지 않는다.
    ["옛 삼성 인터넷(크롬 87)", { "user-agent": UA.samsung14, ...MARKS }],
    ["옛 데스크톱 크롬 88", { "user-agent": UA.chrome.replace("Chrome/156", "Chrome/88"), ...MARKS }],
    ["IE 11", bare("Mozilla/5.0 (Windows NT 10.0; WOW64; Trident/7.0; rv:11.0) like Gecko")],
    ["옛 오페라", bare("Opera/9.80 (Windows NT 6.1; WOW64) Presto/2.12.388 Version/12.18")],
  ])("%s", (_name, headers) => {
    expect(reasonOf(headers)).toBeNull();
  });

  // 크롬 문서와 소스는 값을 다른 띄어쓰기와 대소문자로 적는다.
  it.each(["prefetch;anonymous-client-ip", "Prefetch; anonymous-client-ip"])(
    "안드로이드 크롬이 구글 검색에서 미리 받는 요청(%s)",
    (purpose) => {
      const prefetch = { "user-agent": UA.androidChrome, ...MARKS, ...BRANDS, referer: "https://www.google.com/", "sec-purpose": purpose };
      expect(reasonOf(prefetch, GOOGLE)).toBeNull();
      // 망만 봐준다. 뒤의 규칙은 그대로 본다.
      expect(reasonOf(without(prefetch, "sec-ch-ua"), GOOGLE)).toBe("fake_chrome");
    },
  );

  it.each([
    [13335, "Cloudflare, Inc."],
    [209242, "Cloudflare London, LLC"],
    [36183, "Akamai Technologies, Inc."],
    [54113, "Fastly, Inc."],
    [714, "Apple Inc."],
  ])("아이폰의 비공개 릴레이와 WARP 가 나오는 망 %i(%s)", (asn, asOrganization) => {
    expect(reasonOf({ "user-agent": UA.safari27, ...MARKS }, { asn, asOrganization })).toBeNull();
  });

  // 번호와 이름은 RIPEstat 에서 읽었다(2026-12-28).
  it.each([
    [4766, "Korea Telecom"], [9318, "SK Broadband Co Ltd"], [9644, "SK Telecom"], [3786, "LG DACOM Corporation"],
    [17858, "LG POWERCOMM"], [17853, "LGTELECOM"], [9845, "LG HelloVision Corp."], [10036, "DLIVE"], [9457, "DREAMLINE CO."],
    [2516, "KDDI CORPORATION"], [17676, "SoftBank Corp."], [4713, "NTT DOCOMO BUSINESS,Inc."], [9605, "NTT DOCOMO, INC."],
    [2514, "NTT PC Communications, Inc."], [2527, "Sony Network Communications Inc."], [2518, "BIGLOBE Inc."], [4685, "Asahi Net"],
    [2497, "Internet Initiative Japan Inc."], [17511, "OPTAGE Inc."], [9824, "JCOM Co., Ltd."], [138384, "Rakuten Mobile Network, Inc."],
    [3462, "Data Communication Business Group"], [9924, "Taiwan Fixed Network, Telco and Network Service Provider."],
    [4780, "Digital United Inc."], [9674, "Far EastTone Telecommunication Co., Ltd."], [24158, "Taiwan Mobile Co., Ltd."],
    [17421, "Mobile Business Group"], [7470, "TRUE INTERNET Co.,Ltd."], [17552, "True Online"], [131445, "Advance Wireless Network"],
    [133481, "AIS Fibre"], [45758, "Triple T Broadband Public Company Limited"], [23969, "TOT Public Company Limited"],
    [131090, "National Telecom Public Company Limited"], [24378, "Total Access Communication PLC."],
    [45629, "JasTel Network International Gateway"], [16591, "Google Fiber Inc."],
  ])("집과 휴대폰 통신사의 망 %i(%s)", (asn, asOrganization) => {
    expect(reasonOf({ "user-agent": UA.androidChrome, ...MARKS, ...BRANDS }, { asn, asOrganization })).toBeNull();
  });

  it("망을 모르면 망 때문에 봇이라고 하지 않는다", () => {
    expect(reasonOf({ "user-agent": UA.safari27, ...MARKS }, {})).toBeNull();
    expect(hiddenBotReasonOf(landingRequest({ url: "https://crossfate.app/", headers: { "user-agent": UA.safari27, ...MARKS } }))).toBeNull();
  });
});

describe("tool: 프로그램 이름", () => {
  it.each([
    "", "curl/8.7.1", "python-requests/2.32.3", "axios/1.7.9", "node", "Go-http-client/2.0", "okhttp/4.12.0", "Ruby", "Mozilla/5.0",
    "Mozilla/5.0 (compatible; CensysInspect/1.1; +https://about.censys.io/)",
    "Mozilla/5.0 (Unknown; Linux x86_64) AppleWebKit/538.1 (KHTML, like Gecko) PhantomJS/2.1.1 Safari/538.1",
    // 엔진 이름이 없다.
    "Mozilla/5.0 (X11; Linux x86_64)", "Mozilla/5.0 (Windows NT 10.0) curl/8", "Mozilla/5.0 (compatible; MSIE 9.0; Windows NT 6.1)",
    // 브라우저 글 뒤에 프로그램 이름을 붙였다.
    `${UA.chrome} curl/8.7.1`, `${UA.firefox} axios/1.7.9`,
  ])("%j", (userAgent) => {
    expect(reasonOf({ ...MARKS, "user-agent": userAgent })).toBe("tool");
  });

  it("User-Agent 머리글이 아예 없어도 프로그램이다", () => {
    expect(reasonOf(MARKS)).toBe("tool");
  });
});

describe("not_page_open: 화면을 연 요청이 아님", () => {
  it.each([
    { "sec-fetch-mode": "cors", "sec-fetch-dest": "empty" },
    { "sec-fetch-mode": "no-cors", "sec-fetch-dest": "image" },
    { "sec-fetch-mode": "navigate", "sec-fetch-dest": "iframe" },
  ])("%j", (marks) => {
    expect(reasonOf({ "user-agent": UA.chrome, ...MARKS, ...BRANDS, ...marks })).toBe("not_page_open");
  });
});

describe("datacenter: 서버를 빌려주는 회사의 망", () => {
  const visitor = { "user-agent": UA.chrome, ...MARKS, ...BRANDS };

  it.each([
    [14618, "Amazon.com, Inc."], [396982, "Google LLC"], [8075, "Microsoft Corporation"], [16276, "OVH SAS"], [24940, "Hetzner Online GmbH"],
    // 운영에서 본 값이다. 이름에 주소가 와서 번호로만 알 수 있다.
    [132203, "6 COLLYER QUAY"],
    // 번호 목록에 없는 회사는 이름으로 안다.
    [64500, "Example Cloud Hosting Ltd"], [47583, "Hostinger International Limited"], [9287, "True Internet Data Center Company Limited"],
    [38700, "SMILESERV"],
    [21859, "Zenlayer Inc"], [54600, "PEG TECH INC"], [53667, "FranTech Solutions"],
    // 이름은 릴레이 회사지만 서버를 빌려주는 망이다(옛 Linode).
    [63949, "Akamai Connected Cloud"],
  ])("%i %s", (asn, asOrganization) => {
    expect(reasonOf(visitor, { asn, asOrganization })).toBe("datacenter");
  });

  it("구글 망은 검색에서 미리 받는 요청만 봐준다", () => {
    const prefetch = { ...visitor, "sec-purpose": "prefetch;anonymous-client-ip" };
    expect(reasonOf(visitor, GOOGLE)).toBe("datacenter");
    expect(reasonOf({ ...visitor, "sec-purpose": "prefetch" }, GOOGLE)).toBe("datacenter");
    // 구글 클라우드와 다른 회사의 망은 같은 머리글을 붙여도 봐주지 않는다.
    expect(reasonOf(prefetch, { asn: 396982, asOrganization: "Google LLC" })).toBe("datacenter");
    expect(reasonOf(prefetch, AWS)).toBe("datacenter");
  });

  it("이름이 비어 있어도 번호로 안다", () => {
    expect(reasonOf(visitor, { asn: 14061 })).toBe("datacenter");
  });
});

describe("no_browser_marks: 요즘 브라우저인데 sec-fetch 가 없음", () => {
  it.each([UA.chrome, UA.firefox, UA.safari27, UA.macSafari, UA.iphoneChrome, `${ANDROID_APP} KAKAOTALK/26.11.0 (INAPP)`])("%s", (userAgent) => {
    expect(reasonOf({ ...bare(userAgent), ...BRANDS })).toBe("no_browser_marks");
  });

  it("둘 가운데 하나만 있어도 브라우저가 보낸 것이 아니다", () => {
    expect(reasonOf({ "user-agent": UA.chrome, ...without(MARKS, "sec-fetch-dest"), ...BRANDS })).toBe("no_browser_marks");
  });
});

describe("link_preview: 앱이 받은 링크를 미리 읽음", () => {
  const opened = (path: string, headers: Record<string, string>) => hiddenBotReasonOf(landingRequest({ url: `https://crossfate.app${path}`, headers, cf: KT }));
  const app = bare(`${ANDROID_APP} NAVER(inapp; search; 2000; 13.1.0)`);

  it.each(["/newyear/r/811-goat", "/en/newyear/r/goat", "/invite/abc", "/match/abc", "/result/abc", "/santong/s/abc", "/ja/bell/abc", "/wish/abc"])(
    "%s 를 브라우저 표시 없이 열면 다른 봇과 가른다",
    (path) => {
      expect(opened(path, app)).toBe("link_preview");
    },
  );

  it.each(["/", "/newyear", "/newyear/ddi/goat", "/match", "/bell", "/zodiac-match/goat", "/guides/day-master"])(
    "누구나 찾을 수 있는 %s 는 그대로 봇이다",
    (path) => {
      expect(opened(path, app)).toBe("no_browser_marks");
    },
  );

  it("사람이 받은 링크를 누른 것은 사람이고 서버 망에서 연 것은 봇이다", () => {
    expect(opened("/newyear/r/811-goat", { "user-agent": UA.safari27, ...MARKS })).toBeNull();
    expect(hiddenBotReasonOf(landingRequest({ url: "https://crossfate.app/newyear/r/811-goat", headers: app, cf: AWS }))).toBe("datacenter");
  });
});

describe("no_language: 언어를 밝히지 않음", () => {
  it.each<Record<string, string>>([{}, { "accept-language": "" }])("%j", (language) => {
    expect(reasonOf({ "user-agent": UA.chrome, ...without(MARKS, "accept-language"), ...BRANDS, ...language })).toBe("no_language");
    expect(reasonOf({ "user-agent": UA.safari15, ...language })).toBe("no_language");
  });
});

describe("fake_chrome: 크롬이라면서 sec-ch-ua 가 없음", () => {
  it.each([UA.chrome, UA.androidChrome, UA.edge])("%s", (userAgent) => {
    expect(reasonOf({ "user-agent": userAgent, ...MARKS })).toBe("fake_chrome");
  });

  it("sec-ch-ua 는 크롬 89 부터 있어야 한다", () => {
    expect(reasonOf({ "user-agent": UA.chrome.replace("Chrome/156", "Chrome/89"), ...MARKS })).toBe("fake_chrome");
  });

  it("sec-fetch 를 보내지 않던 옛 크롬을 대는 요청도 여기서 걸린다", () => {
    expect(reasonOf(bare(UA.oldChrome))).toBe("fake_chrome");
  });
});

describe("까닭의 차례", () => {
  it("앞의 까닭을 하나씩 고치면 다음 까닭이 나온다", () => {
    const nothing = { "user-agent": "curl/8.7.1", "sec-fetch-mode": "cors" };
    expect(reasonOf(nothing, AWS)).toBe("tool");
    expect(reasonOf({ ...nothing, "user-agent": UA.chrome }, AWS)).toBe("not_page_open");
    expect(reasonOf({ "user-agent": UA.chrome }, AWS)).toBe("datacenter");
    expect(reasonOf({ "user-agent": UA.chrome })).toBe("no_browser_marks");
    expect(reasonOf({ "user-agent": UA.chrome, ...without(MARKS, "accept-language") })).toBe("no_language");
    expect(reasonOf({ "user-agent": UA.chrome, ...MARKS })).toBe("fake_chrome");
    expect(reasonOf({ "user-agent": UA.chrome, ...MARKS, ...BRANDS })).toBeNull();
  });
});
