/**
 * 착지로 적은 요청이 사람의 브라우저인지 이름을 숨긴 봇인지 가르는 판정 모듈이다.
 * IP 는 읽지 않는다. 망 번호, 망 이름, User-Agent 는 판정에만 쓰고 까닭 이름 하나만 돌려준다.
 * Worker 가 번들로 읽으므로 `@/` 별칭을 쓰지 않는다.
 * 한글 주석은 배열과 정규식 안에 두지 않는다. 묶음에 그대로 남아 서버 메모리를 두 배로 쓴다.
 */
import { pathGroupOf } from "../../lib/traffic/landing-classify.ts";
import { crawlPathOf } from "./crawl.ts";

/**
 * 위에서부터 먼저 맞는 것을 쓴다. 이름은 기록에 그대로 남으므로 바꾸지 않는다.
 * `page_only` 는 머리글로 정하지 않는다. 화면을 준 뒤 뒤따른 요청이 없을 때 landing-fetch.ts 가 붙인다.
 */
export const HIDDEN_BOT_REASONS = [
  "tool",
  "not_page_open",
  "datacenter",
  "no_browser_marks",
  "no_language",
  "fake_chrome",
  "page_only",
  "link_preview",
] as const;
export type HiddenBotReason = (typeof HIDDEN_BOT_REASONS)[number];

/**
 * 브라우저는 모두 `Mozilla/5.0 (기기 …)` 꼴로 시작한다. 옛 오페라만 자기 이름을 쓴다.
 * `curl/8.7` 이나 `axios/1.7` 처럼 이 꼴이 아니면 프로그램이다. 이름을 하나씩 적어 두지 않아도 된다.
 */
