/** 띠 궁합 허브다. 고르는 판이 맨 위에 있고 그 아래로 표·나이 차·들은 말이 이어진다. */
import type { JSX } from "react";

import { NameMatchLink } from "@/components/name-match/NameMatchLink";
import { KR_CAPTION, KR_DISPLAY, KR_LABEL } from "@/components/newyear/kr-ui";
import { PairText } from "@/components/pair-match/PairText";
import { loadZodiacHub, zodiacMatchUi } from "@/content/zodiac-match";
import type { ZodiacEye } from "@/content/zodiac-match/types";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { FIRST_PAIR, zodiacMatchHref, type ZodiacPair } from "@/lib/zodiac-match/address";
import { loadZodiacEyes } from "@/lib/zodiac-match/load";
import { hasZodiacTable, ZODIAC_MATCH_PATH, zodiacTablePath } from "@/lib/zodiac-match/paths";
import { ddiSlugOf } from "@/server/newyear/constants";
import { findPublicPage } from "@/server/seo/public-pages";
import { absoluteUrl } from "@/server/seo/site-origin";
import { signNames, tieWordsOf } from "@/server/zodiac-match/names";

import { BirthMatchButton } from "./BirthMatchButton";
import { FamilySection, GapSection, HeardSection, HubSection, SignsSection, WhySection, WordsSection } from "./HubSections";
import { hubKey } from "./keys";
import { MatchFrame } from "./MatchFrame";
import { MatchRing } from "./MatchRing";
import { MatchSources } from "./MatchSources";
import { MatchTable } from "./MatchTable";
import { PairDesk } from "./PairDesk";

/** 색인되는 허브에는 제목만 둔다. 본문은 띠 쪽에 있어 같은 문단이 두 쪽에 실리지 않는다. */
const titleOnly = ({ title }: ZodiacEye): ZodiacEye => ({ title, body: [] });

export async function MatchHub({ locale, sent }: { locale: ZodiacMatchLocale; sent: ZodiacPair | null }): Promise<JSX.Element> {
  const ui = zodiacMatchUi(locale);
  const names = signNames(locale);
  const [{ hub, lines }, eyes] = await Promise.all([loadZodiacHub(locale), loadZodiacEyes(locale)]);
  const words = tieWordsOf(hub);
  const first = sent ?? FIRST_PAIR;
  const [mine, yours] = [ddiSlugOf(first.a), ddiSlugOf(first.b)];
  const firstEyes = [eyes[mine].eyes[yours], eyes[yours].eyes[mine]] as const;
  const { pair, scene, gap, gapSame, cutoff, desk, said, shareText } = ui;
  return (
    <MatchFrame locale={locale} path={ZODIAC_MATCH_PATH} uxKey={hubKey("crumbs")}>
      <h1 className={`${KR_DISPLAY} mb-3`}>
        <PairText text={ui.title} locale={locale} />
      </h1>
      <PairDesk
        locale={locale}
        words={{ pair, scene, gap, gapSame, cutoff, desk, said, shareText }}
        names={names}
        verdicts={hub.verdicts}
        lines={lines}
        first={first}
        firstEyes={sent === null ? [titleOnly(firstEyes[0]), titleOnly(firstEyes[1])] : firstEyes}
        sent={sent !== null}
        pageUrl={absoluteUrl(zodiacMatchHref(locale))}
        cutoffHref={findPublicPage("guide:zodiac-year-cutoff")?.paths.get(locale) ?? null}
      />
      <noscript>
        <p className={`${KR_CAPTION} mt-2`}>{desk.noscript}</p>
      </noscript>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10">
        <WhySection locale={locale} ui={ui} hub={hub} names={names} />
        <HubSection locale={locale} id="table" title={hub.tableTitle}>
          <MatchTable locale={locale} ui={ui.table} names={names} words={words} uxKey={hubKey("table")} />
          <p className={`${KR_LABEL} mt-3 max-w-[640px]`}>{hub.tableNote}</p>
          {hasZodiacTable(locale) ? (
            <p className="mt-1 flex flex-wrap gap-x-5">
              {([["png", ui.table.savePng], ["pdf", ui.table.savePdf]] as const).map(([kind, text]) => (
                <a key={kind} href={zodiacTablePath(locale, kind)} download data-ux-key={hubKey(`table_${kind}`)} className={`${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`}>
                  {text}
                </a>
              ))}
            </p>
          ) : null}
        </HubSection>
        <HubSection locale={locale} id="ring" title={hub.ringTitle} intro={hub.ringIntro}>
          <MatchRing locale={locale} ui={ui} ring={hub.ring} names={names} />
        </HubSection>
        <GapSection locale={locale} ui={ui} hub={hub} names={names} words={words} ageHref={findPublicPage("age")?.paths.get(locale)} />
        <FamilySection locale={locale} hub={hub} />
        <HeardSection locale={locale} hub={hub} />
        <WordsSection locale={locale} ui={ui} hub={hub} names={names} />
        <div>
          <SignsSection locale={locale} ui={ui} names={names} eyes={eyes} />
          {/* 받은 짝의 화면에는 주 단추 「내 짝 고르기」 가 이미 있다. */}
          <BirthMatchButton locale={locale} note={hub.birthLine} label={ui.birthButton} uxKey={hubKey("birth")} quiet={sent !== null} />
          <NameMatchLink locale={locale} uxKey={hubKey("to_name_match")} className="mt-6 max-w-[480px]" />
        </div>
        <MatchSources locale={locale} uxKey={hubKey("sources")} />
      </div>
    </MatchFrame>
  );
}
