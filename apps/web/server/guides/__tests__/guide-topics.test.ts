import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { listPublicPages } from "@/server/seo/public-pages";

import { getGuideArticles } from "../guide-source";
import { guideTopics, TOPIC_PAGES } from "../guide-topics";
import { GUIDE_LANGS, type GuideLang } from "../guide-types";

vi.mock("server-only", () => ({}));

beforeEach(() => {
  // 삼재 쪽의 이름은 때를 따라 해가 바뀐다.
  vi.useFakeTimers({ now: new Date("2026-12-28T03:00:00Z"), toFake: ["Date"] });
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const keysOf = (lang: GuideLang) => Object.fromEntries(guideTopics(lang).map(({ id, links }) => [id, links.map(({ key }) => key)]));

describe("해설 글 목록 아래의 주제 묶음", () => {
  it("한국어는 네 묶음을 그 쪽의 제목으로 낸다", () => {
    expect(guideTopics("ko").map(({ title, links }) => [title, links.map((link) => `${link.title} ${link.href}`)])).toEqual([
      ["계산이 궁금할 때", ["사주 계산 방법 /method", "음력 양력 변환 /lunar", "육십갑자 표 /ganji", "띠 순서 /zodiac", "24절기 /jeolgi", "신살 찾기 /sinsal"]],
      ["띠와 유형", ["사주·별자리·수비학·태국 점성술로 본 32가지 유형 /type", "띠 궁합 /zodiac-match", "2027년 띠별 운세 /newyear/ddi", "2027년 삼재띠 /samjae"]],
      [
        "집안 행사와 명절",
        [
          "제사 순서 /jesa",
          "지방 쓰는 법 /jesa/jibang",
          "49재와 삼우제 날짜 /jesa/49jae",
          "환갑·칠순·팔순 나이 /hwangap",
          "설날 날짜와 연휴 /seollal",
          "정월대보름 달 뜨는 시각 /daeboreum",
        ],
      ],
      ["한국 이름과 말", ["연말·새해 인사말 /newyear/greetings"]],
    ]);
  });

  it("그 언어에 있는 쪽만 나오고 갈 곳이 없는 묶음은 빠진다", () => {
    expect(keysOf("en")).toEqual({
      topicCalculation: ["method", "lunar", "zodiac"],
      topicSigns: ["type_index", "zodiac_match_index", "newyear_ddi_index"],
      topicFamily: ["jesa_jibang"],
      topicKorean: ["korean_name_how", "what_to_call", "newyear_greetings"],
    });
    expect(keysOf("vi")).toEqual({ topicSigns: ["type_index", "newyear_ddi_index"] });
  });

  it.each(GUIDE_LANGS)("%s 링크는 모두 등록표에 있는 그 언어의 쪽이고 제목과 설명이 있다", (lang) => {
    const open = new Set(listPublicPages().flatMap((page) => page.paths.get(lang) ?? []));
    const links = guideTopics(lang).flatMap((topic) => topic.links);
    expect(links.length).toBeGreaterThan(0);
    expect(links.filter(({ href }) => !open.has(href))).toEqual([]);
    expect(links.filter(({ title, note }) => title.trim() === "" || note.trim() === "" || title === note)).toEqual([]);
    expect(new Set(links.map(({ href }) => href)).size).toBe(links.length);
    expect(guideTopics(lang).every(({ title }) => title.trim() !== "")).toBe(true);
  });

  it("묶음과 글에 적은 열쇠가 모두 등록표에 있다", () => {
    const known = new Set(listPublicPages().map(({ key }) => key));
    expect(Object.values(TOPIC_PAGES).flat().filter((key) => !known.has(key))).toEqual([]);
    const linked = getGuideArticles().flatMap(({ lang, slug, body }) =>
      body.flatMap((block) => (block.kind === "link" && !known.has(block.to) ? [`${lang}/${slug}: ${block.to}`] : [])),
    );
    expect(linked).toEqual([]);
  });
});
