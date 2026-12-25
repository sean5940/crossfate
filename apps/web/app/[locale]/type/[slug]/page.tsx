import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import type { TypeKey } from "@crossfate/axes";
import { domainCopy, emblemFor, typeNames, type Locale } from "@crossfate/narrate";

import { TypeArt } from "@/components/TypeArt";
import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_LABEL } from "@/components/newyear/kr-ui";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { TYPE_ART_UX_KEYS } from "@/components/type-art-ux-key";
import { TypeCtaLink } from "@/components/type-pages/TypeCtaLink";
import { TypeIndexLink } from "@/components/type-pages/TypeIndexLink";
import { TypeExamplesSection } from "@/components/type-pages/TypeExamplesSection";
import { TypeFaqSection } from "@/components/type-pages/TypeFaqSection";
import { TypeSystemsCta } from "@/components/type-pages/TypeSystemsCta";
import { TypeSystemsSection } from "@/components/type-pages/TypeSystemsSection";
import { Button } from "@/components/ui/Button";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid, patchClass } from "@/components/ui/Patch";
import { isTypePageLocale } from "@/content/type-pages/locales";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { pageContext, pageLocale } from "@/i18n/server";
import { hasTypeArt } from "@/lib/typeArt";
import { shownAsLine } from "@/lib/typeShownNames";
import { fromSlug, toSlug } from "@/lib/typeSlug";
import { crossLocaleTypeSlug } from "@/lib/typeSlugRedirect";
import { alternatesMetadata } from "@/server/seo/alternates";
import { faqItemsFor } from "@/server/seo/faq-items";
import { faqJsonLdBlock, webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";
import { sharePreview } from "@/server/seo/share-cards";
import { typeDomainBody, typePageDescription, typePageTitle, typeSystemRows } from "@/server/type-pages/type-page-content";
import { TYPE_PAGE_PACKS } from "@/server/type-pages/type-page-packs";
import { typeProfile } from "@/server/type-pages/type-profiles";
import { typePageUxKey, type TypePageUxElement } from "@/server/type-pages/ux-key";

type Params = { params: Promise<{ locale: string; slug: string }> };

/** 이름으로 축 조합을 되찾는다. 주소에는 그 언어의 유형 이름이 들어간다. */
function findByName(name: string, locale: Locale) {
  const entry = Object.entries(typeNames(locale)).find(([, t]) => t.name === name);
  if (!entry) return null;

  const [key, type] = entry;
  const [temperament, wealth, relation, work, timing] = key.split("-");
  return { key, type, temperament, wealth, relation, work, timing };
}

/**
 * 다른 언어의 유형 이름이 든 주소면 이 언어의 유형 주소로 영구 이동한다.
 * 영어로 고른 첫 진입이 `/type/<한국어 이름>` 을 `/en/type/<한국어 이름>` 으로 보내 404 가 나던 것을 막는다.
 * 메타데이터가 스트리밍 전에 먼저 돌므로 거기서 던지면 HTTP 308 로 나간다.
 */
function redirectToOwnSlug(name: string, locale: Locale): void {
  const slug = crossLocaleTypeSlug(name, locale);
  if (slug) permanentRedirect(localePath(locale, `/type/${slug}`));
}

export async function generateStaticParams({
  params,
}: {
  params: { locale: string };
}) {
  return Object.values(typeNames(pageLocale(params.locale))).map((t) => ({
    slug: toSlug(t.name),
  }));
}

/**
 * 메타 설명과 WebPage 블록의 설명이 같은 문장이도록 한 곳에서 만든다.
 * 네 체계 풀이가 있는 언어는 자주 나오는 값을 담은 설명이고 그 밖의 언어는 유형 한 줄로 만든 설명이다.
 */
function descriptionOf(locale: Locale, template: string, found: { key: string; type: { name: string; blurb: string } }): string {
  if (isTypePageLocale(locale)) return typePageDescription(found.key as TypeKey, locale);
  return fmt(template, { name: found.type.name, blurb: found.type.blurb });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, ui } = await pageContext(params);
  const name = fromSlug((await params).slug);
  const found = findByName(name, locale);
  if (!found) {
    redirectToOwnSlug(name, locale);
    return { title: ui.typePage.notFoundTitle };
  }

  const page = findPublicPage(`type:${found.key}`);
  // 레이아웃에 title.template 이 없어 뒷붙이를 여기서 붙인다. publicPageTitle 도 같은 식이다(impl TASK-1 D2).
  const title =
    isTypePageLocale(locale)
      ? `${typePageTitle(found.key as TypeKey, locale)}${ui.meta.titleSuffix}`
      : fmt(ui.typePage.metaTitle, { name: found.type.name });
  const description = descriptionOf(locale, ui.typePage.metaDescription, found);
  return {
    title,
    description,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, { title, description }),
  };
}

