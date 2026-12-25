/** 유형 화면 문구를 언어마다 한 묶음으로 낸다. 한국어 글은 코드에 있고 다른 언어 글은 JSON 하나에 있다. */
import type { TypeKey } from "@crossfate/axes";

import type { TypePageLocale } from "@/content/type-pages/locales";
import enCopy from "@/content/type-pages/type-pages.en.json";
import jaCopy from "@/content/type-pages/type-pages.ja.json";
import thCopy from "@/content/type-pages/type-pages.th.json";
import viCopy from "@/content/type-pages/type-pages.vi.json";
import zhHantCopy from "@/content/type-pages/type-pages.zh-hant.json";
import { TYPE_PAGE_COPY_KO, TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import type { TypePageCopy, TypePageUiCopy } from "@/content/type-pages/type-pages.ko";

import { SYSTEM_NAMES_KO, SYSTEM_VALUE_LABELS_KO, SYSTEM_VALUE_SHORT_KO } from "./system-values";
import type { SystemId, SystemValueId } from "./system-values";

type ValueNames = Readonly<Record<SystemId, Readonly<Record<SystemValueId, string>>>>;

export interface TypePagePack {
  ui: TypePageUiCopy;
  /** 뒷붙이 앞 꼴이다. `{name}`·`{saju}`·`{western}` 자리를 채운다. */
  titleTemplate: string;
  /** 메타 설명이다. `{name}`·`{values}` 와 예시가 있을 때만 채우는 `{examples}` 자리가 있다. */
  descriptionTemplate: string;
  descriptionExamples: string;
  /** 값 이름을 잇는 글이다. */
  listSeparator: string;
  /** 예시 줄에서 날짜를 감싸는 틀이다. `{date}` 자리에 그 언어 날짜가 든다. */
  exampleTemplate: string;
  systemNames: Readonly<Record<SystemId, string>>;
  valueLabels: ValueNames;
  valueShort: ValueNames;
  /** 끌림이 약한 값을 말할 때 쓰면 안 되는 센 말이다. */
  strongWords: readonly string[];
  types: Readonly<Record<TypeKey, TypePageCopy>>;
}

const KO_PACK: TypePagePack = {
  ui: TYPE_PAGE_UI_COPY_KO,
  titleTemplate: "{name}: 사주 {saju}·{western} 유형 풀이",
  descriptionTemplate:
    "사주·서양 점성술·수비학·태국 점성술로 본 {name}. {values}에서 자주 나오는 유형의 풀이{examples}를 볼 수 있어요.",
  descriptionExamples: "와 생년월일 예시",
  listSeparator: ", ",
  exampleTemplate: "{date}생",
  systemNames: SYSTEM_NAMES_KO,
  valueLabels: SYSTEM_VALUE_LABELS_KO,
  valueShort: SYSTEM_VALUE_SHORT_KO,
  strongWords: [
    "눈에 띄게",
    "가장 눈에 띄",
    "두드러지",
    "훨씬",
    "가장 자주",
    "가장 많이",
    "가장 앞서",
    "압도적",
    "대부분",
    "월등",
    "단연",
  ],
  types: TYPE_PAGE_COPY_KO,
};

// JSON 은 문답 둘을 길이를 모르는 배열로 읽어 단언한다. 개수와 빈 글은 시험이 지킨다.
export const TYPE_PAGE_PACKS: Readonly<Record<TypePageLocale, TypePagePack>> = {
  ko: KO_PACK,
  en: enCopy as unknown as TypePagePack,
  ja: jaCopy as unknown as TypePagePack,
  "zh-hant": zhHantCopy as unknown as TypePagePack,
  th: thCopy as unknown as TypePagePack,
  vi: viCopy as unknown as TypePagePack,
};
