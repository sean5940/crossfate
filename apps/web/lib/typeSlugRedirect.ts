import { LOCALES, typeNames, type Locale } from "@crossfate/narrate";

import { toSlug } from "./typeSlug";

/**
 * 다른 언어의 유형 이름으로 들어온 주소를 이 언어의 유형 주소 조각으로 바꾼다.
 * 유형 주소에는 그 언어의 유형 이름이 들어가서 언어마다 다르다. 영어로 고른 첫 진입이
 * `/type/<한국어 이름>` 을 `/en/type/<한국어 이름>` 으로 보내면 영어 이름표에서 못 찾아 404 가 났다(2026-11-02 운영).
 * 이 언어 이름표에 이미 있는 이름이거나 어느 언어에도 없는 이름이면 null 이다.
 */
export function crossLocaleTypeSlug(name: string, locale: Locale): string | null {
  const own = typeNames(locale);
  if (Object.values(own).some((t) => t.name === name)) return null;
  for (const other of LOCALES) {
    if (other === locale) continue;
    const entry = Object.entries(typeNames(other)).find(([, t]) => t.name === name);
    if (!entry) continue;
    const target = own[entry[0] as keyof typeof own];
    return target ? toSlug(target.name) : null;
  }
  return null;
}
