/**
 * 띠 하나의 궁합 쪽이다. 맨 위 답과 소반이 첫 화면에 있고 그 아래로 열두 상대가 쥐부터 돼지까지 이어진다.
 * 그 띠가 보는 글만 싣는다. 상대가 보는 글은 상대의 쪽에 있다.
 */
import type { JSX } from "react";

import { tiesOf, type ZodiacTie } from "@crossfate/engines/zodiac-match";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { SobanRing, type RingLine, type RingThread } from "@/components/newyear/SobanRing";
import { PairText, PairTitle } from "@/components/pair-match/PairText";
import { Link } from "@/components/ui/Link";
import { Patch, PatchGrid, patchClass } from "@/components/ui/Patch";
import { QueryLink } from "@/components/ui/QueryLink";
import { loadZodiacHub, zodiacMatchUi } from "@/content/zodiac-match";
import type { ZodiacEye, ZodiacHubText, ZodiacUi } from "@/content/zodiac-match/types";
import { fmt } from "@/i18n/format";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { pairParams, zodiacEyeHref, zodiacMatchHref, zodiacSignHref } from "@/lib/zodiac-match/address";
import { loadZodiacEyes } from "@/lib/zodiac-match/load";
import { zodiacSignPath } from "@/lib/zodiac-match/paths";
import { gapShortText, joinText, mainTies, pairVars, sceneLabel, tieText, type SignNames, type TieWords } from "@/lib/zodiac-match/words";
import { DDI_SLUGS, ddiSlugOf, type DdiSlug } from "@/server/newyear/constants";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import { findPublicPage } from "@/server/seo/public-pages";
import { signHeadText, signNames, tieWordsOf } from "@/server/zodiac-match/names";

import { BirthMatchButton } from "./BirthMatchButton";
import { signKey } from "./keys";
import { MatchFrame } from "./MatchFrame";
import { MatchSources } from "./MatchSources";
import { PairScene } from "./PairScene";

const RING_THREAD: Readonly<Record<Exclude<ZodiacTie, "same">, RingThread>> = {
  yukhap: "pair",
  samhap: "trio",
  banghap: "season",
  chung: "opposite",
  wonjin: "wonjin",
  hae: "apart",
  hyeong: "mend",
  pa: "slip",
};

/** 주인과 이름이 있는 띠를 잇는다. 한편은 셋이 서로 이어진다. */
function ringLines(host: number): readonly RingLine[] {
  const lines = DDI_SLUGS.flatMap((_, to): RingLine[] => {
    const [tie] = tiesOf(host, to);
    return tie === undefined || tie === "same" ? [] : [{ tie: RING_THREAD[tie], to }];
  });
  const [first = host, second = host] = lines.filter(({ tie }) => tie === "trio").map(({ to }) => to);
  return [...lines, { tie: "trio", from: first, to: second }];
}

const LINK = `${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`;

