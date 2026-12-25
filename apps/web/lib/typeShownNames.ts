// 유형 해설 페이지가 「결과 화면에서 앞말과 함께 보이는 이름」을 한 줄로 싣는다.
// 문구는 i18n/type-page.json 에서 읽는다. ko/ui.json 에 키를 더하면 UiMessages 타입 때문에 로캘 파일 아홉 개를 함께 고쳐야 해서 따로 뒀다.
import type { TypeKey } from "@crossfate/axes";
import {
  isNarrateLocale,
  shownTypeName,
  TYPE_NAME_PREFIX_MIN_SPLITS,
  TYPE_NAME_PREFIXES,
  withJosa,
  type Locale,
  type NarrateLocale,
} from "@crossfate/narrate";

import { LOCALE_SETTINGS } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import dictionary from "@/i18n/type-page.json";

/** 결과 글이 있는 언어마다 한 줄이 있어야 한다. 빠지면 여기서 타입 오류가 난다. */
const SHOWN_AS: Readonly<Record<NarrateLocale, { shownAs: string; nameFrame: string }>> = dictionary;

/**
 * 결과 화면이 그 유형에 붙여 보여 주는 앞말 붙은 이름 전부. 앞말 순서대로다.
 * 이름은 결과 화면과 같은 `shownTypeName` 으로 짓는다. 앞말은 `갈림 수 % 앞말 개수` 로 골라지므로
 * 앞말마다 그 자리에 떨어지는 가장 작은 갈림 수(`TYPE_NAME_PREFIX_MIN_SPLITS` 이상)를 넘긴다.
 * 앞말이 없는 로캘이면 빈 배열이다.
 */
export function prefixedTypeNames(typeKey: TypeKey, locale: Locale): string[] {
  if (!isNarrateLocale(locale)) return [];
  const count = TYPE_NAME_PREFIXES[locale].length;
  const min = TYPE_NAME_PREFIX_MIN_SPLITS;
  return TYPE_NAME_PREFIXES[locale].map((_, index) => {
    const splitCount = min + ((index - (min % count) + count) % count);
    return shownTypeName(typeKey, splitCount, locale);
  });
}

/** 이름을 그 언어의 나열로 잇는다. 한국어는 끝 이름에 「로」 를 받침에 맞춰 붙인다. */
function joinNames(names: readonly string[], locale: NarrateLocale): string {
  if (locale === "ko") {
    const last = names.at(-1);
    if (last === undefined) return "";
    return [...names.slice(0, -1), withJosa(last, "로")].join(", ");
  }
  // 이름이 꾸미는 말로 시작해 문장에 묻히는 언어는 이름마다 낫표를 두른다.
  const framed = names.map((name) => fmt(SHOWN_AS[locale].nameFrame, { name }));
  return new Intl.ListFormat(LOCALE_SETTINGS[locale].lang, { type: "disjunction" }).format(framed);
}

/** 유형 해설 페이지의 「결과에서는 ~로도 보여요」 한 줄. 실을 이름이 없으면 `null` 이다. */
export function shownAsLine(typeKey: TypeKey, locale: Locale): string | null {
  if (!isNarrateLocale(locale)) return null;
  const names = prefixedTypeNames(typeKey, locale);
  if (names.length === 0) return null;
  return fmt(SHOWN_AS[locale].shownAs, { names: joinNames(names, locale) });
}
