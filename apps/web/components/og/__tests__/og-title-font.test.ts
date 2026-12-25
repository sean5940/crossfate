/**
 * 공유 이미지에 나오는 정해진 한국어·베트남어 글이 함렛 부분집합에 모두 있는지 본다.
 * 빠진 글자가 있으면 그 글자만 다른 글꼴로 그려져 제목이 들쭉날쭉해진다.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { birthCellView } from "@crossfate/narrate";
import { expect, it } from "vitest";

import { OMIKUJI_SLIP_GRADE_LABELS } from "@/content/omikuji/slips.ko";
import ui from "@/i18n/ko/ui.json";
import viUi from "@/i18n/vi/ui.json";

import match from "../../../../../packages/narrate/src/locales/ko/match.json";
import names from "../../../../../packages/narrate/src/locales/ko/names.json";
import types from "../../../../../packages/narrate/src/locales/ko/types.json";
import viMatch from "../../../../../packages/narrate/src/locales/vi/match.json";
import viNames from "../../../../../packages/narrate/src/locales/vi/names.json";
import viTypes from "../../../../../packages/narrate/src/locales/vi/types.json";

/** cmap 의 유니코드 표(꼴 4)에 든 글자 번호다. */
function coveredCodes(font: Buffer): Set<number> {
  const tables = Array.from({ length: font.readUInt16BE(4) }, (_, i) => 12 + i * 16);
  const entry = tables.find((at) => font.toString("latin1", at, at + 4) === "cmap");
  if (entry === undefined) throw new Error("cmap 표가 없다");
  const cmap = font.readUInt32BE(entry + 8);
  const subtables = Array.from({ length: font.readUInt16BE(cmap + 2) }, (_, i) => cmap + font.readUInt32BE(cmap + 4 + i * 8 + 4));
  const at = subtables.find((offset) => font.readUInt16BE(offset) === 4);
  if (at === undefined) throw new Error("cmap 꼴 4 표가 없다");
  const segments = font.readUInt16BE(at + 6) / 2;
  const codes = new Set<number>();
  for (let i = 0; i < segments; i += 1) {
    const end = font.readUInt16BE(at + 14 + i * 2);
    const start = font.readUInt16BE(at + 16 + segments * 2 + i * 2);
    for (let code = start; code <= end; code += 1) codes.add(code);
  }
  return codes;
}

/** 2016~2027 년의 모든 날과 2월 29일의 띠 열둘이다. 자기 칸 4,392 개가 모두 나온다. */
function allCellNames(locale: "ko" | "en" | "vi"): Set<string> {
  const dates: string[] = [];
  for (let day = Date.UTC(2016, 0, 1); day < Date.UTC(2028, 0, 1); day += 86_400_000) dates.push(new Date(day).toISOString().slice(0, 10));
  for (let year = 1976; year < 2024; year += 4) dates.push(`${year}-02-29`);
  return new Set(dates.flatMap((date) => birthCellView({ date }, locale)?.name ?? []));
}

it("공유 이미지에 나오는 정해진 한국어 글자와 영어 자기 칸 이름이 제목 글꼴에 모두 있다", () => {
  const font = readFileSync(join(process.cwd(), "apps/web/assets/fonts/hahmlet-700-og-title.ttf"));
  const covered = coveredCodes(font);
  const cells = allCellNames("ko");
  expect(cells.size).toBeGreaterThan(4_000);
  const text = [
    ...cells,
    ...allCellNames("en"),
    ...Object.values(types.names).map((type) => type.name),
    ...types.mixedPrefixes,
    ...Object.values(match.grades),
    ...Object.values(names.thaiDays).flatMap((day) => [day.name, day.keyword]),
    ...Object.values(ui.og),
    ...Object.values(OMIKUJI_SLIP_GRADE_LABELS).map((label) => label.ko),
    "산통을 흔들어 뽑은 오늘의 운세",
    "나도 뽑아 보기",
  ].join("");
  expect([...new Set(text)].filter((char) => !covered.has(char.codePointAt(0) ?? 0))).toEqual([]);
});

it("공유 이미지에 나오는 베트남어 글자가 제목 글꼴에 모두 있다", () => {
  const covered = coveredCodes(readFileSync(join(process.cwd(), "apps/web/assets/fonts/hahmlet-700-og-title.ttf")));
  const text = [
    ...allCellNames("vi"),
    ...Object.values(viTypes.names).map((type) => type.name),
    ...viTypes.mixedPrefixes,
    ...Object.values(viMatch.grades),
    ...Object.values(viNames.thaiDays).flatMap((day) => [day.name, day.keyword]),
    ...Object.values(viUi.og),
  ].join("");
  expect([...new Set(text.normalize("NFC"))].filter((char) => !covered.has(char.codePointAt(0) ?? 0))).toEqual([]);
});