const BROWSER_UA_START = /^(?:Mozilla\/\d\.\d \(|Opera\/)/;

/** 브라우저는 화면을 그리는 엔진 이름도 적는다. `Mozilla/5.0 (X11; Linux x86_64)` 처럼 괄호에서 끝나면 프로그램이다. */
const ENGINE_UA = /AppleWebKit|Gecko|Trident|Presto/;

/** 브라우저 꼴 안에 적힌 프로그램 이름이다. `compatible;` 은 옛 IE 말고는 프로그램이 자기를 밝힐 때 쓴다. */
const TOOL_UA =
  /python|scrapy|phantomjs|selenium|puppeteer|playwright|\b(?:curl|wget|axios|node-fetch|undici|go-http-client|libwww-perl)\/|compatible;(?! MSIE)/i;

/** RIPEstat 에서 이름을 확인한 번호다(2026-12-28). 망 이름이 비어 올 때도 알아보려고 둔다. */
const SERVER_RENTAL_ASNS: ReadonlySet<number> = new Set([
  7224, 8987, 14618, 16509, // Amazon
  15169, 19527, 396982, // Google
  8068, 8075, // Microsoft
  31898, // Oracle
  14061, // DigitalOcean
  16276, // OVH
  24940, 213230, // Hetzner
  20473, // Vultr
  40021, 51167, 141995, // Contabo
  12876, // Scaleway
  37963, 45102, // Alibaba
  45090, 132203, // Tencent
  55990, 136907, // Huawei Cloud
  28753, 30633, 59253, 60781, 396362, // Leaseweb
  8560, // IONOS
  26496, 398101, // GoDaddy
  33070, // Rackspace
  36352, // ColoCrossing
  9009, // M247
  60068, 212238, // Datacamp
  40676, // Psychz
  7979, // Servers.com
  199524, 202422, // Gcore
  49505, // Selectel
  135377, // UCloud
  62240, // Clouvider
  23576, // NAVER Cloud
  9286, // KINX
  38700, // SMILESERV
  7684, 9370, 9371, // SAKURA Internet
  21859, // Zenlayer
  54600, // PEG TECH
  53667, // FranTech
  63949, // Linode
]);

/**
 * 번호 목록에 없는 회사를 이름으로 알아본다. 집과 휴대폰 통신사 이름에 드는 낱말(telecom, internet, network,
 * data communication, broadband)은 쓰지 않는다. 구글은 집 인터넷(Google Fiber)이 따로 있어 회사 이름까지 본다.
 */
const SERVER_RENTAL_NAME =
  /cloud|hosting|\bhost|\bvps\b|\bservers?\b|colocation|data ?cent(?:er|re)|amazon\.com|amazon (?:data|technologies)|\baws\b|google llc|microsoft|oracle|digitalocean|\bovh|hetzner|vultr|constant company|contabo|scaleway|alibaba|aliyun|tencent|leaseweb|ionos|godaddy|colocrossing|\bm247|datacamp|psychz|g-?core|selectel|clouvider|namecheap|\bkinx\b|smileserv|gabia|cafe24|sakura internet/i;

/**
 * 아이폰의 비공개 릴레이와 WARP 가 나오는 망이다. 사람이 이 망으로 들어온다.
 * 이름으로만 봐준다. Linode 는 이름이 `Akamai Connected Cloud` 라도 서버를 빌려주므로 번호로 먼저 가른다.
 */
const RELAY_NAME = /cloudflare|akamai|fastly|\bapple\b/i;

/** 앱 안에서 여는 브라우저다. 앱에 따라 `sec-ch-ua` 를 보내지 않는다. */
const IN_APP_UA =
  /; wv\)|KAKAOTALK|NAVER\(inapp|DaumApps|Instagram|Barcelona|FBAN|FBAV|FB_IAB|\bLine\/|BAND\/|Twitter|TikTok|musical_ly|BytedanceWebview|MicroMessenger|Snapchat/i;

type NetworkCf = { asn?: unknown; asOrganization?: unknown };

/** 보낸 쪽을 가리는 데 읽는 것만 적은 요청이다. */
type Sender = { headers: Pick<Headers, "get">; cf?: unknown };

/**
 * 안드로이드 크롬은 구글 검색 결과를 구글의 대리 서버로 미리 받는다. 손님이 누르면 이때 받은 글을 쓴다.
 * 그래서 구글 망에서 왔어도 머리글만으로 봇이라 하지 않는다. 다만 뒤따르는 요청은 손님의 망에서 와서 대개 `page_only` 가 된다.
 * 대리 서버는 AS15169 에 있다. 손님에게 빌려주는 구글 클라우드(AS396982)는 봐주지 않는다.
 */
function fromGooglePrefetchProxy(request: Sender, asn: unknown): boolean {
  return Number(asn) === 15169 && /anonymous-client-ip/i.test(request.headers.get("sec-purpose") ?? "");
}

function fromServerRental(request: Sender): boolean {
  const cf = request.cf as NetworkCf | undefined;
  const name = typeof cf?.asOrganization === "string" ? cf.asOrganization : "";
  if (fromGooglePrefetchProxy(request, cf?.asn)) return false;
  if (SERVER_RENTAL_ASNS.has(Number(cf?.asn))) return true;
  return !RELAY_NAME.test(name) && SERVER_RENTAL_NAME.test(name);
}

/** User-Agent 가 밝힌 판이 `sec-fetch-*` 를 늘 보내는 판인지 본다. 판을 모르면 아니라고 본다. */
function shouldSendFetchMarks(userAgent: string): boolean {
  const atLeast = (pattern: RegExp, major: number, minor = 0): boolean => {
    const found = pattern.exec(userAgent);
    if (found === null) return false;
    const [foundMajor, foundMinor] = [Number(found[1]), Number(found[2] ?? 0)];
    return foundMajor > major || (foundMajor === major && foundMinor >= minor);
  };
  // 아이폰과 아이패드는 어느 브라우저든 사파리 엔진을 쓰므로 운영체제 판을 본다.
  if (/iPhone|iPad|iPod/.test(userAgent)) return atLeast(/ OS (\d+)_(\d+)/, 16, 4);
  return atLeast(/Chrome\/(\d+)/, 80) || atLeast(/Firefox\/(\d+)/, 90) || atLeast(/Version\/(\d+)\.(\d+)[^)]* Safari\//, 16, 4);
}

/** 크롬은 89 부터 `sec-ch-ua` 를 보낸다. 앱 안 브라우저는 판과 상관없이 빠뜨리기도 한다. */
function shouldSendBrands(userAgent: string, hasFetchMarks: boolean): boolean {
  const chrome = /Chrome\/(\d+)/.exec(userAgent);
  if (chrome === null || IN_APP_UA.test(userAgent)) return false;
  // 옛 크롬이라면서 sec-fetch 도 없으면 흉내로 본다. 운영에서 크롬 58 이라고 하는 요청이 서버 망에서 왔다.
  return Number(chrome[1]) >= 89 || !hasFetchMarks;
}

/**
 * 아이디가 든 주소를 열었는지 본다. 검색에 나오지 않으므로 보내거나 복사한 사람이 있어야 열린다.
 * 이런 주소를 브라우저 표시 없이 여는 것은 대개 휴대폰의 앱이 받은 링크를 미리 읽는 것이다. 그래서 다른 봇과 섞지 않는다.
 */
function opensSharedLink(request: Request): boolean {
  const { pathname } = new URL(request.url);
  return crawlPathOf(pathname, pathGroupOf(pathname).locale).endsWith("/*");
}

function fromTool(userAgent: string): boolean {
  return !BROWSER_UA_START.test(userAgent) || !ENGINE_UA.test(userAgent) || TOOL_UA.test(userAgent);
}

/** 사람의 기기가 아니라 프로그램이나 빌려 쓰는 서버가 보냈는지 본다. 화면을 여는 요청이 아니어도 쓸 수 있다. */
export function sentByMachine(request: Sender): boolean {
  return fromTool(request.headers.get("user-agent") ?? "") || fromServerRental(request);
}

/** 머리글로 봇임이 드러나면 까닭 하나를, 사람의 브라우저로 보이면 null 을 낸다. */
export function hiddenBotReasonOf(request: Request): HiddenBotReason | null {
  const { headers } = request;
  const userAgent = headers.get("user-agent") ?? "";
  const mode = headers.get("sec-fetch-mode");
  const dest = headers.get("sec-fetch-dest");
  const hasFetchMarks = mode !== null && dest !== null;

  if (fromTool(userAgent)) return "tool";
  if ((mode !== null && mode !== "navigate") || (dest !== null && dest !== "document")) return "not_page_open";
  if (fromServerRental(request)) return "datacenter";
  if (!hasFetchMarks && shouldSendFetchMarks(userAgent)) return opensSharedLink(request) ? "link_preview" : "no_browser_marks";
  if ((headers.get("accept-language") ?? "").trim() === "") return "no_language";
  if (!headers.has("sec-ch-ua") && shouldSendBrands(userAgent, hasFetchMarks)) return "fake_chrome";
  return null;
}
