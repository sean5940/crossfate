/** 언어별 산통 문구 시험이 함께 쓰는 도우미다. */
import { fileURLToPath } from "node:url";

import { omikujiCopy, omikujiForeignCopy } from "../copy-by-locale";
import { gradeFigureAlt } from "../grade-figure";
import { santongExpressions } from "@/content/expressions";
import type { SantongTextLocale } from "@/content/expressions/types";
import { OMIKUJI_SLIP_GRADES } from "@/content/omikuji/slips.ko";

export interface TextAt {
  path: string;
  text: string;
}

/** 사이트 주소는 어느 언어에서나 로마자다. */
export const withoutAddress = (text: string): string => text.replace(/crossfate\.app\S*/g, "");
export const webFile = (path: string): string => fileURLToPath(new URL(`../../../${path}`, import.meta.url));

/** 문구 묶음의 글을 자리와 함께 모은다. 함수 칸은 넣을 수 있는 값으로 불러 본다. */
export function textsOf(value: unknown, gradeName: string, path = ""): TextAt[] {
  if (typeof value === "string") return [{ path, text: value }];
  if (typeof value === "function") {
    const name = path.split(".").at(-1) ?? "";
    const args = /RoundLine/.test(name) ? ["2026-12-01", 2] : /Line|Date/.test(name) ? ["2026-12-01"] : /Title|escription|shareText/.test(name) ? [gradeName] : [2];
    return textsOf((value as (...input: unknown[]) => unknown)(...args), gradeName, path);
  }
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => textsOf(child, gradeName, path === "" ? key : `${path}.${key}`));
}

/** 뽑기·결과·공유 화면의 글과 그림 설명을 모두 모은다. */
export function screenTextsOf(locale: SantongTextLocale): TextAt[] {
  const { grades } = santongExpressions(locale);
  const gradeName = grades.kichi.name.value;
  return [
    ...textsOf(omikujiCopy(locale), gradeName),
    ...textsOf(omikujiForeignCopy(locale), gradeName, "foreign"),
    ...OMIKUJI_SLIP_GRADES.map((grade) => ({ path: grade, text: gradeFigureAlt(grade, grades[grade].name.value, locale) })),
  ];
}

/** 글꼴 파일의 cmap 유니코드 표(꼴 4)에 든 글자 번호다. */
export function coveredCodes(font: Buffer): Set<number> {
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
