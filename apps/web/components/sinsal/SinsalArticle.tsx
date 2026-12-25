/** 신살 하나의 뜻 쪽이다(`/sinsal/<이름>`). 글과 규칙 표는 서버가 그려서 스크립트가 없어도 읽힌다. */
import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { BOOKS } from "@/content/sinsal/books";
import { SINSAL_PAGES } from "@/content/sinsal/pages";
import type { SinsalLocale } from "@/i18n/sinsal-locales";
import type { CardSlug } from "@/lib/sinsal/cards";
import { SINSAL_PATH, sinsalPath } from "@/lib/sinsal/paths";
import { ruleTableOf } from "@/lib/sinsal/rule-table";
import { josa } from "@/lib/sinsal/words";

import { BirthForm } from "./BirthForm";
import { CardArt } from "./CardArt";
import { CardLines } from "./CardLines";
import { MeaningResult } from "./MeaningResult";
import { RuleTable } from "./RuleTable";
import { ShareMeaning } from "./ShareMeaning";
import { SinsalFrame } from "./SinsalFrame";
import { SinsalProvider } from "./SinsalProvider";
import { WonjinSigns } from "./WonjinSigns";

const UX = "ux.sinsal.02";
const key = (name: string) => `${UX}.${name}`;

function Section({ title, texts, children }: { title: string; texts: readonly string[]; children?: ReactNode }): JSX.Element {
  return (
    <section>
      <h2 className={KR_HEADLINE}>{title}</h2>
      <div data-cf-body="" className="mt-3 max-w-[640px] space-y-3">
        {texts.map((text) => (
          <p key={text} className={KR_BODY}>
            {text}
          </p>
        ))}
      </div>
      {children}
    </section>
  );
}

export function SinsalArticle({ locale, slug, pageUrl }: { locale: SinsalLocale; slug: CardSlug; pageUrl: string }): JSX.Element {
  const page = SINSAL_PAGES[slug];
  const { name } = page;
  return (
    <SinsalFrame locale={locale} path={sinsalPath(slug)} here={name} ux={UX}>
      <SinsalProvider>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
          <PatchGrid columns={1} className="min-[1100px]:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
            <Patch tone="kr-ottchil-raised" className="flex items-center gap-4 min-[1100px]:gap-8">
              <div className="min-w-0 flex-1">
                <h1 data-ux-key={key("title")} className={KR_DISPLAY}>
                  {name}
                  <span lang="zh-Hant" className={`${KR_LABEL} ml-2 inline-block font-normal`}>
                    {page.hanja}
                  </span>
                </h1>
                <div data-cf-body="" data-ux-key={key("answer")} className="mt-2 space-y-1">
                  {page.answer.map((text) => (
                    <p key={text} className={KR_LABEL}>
                      {text}
                    </p>
                  ))}
                </div>
              </div>
              <div className="w-[112px] shrink-0 min-[1100px]:w-[200px]">
                <CardArt slug={slug} sizes="(min-width: 1100px) 200px, 112px" eager />
              </div>
            </Patch>
            <Patch tone="kr-saemosi">
              <h2 className={`${KR_HEADLINE} mb-3`}>내 사주에 있을까</h2>
              <BirthForm button={`${josa(name, "이")} 있는지 보기`} ux={UX} />
            </Patch>
          </PatchGrid>

          <MeaningResult slug={slug} ux={UX} />

          {slug === "wonjinsal" ? <WonjinSigns ux={UX} /> : null}

          <Section title={`${name} 뜻`} texts={page.meaning} />
          <Section title={`${name} 찾는 법`} texts={page.find}>
            <div className="mt-5 max-w-[640px]">
              <RuleTable slug={slug} table={ruleTableOf(slug, name)} uxKey={key("table")} />
            </div>
          </Section>
          <Section title="옛 책에는" texts={page.book} />
          <Section title="흔한 오해" texts={page.myth} />
          <Section title="이런 장면" texts={page.scene} />

          <section>
            <h2 className={`${KR_HEADLINE} mb-3`}>이웃 패와 다른 점</h2>
            <CardLines uxKey={key("near")} cards={page.near.map(({ slug: near, difference }) => ({ slug: near, name: SINSAL_PAGES[near].name, text: difference }))} />
            <Button href={SINSAL_PATH} variant="secondary" uxKey={key("to_index")} className="mt-5 max-w-[480px]">
              서른두 가지 신살 한꺼번에 찾기
            </Button>
            <ShareMeaning name={name} url={pageUrl} ux={UX} />
          </section>

          <section>
            <h2 className={`${KR_LABEL} font-bold!`}>읽은 책과 글</h2>
            <ul data-ux-key={key("sources")} className={KR_CAPTION}>
              {page.sources.map((id) => (
                <li key={id}>
                  <a href={BOOKS[id].url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
                    {BOOKS[id].name}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </SinsalProvider>
    </SinsalFrame>
  );
}
