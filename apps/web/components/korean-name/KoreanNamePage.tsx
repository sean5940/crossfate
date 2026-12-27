/** 생일로 받는 한국 이름 화면의 틀이다. 제목과 보기 카드, 받은 카드, 읽을거리는 서버가 그려 스크립트 없이도 보인다. */
import type { JSX } from "react";

import { KR_BRAND, KR_HEADLINE, KR_LABEL, KR_READING } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { frameCopy } from "@/components/ui/frame-copy";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolScreenCopy } from "@/content/date-tools";
import { koreanNameCopy, koreanNameTexts } from "@/content/korean-name";
import glyphs from "@/content/korean-name/glyphs.json";
import { fmt } from "@/i18n/format";
import { isKoreanNameIndexedLocale, nameCardLocale, type KoreanNameLocale } from "@/i18n/korean-name-locales";
import { publicPath } from "@/i18n/public-path";
import { koreanNameHref, type SentCard } from "@/lib/korean-name/address";
import { drawCard } from "@/lib/korean-name/card";
import { cardNameOf, meaningOf, readingOf } from "@/lib/korean-name/card-name";
import { KOREAN_NAME_HOW_PATH } from "@/lib/korean-name/paths";
import { absoluteUrl } from "@/server/seo/site-origin";

import { nameKey } from "./keys";
import { NameCard } from "./NameCard";
import { NameMaker, type BirthWords } from "./NameMaker";
import { NameText } from "./NameText";
import { SampleCards } from "./SampleCards";

const HIDE_ON_RESULT = "group-has-[[data-status=result]]/names:hidden";

function birthWords(locale: KoreanNameLocale): BirthWords {
  const { errors, failReason, offlineTitle, offlineReason, retry, edit, birth, date, names } = dateToolScreenCopy(locale);
  return { errors, failReason, offlineTitle, offlineReason, retry, edit, birth, date: { full: date.full, months: date.months }, elements: names.elements };
}

/** 누가 보낸 이름 카드다. 받은 사람은 이 카드를 먼저 본다. */
function Received({ locale, sent: { name, shape } }: { locale: KoreanNameLocale; sent: SentCard }): JSX.Element {
  const copy = koreanNameCopy(locale);
  const cardLocale = nameCardLocale(locale);
  const texts = koreanNameTexts(cardLocale);
  const { host, pathname } = new URL(absoluteUrl(koreanNameHref(cardLocale)));
  const drawing = drawCard(shape, cardNameOf(name, cardLocale, texts, glyphs), { invite: copy.card.invite, address: `${host}${pathname}` }, "sent");
  const note = copy.notes[name.id];
  const vars = { name: readingOf(name, cardLocale), hangul: name.hangul, meaning: meaningOf(name, texts) };
  return (
    <>
      <NameCard drawing={drawing} label={fmt(copy.card.alt, vars)} className="outline-2 outline-(--kr-seam-line) dark:outline-(--kr-ink-muted)" />
      {note === undefined ? null : <p className={`${KR_LABEL} mt-3`}>{note}</p>}
    </>
  );
}

export function KoreanNamePage({ locale, sent }: { locale: KoreanNameLocale; sent: SentCard | null }): JSX.Element {
  const copy = koreanNameCopy(locale);
  return (
    <PageFrame
      locale={locale}
      pathname={koreanNameHref(locale)}
      title={
        // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
        <Link href={publicPath(locale, "")} prefetch={false} data-ux-key={nameKey("home_link")} className="flex min-h-12 items-center min-[840px]:hidden">
          {frameCopy(locale).brand}
        </Link>
      }
    >
      {/* 낮은 휴대폰에서는 두 간격을 4 씩 줄인다. 쿠키 안내가 떠 있어도 생년월일 칸이 다 보인다. */}
      <div className="group/names grid grid-cols-[minmax(0,1fr)] gap-4 max-[1100px]:supports-[height:1svh]:gap-y-[clamp(12px,calc(100svh-652px),16px)] min-[1100px]:grid-cols-[minmax(0,456fr)_minmax(0,440fr)] min-[1100px]:gap-x-6">
        <header className="min-w-0 min-[1100px]:col-start-2 min-[1100px]:row-start-1 min-[1100px]:self-end min-[1100px]:group-has-[[data-status=result]]/names:col-span-2 min-[1100px]:group-has-[[data-status=result]]/names:col-start-1">
          <h1 data-ux-key={nameKey("page_title")} className={`${KR_HEADLINE} ${sent === null ? "text-balance" : ""} min-[600px]:text-[32px] min-[600px]:leading-[40px]`}>
            {sent === null ? copy.page.title : <NameText text={fmt(copy.received.title, { name: "{name}", hangul: sent.name.hangul })} locale={locale} name={readingOf(sent.name, locale)} />}
          </h1>
          {sent === null ? (
            <p data-ux-key={nameKey("page_lead")} className={`${KR_LABEL} text-pretty [&:lang(ja)]:[word-break:auto-phrase] mt-1 ${HIDE_ON_RESULT}`}>
            {copy.page.lead}
          </p>
          ) : null}
        </header>
        <div className={`min-w-0 min-[1100px]:col-start-1 min-[1100px]:row-span-3 min-[1100px]:row-start-1 ${HIDE_ON_RESULT}`}>
          {sent === null ? (
            <SampleCards locale={locale} label={copy.page.sampleAlt} />
          ) : (
            <div className="mx-auto w-[min(100%,300px)] min-[1100px]:w-full">
              <Received locale={locale} sent={sent} />
            </div>
          )}
        </div>
        <NameMaker locale={locale} copy={copy} birth={birthWords(locale)} />
      </div>

      <PatchGrid columns={1} className="mt-10">
        {copy.reading.map(({ id, title, body }) => (
          <Patch key={id} tone="kr-saemosi" weave>
            <h2 className={KR_BRAND}>
              <NameText text={title} locale={locale} />
            </h2>
            <p className={`${KR_READING} mt-2`}>
              <NameText text={body} locale={locale} />
            </p>
          </Patch>
        ))}
      </PatchGrid>
      {isKoreanNameIndexedLocale(locale) ? (
        <Button variant="link" href={publicPath(locale, KOREAN_NAME_HOW_PATH)} uxKey={nameKey("how")} className="mt-3">
          {copy.how}
        </Button>
      ) : null}
    </PageFrame>
  );
}
