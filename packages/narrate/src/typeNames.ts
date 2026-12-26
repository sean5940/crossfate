/**
 * 유형 이름.
 *
 * 처음에는 이름씨 넷과 꾸밈말 여덟을 곱해 서른두 가지를 만들었다. 조합으로
 * 찍어내니 "뒤섞인 바람"처럼 기계로 만든 티가 나고, 무엇보다 이름씨가
 * 넷뿐이라 같은 낱말이 여덟 번씩 돌아왔다.
 *
 * 서른두 가지에 각각 고유한 이름을 지었다. 사람들이 "나는 무엇"이라고
 * 말할 수 있어야 결과가 밖으로 나간다. 나중에 그림을 붙일 때도 이름 하나에
 * 그림 하나가 맞아떨어진다.
 *
 * 열쇠는 성향, 재물, 관계, 일, 시기 다섯 축의 방향을 이어 붙인 것이다.
 * 이름·설명·장면은 언어별 locales/<언어>/types.json 에 있다. 그림 파일 이름은
 * 언어와 상관없어서 여기 둔다.
 *
 * 한국어 한 줄 설명(blurb)은 "~기운"으로 끝내지 않는다. 서른두 개가 같은
 * 끝말로 끝나면 찍어낸 티가 난다. 사람이나 쪽으로 끝내서 "지민님은 ~이에요"로
 * 읽히게 하고 장면(scene) 한 줄을 붙여 그 사람이 실제로 어떻게 보이는지
 * 떠오르게 한다. 장면은 열쇠의 다섯 방향과 어긋나지 않게 고른다.
 */

import { TYPE_KEYS as AXES_TYPE_KEYS, type TypeKey } from "@crossfate/axes";

import { fmt } from "./format";
import type { Locale } from "./locale";
import { pack } from "./packs";
import { NARRATE_LOCALES, type NarrateLocale } from "./rich/locales";

export interface TypeName {
  name: string;
  /** 유형을 한 줄로 풀어 쓴 것. "지민님은 ~이에요"에 들어간다. */
  blurb: string;
  /** 그 사람이 실제로 어떻게 보이는지 보여주는 장면 한 줄. */
  scene: string;
  /**
   * 그림 파일 이름.
   *
   * `apps/web/public/types/` 아래에 이 이름으로 넣으면 도형 문양 대신
   * 그림이 나온다. 없으면 문양이 그대로 쓰인다.
   */
  art: string;
}

/** 유형 열쇠마다 그림 파일. 언어와 상관없다. */
const TYPE_ART: Record<TypeKey, string> = {
  "발산-순환-속전-확장-만기": "bright-falcon.webp",
  "발산-순환-속전-확장-조기": "dawn-swallow.webp",
  "발산-순환-속전-심화-만기": "dusk-leopard.webp",
  "발산-순환-속전-심화-조기": "flame-rooster.webp",
  "발산-순환-만전-확장-만기": "evening-crane.webp",
  "발산-순환-만전-확장-조기": "spring-butterfly.webp",
  "발산-순환-만전-심화-만기": "frost-crane.webp",
  "발산-순환-만전-심화-조기": "morning-deer.webp",
  "발산-축적-속전-확장-만기": "golden-lion.webp",
  "발산-축적-속전-확장-조기": "early-horse.webp",
  "발산-축적-속전-심화-만기": "jade-peacock.webp",
  "발산-축적-속전-심화-조기": "first-tiger.webp",
  "발산-축적-만전-확장-만기": "autumn-goose.webp",
  "발산-축적-만전-확장-조기": "river-carp.webp",
  "발산-축적-만전-심화-만기": "winter-magpie.webp",
  "발산-축적-만전-심화-조기": "stone-bee.webp",
  "축적-순환-속전-확장-만기": "mist-fox.webp",
  "축적-순환-속전-확장-조기": "dew-otter.webp",
  "축적-순환-속전-심화-만기": "night-owl.webp",
  "축적-순환-속전-심화-조기": "bamboo-cat.webp",
  "축적-순환-만전-확장-만기": "cloud-marten.webp",
  "축적-순환-만전-확장-조기": "stream-squirrel.webp",
  "축적-순환-만전-심화-만기": "deep-serpent.webp",
  "축적-순환-만전-심화-조기": "dawn-toad.webp",
  "축적-축적-속전-확장-만기": "iron-badger.webp",
  "축적-축적-속전-확장-조기": "frost-lynx.webp",
  "축적-축적-속전-심화-만기": "old-turtle.webp",
  "축적-축적-속전-심화-조기": "snow-squirrel.webp",
  "축적-축적-만전-확장-만기": "mountain-bear.webp",
  "축적-축적-만전-확장-조기": "field-ox.webp",
  "축적-축적-만전-심화-만기": "pearl-clam.webp",
  "축적-축적-만전-심화-조기": "garden-firefly.webp",
};

/** 서른두 가지가 빠짐없이 있는지 확인하려고 내보낸다. 목록은 axes 가 들고 있다. */
export const TYPE_KEYS: readonly TypeKey[] = AXES_TYPE_KEYS;

