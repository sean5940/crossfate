/** 대만과 태국이 새해에 따로 세는 네 띠다. 그런 셈이 없는 언어에서는 아무것도 그리지 않는다. */
import type { JSX } from "react";

import { CarefulYearLink } from "@/components/careful-year/CarefulYearEntry";
import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KrPiece } from "@/components/newyear/kr-ui";
import { fillCopy, kitAlt, newyearCopy } from "@/components/newyear/newyear-copy";
import { HeadingText } from "@/components/ui/HeadingText";
import { Link } from "@/components/ui/Link";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { DDI_SLUGS, ddiBirthYears, ddiSlugOf } from "@/server/newyear/constants";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import { clashOf, localClash } from "@/server/newyear/local-clash";
import { newyearDdiPagePath } from "@/server/newyear/paths";
import { shownYear } from "@/server/newyear/shown-year";
import { newyearTexts } from "@/server/newyear/texts";

const TAG = `${KR_LABEL} inline-block bg-(--kr-jjok) font-bold! text-(--kr-mosi) dark:bg-(--kr-jagae) dark:text-(--kr-ottchil)`;
/** 일부에서만 넣는 띠의 이름표는 속을 비운다. */
const HOLLOW_TAG = `${KR_LABEL} inline-block border border-(--kr-text) font-bold!`;

/** 모음 쪽의 조각이다. 네 띠를 한자리에서 보이고 저마다의 쪽으로 잇는다. */
export function LocalClashHub({ locale, className }: { locale: NewyearLocale; className?: string }): JSX.Element | null {
  const clash = localClash(locale);
  if (clash === null) return null;
  const texts = newyearTexts(locale);
  const { ddiName } = newyearCopy(locale).result;
  return (
    <KrPiece tone="ssuk" labelledBy="local-clash" className={className}>
      <h2 id="local-clash" className={KR_HEADLINE}>
        {clash.hubTitle}
      </h2>
      <p className={`${KR_BODY} mt-1`}>{clash.hubLead}</p>
      <ul data-ux-key="ux.newyear_ddi.02.local_clash" className="mt-3 grid min-[1100px]:grid-cols-4 min-[1100px]:gap-x-6">
        {clash.signs.map(({ slug, name, text }) => {
          const branch = DDI_SLUGS.indexOf(slug);
          const asset = kitAssetOfBranch(branch);
          return (
            <li key={slug} className="relative grid grid-cols-[56px_minmax(0,1fr)] gap-x-4 border-t border-(--kr-seam-line) py-3">
              <KitFigure asset={asset} size={160} box={56} alt={kitAlt(locale, "grid", asset)} />
              <div className="min-w-0">
                <h3 className={`${KR_BRAND} flex flex-wrap items-center gap-x-2.5 gap-y-1`}>
                  {/* 누르는 자리를 줄 전체로 넓힌다. */}
                  <Link href={newyearDdiPagePath(locale, slug)} prefetch={false} className="underline-offset-4 after:absolute after:inset-0 hover:underline">
                    {fillCopy(ddiName, { name: texts.ddiName(branch) })}
                  </Link>
                  <span className={`${TAG} px-2 py-0.5`}>{name}</span>
                </h3>
                <p className={`${KR_LABEL} mt-1`}>{text}</p>
                <p className={`${KR_CAPTION} mt-1 flex flex-wrap gap-x-2.5 text-(--kr-text-muted) tabular-nums`}>
                  {ddiBirthYears(branch).map((year) => (
                    <span key={year}>{shownYear(locale, year)} </span>
                  ))}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      {clash.others.map(({ slug, text }) => (
        <p key={slug} className={`${KR_LABEL} border-t border-(--kr-seam-line) py-3`}>
          {text}
        </p>
      ))}
      <p className={`${KR_LABEL} border-t border-(--kr-seam-line) pt-3`}>{clash.note}</p>
      <p className={`${KR_LABEL} mt-2`}>
        <HeadingText text={clash.korea} locale={locale} />
      </p>
      <CarefulYearLink locale={locale} uxKey="ux.newyear_ddi.02.careful_year" className="mt-1" />
    </KrPiece>
  );
}

/** 낱쪽의 머리에 적는 답이다. 그런 셈이 없는 언어는 null 이다. */
export function localClashAnswer(locale: NewyearLocale, branch: number): string | null {
  const clash = localClash(locale);
  if (clash === null) return null;
  const sign = clashOf(clash, ddiSlugOf(branch));
  if (sign === null) return clash.clear;
  return sign.usual ? fillCopy(clash.answer, { name: sign.name }) : sign.name;
}

/** 낱쪽의 풀이 조각이다. 네 띠가 아니면 아니라고, 넣는 곳도 있는 띠면 그렇다고 적는다. */
export function LocalClashPiece({ locale, branch, className }: { locale: NewyearLocale; branch: number; className?: string }): JSX.Element | null {
  const clash = localClash(locale);
  if (clash === null) return null;
  const sign = clashOf(clash, ddiSlugOf(branch));
  return (
    <KrPiece className={className}>
      <h2 className={KR_BRAND}>{clash.title}</h2>
      <p className="mt-2">
        <span data-ux-key="ux.newyear_ddi.01.local_clash" className={`${sign?.usual === false ? HOLLOW_TAG : TAG} px-3 py-1`}>
          {sign?.name ?? clash.clear}
        </span>
      </p>
      <p className={`${KR_LABEL} mt-2`}>{sign?.text ?? fillCopy(clash.clearText, { name: newyearTexts(locale).ddiName(branch) })}</p>
      {sign === null ? null : <p className={`${KR_LABEL} mt-2`}>{clash.note}</p>}
      <CarefulYearLink locale={locale} uxKey="ux.newyear_ddi.01.careful_year" className="mt-1" />
    </KrPiece>
  );
}
