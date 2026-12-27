/** 허브에서 고르는 판 아래로 이어지는 구획들이다. 모두 서버가 그려 스크립트 없이도 읽힌다. */
import type { JSX, ReactNode } from "react";

import { tiesOf, ZODIAC_PAIRS } from "@crossfate/engines/zodiac-match";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { PairText, PairTitle } from "@/components/pair-match/PairText";
import { Link } from "@/components/ui/Link";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { SOURCE_URLS, WORD_SOURCES } from "@/content/zodiac-match/sources";
import type { ZodiacEyes, ZodiacHubText, ZodiacUi, ZodiacWordKey } from "@/content/zodiac-match/types";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { listComma } from "@/lib/i18n/word-gap";
import { zodiacSignHref } from "@/lib/zodiac-match/address";
import { SCENE_HEIGHT, threadPaths } from "@/lib/zodiac-match/scene";
import { joinText, sceneLabel, tieText, type SignNames, type TieWords } from "@/lib/zodiac-match/words";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

import { hubKey } from "./keys";
import { PairScene } from "./PairScene";

const LINK = `${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`;
const LINE = "border-t border-(--kr-seam-line)";
const READ = "max-w-[640px]";

export function HubSection({ locale, id, title, intro, children }: { locale: ZodiacMatchLocale; id: string; title: string; intro?: string; children: ReactNode }): JSX.Element {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-6">
      <h2 id={`${id}-title`} className={KR_HEADLINE}>
        <PairTitle text={title} locale={locale} />
      </h2>
      {intro === undefined ? null : (
        <p className={`${KR_BODY} ${READ} mt-2`}>
          <PairText text={intro} locale={locale} />
        </p>
      )}
      {children}
    </section>
  );
}

interface Shared {
  locale: ZodiacMatchLocale;
  ui: ZodiacUi;
  hub: ZodiacHubText;
  names: SignNames;
}

/** 이름을 무엇까지 세느냐에 따라 답이 갈리는 네 짝이다. */
export function WhySection({ locale, ui, hub, names }: Shared): JSX.Element {
  return (
    <HubSection locale={locale} id="why" title={hub.whyTitle} intro={hub.whyIntro}>
      <PatchGrid columns={1} className="mt-4 min-[840px]:grid-cols-2">
        {hub.why.map(({ a, b, title, body }) => {
          const [one, two] = [DDI_SLUGS.indexOf(a), DDI_SLUGS.indexOf(b)];
          return (
            <Patch key={title} tone="kr-saemosi" className="p-0!">
              <PairScene a={one} b={two} names={names.full} label={sceneLabel(locale, ui.scene, names, one, two)} />
              <div className="p-5">
                <h3 className={KR_BRAND}>
                  <PairTitle text={title} locale={locale} />
                </h3>
                <p className={`${KR_BODY} mt-1`}>
                  <PairText text={joinText(locale, body)} locale={locale} />
                </p>
              </div>
            </Patch>
          );
        })}
      </PatchGrid>
      <p className={`${KR_BODY} ${READ} mt-4`}>
        <PairText text={joinText(locale, hub.whyClosing)} locale={locale} />
      </p>
    </HubSection>
  );
}

/** 많이 묻는 네 줄이다. 제목을 크게 적는다. */
const ASKED: readonly number[] = [3, 4, 5, 6];

