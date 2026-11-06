// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 설계 스펙 문서의 표지 사이 JSON 블록을 시기 축 명세로 읽는다(ADR-0026 6절).
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import type { TimingAxisSpec } from "@crossfate/axes";

/** 설계 스펙 문서 경로. 저장소 뿌리 기준이다. */
export const TIMING_SPEC_DOC_PATH: string = "docs/superpowers/specs/2026-09-06-crossfate-design.md";

const BEGIN_MARK = "<!-- timing-axis-spec:begin -->";
const END_MARK = "<!-- timing-axis-spec:end -->";
const JSON_FENCE = /```json[^\n]*\n([\s\S]*?)\n\s*```/;

/**
 * 표지 두 개 사이의 json 코드 블록을 읽는다. 표지나 코드 블록이 없거나 JSON 이 깨졌으면 null 이다.
 * 경로는 현재 작업 폴더 기준이다(저장소 뿌리에서 시험을 돌린다).
 */
export async function readTimingSpecBlock(markdownPath: string): Promise<TimingAxisSpec | null> {
  const markdown = await readFile(resolve(process.cwd(), markdownPath), "utf8");
  const begin = markdown.indexOf(BEGIN_MARK);
  if (begin < 0) return null;
  const end = markdown.indexOf(END_MARK, begin);
  if (end < 0) return null;

  const body = JSON_FENCE.exec(markdown.slice(begin + BEGIN_MARK.length, end))?.[1];
  if (body === undefined) return null;
  try {
    return JSON.parse(body) as TimingAxisSpec;
  } catch {
    return null;
  }
}
