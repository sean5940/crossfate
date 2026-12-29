import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SUPPORTED_LOCALES, isAppLocale } from "@/i18n/config";

import { footerGroups } from "../footer-links";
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
  it("한국어 바닥글은 하는 일로 다섯 묶음을 짧은 이름으로 낸다", () => {
    const groups = footerGroups("ko").map(({ title, links }) => [title, links.map(({ label, href }) => `${label} ${href}`)]);
    expect(groups).toEqual([
      [
        "새해",
        [
          "2027 신년 운세 /newyear",
          "2027년 토정비결 /newyear/tojeong",
          "2027년 띠별 운세 /newyear/ddi",
          "가족 띠와 삼재 한눈에 보기 /newyear/family",
          "2027년 삼재띠 /samjae",
          "네 나라의 조심하는 해 /careful-year",
          "2027년은 붉은 양의 해 /year/2027",
          "설날 날짜와 연휴 /seollal",
          "윷놀이 규칙과 윷 던지기 /yut",
          "연말·새해 인사말 /newyear/greetings",
          "연하장 만들기 /newyear/card",
          "이어 치는 제야의 종 /bell",
        ],
      ],
      [
        "운세와 궁합",
        [
          "만세력 /manse",
          "오늘의 일진 /iljin",
          "산통 뽑기 /santong",
          "신살 찾기 /sinsal",
          "무료 사주 궁합 /match",
          "띠 궁합 /zodiac-match",
          "이름 궁합 /name-match",
        ],
      ],
      [
        "날짜와 나이",
        [
          "2027년 달력 /calendar/2027",
          "음력 양력 변환 /lunar",
          "24절기 /jeolgi",
          "입춘첩 /jeolgi/ipchun",
          "정월대보름 달 뜨는 시각 /daeboreum",
          "만 나이 계산기와 나이표 /age",
          "환갑·칠순·팔순 나이 /hwangap",
          "띠 순서 /zodiac",
          "육십갑자 표 /ganji",
          "택일 /taekil",
          "2027년 손 없는 날 달력 /taekil/sonnal",
        ],
      ],
      ["제사", ["제사 순서 /jesa", "제사상 차림 /jesa/sang", "지방 쓰는 법 /jesa/jibang", "49재와 삼우제 날짜 /jesa/49jae"]],
      ["읽을거리", ["사주 계산 방법 /method", "해설 글 /guides", "32가지 유형 /type"]],
    ]);
  });

  it.each(SUPPORTED_LOCALES.filter(isAppLocale))("%s 바닥글은 등록표에 있는 그 언어 주소만 내고 이름이 겹치지 않는다", (locale) => {
    const known = new Set(listPublicPages().flatMap((page) => page.paths.get(locale) ?? []));
    const groups = footerGroups(locale);
    const links = groups.flatMap((group) => group.links);
    // 나이표와 환갑과 정월대보름과 설날과 윷놀이와 삼재와 신살과 절기와 입춘첩과 육십갑자와 제사 쪽 셋은 한국어에만 있다. 지방 쓰는 법과 음력 변환과 띠 순서와 네 나라의 조심하는 해와 계산 방법과 토정비결 표와 띠 궁합과 이름 궁합과 제야의 종과 두 생일 궁합과 새해 카드와 인사말은 베트남어만 빼고 있다. 한국 이름은 영어와 일본어와 번체와 태국어에만 있다. 서로 부르는 말은 영어와 일본어에만 있다.
    expect(links).toHaveLength(locale === "ko" ? 37 : locale === "en" || locale === "ja" ? 26 : locale === "vi" ? 11 : 24);
    // 갈 곳이 없는 묶음은 제목도 그리지 않는다.
    expect(groups.map(({ id }) => id)).toEqual(locale === "vi" ? ["newyear", "fortune", "dates", "reading"] : ["newyear", "fortune", "dates", "rites", "reading"]);
    expect(new Set(groups.map(({ title }) => title)).size).toBe(groups.length);
    for (const { href, label } of links) {
      expect(known.has(href), `${label} ${href}`).toBe(true);
      expect(label.trim()).not.toBe("");
    }
    expect(new Set(links.map(({ label }) => label)).size).toBe(links.length);
  });

  it("색인을 열지 않은 빌드에서는 해설 글을 빼고 낸다", () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "");
    expect(footerGroups("ko").find(({ id }) => id === "reading")?.links.map(({ key }) => key)).toEqual(["method", "type_index"]);
  });
});
