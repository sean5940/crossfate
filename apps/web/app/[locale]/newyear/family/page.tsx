import type { Metadata } from "next";

import { CarefulYearLink } from "@/components/careful-year/CarefulYearEntry";
import { newyearPageLocale } from "@/components/newyear/newyear-page";
import { KR_BRAND, KR_CAPTION, KR_LABEL, KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { kitAlt, newyearCopy, newyearDdiCopy, newyearFamilyCopy } from "@/components/newyear/newyear-copy";
import { DdiGrid } from "@/components/newyear/NewyearDdiSheet";
import { NewyearEntryLink } from "@/components/newyear/NewyearEntryLink";
import { NewyearFamily } from "@/components/newyear/NewyearFamily";
import { NewyearFrame } from "@/components/newyear/NewyearFrame";
import { NewyearBar, NewyearHeadPanel } from "@/components/newyear/NewyearHead";
import { NEWYEAR_SQUEEZE } from "@/components/newyear/squeeze";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { HeadingText } from "@/components/ui/HeadingText";
import { DDI_HANJA, NEWYEAR_TARGET_YEAR } from "@/server/newyear/constants";
import { familyBranchOf } from "@/server/newyear/family";
import { familySigns } from "@/server/newyear/family-signs";
import { KIT_HEAD_ASSET } from "@/server/newyear/kit-names";
import { newyearInputPath } from "@/server/newyear/paths";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { newyearFamilyPageDescription, newyearFamilyPageTitle } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";
import { sharePreview } from "@/server/seo/share-cards";

type Params = Promise<{ locale: string }>;

const uxKey = (name: string) => `ux.newyear_screens.04.${name}`;

/** 넣은 값이 주소에 실리지 않는 화면이라 검색에 연다. */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await newyearPageLocale(params);
  const page = findPublicPage("newyear_family");
  const title = newyearFamilyPageTitle(locale);
  const description = newyearFamilyPageDescription(locale);
  return {
    title,
    description,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, { title, description }),
  };
}

/** 가족의 태어난 해로 띠와 2027 삼재를 한 표에 보이는 화면이다. 켜지 않은 언어면 404 다. */
export default async function NewyearFamilyPage({ params }: { params: Params }) {
  const locale = await newyearPageLocale(params);
  const copy = newyearFamilyCopy(locale);
  const { result, disclaimer } = newyearCopy(locale);
  const ddi = newyearDdiCopy(locale);
  const jsonLd = webPageJsonLdBlock(findPublicPage("newyear_family"), locale, newyearFamilyPageDescription(locale));
  return (
    <NewyearFrame locale={locale} path="/newyear/family">
      {jsonLd === null ? null : <JsonLdScript json={jsonLd} />}
      <NewyearBar locale={locale} backHref={newyearInputPath(locale)} backUxKey={uxKey("back")} />
      <div className={`${NEWYEAR_SQUEEZE} grid gap-0.5 min-[1100px]:max-w-[936px] min-[1100px]:grid-cols-[minmax(0,576fr)_minmax(0,336fr)] min-[1100px]:items-start min-[1100px]:gap-x-6`}>
        <div className="grid min-w-0 gap-0.5">
          <NewyearHeadPanel
            title={<HeadingText text={copy.title} locale={locale} />}
            subtitle={copy.subtitle}
            asset={KIT_HEAD_ASSET}
            alt={kitAlt(locale, "head", KIT_HEAD_ASSET)}
            hanja={DDI_HANJA[familyBranchOf(NEWYEAR_TARGET_YEAR)] ?? ""}
            kind="form"
          />
          <NewyearFamily locale={locale} signs={familySigns(locale)} />
        </div>
        <div className="grid min-w-0 gap-0.5">
          <KrPiece tone="jjok">
            <h2 className={KR_BRAND}>{copy.noteTitle}</h2>
            <ul className={`${KR_LABEL} mt-2 grid gap-2`}>
              <li data-ux-key={uxKey("birth_note")}>{ddi.birthNote}</li>
              <li>{ddi.samjaeNote}</li>
            </ul>
            <CarefulYearLink locale={locale} uxKey={uxKey("careful_year")} className="mt-1" />
            <p className={`${KR_CAPTION} mt-3`}>{disclaimer}</p>
          </KrPiece>
          <KrPiece tone="ssuk">
            <h2 className={KR_BRAND}>{copy.eachTitle}</h2>
            <p className={`${KR_LABEL} mt-2`}>{result.yearOnlyNote}</p>
            <NewyearEntryLink
              locale={locale}
              place="family"
              uxKey={uxKey("my_reading")}
              className={`${KR_SECONDARY_BUTTON} mt-3`}
            >
              {ddi.myReading}
              <KrIcon name="next" size={20} />
            </NewyearEntryLink>
          </KrPiece>
        </div>
      </div>
      <KrPiece className="mt-0.5 min-[1100px]:max-w-[936px]">
        <h2 className={KR_BRAND}>{ddi.crumbList}</h2>
        <DdiGrid locale={locale} current={null} />
      </KrPiece>
    </NewyearFrame>
  );
}
