/**
 * 번역 자료(`i18n/<언어>/santong.json`)로 산통 화면의 문구 묶음을 만든다.
 *
 * 함수 칸은 자료에 `{n}`·`{grade}`·`{year}`·`{month}`·`{day}` 자리를 둔 틀 글로 적고 여기서 채운다.
 * 월과 일의 앞 0 은 뗀다. 날짜는 뽑은 한국 날짜 그대로다. 수에 따라 낱말 꼴이 바뀌는 영어는 `copy.en.ts` 에 함수로 쓴다.
 */
import type { DateKey } from "../../server/fortune-calendar/kst-period";

import type { OmikujiForeignCopySet } from "./copy";

/** 함수 칸을 틀 글로 바꾼 꼴이다. 번역 자료가 이 꼴이어야 한다. */
type TextsOf<T> = {
  readonly [K in keyof T]: T[K] extends (...args: never[]) => string
    ? string
    : T[K] extends readonly string[] | string | undefined
      ? T[K]
      : TextsOf<T[K]>;
};

/** 옛 판과 쪽지 판의 틀 글이 같아 `slipFrame` 은 자료에 두지 않는다. */
export type SantongTexts = TextsOf<Omit<OmikujiForeignCopySet, "slipFrame">>;

function fill(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => String(values[name] ?? slot));
}

function dateParts(kstDay: DateKey): { year: string; month: number; day: number } {
  const [year = "", month, day] = kstDay.split("-");
  return { year, month: Number(month), day: Number(day) };
}

export function santongCopyFrom(texts: SantongTexts): OmikujiForeignCopySet {
  const { draw, result, shared, foreign } = texts;
  const ofGrade = (template: string) => (gradeName: string) => fill(template, { grade: gradeName });
  const frame = {
    ...result,
    ordinal: (n: number) => fill(result.ordinal, { n }),
    redraw: (n: number) => fill(result.redraw, { n }),
  };
  return {
    ...texts,
    draw: { ...draw, remaining: (n) => fill(draw.remaining, { n }) },
    result: frame,
    slipFrame: frame,
    shared: {
      ...shared,
      pageTitle: ofGrade(shared.pageTitle),
      description: ofGrade(shared.description),
      slipDescription: ofGrade(shared.slipDescription),
    },
    stickNumber: (n) => fill(texts.stickNumber, { n }),
    pastSlipLine: (kstDay) => fill(texts.pastSlipLine, dateParts(kstDay)),
    pastRoundLine: (kstDay, n) => fill(texts.pastRoundLine, { ...dateParts(kstDay), n }),
    drawDate: (kstDay) => fill(texts.drawDate, dateParts(kstDay)),
    foreign: { ...foreign, shareText: ofGrade(foreign.shareText) },
  };
}
