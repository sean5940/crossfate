/** 한국 이름을 어떻게 짓는지 보이는 쪽이다. 서버가 그리고 브라우저 코드는 없다. */
import type { JSX, ReactNode } from "react";

import { KOREAN_NAMES, type KoreanName } from "@crossfate/engines/korean-name";

import { ELEMENT_BAND } from "@/components/date-tools/WoodType";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { frameCopy } from "@/components/ui/frame-copy";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { QueryLink } from "@/components/ui/QueryLink";
import { dateToolScreenCopy } from "@/content/date-tools";
import { ELEMENTS } from "@/content/date-tools/codes";
import { koreanNameHowCopy, koreanNameTexts } from "@/content/korean-name";
import { whatToCallCopy } from "@/content/what-to-call";
import { fmt } from "@/i18n/format";
import type { KoreanNameIndexedLocale } from "@/i18n/korean-name-locales";
import { publicPath } from "@/i18n/public-path";
import { isWhatToCallLocale } from "@/i18n/what-to-call-locales";
import { koreanNameHref, nameCardParams } from "@/lib/korean-name/address";
import { meaningOf, soundOf } from "@/lib/korean-name/card-name";
import { CALLED_NAMES, GENERATIONS, NAME_RADICALS, SAME_SOUND_NAMES } from "@/lib/korean-name/how";
import { nameJoins } from "@/lib/korean-name/joins";
import { KOREAN_NAME_HOW_PATH } from "@/lib/korean-name/paths";
import { WHAT_TO_CALL_PATH } from "@/lib/what-to-call/paths";

import { HANGUL_FONT, HANJA_FONT } from "./fonts";
import { nameKey } from "./keys";
import { NameText } from "./NameText";
import { StrawRope } from "./StrawRope";

const key = (name: string) => nameKey(name, "02");

function nameOf(id: number): KoreanName {
  const name = KOREAN_NAMES.find((one) => one.id === id);
  if (name === undefined) throw new Error(`${id}번 이름이 없다`);
  return name;
}

function Section({ id, locale, title, body, children }: { id: string; locale: KoreanNameIndexedLocale; title: string; body: string; children: ReactNode }): JSX.Element {
  return (
    <section aria-labelledby={`name-${id}`}>
      <h2 id={`name-${id}`} className={KR_HEADLINE}>
        {title}
      </h2>
      <p data-ux-key={key(id)} className={`${KR_BODY} mt-2 mb-4 max-w-[640px]`}>
        <NameText text={body} locale={locale} />
      </p>
      {children}
    </section>
  );
}

