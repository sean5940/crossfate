import type { ReactNode } from "react";

import { NewyearBirthYearLinks } from "@/components/birth-year/NewyearBirthYear";
import { CarefulYearLink } from "@/components/careful-year/CarefulYearEntry";
import { KitFigure } from "@/components/newyear/KitFigure";
import {
  KR_BODY,
  KR_BRAND,
  KR_CAPTION,
  KR_HEADLINE,
  KR_LABEL,
  KR_READING,
  KrPiece,
} from "@/components/newyear/kr-ui";
import { LocalClashPiece, localClashAnswer } from "@/components/newyear/LocalClash";
import { fillCopy, kitAlt, newyearCopy, newyearDdiCopy, type NewyearDdiCopy } from "@/components/newyear/newyear-copy";
import { NewyearCrumbs } from "@/components/newyear/NewyearCrumbs";
import { NewyearDdiCta } from "@/components/newyear/NewyearDdiCta";
import { bornAnchor, DdiBornPieces, DdiGreetings, DdiMonthLeaves, DdiWhyPiece } from "@/components/newyear/NewyearDdiStory";
import { NewyearExplain } from "@/components/newyear/NewyearExplain";
import { NewyearBar, NewyearHeadPanel } from "@/components/newyear/NewyearHead";
import { Link } from "@/components/ui/Link";
import { isBirthYearLocale } from "@/i18n/birth-year-locales";
import cardCopy from "@/i18n/newyear-card.json";
import { isNewyearCardLocale } from "@/i18n/newyear-card-locales";
import { publicPath } from "@/i18n/public-path";
import { SAMJAE_PATH } from "@/lib/birth-year/years";
import {
  ageInTargetYear,
  DDI_HANJA,
  DDI_SLUGS,
  ddiBirthYears,
  NEWYEAR_TARGET_YEAR,
  targetYearStage,
  type DdiSlug,
} from "@/server/newyear/constants";
import { DDI_STORY_UPDATED, ddiStoryCopy, joinSentences, updatedText, type DdiStory } from "@/server/newyear/ddi-story";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import { localClash } from "@/server/newyear/local-clash";
import { newyearCardPath, newyearDdiPagePath } from "@/server/newyear/paths";
import { besideYear, shownYear } from "@/server/newyear/shown-year";
import { newyearTexts, type NewyearLocale } from "@/server/newyear/texts";
import { newyearDdiPageHeading } from "@/server/seo/page-seo";

const uxKey = (name: string) => `ux.newyear_screens.03.${name}`;

/**
 * 띠 하나의 2027 공개 쪽이다. 누구에게나 같은 글이라 입력도 저장도 없다.
 * 넓은 폭은 왼쪽 576 에 답과 나이표, 오른쪽 336 에 버튼과 열두 띠를 둬 첫 화면 안에 모두 들어온다.
 * 그 아래는 두 칸 폭으로 이어진다. `story` 가 없는 언어는 긴 글의 구획만 빠지고 나머지 꼴은 같다.
 * 버튼은 DOM 에서 머리 바로 뒤라 좁은 폭에서는 첫 풀이 앞에 온다. 오른쪽 칸의 나머지는 DOM 에서 끝이라 글 뒤에 온다.
 */
