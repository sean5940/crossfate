/** 새해 연하장이다. 문구가 있는 언어(`NEWYEAR_CARD_LOCALES`)에만 있고 다른 언어는 404 다. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { krHangul } from "@/components/newyear/greeting-font";
import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { fillCopy, kitAlt, newyearCopy } from "@/components/newyear/newyear-copy";
import { newyearPageLocale } from "@/components/newyear/newyear-page";
import { NewyearCard, type CardAnimal } from "@/components/newyear/NewyearCard";
import { DdiGrid } from "@/components/newyear/NewyearDdiSheet";
import { NewyearFrame } from "@/components/newyear/NewyearFrame";
import { NewyearBar } from "@/components/newyear/NewyearHead";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { HeadingText } from "@/components/ui/HeadingText";
import { Link } from "@/components/ui/Link";
import thaiBreaks from "@/content/newyear/card-breaks/th.json";
import chineseBreaks from "@/content/newyear/card-breaks/zh-hant.json";
import cardGreetingsByLocale from "@/content/newyear/card-greetings.json";
import { greetingsCopy } from "@/content/newyear-greetings";
import cardCopy from "@/i18n/newyear-card.json";
import { isNewyearCardLocale, type NewyearCardLocale } from "@/i18n/newyear-card-locales";
import { isNewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";
import { BREAK, CARD_LIMITS } from "@/lib/newyear/card-scene";
import { DDI_SLUGS, type DdiSlug } from "@/server/newyear/constants";
import { ddiStoryCopy, joinSentences, loadDdiStories, type DdiStory } from "@/server/newyear/ddi-story";
import { greetingTime } from "@/server/newyear/greeting-season";
import { cardGreetings } from "@/server/newyear/greetings";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import { newyearCardPath, newyearDdiHubPath, newyearDdiPagePath, newyearGreetingsPath, newyearInputPath } from "@/server/newyear/paths";
import { newyearTexts } from "@/server/newyear/texts";
import { alternatesMetadata } from "@/server/seo/alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { publicPageTitle } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";
import { sharePreview } from "@/server/seo/share-cards";
import { absoluteUrl } from "@/server/seo/site-origin";

type Params = Promise<{ locale: string }>;

const KEY = "newyear_card";

/** 인사말로 잇는 링크를 요청한 날짜로 켜고 끈다. 빌드 때 굳으면 철이 지나도 남는다. */
export const dynamic = "force-dynamic";

/** 카드 머리의 새해 인사와 말이 겹치지 않게 고쳐 쓴 글이다. 없는 띠는 띠 쪽의 인사말을 그대로 쓴다. */
const animalGreetings: Partial<Record<NewyearCardLocale, Partial<Record<DdiSlug, Partial<DdiStory["greetings"]>>>>> = cardGreetingsByLocale;

/** 낱말 사이를 띄지 않는 언어의 인사말이다. 구절 사이에 `|` 를 적어 카드가 그 자리에서만 줄을 바꾼다. 기기마다 다른 낱말 사전을 쓰지 않아 서버와 브라우저의 첫 카드가 같다. */
const markedGreetings: Partial<Record<NewyearCardLocale, Record<DdiSlug, DdiStory["greetings"]>>> = { "zh-hant": chineseBreaks, th: thaiBreaks };

const markOf = (text: string) => text.replaceAll("|", BREAK);

function greetingsOf(locale: NewyearCardLocale, slug: DdiSlug, story: DdiStory): DdiStory["greetings"] {
  const marked = markedGreetings[locale]?.[slug];
  if (marked === undefined) return { ...story.greetings, ...animalGreetings[locale]?.[slug] };
  return { parent: markOf(marked.parent), friend: markOf(marked.friend), child: markOf(marked.child) };
}

async function cardLocale(params: Params): Promise<NewyearCardLocale> {
  const locale = await newyearPageLocale(params);
  if (!isNewyearCardLocale(locale)) notFound();
  return locale;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await cardLocale(params);
  const page = findPublicPage(KEY);
  const { seoTitle, seoDescription: description } = cardCopy[locale];
  const title = page ? publicPageTitle(page, locale) : seoTitle;
  return {
    title,
    description,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, { title, description }),
  };
}

function jsonLdOf(locale: NewyearCardLocale): readonly string[] {
  const page = findPublicPage(KEY);
  if (page === null) return [];
  return [
    webPageJsonLdBlock(page, locale, cardCopy[locale].seoDescription),
    breadcrumbJsonLdBlock(page, locale, newyearCopy(locale).nav.home, cardCopy[locale].title),
  ].filter((block) => block !== null);
}

/** 인사말 쪽으로 가는 링크다. 그 쪽의 글을 카드에 싣지 못하는 언어와, 그 쪽이 카드로 잇지 않는 때에는 null 이다. */
function moreLines(locale: NewyearCardLocale, now: Date): { href: string; label: string } | null {
  if (!isNewyearGreetingsLocale(locale) || !greetingTime(now).card) return null;
  const label = greetingsCopy(locale).cardEntry;
  return label === null ? null : { href: newyearGreetingsPath(locale), label };
}

export default async function NewyearCardPage({ params }: { params: Params }): Promise<JSX.Element> {
  const locale = await cardLocale(params);
  const stories = await loadDdiStories(locale);
  if (stories === null) notFound();
  const copy = cardCopy[locale];
  const { ddiName } = newyearCopy(locale).result;
  const texts = newyearTexts(locale);
  const address = new URL(absoluteUrl(newyearCardPath(locale)));
  const animals = DDI_SLUGS.map((slug, branch): CardAnimal => {
    const asset = kitAssetOfBranch(branch);
    return {
      slug,
      name: fillCopy(ddiName, { name: texts.ddiName(branch) }),
      tile: texts.ddiName(branch),
      asset,
      alt: kitAlt(locale, "grid", asset),
      path: newyearDdiPagePath(locale, slug),
      greetings: greetingsOf(locale, slug, stories[slug]),
    };
  });
  return (
    <NewyearFrame locale={locale} path="/newyear/card">
      {jsonLdOf(locale).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}
      <NewyearBar locale={locale} backHref={newyearInputPath(locale)} backUxKey="ux.newyear_card.01.back" />
      <NewyearCard
        locale={locale}
        copy={copy}
        toNames={ddiStoryCopy(locale).story.greetTo}
        animals={animals}
        lines={cardGreetings(locale)}
        hubPath={newyearDdiHubPath(locale)}
        more={moreLines(locale, new Date())}
        address={`${address.host}${address.pathname}`}
        limits={CARD_LIMITS[locale]}
        hangulFont={locale === "zh-hant" || locale === "th" ? krHangul.variable : undefined}
      />
      <KrPiece className="mt-0.5 min-[1100px]:max-w-[936px]">
        <h2 className={KR_HEADLINE}>{copy.about.title}</h2>
        <p className={`${KR_BODY} mt-2`}>
          <HeadingText text={joinSentences(locale, copy.about.sentences)} locale={locale} />
        </p>
        <h3 className={`${KR_BRAND} mt-6`}>{copy.about.readTitle}</h3>
        <DdiGrid locale={locale} current={null} />
        <Link href={newyearDdiHubPath(locale)} prefetch={false} data-ux-key="ux.newyear_card.01.ddi_hub" className={`${KR_SECONDARY_BUTTON} mt-3`}>
          {ddiStoryCopy(locale).hub.title}
          <KrIcon name="next" size={20} />
        </Link>
      </KrPiece>
    </NewyearFrame>
  );
}
