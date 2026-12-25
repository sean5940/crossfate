import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SUPPORTED_LOCALES, isAppLocale } from "@/i18n/config";

import { footerLinks } from "../footer-links";
import { listPublicPages } from "../public-pages";

vi.mock("server-only", () => ({}));

beforeEach(() => {
  // 삼재 쪽의 이름은 때를 따라 해가 바뀐다.
  vi.useFakeTimers({ now: new Date("2026-12-25T03:00:00Z"), toFake: ["Date"] });
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("바닥글 링크", () => {
  it("한국어 바닥글은 도구 열과 읽을거리 넷을 짧은 이름으로 낸다", () => {
    const { tools, reading } = footerLinks("ko");
    expect(tools.map(({ label, href }) => `${label} ${href}`)).toEqual([
      "2027 신년 운세 /newyear",
      "2027년 토정비결 /newyear/tojeong",
      "2027년 띠별 운세 /newyear/ddi",
      "연말·새해 인사말 /newyear/greetings",
      "무료 사주 궁합 /match",
      "띠 궁합 /zodiac-match",
      "이름 궁합 /name-match",
      "2027년 달력 /calendar/2027",
      "산통 뽑기 /santong",
      "만세력 /manse",
      "오늘의 일진 /iljin",
      "택일 /taekil",
      "2027년 손 없는 날 달력 /taekil/sonnal",
      "만 나이 계산기와 나이표 /age",
      "환갑·칠순·팔순 나이 /hwangap",
      "2027년 삼재띠 /samjae",
      "띠 순서 /zodiac",
      "신살 찾기 /sinsal",
      "음력 양력 변환 /lunar",
      "제사상 차림 /jesa/sang",
      "제사 순서 /jesa",
      "지방 쓰는 법 /jesa/jibang",
      "49재와 삼우제 날짜 /jesa/49jae",
      "24절기 /jeolgi",
    ]);
    expect(reading.map(({ label, href }) => `${label} ${href}`)).toEqual([
      "2027년은 붉은 양의 해 /year/2027",
      "사주 계산 방법 /method",
      "해설 글 /guides",
      "32가지 유형 /type",
    ]);
  });

  it.each(SUPPORTED_LOCALES.filter(isAppLocale))("%s 바닥글은 등록표에 있는 그 언어 주소만 내고 이름이 겹치지 않는다", (locale) => {
    const known = new Set(listPublicPages().flatMap((page) => page.paths.get(locale) ?? []));
    const links = Object.values(footerLinks(locale)).flat();
    // 나이표와 환갑과 삼재와 신살과 제사 쪽 넷과 절기 쪽은 한국어에만 있다. 2027년 소개는 영어와 일본어에도 있고 한국 이름은 영어와 일본어에만 있다. 계산 방법과 음력 변환과 띠 순서와 띠 궁합과 두 생일 궁합과 이름 궁합과 토정비결 조견표와 인사말은 셋에 모두 있다.
    expect(links).toHaveLength(locale === "ko" ? 28 : locale === "en" || locale === "ja" ? 20 : 10);
    for (const { href, label } of links) {
      expect(known.has(href), `${label} ${href}`).toBe(true);
      expect(label.trim()).not.toBe("");
    }
    expect(new Set(links.map(({ label }) => label)).size).toBe(links.length);
  });

  it("색인을 열지 않은 빌드에서는 해설 글을 빼고 낸다", () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "");
    expect(footerLinks("ko").reading.map(({ key }) => key)).toEqual(["year_info:2027", "method", "type_index"]);
  });
});
