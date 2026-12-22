import { describe, expect, it } from "vitest";

import { OMIKUJI_DRAW_COPY_KO } from "../../components/omikuji/copy";
import homeEntry from "../../i18n/ko/home-omikuji-entry.json";
import ui from "../../i18n/ko/ui.json";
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
    ["copy:stickNumberLabel", "\u7b2c 1 \u756a"],
    ["copy:OMIKUJI_DRAW_COPY_KO.remaining", "오늘 남은 뽑기 1번"],
    ["copy:OMIKUJI_RESULT_COPY_KO.ordinal", "오늘 첫 번째 뽑기"],
    ["copy:OMIKUJI_SHARED_COPY_KO.pageTitle", "흔들어 뽑은 오늘의 운세 대길 - 교차운세"],
    ["copy:formatPastRoundLine", "2026년 12월 21일 첫 번째 뽑기"],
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
