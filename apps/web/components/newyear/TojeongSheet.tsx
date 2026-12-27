/** 토정비결 조견표 쪽의 본문이다(`/newyear/tojeong`). 폼만 브라우저가 맡고 표와 글은 서버가 그린다. */
import type { JSX } from "react";

import { KR_BODY, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { KrFaq } from "@/components/newyear/KrFaq";
import { fillCopy } from "@/components/newyear/newyear-copy";
import { TojeongTables } from "@/components/newyear/TojeongTables";
import { HangulText } from "@/components/ui/HangulText";
import { HeadingText } from "@/components/ui/HeadingText";
import { Link } from "@/components/ui/Link";
import type { TojeongCopy } from "@/content/tojeong";
import type { TojeongLocale } from "@/i18n/tojeong-locales";
import { tojeongFaqValues, tojeongMoreLinks, tojeongPrintUrl, type TojeongPageView } from "@/server/newyear/tojeong-page";

const key = (name: string) => `ux.newyear_tojeong.01.${name}`;

/** 책 이야기를 확인한 자료의 주소다. 차례는 `book.sources` 와 같다. */
const SOURCE_URLS = ["https://encykorea.aks.ac.kr/Article/E0059207", "https://encykorea.aks.ac.kr/Article/E0046084"] as const;

const WIDE = "mt-0.5 min-[1100px]:max-w-[936px]";

/** 폼 옆 조각이다. 번호가 어떻게 생기는지와 글을 누가 지었는지 말하고 표로 내려보낸다. */
export function TojeongGuide({ locale, copy }: { locale: TojeongLocale; copy: TojeongCopy }): JSX.Element {
  return (
    <aside className="grid gap-0.5">
      <KrPiece tone="ssuk" as="div">
        <h2 className={KR_HEADLINE}>
          <HeadingText text={copy.guide.title} locale={locale} />
        </h2>
        <p className={`${KR_BODY} mt-2`}>
          <HangulText text={copy.guide.text} locale={locale} />
        </p>
        <a href="#tojeong-table" data-ux-key={key("jump")} className={`${KR_SECONDARY_BUTTON} mt-4`}>
          {copy.guide.jump}
          <KrIcon name="down" size={20} />
        </a>
      </KrPiece>
      <KrPiece as="div">
        <p className={KR_BODY}>{copy.source}</p>
      </KrPiece>
    </aside>
  );
}

export function TojeongSheet({ locale, copy, view }: { locale: TojeongLocale; copy: TojeongCopy; view: TojeongPageView }): JSX.Element {
  const book = <Book locale={locale} copy={copy} total={view.total} />;
  const tables = <TojeongTables locale={locale} copy={copy} view={view} printUrl={tojeongPrintUrl(locale)} className={WIDE} />;
  const values = tojeongFaqValues(locale, view);
  return (
    <>
      {/* 한국 밖 독자는 책이 무엇인지부터 알아야 표를 읽는다. */}
      {locale === "ko" ? tables : book}
      {locale === "ko" ? book : tables}
      <KrFaq
        className={WIDE}
        uxKey={key("faq")}
        title={copy.faq.title}
        items={copy.faq.items.map(({ q, a }) => ({ q, a: <HangulText text={fillCopy(a, values)} locale={locale} /> }))}
      />
      <KrPiece className={WIDE}>
        <h2 className={KR_HEADLINE}>
          <HeadingText text={copy.more} locale={locale} />
        </h2>
        <ul className="mt-2">
          {tojeongMoreLinks(locale).map(({ name, href, label }) => (
            <li key={name} className="border-t border-(--kr-seam-line)">
              <Link
                href={href}
                prefetch={false}
                data-ux-key={key(`to_${name}`)}
                className={`${KR_BODY} flex min-h-12 items-center justify-between gap-3 py-2`}
              >
                {label}
                <KrIcon name="next" size={20} />
              </Link>
            </li>
          ))}
        </ul>
      </KrPiece>
    </>
  );
}

function Book({ locale, copy: { book }, total }: { locale: TojeongLocale; copy: TojeongCopy; total: number }): JSX.Element {
  return (
    <KrPiece tone="jjok" className={WIDE}>
      <h2 className={KR_HEADLINE}>
        <HeadingText text={book.title} locale={locale} />
      </h2>
      <div data-ux-key={key("book")} className="mt-2 max-w-[680px] space-y-3">
        {book.paragraphs.map((text) => (
          <p key={text} className={KR_BODY}>
            <HangulText text={fillCopy(text, { total: String(total) })} locale={locale} />
          </p>
        ))}
      </div>
      <h3 className={`${KR_CAPTION} mt-4 font-bold`}>{book.sourcesTitle}</h3>
      <ul>
        {book.sources.map((name, index) => (
          <li key={name}>
            <a
              href={SOURCE_URLS[index]}
              target="_blank"
              rel="noreferrer"
              className={`${KR_LABEL} inline-flex min-h-11 items-center underline decoration-1 underline-offset-4`}
            >
              <span>
                <HeadingText text={name} locale={locale} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </KrPiece>
  );
}
