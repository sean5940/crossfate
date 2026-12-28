/** 해설 글 본문의 표, 다른 쪽 링크, 읽은 자료와 글 끝의 쓴 곳·날짜 줄이다. 서버 컴포넌트다. */
import type { JSX } from "react";

import { TABLE, TABLE_CELL, TABLE_HEAD } from "@/components/date-tools/table-ui";
import { MethodLink } from "@/components/method/MethodLink";
import { KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { frameCopy } from "@/components/ui/frame-copy";
import { HangulText } from "@/components/ui/HangulText";
import { Link } from "@/components/ui/Link";
import { dateToolCopy } from "@/content/date-tools";
import { fmt } from "@/i18n/format";
import { shownEra } from "@/lib/date-tools/shown-dates";
import type { GuideArticle, GuideBlock, GuideLang } from "@/server/guides/guide-types";
import type { GuideUiCopy } from "@/server/guides/guide-ui-copy";
import { findPublicPage } from "@/server/seo/public-pages";

import { cellParts, overflowsPhone } from "./table-fit";
import { GUIDES_DEPTH_UX_KEYS as KEYS } from "./ux-key";

type BlockOf<Kind extends GuideBlock["kind"]> = Extract<GuideBlock, { kind: Kind }>;

const TEXT_LINK = `${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`;

function CellText({ text, lang }: { text: string; lang: GuideLang }): JSX.Element {
  const parts = cellParts(text, lang);
  if (parts.length === 1) return <HangulText text={text} locale={lang} />;
  return (
    <>
      {parts.map((part, at) =>
        at % 2 === 0 ? (
          <HangulText key={at} text={part} locale={lang} />
        ) : (
          <span key={at} className="whitespace-nowrap">
            <HangulText text={part} locale={lang} />
          </span>
        ),
      )}
    </>
  );
}

/** 칸은 그 안의 가장 긴 낱말까지 줄어든다. 네 열이면 글자와 여백을 한 단 줄이고, 세 열이라도 긴 말이 많으면 휴대폰에서만 줄인다. */
export function GuideTable({ block, lang }: { block: BlockOf<"table">; lang: GuideLang }): JSX.Element {
  const dense = block.head.length > 3;
  const tight = !dense && overflowsPhone(block, lang);
  const pad = dense ? "px-1! sm:px-1.5!" : tight ? "max-sm:px-1!" : "";
  const size = dense ? KR_CAPTION : tight ? `${KR_LABEL} max-sm:text-[13px] max-sm:leading-[20px]` : KR_LABEL;
  const cell = `${TABLE_CELL} ${size} ${pad} text-left break-keep wrap-break-word`;
  return (
    <div className="mt-5 overflow-x-auto">
      <table data-ux-key={KEYS.table} className={TABLE}>
        <caption className={`${KR_LABEL} pb-2 text-left font-bold! break-keep wrap-break-word`}>
          <HangulText text={block.caption} locale={lang} />
        </caption>
        <thead>
          <tr>
            {block.head.map((text, column) => (
              <th key={column} scope="col" className={`${TABLE_HEAD} ${pad} text-left break-keep wrap-break-word`}>
                <CellText text={text} lang={lang} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map(([name = "", ...values], row) => (
            <tr key={row}>
              <th scope="row" className={cell}>
                <CellText text={name} lang={lang} />
              </th>
              {values.map((text, column) => (
                <td key={column} className={`${cell} tabular-nums`}>
                  <CellText text={text} lang={lang} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 그 언어에 쪽이 없으면 그리지 않는다. */
export function GuidePageLink({ block, lang }: { block: BlockOf<"link">; lang: GuideLang }): JSX.Element | null {
  const href = findPublicPage(block.to)?.paths.get(lang);
  if (href === undefined) return null;
  return (
    <p className="mt-2">
      <Link href={href} prefetch={false} data-ux-key={KEYS.pageLink} className={TEXT_LINK}>
        {block.text}
      </Link>
    </p>
  );
}

export function GuideSources(props: { block: BlockOf<"sources">; copy: GuideUiCopy; lang: GuideLang; className?: string }): JSX.Element {
  const { block, copy, lang, className = "mt-10" } = props;
  return (
    <section data-ux-key={KEYS.sources} className={className}>
      <h2 className={`${KR_BRAND} break-keep wrap-break-word`}>{copy.sourcesTitle}</h2>
      <ul className={`mt-1 ${KR_CAPTION}`}>
        {block.items.map(({ text, href }) => (
          <li key={`${text}${href ?? ""}`} className="flex min-h-11 items-center">
            {href === undefined ? (
              <span className="min-w-0 wrap-break-word">
                <HangulText text={text} locale={lang} />
              </span>
            ) : (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                data-ux-key={KEYS.sourceLink}
                className="inline-flex min-h-11 min-w-0 items-center underline underline-offset-4"
              >
                <span className="min-w-0 wrap-break-word">
                  <HangulText text={text} locale={lang} />
                </span>
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** `Intl` 은 기기마다 글자가 달라 쓰지 않고 날짜 도구의 틀로 적는다. 태국어는 불기로 적는다. */
export function guideDateText(lang: GuideLang, key: string): string {
  const { date } = dateToolCopy(lang);
  const [year = 0, month = 1, day = 1] = key.split("-").map(Number);
  return shownEra(lang, fmt(date.full, { year, month: date.months[month - 1] ?? "", day }));
}

/** 글마다 같은 틀이라 본문 겹침 판정에서 빼는 표지를 단다. 본문 표지가 없는 자리에서는 `template` 을 끈다. */
export function GuideByline(props: {
  article: Pick<GuideArticle, "lang" | "datePublished" | "dateModified">;
  copy: GuideUiCopy;
  template: boolean;
}): JSX.Element {
  const { article, copy, template } = props;
  const { lang, datePublished, dateModified } = article;
  const rows = [
    { name: copy.writtenBy, value: frameCopy(lang).brand },
    { name: copy.firstWritten, value: <time dateTime={datePublished}>{guideDateText(lang, datePublished)}</time> },
    { name: copy.lastEdited, value: <time dateTime={dateModified}>{guideDateText(lang, dateModified)}</time> },
  ];
  return (
    <div
      data-cf-template={template ? "" : undefined}
      data-ux-key={KEYS.byline}
      className="mt-8 border-t border-(--kr-seam-line) pt-4 dark:border-(--kr-ink-muted)"
    >
      <dl className={`grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 ${KR_CAPTION}`}>
        {rows.map(({ name, value }) => (
          <div key={name} className="contents">
            <dt className="text-(--kr-text-muted)">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <MethodLink locale={lang} uxKey={KEYS.methodLink} />
    </div>
  );
}