export function NewyearDdiSheet({ locale, slug, story = null }: { locale: NewyearLocale; slug: DdiSlug; story?: DdiStory | null }) {
  const branch = DDI_SLUGS.indexOf(slug);
  const copy = newyearCopy(locale);
  const ddi = newyearDdiCopy(locale);
  const texts = newyearTexts(locale);
  const stage = targetYearStage(branch);
  const reading = texts.ddiYearReading(branch, NEWYEAR_TARGET_YEAR, stage, false);
  if (!reading.ok) throw new Error(`${NEWYEAR_TARGET_YEAR}년 띠 글이 없다: ${slug}`);

  const asset = kitAssetOfBranch(branch);
  const name = texts.ddiName(branch);
  // 영어 이름은 `Rat (Jwi)` 꼴이다. 소제목에는 괄호 앞만 쓴다.
  const shortName = name.replace(/ \(.*\)$/, "");
  const updated = DDI_STORY_UPDATED[locale];

  const samjae = (
    <KrPiece tone="jjok" className="min-[1100px]:order-last min-[1100px]:grow">
      <h2 className={KR_BRAND}>{ddi.samjaeTitle}</h2>
      <p className="mt-2">
        <span
          data-ux-key={uxKey("samjae_chip")}
          className={`${KR_LABEL} inline-block bg-(--kr-jjok) px-3 py-1 font-bold! text-(--kr-mosi) dark:bg-(--kr-jagae) dark:text-(--kr-ottchil)`}
        >
          {stage === "none" ? copy.result.samjaeNone : copy.result.samjaeOut}
        </span>
      </p>
      <p className={`${KR_LABEL} mt-2`}>{ddi.samjaeNote}</p>
      {story !== null && isBirthYearLocale(locale) ? (
        <Link
          href={publicPath(locale, SAMJAE_PATH)}
          prefetch={false}
          data-ux-key="ux.newyear_ddi.01.samjae"
          className={`${KR_LABEL} mt-1 inline-flex min-h-12 items-center underline underline-offset-4`}
        >
          {ddiStoryCopy(locale).story.samjaeLink}
        </Link>
      ) : localClash(locale) === null ? (
        <CarefulYearLink locale={locale} uxKey="ux.newyear_ddi.01.careful_year" className="mt-1" />
      ) : null}
    </KrPiece>
  );

  return (
    <div className="relative">
      <NewyearBar locale={locale} backHref={publicPath(locale, "")} backUxKey={uxKey("back")} />
      <NewyearCrumbs locale={locale} current={fillCopy(copy.result.ddiName, { name })} />

      {/* 넓은 폭의 첫 줄은 버튼 조각이고 96 은 그 최소 높이다. 최소 높이 없이 auto 로만 두면 두 줄에 걸친 머리 조각이 이 줄을 늘려 버튼 아래가 빈다. */}
      <div className="grid gap-0.5 min-[1100px]:max-w-[936px] min-[1100px]:grid-cols-[minmax(0,576fr)_minmax(0,336fr)] min-[1100px]:grid-rows-[minmax(96px,auto)_auto_auto_1fr] min-[1100px]:gap-x-6">
        <div className="relative z-10 grid min-w-0 min-[1100px]:col-start-1 min-[1100px]:row-span-2 min-[1100px]:row-start-1">
          <NewyearHeadPanel
            title={newyearDdiPageHeading(slug, locale)}
            subtitle={localClashAnswer(locale, branch) ?? copy.subtitle}
            asset={asset}
            alt={kitAlt(locale, "ddi", asset)}
            hanja={DDI_HANJA[branch] ?? ""}
            kind="ddi"
          />
        </div>
        {/* 연하장을 받아 연 사람이 첫 화면에서 누를 자리다. 좁은 폭에서는 첫 풀이보다 앞에 온다. */}
        <KrPiece as="div" tone="chija" className="max-[1099px]:pb-4 min-[1100px]:col-start-2 min-[1100px]:row-start-1">
          <NewyearDdiCta locale={locale} label={ddi.myReading} />
        </KrPiece>
        <KrPiece className="max-[1099px]:pt-4 min-[1100px]:col-start-1 min-[1100px]:row-start-3">
          {story === null ? null : (
            <p data-ux-key="ux.newyear_ddi.01.lead" className={`${KR_READING} mb-5 font-medium!`}>
              {joinSentences(locale, story.lead)}
            </p>
          )}
          <h2 className={story === null ? KR_HEADLINE : KR_BRAND}>{fillCopy(ddi.readingTitle, { name: shortName })}</h2>
          <p className={story === null ? `${KR_READING} mt-3` : `${KR_BODY} mt-2`}>{reading.yearText}</p>
          {isNewyearCardLocale(locale) ? (
            <Link
              href={newyearCardPath(locale)}
              prefetch={false}
              data-ux-key="ux.newyear_ddi.01.card"
              className={`${KR_LABEL} mt-1 inline-flex min-h-12 items-center underline underline-offset-4`}
            >
              {cardCopy[locale].link.make}
            </Link>
          ) : null}
          {story === null || updated === undefined ? null : (
            <p className={`${KR_CAPTION} ${isNewyearCardLocale(locale) ? "mt-1" : "mt-3"} text-(--kr-text-muted)`}>
              <time dateTime={updated}>{updatedText(locale, updated)}</time>
            </p>
          )}
        </KrPiece>
        <KrPiece className="min-[1100px]:col-start-1 min-[1100px]:row-start-4">
          <DdiAgeTable locale={locale} ddi={ddi} branch={branch} name={shortName} hint={story === null ? null : ddiStoryCopy(locale).story.agesHint} />
        </KrPiece>

        {story === null ? null : (
          <div className="grid min-w-0 gap-0.5 min-[1100px]:col-span-2 min-[1100px]:row-start-5">
            <DdiBornPieces locale={locale} born={story.born} />
            <DdiWhyPiece locale={locale} branch={branch} why={story.why} />
            <DdiMonthLeaves locale={locale} months={story.months} />
            <DdiGreetings locale={locale} name={shortName} greetings={story.greetings} slug={slug} />
          </div>
        )}

        <div className="flex min-w-0 flex-col gap-0.5 min-[1100px]:col-start-2 min-[1100px]:row-span-3 min-[1100px]:row-start-2">
          {/* 넓은 폭에서는 삼재 조각과 함께 칸의 끝으로 간다. */}
          <LocalClashPiece locale={locale} branch={branch} className="min-[1100px]:order-last" />
          {samjae}
          <KrPiece>
            <h2 className={KR_BRAND}>{ddi.gridTitle}</h2>
            <DdiGrid locale={locale} current={branch} />
          </KrPiece>
          <NewyearBirthYearLinks locale={locale} />
          <NewyearExplain locale={locale} />
        </div>
      </div>

      <footer className="mt-0.5 min-[1100px]:max-w-[936px]">
        <p className={`${KR_CAPTION} px-5 pt-5`}>{reading.disclaimer}</p>
      </footer>
    </div>
  );
}

