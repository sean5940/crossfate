// 손 없는 날 쪽 둘이 함께 쓰는 틀과 글이다. 서버가 다 그리고 브라우저 코드는 없다.
import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { frameCopy } from "@/components/ui/frame-copy";
import { HeadingText } from "@/components/ui/HeadingText";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { dateToolHref } from "@/lib/date-tools/entries";

import { dateToolKey } from "./messages";
import { Disclaimer } from "./result-parts";

/** 가타카나만으로 된 낱말이다. 브라우저는 일본어를 아무 글자에서나 끊는다. */
const KATAKANA_WORD = /^[\u30a1-\u30fc]+$/;

/** 좁은 폭에서 「손 없는 날」 이 두 줄로 갈리지 않게 묶는다. 제목에 그 말이 그대로 없으면 묶지 않는다. 영어 이름은 폭 360 밑에서 카드보다 넓어 그때만 푼다. */
function titleWithName(title: string, name: string): ReactNode {
  const at = title.indexOf(name);
  if (at === -1) return title;
  const rest = title.slice(at + name.length);
  return (
    <>
      {title.slice(0, at)}
      <span className={name.length > 10 ? "min-[360px]:whitespace-nowrap" : "whitespace-nowrap"}>{name}</span>
      {KATAKANA_WORD.test(rest) ? <span className="whitespace-nowrap">{rest}</span> : rest}
    </>
  );
}

export function SonnalFrame({
  locale,
  pathname,
  title,
  answer,
  lead,
  children,
}: {
  locale: AppLocale;
  pathname: string;
  title: string;
  /** 제목 바로 아래에 먼저 보일 답이다. */
  answer?: ReactNode;
  lead: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <PageFrame
      locale={locale}
      pathname={pathname}
      title={
        // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
        <Link href={publicPath(locale, "")} prefetch={false} className="flex min-h-12 items-center min-[840px]:hidden">
          {frameCopy(locale).brand}
        </Link>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 min-[1100px]:grid-cols-[minmax(0,560fr)_minmax(0,336fr)]">
        <PatchGrid columns={1} className="min-[1100px]:col-span-2">
          <Patch tone="kr-chija" weave>
            <h1 data-ux-key={dateToolKey("taekil", "sonnal_title")} className={`${KR_DISPLAY} text-balance`}>
              {titleWithName(title, dateToolCopy(locale).screen.sonFree)}
            </h1>
            {answer}
            {lead === "" ? null : (
              <p data-ux-key={dateToolKey("taekil", "sonnal_lead")} className={`${KR_BODY} mt-2`}>
                {lead}
              </p>
            )}
          </Patch>
        </PatchGrid>
        {children}
      </div>
    </PageFrame>
  );
}

/**
 * 2026-12-28 과 29 에 열어 확인한 자료다. 앞의 것은 손의 뜻과 음력 날짜마다의 방향, 이날을 고르던 여러 풍속을 적었고
 * 뒤의 것은 이사 날을 일진을 보고 정하던 풍속을 적었다.
 */
const SOURCES = [
  { id: "sonnal", href: "https://folkency.nfm.go.kr/topic/detail/8421" },
  { id: "iljin", href: "https://encykorea.aks.ac.kr/Article/E0047325" },
] as const;

/** 손 없는 날이 무엇인지와 읽은 자료, 택일로 가는 버튼이다. 같은 자료에서 더 읽을 글은 `children` 으로 그 사이에 둔다. */
export function SonnalGuide({ locale, children }: { locale: AppLocale; children?: ReactNode }): JSX.Element {
  const { sonnal } = dateToolCopy(locale);
  return (
    <>
      <PatchGrid columns={1}>
        <Patch tone="kr-yeonjjok" weave>
          <h2 className={KR_BRAND}>{sonnal.aboutTitle}</h2>
          <p data-ux-key={dateToolKey("taekil", "sonnal_rule")} className={`${KR_BODY} mt-3`}>
            {sonnal.rule}
          </p>
          <p className={`${KR_BODY} mt-3`}>{sonnal.about}</p>
          {sonnal.lunarNote === "" ? null : <p className={`${KR_BODY} mt-3`}>{sonnal.lunarNote}</p>}
          <h3 className={`${KR_LABEL} mt-4 font-bold!`}>{sonnal.sourcesTitle}</h3>
          <ul className={KR_CAPTION}>
            {SOURCES.map(({ id, href }) => (
              <li key={id}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ux-key={dateToolKey("taekil", "sonnal_source")}
                  className="inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  <span className="min-w-0 wrap-break-word">
                    <HeadingText text={sonnal.sourceNames[id]} locale={locale} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Patch>
      </PatchGrid>
      {children}
      <div className="space-y-3">
        <p className={KR_BODY}>{sonnal.toTaekilNote}</p>
        <Button href={dateToolHref("taekil", locale)} uxKey={dateToolKey("taekil", "sonnal_to_taekil")}>
          {sonnal.toTaekil}
        </Button>
        <Disclaimer tool="taekil" text={sonnal.disclaimer} />
      </div>
    </>
  );
}