/** 그림 파일 이름 서른두 개. 화면이 그림 유무를 가릴 때 쓴다. */
export const TYPE_ART_FILES = Object.values(TYPE_ART);

const FALLBACK_KEY = "발산-순환-속전-확장-만기";

/**
 * 유형 키의 기본 이름. 상반된 기운이 많을 때 붙는 앞말(`typeNameFor`)을 붙이지 않는다.
 * 기준 시각을 읽지 않으니 같은 키와 언어면 늘 같은 이름이다.
 */
export function typeName(typeKey: TypeKey, locale: NarrateLocale): string {
  const found = typeNames(locale)[typeKey];
  if (!found) throw new Error(`유형 키 ${typeKey} 에 해당하는 이름이 없습니다.`);
  return found.name;
}

/** 갈림 수가 이 값 이상이면 유형 이름 앞에 앞말을 붙인다(ADR-0026 2.11, 지금 규칙 그대로). */
export const TYPE_NAME_PREFIX_MIN_SPLITS = 5;

/**
 * 로캘마다 쓰는 앞말 글 전체(ADR-0026 2.11). 언어 묶음 `types.mixedPrefixes` 그대로다.
 * 현재 국면 낱말 검사가 이 목록을 본다. 앞말 글을 읽는 곳은 이 파일 하나다.
 */
export const TYPE_NAME_PREFIXES = Object.fromEntries(
  NARRATE_LOCALES.map((locale) => [locale, pack(locale).types.mixedPrefixes]),
) as unknown as Readonly<Record<NarrateLocale, readonly string[]>>;

/** 갈림 수로 앞말을 고른다. `mixedPrefixes[갈림 수 % 앞말 개수]` 다. */
function prefixOf(splitCount: number, locale: Locale): string | null {
  if (splitCount < TYPE_NAME_PREFIX_MIN_SPLITS) return null;
  const prefixes = pack(locale).types.mixedPrefixes;
  return prefixes[splitCount % prefixes.length] ?? null;
}

/** 앞말과 유형 이름을 잇는다. 잇는 꼴은 언어 묶음 `types.mixedName` 이다. */
function joinPrefix(prefix: string, name: string, locale: Locale): string {
  return fmt(pack(locale).types.mixedName, { prefix, name });
}

/** `joinPrefix` 를 되돌린다. 앞말이 붙지 않은 이름은 그대로 준다. 앞말이 이름 뒤에 붙는 언어도 있다. */
export function withoutPrefix(shown: string, locale: Locale): string {
  for (const prefix of pack(locale).types.mixedPrefixes) {
    const [head = "", tail = ""] = joinPrefix(prefix, "\n", locale).split("\n");
    if (shown.startsWith(head) && shown.endsWith(tail)) return shown.slice(head.length, shown.length - tail.length);
  }
  return shown;
}

/** 갈림 수에 맞는 앞말. 갈림 수가 `TYPE_NAME_PREFIX_MIN_SPLITS` 보다 적으면 `null` 이다. */
export function typeNamePrefix(splitCount: number, locale: NarrateLocale): string | null {
  return prefixOf(splitCount, locale);
}

/**
 * 결과 화면 `type_name` 요소에 그리는 유형 이름(ADR-0026 2.11). 앞말이 있으면
 * 지금 화면이 잇는 꼴 그대로 앞말과 유형 이름을 잇고 없으면 `typeName` 이다.
 * 갈림 수는 기준 시각을 읽지 않는 `splitCountOf(input)` 값을 넘긴다.
 */
export function shownTypeName(typeKey: TypeKey, splitCount: number, locale: NarrateLocale): string {
  const name = typeName(typeKey, locale);
  const prefix = prefixOf(splitCount, locale);
  return prefix === null ? name : joinPrefix(prefix, name, locale);
}

/** 그 언어의 유형 이름 서른두 가지. */
export function typeNames(locale: Locale): Record<string, TypeName> {
  const names = pack(locale).types.names as Record<
    string,
    Omit<TypeName, "art">
  >;
  return Object.fromEntries(
    TYPE_KEYS.map((key) => [key, { ...names[key]!, art: TYPE_ART[key]! }]),
  );
}

/**
 * 다섯 축의 방향으로 이름을 찾는다.
 *
 * 상반된 기운이 많으면 앞말을 붙여 그 사람의 특징을 이름에 담는다.
 */
export function typeNameFor(
  key: string,
  mixedCount: number,
  locale: Locale,
): TypeName {
  const names = typeNames(locale);
  const base = names[key] ?? names[FALLBACK_KEY]!;
  const prefix = prefixOf(mixedCount, locale);
  if (prefix === null) return base;

  return {
    name: joinPrefix(prefix, base.name, locale),
    blurb: base.blurb,
    scene: base.scene,
    // 앞말이 붙어도 바탕이 되는 유형은 같으므로 그림은 그대로 쓴다.
    art: base.art,
  };
}
