import { describe, expect, it } from "vitest";

import {
  formatPastRoundLine,
  OMIKUJI_DRAW_COPY_KO,
  OMIKUJI_RESULT_COPY_KO,
  OMIKUJI_SHARED_COPY_KO,
  stickNumberLabel,
} from "../../components/omikuji/copy";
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