export function KoreanNameHow({ locale }: { locale: KoreanNameIndexedLocale }): JSX.Element {
  const copy = koreanNameHowCopy(locale);
  const texts = koreanNameTexts(locale);
  const { elements } = dateToolScreenCopy(locale).names;
  const { calling, same, radicals, generations, pick } = copy;
  const { label } = nameJoins(locale);
  return (
    <PageFrame
      locale={locale}
      pathname={publicPath(locale, KOREAN_NAME_HOW_PATH)}
      title={
        <Link href={publicPath(locale, "")} prefetch={false} data-ux-key={key("home_link")} className="flex min-h-12 items-center min-[840px]:hidden">
          {frameCopy(locale).brand}
        </Link>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
        <header>
          <h1 data-ux-key={key("page_title")} className={`${KR_HEADLINE} text-balance min-[600px]:text-[32px] min-[600px]:leading-[40px]`}>
            {copy.title}
          </h1>
          <p className={`${KR_LABEL} mt-1 mb-4`}>{copy.lead}</p>
          <Button href={koreanNameHref(locale)} uxKey={key("to_tool")} className="max-w-[560px]">
            {copy.cta}
          </Button>
        </header>

        <Section id="same" locale={locale} title={same.title} body={same.body}>
          <ul className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {SAME_SOUND_NAMES.map(nameOf).map((name) => (
              <li key={name.id} className="flex min-w-0 flex-col bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)">
                <span className={`${KR_CAPTION} py-1 text-center font-bold ${ELEMENT_BAND[name.element]}`}>{elements[name.element]}</span>
                <span className="flex flex-1 flex-col items-center gap-3 px-2 py-4 text-center min-[600px]:px-5">
                  <span lang="ko" className={`${HANGUL_FONT} text-[32px] leading-[40px] min-[600px]:text-[48px] min-[600px]:leading-[56px]`}>
                    {name.hangul}
                  </span>
                  <span lang="zh-Hant" className={`${HANJA_FONT} grid bg-(--kr-somok) px-2.5 py-1.5 text-[40px] leading-[48px] text-(--kr-saemosi)`}>
                    {[...name.hanja].map((char) => (
                      <span key={char}>{char}</span>
                    ))}
                  </span>
                  <span className={`${KR_CAPTION} min-[600px]:text-[16px] min-[600px]:leading-[24px]`}>{meaningOf(name, texts)}</span>
                </span>
                <QueryLink
                  page={koreanNameHref(locale)}
                  params={nameCardParams(name.id, "dojang")}
                  data-ux-key={key("same_card")}
                  aria-label={`${same.open}${label}${meaningOf(name, texts)}`}
                  className={`${KR_CAPTION} flex min-h-12 items-center justify-center px-1 pb-1 text-center font-bold underline underline-offset-4`}
                >
                  {same.open}
                </QueryLink>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="calling" locale={locale} title={calling.title} body={calling.body}>
          <PatchGrid columns={1}>
            <Patch tone="kr-saemosi" weave>
              <p className={KR_BODY}>{calling.rule}</p>
              <ul className="mt-3 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-4 gap-y-4 min-[840px]:grid-cols-[repeat(4,minmax(0,1fr))]">
                {CALLED_NAMES.map(({ id, call, roman, kana, thai }) => {
                  const name = nameOf(id);
                  return (
                    <li key={id} className="min-w-0 border-t border-(--kr-seam-line) pt-3">
                      <span lang="ko" className={`${HANGUL_FONT} block text-[32px] leading-[40px]`}>
                        {name.hangul}
                        <span className="text-(--kr-text-muted)">{call}</span>
                      </span>
                      <span className={`${KR_LABEL} block`}>{fmt(calling.sound, { name: soundOf(name, locale), call: locale === "ja" ? kana : locale === "th" ? thai : roman })}</span>
                    </li>
                  );
                })}
              </ul>
            </Patch>
          </PatchGrid>
          {isWhatToCallLocale(locale) ? (
            <Link href={publicPath(locale, WHAT_TO_CALL_PATH)} prefetch={false} data-ux-key={key("to_what_to_call")} className={`${KR_LABEL} mt-2 inline-flex min-h-12 items-center underline underline-offset-4`}>
              {whatToCallCopy(locale).heading}
            </Link>
          ) : null}
        </Section>

        <Section id="radicals" locale={locale} title={radicals.title} body={radicals.body}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {ELEMENTS.map((element) => (
              <div key={element} className="min-w-0 bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)">
                <h3 className={`${KR_LABEL} px-4 py-1.5 font-bold ${ELEMENT_BAND[element]}`}>{elements[element]}</h3>
                <ul className="px-4">
                  {NAME_RADICALS[element].map(({ id, radical, examples }) => (
                    <li key={id} className="grid grid-cols-[92px_minmax(0,1fr)] gap-x-3 border-t border-(--kr-seam-line) py-3 first:border-t-0 min-[840px]:grid-cols-[92px_minmax(0,1fr)_minmax(0,1fr)]">
                      <span lang="zh-Hant" className={`${HANJA_FONT} text-[36px] leading-[44px] whitespace-nowrap`}>
                        {radical}
                      </span>
                      <span className="min-w-0 self-center">
                        <span className={`${KR_LABEL} block font-bold`}>{radicals.names[id]}</span>
                        {id in radicals.notes ? <span className={`${KR_CAPTION} block`}>{radicals.notes[id as keyof typeof radicals.notes]}</span> : null}
                      </span>
                      <span className="col-start-2 mt-1 flex min-w-0 flex-wrap items-center gap-x-5 gap-y-1 min-[840px]:col-start-3 min-[840px]:mt-0">
                        {examples.map((char) => (
                          <span key={char} className="flex items-center gap-2">
                            <span lang="zh-Hant" className={`${HANJA_FONT} text-[24px] leading-[32px]`}>
                              {char}
                            </span>
                            <span className={KR_CAPTION}>{texts.chars[char]}</span>
                          </span>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="generations" locale={locale} title={generations.title} body={generations.body}>
          <PatchGrid columns={2}>
            {GENERATIONS.map(({ id, names, source }) => (
              <Patch key={id} tone={id === "then" ? "kr-yeonchija" : "kr-yeonssuk"} weave className="max-[599px]:p-4">
                <h3 className={KR_BRAND}>{generations[id]}</h3>
                <ul className="mt-3 space-y-3">
                  {names.map(nameOf).map((name) => (
                    <li key={name.id}>
                      <span lang="ko" className={`${HANGUL_FONT} block text-[32px] leading-[40px]`}>
                        {name.hangul}
                      </span>
                      <span className={KR_LABEL}>{soundOf(name, locale)}</span>
                    </li>
                  ))}
                </ul>
                <p className={`${KR_CAPTION} mt-3`}>
                  {generations.source}
                  {label}
                  <a href={source.url} rel="noopener" target="_blank" className="inline-flex min-h-11 items-center underline underline-offset-4">
                    {source.name}
                  </a>
                </p>
              </Patch>
            ))}
          </PatchGrid>
        </Section>

        <Section id="pick" locale={locale} title={pick.title} body={pick.body}>
          <StrawRope width={360} pieces={7} className="max-w-[640px]" />
          <p className={`${KR_BODY} mt-3 max-w-[640px]`}>
            <NameText text={pick.rope} locale={locale} />
          </p>
        </Section>
      </div>
    </PageFrame>
  );
}