const DOMAIN_ORDER = [
  { id: "A" as const, pick: "temperament" as const, positive: "발산" },
  { id: "C" as const, pick: "relation" as const, positive: "속전" },
  { id: "D" as const, pick: "work" as const, positive: "확장" },
  { id: "B" as const, pick: "wealth" as const, positive: "순환" },
  { id: "E" as const, pick: "timing" as const, positive: "만기" },
];

/** 성격(영역 A)·재물운(영역 B) 절 본문 묶음의 화면 Key 요소다. 나머지 영역 절에는 묶음을 달지 않는다. */
const SECTION_UX_ELEMENT: Partial<Record<(typeof DOMAIN_ORDER)[number]["id"], TypePageUxElement>> = {
  A: "personality_section",
  B: "wealth_section",
};

export default async function TypePage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.typePage;
  const name = fromSlug((await params).slug);
  const found = findByName(name, locale);
  if (!found) {
    redirectToOwnSlug(name, locale);
    notFound();
  }

  // 축 방향이 정해져 있으므로 그 유형이 받게 될 문단을 그대로 보여준다.
  // 성격·재물운 절 본문은 새로 쓴 문장을 덮어쓴 유형 페이지 문장 목록을 읽는다. 절 제목은 그대로다.
  const sections = DOMAIN_ORDER.map((d) => {
    const side = found[d.pick] === d.positive ? 1 : -1;
    const copy = { title: domainCopy(d.id, side, locale).title, ...typeDomainBody(d.id, side, found.key as TypeKey, locale) };
    return { id: d.id, copy };
  });

  const shownAs = shownAsLine(found.key as TypeKey, locale);
  // 네 체계 절·예시·FAQ·버튼 셋은 그 문구가 있는 언어에만 그린다. 그 밖의 언어판은 지금 모양 그대로다.
  const introLocale = isTypePageLocale(locale) ? locale : null;
  const typeKey = found.key as TypeKey;
  const birthHref = localePath(locale, "/birth");
  const publicPage = findPublicPage(`type:${found.key}`);

  const ld = webPageJsonLdBlock(
    publicPage,
    locale,
    descriptionOf(locale, t.metaDescription, found),
  );
  // 화면 FAQ 와 FAQPage 블록이 같은 목록을 받아 질문·답과 순서가 같다.
  const faqItems = introLocale && publicPage ? faqItemsFor(publicPage, introLocale) : null;
  const faqLd = faqItems ? faqJsonLdBlock(publicPage, locale, faqItems) : null;

  return (
    <PageFrame locale={locale} pathname={`/type/${toSlug(found.type.name)}`}>
      <div data-ux-key={uxKeyGL("06", "content")} className="max-w-2xl pt-4">
        {ld && <JsonLdScript json={ld} />}
        {faqLd && <JsonLdScript json={faqLd} />}

        <Patch tone="kr-saemosi" weave className="text-center">
          <p className={`${KR_CAPTION} text-left text-(--kr-text-muted)`}>{t.eyebrow}</p>

          <div className="mt-4 flex justify-center">
            {/* 다른 유형 페이지로 옮겨 가면 앞 유형의 그림 실패 상태가 남지 않게 새로 그린다. */}
            <TypeArt
              key={found.key}
              art={found.type.art}
              spec={emblemFor(found.key)}
              name={found.type.name}
              size={180}
              available={hasTypeArt(found.type.art)}
              uxKey={introLocale ? TYPE_ART_UX_KEYS.typePageArt : undefined}
            />
          </div>

          <h1 data-ux-key={introLocale ? typePageUxKey("page_title") : undefined} className={`mt-4 ${KR_DISPLAY}`}>
            {found.type.name}
          </h1>
          <p className={`mt-3 ${KR_BODY}`}>{found.type.blurb}</p>
          {/* 한 줄 설명만으로는 어떤 사람인지 잘 안 떠오른다. 장면을 붙인다. */}
          <p className={`mt-2 ${KR_LABEL} text-(--kr-text-muted)`}>{found.type.scene}</p>
          {/* 결과 화면은 갈림이 많은 사람에게 앞말 붙은 이름을 보여 준다. 그 이름으로 찾아온 사람도 같은 유형인 줄 알게 한다. */}
          {shownAs && <p className={`mt-2 ${KR_CAPTION} text-(--kr-text-muted)`}>{shownAs}</p>}
        </Patch>

        {introLocale && (
          <>
            {/* 다른 유형 페이지로 옮겨 가도 새로 보낸다(key 가 바뀌면 다시 마운트된다). */}
            <TrackOnMount key={typeKey} event="type_page_view" params={{ type_key: typeKey }} />
            <div className="mt-6">
              <TypeCtaLink typeKey={typeKey} position="top" href={birthHref} variant="primary">
                {TYPE_PAGE_PACKS[introLocale].ui.ctaLabel}
              </TypeCtaLink>
            </div>
          </>
        )}

        <PatchGrid columns={1} className="mt-6">
          {introLocale && (
            <>
              <TypeSystemsSection rows={typeSystemRows(typeKey, introLocale)} locale={introLocale} />
              <TypeSystemsCta typeKey={typeKey} href={birthHref} locale={introLocale} />
              <TypeExamplesSection examples={typeProfile(typeKey).examples} locale={introLocale} />
            </>
          )}

          {sections.map((s) => {
            const body = (
              <>
                <p className="mt-3 text-[16px] leading-[26px] font-bold">{s.copy.headline}</p>
                <p className={`mt-3 ${KR_BODY}`}>{s.copy.copy}</p>
                <ul className="mt-4 border-t border-(--kr-seam-line)">
                  {s.copy.points.map((p) => (
                    <li key={p} className={`border-b border-(--kr-seam-line) py-3 ${KR_LABEL}`}>
                      {p}
                    </li>
                  ))}
                </ul>
              </>
            );
            const uxElement = SECTION_UX_ELEMENT[s.id];
            return (
              <section key={s.id} data-ui="patch" className={patchClass("kr-saemosi")}>
                <h2 className={KR_BRAND}>{s.copy.title}</h2>
                {/* 묶음은 상자를 만들지 않아(contents) 모양이 그대로다. 절 제목은 묶음 밖에 둔다. */}
                {uxElement ? (
                  <div data-ux-key={typePageUxKey(uxElement)} className="contents">
                    {body}
                  </div>
                ) : (
                  body
                )}
              </section>
            );
          })}

          {/* 이 페이지는 유형의 큰 틀만 보여준다. 개인 결과는 훨씬 잘게 갈린다. */}
          <section data-ui="patch" className={patchClass("kr-yeonchija")}>
            <p className={KR_BODY}>{fmt(t.note, { name: found.type.name })}</p>
            {/* 네 체계 풀이가 있는 언어판은 이 버튼 대신 FAQ 뒤 맨 아래 버튼을 둔다. 한 자리에 같은 버튼 둘을 두지 않는다. */}
            {!introLocale && (
              <Button href={localePath(locale, "/birth")} className="mt-4">
                {t.cta}
              </Button>
            )}
          </section>

          {introLocale && faqItems && <TypeFaqSection items={faqItems} locale={introLocale} />}
        </PatchGrid>

        {introLocale && (
          <div className="mt-6">
            {/* 채운 버튼은 화면에 하나만 둔다. 맨 위 버튼과 같은 행동이라 여기서는 채우지 않는다. */}
            <TypeCtaLink typeKey={typeKey} position="bottom" href={birthHref} variant="outline">
              {TYPE_PAGE_PACKS[introLocale].ui.ctaLabel}
            </TypeCtaLink>
          </div>
        )}

        <section className="mt-10">
          <h2 className={KR_BRAND}>{t.othersTitle}</h2>
          <ul className="mt-4 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {Object.values(typeNames(locale))
              .filter((t) => t.name !== found.type.name)
              .slice(0, 8)
              .map((t) => (
                <li key={t.name}>
                  <Patch tone="kr-yeonjjok" href={localePath(locale, `/type/${toSlug(t.name)}`)} className="h-full">
                    <p className={`${KR_LABEL} font-bold!`}>{t.name}</p>
                    <p className={`mt-1 ${KR_CAPTION}`}>{t.blurb}</p>
                  </Patch>
                </li>
              ))}
          </ul>
        </section>
        {introLocale && <TypeIndexLink uxKey={typePageUxKey("hub_link")} locale={introLocale} />}
      </div>
    </PageFrame>
  );
}
