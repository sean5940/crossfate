/**
 * 쪽지 한 행을 그 행의 문구 판으로 읽어 화면에 보일 글로 바꾼다 (ADR-0075 6절).
 *
 * 저장소·요청 문맥을 쓰지 않는 순수 함수만 둔다. 지금은 꼴만 있는 스텁이고 부르는 화면이 없다.
 * `result-view.ts` 안의 같은 이름 함수는 1판 화면 값을 만드는 다른 함수다.
 */

import type { OmikujiCopyEdition, OmikujiFortuneItemV2 } from "@/content/omikuji/slips-v2.ko";
import type { OmikujiArt } from "@/content/omikuji/slips.ko";

import type { SlipRecord } from "./draw-store";

export interface SlipItemView {
  item: OmikujiFortuneItemV2;
  label: string;
  line: string;
  /** 항목 줄의 화면 요소 표지다. */
  uxKey: string;
}

export interface SlipContentView {
  edition: OmikujiCopyEdition;
  gradeName: string;
  gradeHanja: string;
  stickLine: string;
  poem: readonly [string, string, string];
  art: OmikujiArt;
  items: readonly SlipItemView[];
}

/** 행이 가리키는 문구가 그 판의 풀에 없을 때 던진다. */
export class SlipContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SlipContentError";
  }
}

export function slipContent(record: SlipRecord): SlipContentView {
  return {
    edition: 1,
    gradeName: "",
    gradeHanja: "",
    stickLine: "",
    poem: ["", "", ""],
    art: { no: record.artNo, src: "", alt: "" },
    items: [],
  };
}

export function slipItemUxKey(item: OmikujiFortuneItemV2): string {
  void item;
  return "";
}