export async function SignSheet({ locale, slug }: { locale: ZodiacMatchLocale; slug: DdiSlug }): Promise<JSX.Element> {
  const host = DDI_SLUGS.indexOf(slug);
  const ui = zodiacMatchUi(locale);
  const page = ui.signPage;
  const names = signNames(locale);
  const sign = names.full[host] ?? "";
  const [{ hub }, all] = await Promise.all([loadZodiacHub(locale), loadZodiacEyes(locale)]);
  const { lead, best, careful, eyes } = all[slug];
  const words = tieWordsOf(hub);
  const cutoffHref = findPublicPage("guide:zodiac-year-cutoff")?.paths.get(locale);
  const yearHref = findPublicPage(`newyear_ddi:${slug}`)?.paths.get(locale);
  const wonjinHref = findPublicPage("sinsal:wonjinsal")?.paths.get(locale);
  return (
    <MatchFrame locale={locale} path={zodiacSignPath(slug)} here={sign} uxKey={signKey("crumbs")}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
        <div className="grid gap-x-8 min-[1100px]:grid-cols-[minmax(0,480fr)_minmax(0,432fr)] min-[1100px]:grid-rows-[auto_1fr]">
          <div>
            <h1 className={KR_DISPLAY}>
              <PairText text={signHeadText(locale, slug).heading} locale={locale} />
            </h1>
            <p data-ux-key={signKey("lead")} className={`${KR_BODY} mt-2`}>
              <PairText text={joinText(locale, lead)} locale={locale} />
            </p>
          </div>
          <div data-cf-template="" className="min-[1100px]:col-start-2 min-[1100px]:row-span-2 min-[1100px]:row-start-1">
            <SobanRing
              locale={locale}
              host={host}
              label={fmt(page.soban, { sign })}
              lines={ringLines(host)}
              nameOf={(branch) => names.tile[branch] ?? ""}
              wordOf={(branch) => (branch === host ? page.host : tiesOf(host, branch).length === 0 ? null : tieText(words, mainTies(host, branch)))}
              hrefOf={(branch) => `#${ddiSlugOf(branch)}`}
              uxKey={signKey("soban")}
              narrow
            />
            <p className={`${KR_CAPTION} mt-2 text-center text-(--kr-text-muted)`}>{page.hint}</p>
          </div>
          <PatchGrid columns={1} className="mt-5 self-start min-[600px]:grid-cols-2 min-[1100px]:grid-cols-1">
            <Patch tone="kr-yeonssuk">
              <h2 className={KR_BRAND}>{page.best}</h2>
              <p className={`${KR_BODY} mt-1`}>
                <PairText text={best} locale={locale} />
              </p>
            </Patch>
            <Patch tone="kr-yeonjjok">
              <h2 className={KR_BRAND}>{page.careful}</h2>
              <p className={`${KR_BODY} mt-1`}>
                <PairText text={joinText(locale, careful)} locale={locale} />
              </p>
            </Patch>
          </PatchGrid>
        </div>

        <div className="grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
          {DDI_SLUGS.map((other, branch) => (
            <OtherSign key={other} locale={locale} ui={ui} hub={hub} names={names} words={words} host={host} branch={branch} eye={eyes[other]} wonjinHref={wonjinHref} />
          ))}
        </div>

        <section data-cf-template="">
          <h2 className={`${KR_HEADLINE} mb-3`}>{page.others}</h2>
          <nav aria-label={page.others}>
            <ul data-ux-key={signKey("others")} className="grid grid-cols-4 gap-[2px] bg-(--kr-seam-line) p-[2px] min-[600px]:grid-cols-6 min-[1100px]:grid-cols-12">
              {DDI_SLUGS.map((other, branch) => (
                <li key={other} className="min-w-0">
                  <Link
                    href={zodiacSignHref(locale, other)}
                    prefetch={false}
                    aria-current={branch === host ? "page" : undefined}
                    className={`${KR_LABEL} flex min-h-20 flex-col items-center justify-center bg-(--kr-saemosi) text-center aria-[current]:bg-(--kr-yeonchija) aria-[current]:font-bold dark:bg-(--kr-ottchil-raised) dark:aria-[current]:bg-(--kr-mosi-muted) dark:aria-[current]:text-(--kr-ottchil)`}
                  >
                    <span aria-hidden="true">
                      <KitFigure asset={kitAssetOfBranch(branch)} size={160} box={40} alt={names.full[branch] ?? ""} className="block! rounded-full bg-transparent! dark:bg-(--kr-mosi-muted)!" />
                    </span>
                    {names.full[branch]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </section>

        <section data-cf-template="">
          <h2 className={`${KR_HEADLINE} mb-1`}>{page.more}</h2>
          <ul data-ux-key={signKey("more")}>
            {[
              { href: yearHref, text: fmt(page.year, { sign }) },
              { href: zodiacMatchHref(locale), text: page.hub },
              { href: wonjinHref, text: page.wonjin },
              { href: cutoffHref, text: ui.cutoff },
            ].map(({ href, text }) =>
              href === undefined ? null : (
                <li key={href}>
                  <Link href={href} prefetch={false} className={LINK}>
                    {text}
                  </Link>
                </li>
              ),
            )}
          </ul>
          <BirthMatchButton locale={locale} note={hub.birthLine} label={ui.birthButton} uxKey={signKey("birth")} />
        </section>

        <MatchSources locale={locale} slug={slug} uxKey={signKey("sources")} />
      </div>
    </MatchFrame>
  );
}

/** 상대 띠 하나다. 소반에서 누르면 여기로 내려오고 테두리가 켜진다. */
function OtherSign({
  locale,
  ui,
  hub,
  names,
  words,
  host,
  branch,
  eye,
  wonjinHref,
}: {
  locale: ZodiacMatchLocale;
  ui: ZodiacUi;
  hub: ZodiacHubText;
  names: SignNames;
  words: TieWords;
  host: number;
  branch: number;
  eye: ZodiacEye;
  wonjinHref: string | undefined;
}): JSX.Element {
  const [hostSlug, slug] = [ddiSlugOf(host), ddiSlugOf(branch)];
  const ties = tiesOf(host, branch);
  const links = [
    // 같은 띠끼리는 상대가 보는 글이 바로 이 글이다.
    branch === host ? null : { href: zodiacEyeHref(locale, branch, host), text: fmt(ui.desk.eye, pairVars(names, branch, host)) },
    hub.why.some(({ a, b }) => (a === hostSlug && b === slug) || (a === slug && b === hostSlug)) ?{ href: `${zodiacMatchHref(locale)}#why`, text: ui.signPage.why } : null,
    ties.includes("wonjin") && wonjinHref !== undefined ? { href: wonjinHref, text: ui.signPage.wonjin } : null,
  ].filter((link) => link !== null);
  return (
    <section
      id={slug}
      aria-labelledby={`${slug}-title`}
      className={`${patchClass("kr-saemosi")} scroll-mt-6 p-0! target:z-10 target:outline-4 target:outline-(--kr-hongwha) min-[1100px]:grid min-[1100px]:grid-cols-[280px_minmax(0,1fr)] min-[1100px]:items-start min-[1100px]:gap-x-6 min-[1100px]:p-5! dark:target:outline-(--kr-jagae)`}
    >
      <PairScene a={host} b={branch} names={names.full} label={sceneLabel(locale, ui.scene, names, host, branch)} eager={branch < 1} />
      <div className="max-w-[640px] p-5 min-[1100px]:p-0">
        <h2 id={`${slug}-title`} className={KR_HEADLINE}>
          <PairText text={fmt(ui.pairHeading, pairVars(names, host, branch))} locale={locale} />
        </h2>
        <p data-cf-template="" className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>
          {tieText(words, ties.length === 0 ? ["none"] : ties)} · {gapShortText({ gap: ui.gapShort, same: ui.gapSameShort }, host, branch)}
        </p>
        <h3 className={`${KR_BRAND} mt-3`}>
          <PairTitle text={eye.title} locale={locale} />
        </h3>
        <p className={`${KR_BODY} mt-1`}>
          <PairText text={joinText(locale, eye.body)} locale={locale} />
        </p>
        <p data-cf-template="" className="mt-2 flex flex-wrap gap-x-5">
          {/* 자리까지 가는 주소는 브라우저가 스스로 열어야 닿은 자리에 테두리가 켜진다. */}
          {links.map(({ href, text }) => (
            <a key={href} href={href} className={LINK}>
              {text}
            </a>
          ))}
          <QueryLink page={zodiacMatchHref(locale)} params={pairParams({ a: host, b: branch })} data-ux-key={signKey("send")} className={LINK}>
            {ui.signPage.send}
          </QueryLink>
        </p>
      </div>
    </section>
  );
}
