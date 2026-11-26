import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import type { TypeKey } from "@crossfate/axes";
import { domainCopy, emblemFor, typeNames, type Locale } from "@crossfate/narrate";

import { TypeArt } from "@/components/TypeArt";
import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { TYPE_ART_UX_KEYS } from "@/components/type-art-ux-key";
import { TypeCtaLink } from "@/components/type-pages/TypeCtaLink";
import { TypeIndexLink } from "@/components/type-pages/TypeIndexLink";
import { TypeExamplesSection } from "@/components/type-pages/TypeExamplesSection";
import { TypeFaqSection } from "@/components/type-pages/TypeFaqSection";
import { TypeSystemsCta } from "@/components/type-pages/TypeSystemsCta";
import { TypeSystemsSection } from "@/components/type-pages/TypeSystemsSection";
import { card, cardAccent } from "@/components/ui";
import { TYPE_PAGE_UI_COPY_KO } from "@/content/type-pages/type-pages.ko";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { pageContext, pageLocale } from "@/i18n/server";
import { hasTypeArt } from "@/lib/typeArt";
import { shownAsLine } from "@/lib/typeShownNames";
import { fromSlug, toSlug } from "@/lib/typeSlug";
import { crossLocaleTypeSlug } from "@/lib/typeSlugRedirect";
import { birthInputPath } from "@/server/guides/guide-routing";
import { alternatesMetadata } from "@/server/seo/alternates";
import { faqItemsFor } from "@/server/seo/faq-items";
import { faqJsonLdBlock, webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";
import { typeDomainBody, typePageDescription, typePageTitle, typeSystemRows } from "@/server/type-pages/type-page-content";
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
 * 한국어는 네 체계에서 자주 나오는 값을 담은 설명이고 영어는 지금 문구 그대로다.
 */
function descriptionOf(locale: Locale, template: string, found: { key: string; type: { name: string; blurb: string } }): string {
  if (locale === "ko") return typePageDescription(found.key as TypeKey);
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
  // 한국어 레이아웃에 title.template 이 없어 뒷붙이를 여기서 붙인다. publicPageTitle 도 같은 식이다(impl TASK-1 D2).
  const title =
    locale === "ko"
      ? `${typePageTitle(found.key as TypeKey)}${ui.meta.titleSuffix}`
      : fmt(ui.typePage.metaTitle, { name: found.type.name });
  return {
    title,
    description: descriptionOf(locale, ui.typePage.metaDescription, found),
    alternates: page ? alternatesMetadata(page, locale) : undefined,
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
  // 네 체계 절·예시·FAQ·버튼 셋은 한국어 유형 페이지에만 그린다. 영어판은 지금 모양 그대로다.
  const isKo = locale === "ko";
  const typeKey = found.key as TypeKey;
  const birthHref = birthInputPath("ko");
  const publicPage = findPublicPage(`type:${found.key}`);

  const ld = webPageJsonLdBlock(
    publicPage,
    locale,
    descriptionOf(locale, t.metaDescription, found),
  );
  // 화면 FAQ 와 FAQPage 블록이 같은 목록을 받아 질문·답과 순서가 같다.
  const faqItems = isKo && publicPage ? faqItemsFor(publicPage, "ko") : null;
  const faqLd = faqItems ? faqJsonLdBlock(publicPage, "ko", faqItems) : null;

  return (
    <main data-ux-key={uxKeyGL("06", "content")} className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      {ld && <JsonLdScript json={ld} />}
      {faqLd && <JsonLdScript json={faqLd} />}
      <Link
        href={localePath(locale, "/")}
        className="font-display text-xs text-[var(--color-gold-soft)]"
      >
        {ui.meta.brand}
      </Link>

      <p className="mt-4 text-[13px] text-[var(--color-muted)]">{t.eyebrow}</p>

      <div className="mt-5 flex justify-center">
        {/* 다른 유형 페이지로 옮겨 가면 앞 유형의 그림 실패 상태가 남지 않게 새로 그린다. */}
        <TypeArt
          key={found.key}
          art={found.type.art}
          spec={emblemFor(found.key)}
          name={found.type.name}
          size={180}
          available={hasTypeArt(found.type.art)}
          uxKey={isKo ? TYPE_ART_UX_KEYS.typePageArt : undefined}
        />
      </div>

      <h1
        data-ux-key={isKo ? typePageUxKey("page_title") : undefined}
        className="mt-4 text-center font-display text-4xl font-bold text-[var(--color-gold-soft)]"
      >
        {found.type.name}
      </h1>
      <p className="mt-3 text-center text-[16px] leading-relaxed">{found.type.blurb}</p>
      {/* 한 줄 설명만으로는 어떤 사람인지 잘 안 떠오른다. 장면을 붙인다. */}
      <p className="mt-2 text-center text-[14px] leading-relaxed text-[var(--color-muted)]">
        {found.type.scene}
      </p>
      {/* 결과 화면은 갈림이 많은 사람에게 앞말 붙은 이름을 보여 준다. 그 이름으로 찾아온 사람도 같은 유형인 줄 알게 한다. */}
      {shownAs && (
        <p className="mt-2 text-center text-[13px] leading-relaxed text-[var(--color-muted)]">
          {shownAs}
        </p>
      )}

      {isKo && (
        <>
          {/* 다른 유형 페이지로 옮겨 가도 새로 보낸다(key 가 바뀌면 다시 마운트된다). */}
          <TrackOnMount key={typeKey} event="type_page_view" params={{ type_key: typeKey }} />
          <div className="mt-8">
            <TypeCtaLink typeKey={typeKey} position="top" href={birthHref} variant="primary">
              {TYPE_PAGE_UI_COPY_KO.ctaLabel}
            </TypeCtaLink>
          </div>
          <TypeSystemsSection rows={typeSystemRows(typeKey)} />
          <TypeSystemsCta typeKey={typeKey} href={birthHref} />
          <TypeExamplesSection examples={typeProfile(typeKey).examples} />
        </>
      )}

      {sections.map((s) => {
        const body = (
          <>
            <p className="mt-4 text-[17px] font-semibold leading-relaxed">
              {s.copy.headline}
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-text)]/90">
              {s.copy.copy}
            </p>
            <ul className="mt-5 space-y-2.5">
              {s.copy.points.map((p) => (
                <li
                  key={p}
                  className="flex gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3"
                >
                  <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-gold)]" />
                  <span className="text-[14px] leading-relaxed">{p}</span>
                </li>
              ))}
            </ul>
          </>
        );
        const uxElement = SECTION_UX_ELEMENT[s.id];
        return (
          <section key={s.id} className="mt-12">
            <h2 className="font-display text-2xl font-bold text-[var(--color-gold-soft)]">
              {s.copy.title}
            </h2>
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
      <section className={`mt-12 ${cardAccent} p-5`}>
        <p className="text-[15px] leading-relaxed">
          {fmt(t.note, { name: found.type.name })}
        </p>
        {/* 한국어판은 이 버튼 대신 FAQ 뒤 맨 아래 버튼을 둔다. 한 자리에 같은 버튼 둘을 두지 않는다. */}
        {!isKo && (
          <Link
            href={localePath(locale, "/birth")}
            className="mt-4 flex h-12 items-center justify-center rounded-full bg-[var(--color-gold)] text-[15px] font-semibold text-[var(--color-ink)]"
          >
            {t.cta}
          </Link>
        )}
      </section>

      {isKo && (
        <>
          {faqItems && <TypeFaqSection items={faqItems} />}
          <div className="mt-8">
            <TypeCtaLink typeKey={typeKey} position="bottom" href={birthHref} variant="primary">
              {TYPE_PAGE_UI_COPY_KO.ctaLabel}
            </TypeCtaLink>
          </div>
        </>
      )}

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">{t.othersTitle}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2.5">
          {Object.values(typeNames(locale))
            .filter((t) => t.name !== found.type.name)
            .slice(0, 8)
            .map((t) => (
              <li key={t.name}>
                <Link
                  href={localePath(locale, `/type/${toSlug(t.name)}`)}
                  className={`block h-full ${card} px-4 py-3.5`}
                >
                  <p className="font-display text-[14px] font-bold text-[var(--color-gold-soft)]">
                    {t.name}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--color-muted)]">
                    {t.blurb}
                  </p>
                </Link>
              </li>
            ))}
        </ul>
      </section>
      {locale === "ko" && <TypeIndexLink uxKey={typePageUxKey("hub_link")} />}
    </main>
  );
}
