import { describe, expect, it } from "vitest";

import {
  formatPastRoundLine,
  OMIKUJI_DRAW_COPY_KO,
  OMIKUJI_HEAD_COPY_KO,
  OMIKUJI_KO_VISIBLE_STRING_KEYS,
  OMIKUJI_RESULT_COPY_KO,
  OMIKUJI_SHARED_COPY_KO,
  OMIKUJI_SLIP_FRAME_COPY_KO,
  OMIKUJI_SLIP_RESULT_COPY_KO,
  stickNumberLabel,
} from "../../components/omikuji/copy";
import { OMIKUJI_HIDDEN_TERMS } from "../../content/omikuji/slips-v2.ko";
import homeEntry from "../../i18n/ko/home-omikuji-entry.json";
import ui from "../../i18n/ko/ui.json";
import { publicPageHeading, publicPageTitle } from "../../server/seo/page-seo";
import type { PublicPage } from "../../server/seo/public-pages";
import { resolveOmikujiKoString } from "../omikuji-ko-strings";

describe("resolveOmikujiKoString", () => {
  it.each([
    ["ui:share.match.note", ui.share.match.note],
    ["home-omikuji-entry:homeOmikujiEntry.lead", homeEntry.homeOmikujiEntry.lead],
    ["copy:OMIKUJI_DRAW_COPY_KO.lead", OMIKUJI_DRAW_COPY_KO.lead],
  ])("%s 는 그 출처의 문자열을 낸다", (key, expected) => {
    expect(resolveOmikujiKoString(key)).toBe(expected);
  });

  it.each([
    ["copy:stickNumberLabel", stickNumberLabel(1)],
    ["copy:OMIKUJI_DRAW_COPY_KO.remaining", OMIKUJI_DRAW_COPY_KO.remaining(1)],
    ["copy:OMIKUJI_RESULT_COPY_KO.ordinal", OMIKUJI_RESULT_COPY_KO.ordinal(1)],
    ["copy:OMIKUJI_SHARED_COPY_KO.pageTitle", OMIKUJI_SHARED_COPY_KO.pageTitle("대길")],
    ["copy:formatPastRoundLine", formatPastRoundLine("2026-12-21", 1)],
  ])("함수 값 %s 는 대표 인자로 부른 결과를 낸다", (key, expected) => {
    expect(resolveOmikujiKoString(key)).toBe(expected);
  });

  it.each([
    ["없는 접두", "nope:share.match.note"],
    ["접두 없음", "share.match.note"],
    ["없는 경로", "ui:share.match.nope"],
    ["문자열이 아닌 묶음", "ui:share.match"],
    ["물려받은 이름", "ui:constructor.name"],
    ["문자열 속의 이름", "copy:OMIKUJI_DRAW_COPY_KO.lead.length"],
  ])("%s 이면 undefined 다", (_name, key) => {
    expect(resolveOmikujiKoString(key)).toBeUndefined();
  });
});

describe("한국어 뽑기 화면에 보이는 문자열", () => {
  it("목록의 키가 모두 빈칸 없는 문자열로 풀리고 겹치는 키가 없다", () => {
    const unresolved = OMIKUJI_KO_VISIBLE_STRING_KEYS.filter((key) => !resolveOmikujiKoString(key)?.trim());

    expect(OMIKUJI_KO_VISIBLE_STRING_KEYS.length).toBeGreaterThan(0);
    expect(unresolved).toEqual([]);
    expect(new Set(OMIKUJI_KO_VISIBLE_STRING_KEYS).size).toBe(OMIKUJI_KO_VISIBLE_STRING_KEYS.length);
  });

  it("뽑기·쪽지 결과 문구 묶음의 칸이 하나도 목록에서 빠지지 않는다", () => {
    const leaves = (value: object, path: string): string[] =>
      Object.entries(value).flatMap(([name, child]) =>
        typeof child === "object" && child !== null ? leaves(child, `${path}.${name}`) : [`${path}.${name}`],
      );
    const listed = new Set(OMIKUJI_KO_VISIBLE_STRING_KEYS);
    const missing = [
      ...leaves(OMIKUJI_DRAW_COPY_KO, "copy:OMIKUJI_DRAW_COPY_KO"),
      ...leaves(OMIKUJI_SLIP_FRAME_COPY_KO, "copy:OMIKUJI_SLIP_FRAME_COPY_KO"),
      ...leaves(OMIKUJI_SLIP_RESULT_COPY_KO, "copy:OMIKUJI_SLIP_RESULT_COPY_KO"),
      ...leaves(OMIKUJI_HEAD_COPY_KO, "copy:OMIKUJI_HEAD_COPY_KO"),
    ].filter((key) => !listed.has(key) && !key.includes(".inkAlt."));

    // 수묵화 대체 텍스트(inkAlt)는 옛 일곱 단계 화면만 그린다.
    expect(missing).toEqual([]);
  });

  it("목록의 문자열과 검색 등록표의 뽑기 줄에 숨길 낱말이 없다", () => {
    const page: PublicPage = { key: "omikuji", kind: "omikuji", slug: null, paths: new Map(), lastModified: null };
    const texts = [
      ...OMIKUJI_KO_VISIBLE_STRING_KEYS.map((key) => resolveOmikujiKoString(key) ?? ""),
      publicPageTitle(page, "ko"),
      publicPageHeading(page, "ko"),
    ];

    expect(texts.filter((text) => OMIKUJI_HIDDEN_TERMS.some((term) => text.includes(term)))).toEqual([]);
  });
});