/** 나이 차마다 열두 경우를 계산으로 편다. 처음에는 가장 많이 묻는 네 살만 펴 둔다. */
export function GapSection({ locale, ui, hub, names, words, ageHref }: Shared & { words: TieWords; ageHref: string | undefined }): JSX.Element {
  return (
    <HubSection locale={locale} id="gap" title={hub.gapsTitle} intro={hub.gapsIntro}>
      <div data-ux-key={hubKey("gaps")} className={`${READ} mt-4`}>
        {hub.gaps.map(({ gap, title, body }) => (
          <details key={gap} id={`gap-${gap}`} open={gap === 4} className={`${LINE} group/gap scroll-mt-6`}>
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-2 [&::-webkit-details-marker]:hidden">
              <h3 className={ASKED.includes(gap) ? KR_BRAND : `${KR_LABEL} font-bold!`}>
                <PairTitle text={title} locale={locale} />
              </h3>
              <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" focusable="false" className="shrink-0 stroke-(--kr-text) group-open/gap:rotate-180">
                <path d="M3 6L8 11L13 6" fill="none" strokeWidth={2} />
              </svg>
            </summary>
            <div className="pb-5">
              <p className={KR_BODY}>
                <PairText text={joinText(locale, body)} locale={locale} />
              </p>
              {gap === 0 ? null : <p className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>{ui.gapOrder}</p>}
              <ul className={`${KR_LABEL} mt-1 grid grid-cols-2 gap-x-5 min-[600px]:grid-cols-3`}>
                {DDI_SLUGS.map((slug, elder) => {
                  const younger = (elder + gap) % 12;
                  const ties = tiesOf(elder, younger);
                  return (
                    <li key={slug} className={`${LINE} flex flex-wrap justify-between gap-x-2 py-1.5`}>
                      <span>
                        {names.tile[elder]}·{names.tile[younger]}
                      </span>
                      <span className={ties.length === 0 ? "text-(--kr-text-muted)" : "font-bold"}>{tieText(words, ties.length === 0 ? ["none"] : ties)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </details>
        ))}
        <p className={`${LINE} ${KR_BODY} pt-4`}>{hub.gapsOver12}</p>
        {ageHref === undefined ? null : (
          <Link href={ageHref} prefetch={false} data-ux-key={hubKey("age")} className={LINK}>
            {ui.gapLink}
          </Link>
        )}
      </div>
    </HubSection>
  );
}

function Answers({ locale, items }: { locale: ZodiacMatchLocale; items: readonly { q: string; a: string }[] }): JSX.Element {
  return (
    <PatchGrid columns={1} className="mt-4 min-[840px]:grid-cols-2">
      {items.map(({ q, a }, index) => (
        <Patch key={q} tone="kr-saemosi" className={items.length % 2 === 1 && index === items.length - 1 ? "min-[840px]:col-span-2" : ""}>
          <h3 className={KR_BRAND}>
            <PairTitle text={q} locale={locale} />
          </h3>
          <p className={`${KR_BODY} ${READ} mt-1`}>
            <PairText text={a} locale={locale} />
          </p>
        </Patch>
      ))}
    </PatchGrid>
  );
}

export function FamilySection({ locale, hub }: Pick<Shared, "locale" | "hub">): JSX.Element {
  return (
    <HubSection locale={locale} id="family" title={hub.familyTitle}>
      <p className={`${KR_BODY} ${READ} mt-2`}>
        <PairText text={joinText(locale, hub.family)} locale={locale} />
      </p>
      <Answers locale={locale} items={hub.familyQa} />
    </HubSection>
  );
}

export function HeardSection({ locale, hub }: Pick<Shared, "locale" | "hub">): JSX.Element {
  return (
    <HubSection locale={locale} id="heard" title={hub.heardTitle}>
      <Answers locale={locale} items={hub.heard.map(({ q, a }) => ({ q, a: joinText(locale, a) }))} />
    </HubSection>
  );
}

/** 그 이름만 붙은 짝이다. 실 모양을 하나씩 따로 보이려고 고른다. */
const SAMPLE: Readonly<Record<ZodiacWordKey, readonly [number, number]>> = {
  yukhap: [4, 9],
  samhap: [0, 4],
  banghap: [2, 4],
  chung: [0, 6],
  wonjin: [2, 9],
  hae: [8, 11],
  hyeong: [0, 3],
  pa: [0, 9],
  none: [0, 2],
  same: [0, 0],
};

/** 셋씩 모이는 이름은 묶음으로, 둘씩 만나는 이름은 짝으로 적는다. */
function membersOf(key: ZodiacWordKey, { tile }: SignNames): readonly string[] {
  const join = (branches: readonly number[]) => branches.map((branch) => tile[branch % 12]).join("·");
  if (key === "same") return [];
  if (key === "samhap") return [0, 1, 2, 3].map((first) => join([first, first + 4, first + 8]));
  if (key === "banghap") return [2, 5, 8, 11].map((first) => join([first, first + 1, first + 2]));
  return ZODIAC_PAIRS.filter(([a, b]) => (key === "none" ? tiesOf(a, b).length === 0 : tiesOf(a, b).includes(key))).map(join);
}

/** 실 모양과 그 실이 말하는 이름이다. 실은 장면에서 가운데만 오려 보인다. */
export function WordsSection({ locale, ui, hub, names }: Shared): JSX.Element {
  return (
    <HubSection locale={locale} id="words" title={hub.wordsTitle}>
      <dl data-ux-key={hubKey("words")} className="mt-3 grid min-[840px]:grid-cols-2 min-[840px]:gap-x-8">
        {hub.words.map(({ key, word, old, meaning, thread }) => {
          const members = membersOf(key, names);
          const books = WORD_SOURCES[key];
          return (
            <div key={key} className={`${LINE} grid grid-cols-[96px_minmax(0,1fr)] gap-x-4 py-4`}>
              <svg viewBox={`108 40 142 ${SCENE_HEIGHT - 40}`} aria-hidden="true" focusable="false" className="row-span-2 w-24 bg-(--kr-yeonchija) dark:bg-(--kr-mosi-muted)">
                {threadPaths(...SAMPLE[key]).map(({ d, fill, stroke, width, dash }, index) => (
                  <path
                    key={index}
                    d={d}
                    fill={fill === undefined ? "none" : `var(--${fill})`}
                    stroke={stroke === undefined ? undefined : `var(--${stroke})`}
                    strokeWidth={width}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={dash?.join(" ")}
                  />
                ))}
              </svg>
              <dt className={KR_BRAND}>
                <PairText text={word} locale={locale} />{" "}
                <span className={`${KR_LABEL} font-normal`}>
                  <PairText text={old} locale={locale} />
                </span>
              </dt>
              <dd className={`${KR_LABEL} col-start-2`}>
                <p>
                  <PairText text={meaning} locale={locale} />
                </p>
                <p className="mt-1">{thread}</p>
                {members.length === 0 ? null : (
                  <p className={`${KR_CAPTION} mt-2 flex flex-wrap gap-x-3`}>
                    {members.map((group) => (
                      <span key={group}>{group}</span>
                    ))}
                  </p>
                )}
                {books.length === 0 ? null : (
                  <p className={`${KR_CAPTION} mt-1 text-(--kr-text-muted)`}>
                    {books.map((id, index) => (
                      <span key={id}>
                        {index === 0 ? "" : listComma(locale)}
                        <a href={SOURCE_URLS[id]} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                          <PairText text={ui.sources[id]} locale={locale} />
                        </a>
                      </span>
                    ))}
                  </p>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className={`${KR_LABEL} ${LINE} pt-4`}>{hub.wordsNote}</p>
    </HubSection>
  );
}

export function SignsSection({ locale, ui, names, eyes }: Omit<Shared, "hub"> & { eyes: ZodiacEyes }): JSX.Element {
  return (
    <HubSection locale={locale} id="signs" title={ui.signsTitle}>
      <PatchGrid columns={1} className="mt-4 min-[840px]:grid-cols-2">
        {DDI_SLUGS.map((slug, branch) => (
          <Patch key={slug} tone="kr-saemosi" className="grid grid-cols-[72px_minmax(0,1fr)] gap-x-4 p-4!">
            <span aria-hidden="true">
              <KitFigure asset={kitAssetOfBranch(branch)} size={160} box={72} alt={names.full[branch] ?? ""} className="block! rounded-full bg-transparent! dark:bg-(--kr-mosi-muted)!" />
            </span>
            <div className="min-w-0">
              <h3 className={KR_BRAND}>
                {/* 누르는 자리를 조각 전체로 넓힌다. */}
                <Link href={zodiacSignHref(locale, slug)} prefetch={false} data-ux-key={hubKey(`to_${slug}`)} className="underline-offset-4 after:absolute after:inset-0 hover:underline">
                  {names.full[branch]}
                </Link>
              </h3>
              <p className={`${KR_LABEL} mt-0.5`}>
                <PairText text={eyes[slug].lead[0] ?? ""} locale={locale} />
              </p>
            </div>
          </Patch>
        ))}
      </PatchGrid>
    </HubSection>
  );
}
