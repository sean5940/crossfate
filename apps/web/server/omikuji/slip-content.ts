/**
 * 쪽지 한 행을 그 행의 문구 판으로 읽어 화면에 보일 글로 바꾼다 (ADR-0075 2.3·6절).
 *
 * 저장소·요청 문맥을 쓰지 않는 순수 함수만 둔다. 결과 화면·공유 페이지·저장 이미지가 모두 이 값을 쓴다.
 * 행에 `copyEdition` 이 없으면 1판 이름·시조·여덟 항목을 처음 글 그대로 내고 2면 2판 열 항목을 낸다.
 * 번호가 풀에 없으면 칸을 건너뛰지 않고 `SlipContentError` 를 던진다.
 */

import { stickNumberLabel } from "@/components/omikuji/copy";
import { omikujiCopy, omikujiForeignCopy } from "@/components/omikuji/copy-by-locale";
import { gradeFigureAlt } from "@/components/omikuji/grade-figure";
import { uxKeyE20261220I2Result, uxKeyE20261220Result } from "@/components/omikuji/ux-key";
import { santongExpressions } from "@/content/expressions";
import {
  OMIKUJI_EXTRA_ITEMS_V2,
  OMIKUJI_FORTUNE_ITEMS_V2,
  OMIKUJI_FORTUNE_ITEM_LABELS_V2,
  OMIKUJI_SLIP_GRADE_LABELS_V2,
  OMIKUJI_SLIP_POOL_KO_V2,
  type OmikujiCopyEdition,
  type OmikujiFortuneItemV2,
} from "@/content/omikuji/slips-v2.ko";
import {
  OMIKUJI_FORTUNE_ITEMS,
  OMIKUJI_FORTUNE_ITEM_LABELS,
  OMIKUJI_SLIP_GRADE_LABELS,
  OMIKUJI_SLIP_POOL_KO,
  type OmikujiArt,
  type OmikujiPoem,
} from "@/content/omikuji/slips.ko";

import type { SlipRecord } from "./draw-store";
import type { OmikujiLocale } from "./paths";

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

/** 한국어 밖 화면이 등급 이름 곁에 더 보이는 글이다. */
export interface SlipForeignView {
  /** 낙관에 새기는 한국어 등급 이름이다. */
  gradeKo: string;
  /** 한국어 등급 이름을 읽는 법이다. */
  gradeReading: string;
  description: string;
}

/** 한국어 밖 보기에만 `foreign` 이 있다. 낙관을 한글로 새겨 한자 낙관이 없으므로 `gradeHanja` 가 빈 글이다. */
export interface LocalizedSlipContentView extends SlipContentView {
  foreign?: SlipForeignView;
}

/** 행이 가리키는 문구가 그 판의 풀에 없을 때 던진다. */
export class SlipContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SlipContentError";
  }
}

/** 풀에서 찾은 값이 없으면 던진다. 로그에 남아도 되게 뽑기 토큰·뽑기 ID 는 글에 넣지 않는다. */
function found<T>(value: T | undefined, what: string, record: SlipRecord): T {
  if (value === undefined) throw new SlipContentError(`${record.copyEdition ?? 1}판 ${record.grade} 에 ${what} 이 없습니다`);
  return value;
}

function numbered<T extends { no: number }>(list: readonly T[] | undefined, no: number, what: string, record: SlipRecord): T {
  return found(list?.find((candidate) => candidate.no === no), `${what} ${no}번`, record);
}

function requireLength(numbers: readonly number[] | undefined, length: number, what: string, record: SlipRecord): readonly number[] {
  if (numbers?.length !== length) throw new SlipContentError(`${record.copyEdition ?? 1}판 ${record.grade} 행의 ${what} 이 ${length}개가 아닙니다`);
  return numbers;
}

/** 저장 차례(1판 키 차례와 더한 항목)는 보이는 차례와 다르다. 항목 이름으로 번호를 찾는다. 1판 행에는 더한 항목이 없다. */
function lineNumbers(record: SlipRecord): ReadonlyMap<OmikujiFortuneItemV2, number | undefined> {
  const extra = record.copyEdition === undefined ? [] : OMIKUJI_EXTRA_ITEMS_V2;
  return new Map<OmikujiFortuneItemV2, number | undefined>([
    ...OMIKUJI_FORTUNE_ITEMS.map((item, index) => [item, record.itemLines[index]] as const),
    ...extra.map((item, index) => [item, record.extraItemLines?.[index]] as const),
  ]);
}

