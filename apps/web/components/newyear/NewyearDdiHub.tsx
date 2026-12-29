/** 띠별 운세 모음이다. 첫 화면은 소반 그림이고 그 아래에 열두 띠가 한 줄씩 온다. 모두 서버에서 그린다. */
import type { JSX } from "react";

import { DdiSoban, DdiTieLegend } from "@/components/newyear/DdiSoban";
import { CarefulYearEntry } from "@/components/careful-year/CarefulYearEntry";
import { GreetingsLink } from "@/components/newyear/GreetingsLink";
import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KR_PRIMARY_BUTTON, KrPiece } from "@/components/newyear/kr-ui";
import { fillCopy, kitAlt, newyearCopy } from "@/components/newyear/newyear-copy";
import { NewyearCardLink } from "@/components/newyear/NewyearCardLink";
import { NewyearCrumbs } from "@/components/newyear/NewyearCrumbs";
import { NewyearExplain } from "@/components/newyear/NewyearExplain";
import { LocalClashHub } from "@/components/newyear/LocalClash";
import { NewyearBar } from "@/components/newyear/NewyearHead";
import { Link } from "@/components/ui/Link";
import { MatchEntry } from "@/components/zodiac-match/MatchEntry";
import { ZodiacEntry } from "@/components/zodiac/ZodiacEntry";
import { TojeongLink } from "@/components/newyear/TojeongLink";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { DDI_SLUGS, ddiBirthYears, NEWYEAR_TARGET_YEAR, targetYearStage, type DdiSlug } from "@/server/newyear/constants";
import { ddiHubUpdated, ddiStoryCopy, updatedText, type DdiStory } from "@/server/newyear/ddi-story";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import { localClash } from "@/server/newyear/local-clash";
import { newyearDdiPagePath, newyearInputPath } from "@/server/newyear/paths";
import { shownYear } from "@/server/newyear/shown-year";
import { newyearTexts } from "@/server/newyear/texts";

