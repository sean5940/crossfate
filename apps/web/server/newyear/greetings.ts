/** 인사말 쪽의 글을 때에 맞춰 고르고 연하장에 실을 글로 줄인다. */
import { HWANGAP_ENTRY } from "@/content/hwangap/entry";
import type { AbroadCopy, GreetingLine,GreetingWhen } from "@/content/newyear-greetings";
import { abroadGreetings, KO_GREETINGS } from "@/content/newyear-greetings";
import type { NewyearCardLocale } from "@/i18n/newyear-card-locales";
import { isNewyearGreetingsLocale, type NewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";
import type { CalendarDay } from "@/lib/bell/when";
import type { GreetingKind } from "@/lib/newyear/card-link";
import { CARD_LIMITS } from "@/lib/newyear/card-scene";
import { lunarNewYear } from "@/server/bell/season";
import { publicPageHeading } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";

import type { GreetingSeason } from "./greeting-season";

/** 연말에는 새해 첫날 뒤의 글을 맨 뒤에 미리 보인다. 새해가 되면 그 글이 앞에 오고 연말 글은 빠진다. 설 뒤에는 모두 적은 차례대로 둔다. */
export function linesInSeason<T extends GreetingLine>(lines: readonly T[], season: GreetingSeason): readonly T[] {
  if (season === "off") return lines;
  const january = lines.filter(({ when }) => when === "jan");
  const others = lines.filter(({ when }) => when !== "jan" && (season === "yearend" || when !== "dec"));
  return season === "yearend" ? [...others, ...january] : [...january, ...others];
}

const HERO_WHEN: Readonly<Record<GreetingSeason, GreetingWhen>> = { yearend: "dec", newyear: "jan", seollal: "seollal", off: "dec" };

/** 첫 화면에 보이는 글 한 편이다. */
export function heroLine(hero: readonly GreetingLine[], season: GreetingSeason): GreetingLine {
  const line = hero.find(({ when }) => when === HERO_WHEN[season]);
  if (line === undefined) throw new Error(`첫 화면에 보일 인사말이 없습니다: ${season}`);
  return line;
}

const CARD_GREETING = "새해 복 많이 받";
const CARD_TEXT_MIN = 10;

/**
 * 연하장에 실을 글이다. 한국어 카드에는 「새해 복 많이 받으세요」가 이미 크게 적혀 있어 그 말이 든 문장을 뺀다.
 * 이름을 채워야 하는 글, 빼고 남은 말이 너무 짧은 글, 카드 칸을 넘는 글은 null 이다.
 */
export function cardTextOf(locale: NewyearCardLocale, text: string): string | null {
  if (text.includes("○")) return null;
  const rest =
    locale === "ko"
      ? text
          .split(/(?<=[.?!])\s+/)
          .filter((sentence) => !sentence.includes(CARD_GREETING))
          .join(" ")
      : text;
  if (locale === "ko" && rest.length < CARD_TEXT_MIN) return null;
  return rest.length <= CARD_LIMITS[locale].text ? rest : null;
}

export interface CardGreeting {
  id: string;
  to: GreetingKind;
  text: string;
}

function allLines(locale: NewyearGreetingsLocale): readonly GreetingLine[] {
  if (locale === "ko") {
    const { hero, groups, seollal } = KO_GREETINGS;
    return [...hero, ...groups.flatMap(({ lines }) => lines), ...seollal.lines];
  }
  const { hero, blocks } = abroadGreetings(locale);
  return [hero, ...blocks.flatMap(({ lines }) => lines ?? [])];
}

/** 연하장 쪽이 글 번호로 찾아 쓰는 글이다. 철이 지나 저장해 둔 주소로 와도 열리게 때를 가리지 않고 모두 준다. */
export function cardGreetings(locale: NewyearCardLocale): readonly CardGreeting[] {
  if (!isNewyearGreetingsLocale(locale)) return [];
  return allLines(locale).flatMap(({ id, card, text }) => {
    const words = card === null ? null : cardTextOf(locale, text);
    return card === null || words === null ? [] : [{ id, to: card, text: words }];
  });
}

/** 쪽 끝에서 이어지는 길이다. 그 언어에 없는 쪽은 뺀다. 종은 한국어 쪽에서 연말에만 잇는다. */
export function greetingsMoreLinks(locale: NewyearGreetingsLocale, season: GreetingSeason): { key: string; href: string; label: string }[] {
  const korean = ["newyear", "newyear_ddi_index", "zodiac", "hwangap", ...(season === "yearend" ? ["bell"] : [])];
  const labels: Readonly<Record<string, string>> = { zodiac: KO_GREETINGS.more.zodiac, hwangap: HWANGAP_ENTRY.fromGreetings };
  return (locale === "ko" ? korean : ["newyear", "korean_name"]).flatMap((key) => {
    const page = findPublicPage(key);
    const href = page?.paths.get(locale);
    if (page === null || href === undefined) return [];
    return [{ key, href, label: labels[key] ?? publicPageHeading(page, locale) }];
  });
}

/** 한국 설날과 날짜가 다른 나라와 그날이다. 나라마다 자오선이 달라 하루 갈리는 해가 있다. 모두 같은 해에는 null 이다. */
export function newYearElsewhere({ year, month, day }: CalendarDay): { where: keyof AbroadCopy["elsewhere"]; date: CalendarDay } | null {
  const differs = (date: CalendarDay) => date.month !== month || date.day !== day;
  const [china, vietnam] = [lunarNewYear("chinese", year), lunarNewYear("vietnamese", year)];
  if (differs(china)) return { where: differs(vietnam) ? "both" : "china", date: china };
  return differs(vietnam) ? { where: "vietnam", date: vietnam } : null;
}
