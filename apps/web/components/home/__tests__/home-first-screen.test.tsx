// @vitest-environment jsdom
/**
 * 첫 화면을 서버가 그린 HTML 로 본다(TASK-1 V12).
 * 화면 명세의 Key 가 하나씩 있는지, 채운 주 행동이 하나인지, 결제 낱말이 없는지 확인한다.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Home, { generateMetadata } from "@/app/[locale]/page";
import { getFaq } from "@/lib/faq";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));
vi.setConfig({ testTimeout: 60_000 });

type Lang = "ko" | "en";

const S3 = "ux.crossfate_s3_design_md.01";
const EPIC = "ux.epic_20261102.01";
const FIRST = "ux.home_first_screen_ac.01";
const DRAW = "ux.ko_omikuji_2026_11.01";

const CARD_KEYS = ["personal", "match", "group"].flatMap((card) =>
  ["", "_name", "_desc"].map((part) => `${EPIC}.card_${card}${part}`),
);
const SYSTEM_KEYS = ["saju", "western", "numerology", "thai"].flatMap((slug) =>
  ["", "_name", "_desc"].map((part) => `${FIRST}.system_${slug}${part}`),
);
const COMMON_KEYS = [
  `${FIRST}.service_name`,
  `${S3}.lang_current`,
  `${EPIC}.intro_title`,
  `${S3}.lead`,
  `${EPIC}.card_list`,
  ...CARD_KEYS,
  `${S3}.feature_list`,
  `${S3}.feature_newyear`,
  `${S3}.feature_newyear_name`,
  `${S3}.feature_newyear_desc`,
  `${S3}.guides_link`,
  `${FIRST}.systems`,
  ...SYSTEM_KEYS,
  `${FIRST}.agree_notice`,
  `${DRAW}.omikuji_entry_lead`,
  `${DRAW}.omikuji_entry`,
];
const DATE_TOOL_KEYS = ["manseryeok", "iljin", "taekil"].flatMap((feature) =>
  ["", "_name", "_desc"].map((part) => `${S3}.feature_${feature}${part}`),
);
const KO_KEYS = [
  `${S3}.lang_en`,
  `${S3}.types_link`,
  ...DATE_TOOL_KEYS,
];

const PAYMENT_WORDS = /결제|환불|payment|refund|checkout|[0-9][0-9,]*\s*원|[₩$€£¥]\s*[0-9]/i;

async function firstScreen(locale: Lang): Promise<Document> {
  const html = renderToStaticMarkup(await Home({ params: Promise.resolve({ locale }) }));
  return new DOMParser().parseFromString(`<!doctype html><body>${html}</body>`, "text/html");
}

const byKey = (page: Document, key: string) => [...page.querySelectorAll(`[data-ux-key="${key}"]`)];

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "group");
  vi.useFakeTimers({ toFake: ["Date"] });
  // 약관 개정 공지가 뜨는 날이다. 공지 글까지 낱말 검사에 든다.
  vi.setSystemTime(new Date("2026-12-24T03:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("첫 화면", () => {
  it.each(["ko", "en"] as const)("%s 화면 명세의 Key 가 하나씩 있다", async (locale) => {
    const page = await firstScreen(locale);
    const expected = locale === "ko" ? [...COMMON_KEYS, ...KO_KEYS] : [...COMMON_KEYS, `${S3}.types_link`];
    expect(expected.filter((key) => byKey(page, key).length !== 1)).toEqual([]);
  });

  it("한국어 문구가 화면 명세와 같다", async () => {
    const page = await firstScreen("ko");
    const text = (key: string) => byKey(page, key)[0]?.textContent;
    expect(page.querySelector("h1")?.textContent).toBe("생년월일로 보는 내 성격, 연애, 돈 이야기");
    expect(page.querySelectorAll("h1")).toHaveLength(1);
    expect(text(`${S3}.lead`)).toBe("사주, 서양 점성술, 수비학, 태국 점성술을 한 번에 겹쳐 봐요");
    expect(text(`${S3}.feature_newyear_name`)).toBe("2027 신년 운세");
    expect(text(`${S3}.feature_newyear_desc`)).toBe("토정비결과 띠·삼재로 올해를 봐요");
    expect(text(`${S3}.guides_link`)).toBe("해설 글 모음 보기");
    expect(text(`${S3}.types_link`)).toBe("32가지 유형 모두 보기");
    expect(text(`${FIRST}.system_saju_desc`)).toBe("태어난 해·달·날·시 네 기둥으로 봐요");
    expect(text(`${FIRST}.system_western_desc`)).toBe("태어난 날 해가 지나던 별자리로 봐요");
    expect(text(`${FIRST}.system_numerology_desc`)).toBe("생년월일 숫자를 더해 나온 수로 봐요");
    expect(text(`${FIRST}.system_thai_desc`)).toBe("태어난 요일과 그날의 색으로 봐요");
    expect(text(`${FIRST}.agree_notice`)).toBe("넷이 같은 말을 하면 뚜렷한 성향으로 읽어요");
    expect(page.body.textContent).toContain("둘이 어디서 잘 맞고 어디서 부딪히는지 함께 볼 수 있어요.");
  });

  it.each(["ko", "en"] as const)("%s 화면에서 채운 주 행동은 개인 조각 하나이고 캔버스가 없다", async (locale) => {
    const page = await firstScreen(locale);
    const filled = [...page.querySelectorAll("*")].filter((node) => /(^|\s)bg-\(--kr-hongwha\)/.test(node.getAttribute("class") ?? ""));
    expect(filled.map((node) => node.getAttribute("data-ux-key"))).toEqual([`${EPIC}.card_personal`]);
    expect(page.querySelectorAll('[data-ui="button-primary"]')).toHaveLength(0);
    expect(page.querySelectorAll("canvas")).toHaveLength(0);
  });

  it.each(["ko", "en"] as const)("%s 화면의 링크가 스크립트 없이도 제 주소를 가리킨다", async (locale) => {
    const page = await firstScreen(locale);
    const prefix = locale === "ko" ? "" : "/en";
    const hrefs = [...page.querySelectorAll("a[href]")].map((a) => a.getAttribute("href"));
    const targets = [
      "/birth",
      "/birth?start=match",
      "/newyear",
      "/guides",
      "/system/saju",
      "/system/western",
      "/system/numerology",
      "/system/thai",
      "/legal/terms",
      ...(locale === "ko" ? ["/birth?start=group", "/santong", "/type"] : []),
    ];
    for (const target of targets) expect(hrefs, target).toContain(`${prefix}${target}`);
    expect(hrefs.filter((href) => href?.includes("/newyear"))).toHaveLength(1);
  });

  it("한국어 기능 입구는 신년·만세력·오늘의 일진·택일·만 나이·환갑·사주 궁합·띠 궁합·이름 궁합 순서이고 날짜 도구 셋에만 표시가 붙는다", async () => {
    const links = [...(byKey(await firstScreen("ko"), `${S3}.feature_list`)[0]?.querySelectorAll("a") ?? [])];
    expect(
      links.map((a) => [
        a.getAttribute("href"),
        a.getAttribute("data-date-tool-entry"),
        ...[...a.querySelectorAll("[data-ux-key]")].map((node) => node.textContent),
      ]),
    ).toEqual([
      ["/newyear", null, "2027 신년 운세", "토정비결과 띠·삼재로 올해를 봐요"],
      ["/manse", "manse", "만세력", "내 사주 네 기둥과 대운을 표로 봐요"],
      ["/iljin", "iljin", "오늘의 일진", "오늘이 내 일간과 어떤 날인지 봐요"],
      ["/taekil", "taekil", "택일", "이사·혼인·개업·계약 날을 골라요"],
      ["/age", null, "만 나이 계산기", "태어난 날로 오늘 나이와 띠를 봐요"],
      ["/hwangap", null, "환갑·칠순·팔순 나이", "몇 년생인지 보고 음력 생일의 양력 날짜도 찾아요"],
      ["/match", null, "사주 궁합", "두 사람 생일로 바로 보는 궁합"],
      ["/zodiac-match", null, "띠 궁합", "두 사람의 띠만 고르면 바로 나와요"],
      ["/name-match", null, "이름 궁합", "두 이름의 획수를 더해 내려가 봐요"],
    ]);
    expect(links.filter((a) => a.hasAttribute("target"))).toEqual([]);
    // 아홉이 한 묶음으로 보이려면 조각 모양이 같아야 한다.
    expect(new Set(links.map((a) => [...a.classList].sort().join(" "))).size).toBe(1);
  });

  it("영어 화면의 날짜 도구 입구 셋은 영어 글로 영어 주소를 연다", async () => {
    const links = [...(await firstScreen("en")).querySelectorAll("[data-date-tool-entry]")];
    expect(links.map((a) => [a.getAttribute("href"), a.querySelector("[data-ux-key$='_name']")?.textContent])).toEqual([
      ["/en/manse", "Saju Calculator"],
      ["/en/iljin", "Today's Iljin"],
      ["/en/taekil", "Taekil"],
    ]);
    for (const link of links) expect(link.textContent).not.toMatch(/[가-힣]/);
  });

  it("뽑기 입구는 산통 정지 그림과 대체 글을 함께 둔다", async () => {
    const page = await firstScreen("ko");
    const image = page.querySelector('img[src="/omikuji/santong/santong.webp"]');
    expect(image?.getAttribute("alt")).toBe("윗구멍으로 산가지 하나가 나온 나무 산통");
    expect(byKey(page, `${DRAW}.omikuji_entry`)[0]?.textContent).toBe("흔들어 오늘의 운세 뽑기");
    const en = await firstScreen("en");
    expect([...en.querySelectorAll("img")].map((img) => img.getAttribute("alt"))).toEqual(["A wooden fortune-stick box with one stick showing at the top"]);
    expect(byKey(en, `${DRAW}.omikuji_entry`)[0]?.getAttribute("href")).toBe("/en/santong");
  });

  it.each(["ko", "en"] as const)("%s 화면은 접힌 답·공지·메타까지 결제 낱말이 없다", async (locale) => {
    const page = await firstScreen(locale);
    expect(byKey(page, `${EPIC}.intro_title`)).toHaveLength(1);
    expect(page.querySelector('main a[href$="/legal/terms"]'), "공지 띠").not.toBeNull();
    // JSON-LD 도 같은 문답 원본을 쓰므로 script 안까지 본다.
    const meta = JSON.stringify(await generateMetadata({ params: Promise.resolve({ locale }) }));
    expect(PAYMENT_WORDS.exec(page.body.innerHTML)?.[0]).toBeUndefined();
    expect(PAYMENT_WORDS.exec(meta)?.[0]).toBeUndefined();
  });

  // 열림 표시 글자가 섞이면 FAQPage 구조화 데이터의 질문과 어긋난다.
  it.each(["ko", "en"] as const)("%s 화면의 문답 질문 줄에는 질문 글만 있다", async (locale) => {
    const page = await firstScreen(locale);
    const questions = [...page.querySelectorAll("[data-faq-question]")].map((node) => node.textContent);
    expect(questions.length).toBeGreaterThan(0);
    expect(questions).toEqual(getFaq(locale).map(({ q }) => q));
  });

  // 12월 30일 개정과 1월 8일 개정의 공지 기간 사이다.
  it("공지 기간이 아니면 공지 띠가 없다", async () => {
    vi.setSystemTime(new Date("2026-12-31T03:00:00Z"));
    expect((await firstScreen("ko")).querySelector('main a[href$="/legal/terms"]')).toBeNull();
  });

  it("한국어만 열렸으면 영어로 가는 링크가 없고 기능 입구는 남는다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko");
    const page = await firstScreen("ko");
    expect(byKey(page, `${S3}.feature_list`)).toHaveLength(1);
    expect(byKey(page, `${S3}.lang_en`)).toHaveLength(0);
  });
});