const poemLines = (poem: OmikujiPoem): [string, string, string] => [poem.chojang, poem.jungjang, poem.jongjang];

export function slipContent(record: SlipRecord): SlipContentView {
  const { grade } = record;
  const itemLines = requireLength(record.itemLines, OMIKUJI_FORTUNE_ITEMS.length, "항목 줄 번호", record);
  // 그림은 두 판이 함께 쓴다.
  const art = numbered(OMIKUJI_SLIP_POOL_KO.art[grade], record.artNo, "그림", record);
  const stickLine = stickNumberLabel(record.stickNo);

  if (record.copyEdition === undefined) {
    const labels = found(OMIKUJI_SLIP_GRADE_LABELS[grade], "등급 이름", record);
    return {
      edition: 1,
      gradeName: labels.ko,
      gradeHanja: labels.hanja,
      stickLine,
      poem: poemLines(numbered(OMIKUJI_SLIP_POOL_KO.poems[grade], record.poemNo, "시조", record)),
      art,
      items: OMIKUJI_FORTUNE_ITEMS.map((item, index) => ({
        item,
        label: OMIKUJI_FORTUNE_ITEM_LABELS[item],
        line: found(OMIKUJI_SLIP_POOL_KO.lines[grade][item][(itemLines[index] ?? 0) - 1], `${item} 줄`, record),
        uxKey: slipItemUxKey(item),
      })),
    };
  }

  requireLength(record.extraItemLines, OMIKUJI_EXTRA_ITEMS_V2.length, "더한 항목 줄 번호", record);
  const lineNos = lineNumbers(record);
  const labels = found(OMIKUJI_SLIP_GRADE_LABELS_V2[grade], "등급 이름", record);
  return {
    edition: 2,
    gradeName: labels.ko,
    gradeHanja: labels.hanja,
    stickLine,
    poem: poemLines(numbered(OMIKUJI_SLIP_POOL_KO_V2.poems[grade], record.poemNo, "시조", record)),
    art,
    items: OMIKUJI_FORTUNE_ITEMS_V2.map((item) => ({
      item,
      label: OMIKUJI_FORTUNE_ITEM_LABELS_V2[item],
      line: found(OMIKUJI_SLIP_POOL_KO_V2.lines[grade][item][(lineNos.get(item) ?? 0) - 1], `${item} 줄`, record),
      uxKey: slipItemUxKey(item),
    })),
  };
}

/**
 * 언어에 맞는 글을 낸다. 행에는 번호만 있어 같은 행을 여러 언어로 읽을 수 있다. 등급·막대·항목 수는 언어와 상관없이 같다.
 * 다른 언어 자료는 두 문구 판을 함께 덮으므로 판을 가르지 않는다. 낙관의 한국어 이름도 늘 2판 이름이다.
 */
export function localizedSlipContent(record: SlipRecord, locale: OmikujiLocale): LocalizedSlipContentView {
  const ko = slipContent(record);
  if (locale === "ko") return ko;
  const { grade } = record;
  const pack = santongExpressions(locale);
  const copy = omikujiForeignCopy(locale);
  const lineNos = lineNumbers(record);
  const { name, description } = pack.grades[grade];
  return {
    ...ko,
    gradeName: name.value,
    gradeHanja: "",
    stickLine: omikujiCopy(locale).stickNumber(record.stickNo),
    poem: numbered(pack.poems[grade], record.poemNo, `${locale} 시`, record).lines,
    art: { ...ko.art, alt: gradeFigureAlt(grade, name.value, locale) },
    items: ko.items.map(({ item, uxKey }) => ({
      item,
      label: pack.items[item].name.value,
      line: found(pack.lines[grade][item][(lineNos.get(item) ?? 0) - 1], `${locale} ${item} 줄`, record),
      uxKey,
    })),
    foreign: { gradeKo: OMIKUJI_SLIP_GRADE_LABELS_V2[grade].ko, gradeReading: copy.gradeReading[grade], description },
  };
}

/** 이사·구설 줄만 이번 증분 Key 를 쓰고 나머지는 앞 증분 Key 를 잇는다. */
export function slipItemUxKey(item: OmikujiFortuneItemV2): string {
  return item === "move" || item === "gossip" ? uxKeyE20261220I2Result(`item_${item}`) : uxKeyE20261220Result(`item_${item}`);
}