/**
 * 그 띠에 드는 해와 보려는 해의 나이를 함께 보인다. 「토끼띠 나이」 를 찾아온 사람이 셈하지 않고 답을 본다.
 * `hint` 가 있으면 해마다 그해 글로 뛰는 줄이 된다.
 */
function DdiAgeTable({ locale, ddi, branch, name, hint }: { locale: NewyearLocale; ddi: NewyearDdiCopy; branch: number; name: string; hint: string | null }) {
  const titleId = "ddi-ages";
  const born = (year: number): ReactNode => {
    const beside = besideYear(locale, year);
    const shown = fillCopy(ddi.ageRow, { year: String(shownYear(locale, year)) });
    const label =
      beside === null ? (
        shown
      ) : (
        <span className="flex flex-wrap items-baseline gap-x-2">
          {shown} <span className={`${KR_CAPTION} font-normal text-(--kr-text-muted)`}>{beside}</span>
        </span>
      );
    if (hint === null) return label;
    // 누르는 자리를 첫 칸 전체로 넓힌다. 줄(tr)은 Safari 26 까지 기준 칸이 되지 못해 덮개가 카드 전체로 퍼진다.
    return (
      <a href={`#${bornAnchor(year)}`} className="flex min-h-11 items-center underline underline-offset-4 after:absolute after:inset-0">
        {label}
      </a>
    );
  };
  const cell = hint === null ? "py-2" : "py-0.5";
  return (
    <>
      <h2 id={titleId} className={KR_BRAND}>
        {fillCopy(ddi.ageTitle, { name })}
      </h2>
      {hint === null ? null : <p className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>{hint}</p>}
      <table aria-labelledby={titleId} className="mt-2 w-full border-collapse text-left">
        <thead>
          <tr className={KR_CAPTION}>
            <th scope="col" className="py-2 pr-2 font-medium">
              {ddi.ageBorn}
            </th>
            <th scope="col" className="py-2 pr-2 text-right font-medium">
              {ddi.ageFull}
            </th>
            <th scope="col" className="py-2 text-right font-medium">
              {ddi.ageCounted}
            </th>
          </tr>
        </thead>
        <tbody data-ux-key={uxKey("birth_years")} className={`${KR_BODY} tabular-nums`}>
          {ddiBirthYears(branch).map((year) => {
            const age = ageInTargetYear(year);
            return (
              <tr key={year} className="border-t border-(--kr-seam-line)">
                <th scope="row" className={`relative ${cell} pr-2 font-bold`}>
                  {born(year)}
                </th>
                <td className={`${cell} pr-2 text-right font-bold`}>{fillCopy(ddi.ageValue, { age: String(age.full) })}</td>
                <td className={`${cell} text-right text-(--kr-text-muted)`}>
                  {fillCopy(ddi.ageValue, { age: String(age.counted) })}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={`${KR_LABEL} mt-3`}>{ddi.ageNote}</p>
      <p className={`${KR_LABEL} mt-2`}>{ddi.birthNote}</p>
    </>
  );
}

/** 열두 띠 쪽으로 가는 목록이다. 지금 띠는 테두리와 굵은 이름으로 알린다. 입력 화면처럼 지금 띠가 없으면 null 을 준다. */
export function DdiGrid({ locale, current }: { locale: NewyearLocale; current: number | null }) {
  const texts = newyearTexts(locale);
  const { result } = newyearCopy(locale);
  return (
    <ul data-ux-key={uxKey("ddi_grid")} className={`mt-3 grid grid-cols-4 ${current === null ? "min-[1100px]:grid-cols-6" : "min-[1100px]:grid-cols-3"}`}>
      {DDI_SLUGS.map((slug, branch) => {
        const asset = kitAssetOfBranch(branch);
        const here = branch === current;
        return (
          <li key={slug} className="grid min-w-0">
            <Link
              href={newyearDdiPagePath(locale, slug)}
              prefetch={false}
              aria-current={here ? "page" : undefined}
              className={`${KR_CAPTION} flex min-w-0 flex-col items-center gap-1 border-2 py-1 text-center ${
                here ? "border-(--kr-hongwha) font-bold dark:border-(--kr-jagae)" : "border-transparent"
              }`}
            >
              <KitFigure
                asset={asset}
                size={160}
                box={52}
                alt={kitAlt(locale, "grid", asset)}
                className="min-[1100px]:size-[84px]!"
              />
              {fillCopy(result.ddiName, { name: texts.ddiName(branch) })}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
