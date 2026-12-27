import type { Metadata } from "next";

import { submitNewyearInput } from "@/app/[locale]/newyear/actions";
import { BellEntry } from "@/components/bell/BellEntry";
import { NewyearBirthYearLinks } from "@/components/birth-year/NewyearBirthYear";
import { privacyPolicyHref } from "@/components/forms/PrivacySummary";
import { newyearDdiCopy } from "@/components/newyear/newyear-copy";
import { newyearPageLocale } from "@/components/newyear/newyear-page";
import { KR_BRAND, KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { GreetingsLink } from "@/components/newyear/GreetingsLink";
import { NewyearCardLink } from "@/components/newyear/NewyearCardLink";
import { DdiGrid } from "@/components/newyear/NewyearDdiSheet";
import { NewyearFamilyLink } from "@/components/newyear/NewyearFamilyLink";
import { NewyearForm } from "@/components/newyear/NewyearForm";
import { NewyearFrame } from "@/components/newyear/NewyearFrame";
import { NewyearGuide, NewyearSampleResult } from "@/components/newyear/NewyearGuide";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { Link } from "@/components/ui/Link";
import { birthConsentCopy } from "@/i18n/birth-consent";
import { ddiStoryCopy } from "@/server/newyear/ddi-story";
import { newyearSample } from "@/server/newyear/guide";
import { newyearDdiHubPath } from "@/server/newyear/paths";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { newyearEntryPageDescription, newyearEntryPageTitle } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";
import { sharePreview } from "@/server/seo/share-cards";

type Params = Promise<{ locale: string }>;

/** 종과 인사말로 잇는 조각을 요청한 날짜로 켜고 끈다. 빌드 때 굳으면 설이 지나도 남는다. */
export const dynamic = "force-dynamic";

/** 입구는 검색에 연다(ADR-0085). 결과는 `/newyear/me` 와 `/newyear/r/*` 로 주소가 갈려 있고 거기서 색인을 막는다. */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await newyearPageLocale(params);
  const page = findPublicPage("newyear");
  const title = newyearEntryPageTitle(locale);
  const description = newyearEntryPageDescription(locale);
  return {
    title,
    description,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, { title, description }),
  };
}

/** 신년 입력 화면이다(ADR-0077 6절). 켜지 않은 언어면 404 다. */
export default async function NewyearInputPage({ params }: { params: Params }) {
  const locale = await newyearPageLocale(params);
  const jsonLd = webPageJsonLdBlock(findPublicPage("newyear"), locale, newyearEntryPageDescription(locale));
  const consentCopy = birthConsentCopy(locale, "newyear");
  const sample = await newyearSample(locale);
  return (
    <NewyearFrame locale={locale} path="/newyear">
      {jsonLd === null ? null : <JsonLdScript json={jsonLd} />}
      <NewyearForm
        locale={locale}
        submit={submitNewyearInput}
        consent={consentCopy && { copy: consentCopy, policyHref: privacyPolicyHref(locale) }}
        aside={<NewyearSampleResult locale={locale} sample={sample} />}
      />
      <NewyearFamilyLink
        locale={locale}
        uxKey="ux.newyear_screens.01.family"
        className="mt-0.5 min-[1100px]:max-w-[936px]"
      />
      <NewyearCardLink locale={locale} uxKey="ux.newyear_screens.01.card" className="mt-0.5 min-[1100px]:max-w-[936px]" />
      <GreetingsLink locale={locale} now={new Date()} uxKey="ux.newyear_screens.01.greetings" className="mt-0.5 min-[1100px]:max-w-[936px]" />
      <BellEntry locale={locale} now={new Date()} className="mt-0.5 min-[1100px]:max-w-[936px]" />
      <KrPiece className="mt-0.5 min-[1100px]:max-w-[936px]">
        <h2 className={KR_BRAND}>{newyearDdiCopy(locale).crumbList}</h2>
        <DdiGrid locale={locale} current={null} />
        <Link href={newyearDdiHubPath(locale)} prefetch={false} data-ux-key="ux.newyear_screens.01.ddi_hub" className={`${KR_SECONDARY_BUTTON} mt-3`}>
          {ddiStoryCopy(locale).hub.title}
          <KrIcon name="next" size={20} />
        </Link>
      </KrPiece>
      <NewyearGuide locale={locale} className="mt-0.5 min-[1100px]:max-w-[936px]" />
      <NewyearBirthYearLinks locale={locale} className="mt-0.5 min-[1100px]:max-w-[936px]" />
    </NewyearFrame>
  );
}
