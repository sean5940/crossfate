// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 설계 스펙 문서의 표지 사이 JSON 블록을 시기 축 명세로 읽는다(ADR-0026 6절). 경로 상수 말고는 구현 전 스텁이다.
import type { TimingAxisSpec } from "@crossfate/axes";

/** 설계 스펙 문서 경로. 저장소 뿌리 기준이다. */
export const TIMING_SPEC_DOC_PATH: string = "docs/superpowers/specs/2026-09-06-crossfate-design.md";

export async function readTimingSpecBlock(markdownPath: string): Promise<TimingAxisSpec | null> {
  void markdownPath;
  return null;
}