export function NewyearDdiHub({ locale, stories, now }: { locale: NewyearLocale; stories: Readonly<Record<DdiSlug, DdiStory>> | null; now: Date }): JSX.Element {
  const { hub } = ddiStoryCopy(locale);
  const { result } = newyearCopy(locale);
  const texts = newyearTexts(locale);
  const updated = ddiHubUpdated(locale);
  const note = texts.ddiYearReading(0, NEWYEAR_TARGET_YEAR, targetYearStage(0), false);
  return (
    <div className="relative">
      <NewyearBar locale={locale} backHref={newyearInputPath(locale)} backUxKey="ux.newyear_ddi.02.back" />
      <NewyearCrumbs locale={locale} />

      {/* 휴대폰에서는 그림, 단추, 띠 목록, 실의 뜻 차례로 온다. 넓은 화면에서는 실의 뜻과 단추가 그림 곁에 선다. */}
      <div className="grid gap-0.5 min-[1100px]:max-w-[936px] min-[1100px]:grid-cols-[minmax(0,576fr)_minmax(0,336fr)] min-[1100px]:grid-rows-[1fr_auto] min-[1100px]:gap-x-6">
        <KrPiece className="flex flex-col px-0! pt-3! min-[1100px]:row-span-2">
          <div className="px-5 text-center">
            <h1 className={`${KR_DISPLAY} text-balance`}>{hub.title}</h1>
            {/* 띠를 고르지 않은 연하장과 띠별 운세를 찾은 사람이 이 쪽으로 온다. 무엇을 누를지만 그림보다 먼저 말한다. */}
            <p className={`${KR_BODY} mt-1 text-balance`}>{hub.hint}</p>
          </div>
          <div className="my-auto pt-1">
            <DdiSoban locale={locale} />
          </div>
          <p className="text-center min-[1100px]:hidden">
            <a href="#ddi-ties" className={`${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`}>
              {hub.tiesTitle}
            </a>
          </p>
        </KrPiece>

        <KrPiece as="div" tone="chija" className="min-[1100px]:col-start-2 min-[1100px]:row-start-2">
          <Link href={newyearInputPath(locale)} prefetch={false} data-ux-key="ux.newyear_ddi.02.my_reading" className={KR_PRIMARY_BUTTON}>
            {hub.myReading}
          </Link>
        </KrPiece>

        <LocalClashHub locale={locale} className="min-[1100px]:col-span-2" />

        <section aria-labelledby="ddi-list" className="grid min-w-0 gap-0.5 min-[1100px]:col-span-2 min-[1100px]:grid-cols-2">
          <KrPiece as="div" className="min-[1100px]:col-span-2">
            <h2 id="ddi-list" className={KR_HEADLINE}>
              {hub.listTitle}
            </h2>
            <p className={`${KR_CAPTION} mt-1 text-(--kr-text-muted)`}>
              <time dateTime={updated}>{updatedText(locale, updated)}</time>
            </p>
          </KrPiece>
          {DDI_SLUGS.map((slug, branch) => {
            const asset = kitAssetOfBranch(branch);
            const samjae = targetYearStage(branch) !== "none";
            return (
              <KrPiece key={slug} as="div" tone={samjae ? "jjok" : "read"} className="grid grid-cols-[72px_minmax(0,1fr)] gap-x-4">
                <KitFigure asset={asset} size={160} box={72} alt={kitAlt(locale, "grid", asset)} />
                <div className="min-w-0">
                  <h3 className={KR_BRAND}>
                    {/* 누르는 자리를 조각 전체로 넓힌다. */}
                    <Link href={newyearDdiPagePath(locale, slug)} prefetch={false} className="underline-offset-4 after:absolute after:inset-0 hover:underline">
                      {fillCopy(result.ddiName, { name: texts.ddiName(branch) })}
                    </Link>
                  </h3>
                  {stories === null ? null : <p className={`${KR_BODY} mt-1`}>{stories[slug].lead[0]}</p>}
                  <p className={`${KR_CAPTION} mt-2 flex flex-wrap gap-x-2.5 text-(--kr-text-muted) tabular-nums`}>
                    {ddiBirthYears(branch).map((year) => (
                      <span key={year}>{shownYear(locale, year)} </span>
                    ))}
                  </p>
                  {samjae ? <p className={`${KR_LABEL} mt-1 font-bold!`}>{result.samjaeOut}</p> : null}
                </div>
              </KrPiece>
            );
          })}
        </section>

        <KrPiece id="ddi-ties" labelledBy="ddi-ties-title" className="scroll-mt-2 min-[1100px]:col-start-2 min-[1100px]:row-start-1">
          <h2 id="ddi-ties-title" className={KR_BRAND}>{hub.tiesTitle}</h2>
          <p className={`${KR_BODY} mt-1`}>{hub.lead}</p>
          <DdiTieLegend locale={locale} />
          <MatchEntry locale={locale} uxKey="ux.newyear_ddi.02.to_match" className="mt-3" />
        </KrPiece>
      </div>

      <NewyearCardLink locale={locale} uxKey="ux.newyear_ddi.02.card" className="mt-0.5 min-[1100px]:max-w-[936px]" />
      <GreetingsLink locale={locale} now={now} uxKey="ux.newyear_ddi.02.greetings" className="mt-0.5 min-[1100px]:max-w-[936px]" />
      <ZodiacEntry locale={locale} uxKey="ux.newyear_ddi.02.zodiac" className="mt-0.5 min-[1100px]:max-w-[936px]" />
      {/* 네 띠를 따로 세는 언어는 그 조각이 이미 그리로 보낸다. */}
      {localClash(locale) === null ? <CarefulYearEntry locale={locale} uxKey="ux.newyear_ddi.02.careful_year" className="mt-0.5 min-[1100px]:max-w-[936px]" /> : null}
      <TojeongLink locale={locale} uxKey="ux.newyear_ddi.02.tojeong" className="mt-0.5 min-[1100px]:max-w-[936px]" />

      <footer className="mt-0.5 min-[1100px]:max-w-[936px]">
        <NewyearExplain locale={locale} />
        <p className={`${KR_CAPTION} px-5 pt-5`}>{note.ok ? note.disclaimer : null}</p>
      </footer>
    </div>
  );
}
