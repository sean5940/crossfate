/** 음력 변환과 우리 집 음력 날짜 쪽이다. 오늘의 음력, 추석 10년치, 이번 달 달력, 묻고 답하기는 서버가 그려 스크립트 없이도 보인다. */
import type { JSX } from "react";

import { lunarOf } from "@crossfate/engines/anniversary";

import { standalone } from "@/components/date-tools/messages";
import { MonthCalendar } from "@/components/date-tools/MonthCalendar";
import { krSeal } from "@/components/newyear/fonts";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { frameCopy } from "@/components/ui/frame-copy";
import { HangulText } from "@/components/ui/HangulText";
import { HeadingText, QuestionText } from "@/components/ui/HeadingText";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch } from "@/components/ui/Patch";
import { dateToolCopy } from "@/content/date-tools";
import { HWANGAP_ENTRY } from "@/content/hwangap/entry";
import { jeolgiTexts } from "@/content/jeolgi/seo";
import { JESA_ENTRY } from "@/content/jesa/entry";
import { jibangCopy } from "@/content/jesa/jibang-copy";
import { lunarCopy, lunarFaq, type LunarCopy } from "@/content/lunar";
import { isBirthYearLocale } from "@/i18n/birth-year-locales";
import { fmt } from "@/i18n/format";
import { isHwangapLocale } from "@/i18n/hwangap-locales";
import { isJeolgiLocale } from "@/i18n/jeolgi-locales";
import { isJesaLocale, isJibangLocale } from "@/i18n/jesa-locales";
import type { LunarLocale } from "@/i18n/lunar-locales";
import { publicPath } from "@/i18n/public-path";
import { AGE_PATH } from "@/lib/birth-year/years";
import { CALENDAR_ORIGIN, CALENDAR_PATH } from "@/lib/calendar/paths";
import { dateToolHref } from "@/lib/date-tools/entries";
import { todayInKorea } from "@/lib/date-tools/today";
import { HWANGAP_PATH } from "@/lib/hwangap/paths";
import { JEOLGI_PATH } from "@/lib/jeolgi/paths";
import { JESA_49JAE_PATH, JESA_JIBANG_PATH, JESA_PATH, JESA_SANG_PATH } from "@/lib/jesa/paths";
import { wordGap } from "@/lib/i18n/word-gap";
import { faqVars } from "@/lib/lunar/faq";
import { LUNAR_PATH } from "@/lib/lunar/paths";
import { lunarDateWords } from "@/lib/lunar/words";

import { lunarKey } from "./keys";
import { LunarTool } from "./LunarTool";

/** 오늘이 든 달의 날마다 음력을 붙인다. */
function monthDays(today: string) {
  const [year, month] = [Number(today.slice(0, 4)), Number(today.slice(5, 7))];
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Array.from({ length }, (_, i) => {
    const date = `${today.slice(0, 7)}-${String(i + 1).padStart(2, "0")}`;
    return { date, lunar: lunarOf(date), sonFree: false };
  });
}

function MonthSection({ locale, copy, today }: { locale: LunarLocale; copy: LunarCopy; today: string }): JSX.Element {
  const dates = dateToolCopy(locale);
  const title = fmt(copy.month.title, { yearMonth: lunarDateWords({ locale, date: dates.date }, today).yearMonth });
  return (
    <section aria-labelledby="lunar-month">
      <h2 id="lunar-month" className={`${KR_HEADLINE} mb-3`}>
        <HeadingText text={standalone(title)} locale={locale} />
      </h2>
      <MonthCalendar
        copy={dates}
        days={monthDays(today)}
        caption={title}
        legend={copy.month.legend}
        uxKey={lunarKey("month")}
        picks={{ dates: new Set([today]), label: copy.month.today }}
      />
      <Button variant="link" href={publicPath(locale, CALENDAR_PATH)} uxKey={lunarKey("to_year_calendar")}>
        {copy.month.link}
      </Button>
    </section>
  );
}

function Faq({ locale, copy, vars }: { locale: LunarLocale; copy: LunarCopy; vars: ReturnType<typeof faqVars> }): JSX.Element {
  return (
    <section aria-labelledby="lunar-faq">
      <h2 id="lunar-faq" className={`${KR_HEADLINE} mb-3`}>
        <HeadingText text={copy.faq.title} locale={locale} />
      </h2>
      <div className="border-t border-(--kr-seam-line)">
        {lunarFaq(locale).map(({ q, a, source }) => (
          <div key={q} className="border-b border-(--kr-seam-line) py-4">
            <h3 className={`${KR_BODY} font-bold`}>
              <QuestionText text={q} locale={locale} />
            </h3>
            <p className={`${KR_BODY} mt-1 max-w-[640px]`}>
              <HangulText text={fmt(a, vars)} locale={locale} />
            </p>
            {source === undefined ? null : (
              <p className={`${KR_LABEL} mt-1`}>
                {copy.faq.source}
                {wordGap(locale)}
                <a href={source.url} target="_blank" rel="noopener" className="underline decoration-1 underline-offset-4">
                  {source.title}
                </a>
              </p>
            )}
          </div>
        ))}
      </div>
      <p className={`${KR_LABEL} mt-4 max-w-[640px]`}>{copy.faq.basis}</p>
    </section>
  );
}

function More({ locale, copy }: { locale: LunarLocale; copy: LunarCopy }): JSX.Element {
  const { more } = copy;
  const links = [
    ...(isJesaLocale(locale)
      ? [
          { key: "jesa_sang", href: publicPath(locale, JESA_SANG_PATH), label: JESA_ENTRY[locale].seeSang },
          { key: "jesa", href: publicPath(locale, JESA_PATH), label: JESA_ENTRY[locale].seeOrder },
          { key: "jesa_49jae", href: publicPath(locale, JESA_49JAE_PATH), label: JESA_ENTRY[locale].see49jae },
        ]
      : []),
    ...(isJibangLocale(locale) ? [{ key: "jesa_jibang", href: publicPath(locale, JESA_JIBANG_PATH), label: jibangCopy(locale).entry }] : []),
    ...(isJeolgiLocale(locale) ? [{ key: "jeolgi", href: publicPath(locale, JEOLGI_PATH), label: jeolgiTexts(locale).entry }] : []),
    { key: "calendar", href: publicPath(locale, CALENDAR_PATH), label: more.calendar },
    { key: "iljin", href: dateToolHref("iljin", locale), label: more.iljin },
    ...(isBirthYearLocale(locale) ? [{ key: "age", href: publicPath(locale, AGE_PATH), label: more.age }] : []),
    ...(isHwangapLocale(locale) ? [{ key: "hwangap", href: publicPath(locale, HWANGAP_PATH), label: HWANGAP_ENTRY.fromLunar }] : []),
    { key: "taekil", href: dateToolHref("taekil", locale), label: more.taekil },
  ];
  return (
    <nav aria-labelledby="lunar-more">
      <h2 id="lunar-more" className={`${KR_BRAND} mb-3`}>
        <HeadingText text={more.title} locale={locale} />
      </h2>
      <ul className="border-t border-(--kr-seam-line)">
        {links.map(({ key, href, label }) => (
          <li key={key} className="border-b border-(--kr-seam-line)">
            <Link href={href} prefetch={false} data-ux-key={lunarKey(`to_${key}`)} className={`${KR_BODY} flex min-h-14 items-center justify-between gap-3 py-2`}>
              {label}
              <KrIcon name="next" size={20} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function LunarPage({ locale, now }: { locale: LunarLocale; now: Date }): JSX.Element {
  const copy = lunarCopy(locale);
  const { date } = dateToolCopy(locale);
  const today = todayInKorea(now.getTime());
  const { month, day, leap } = lunarOf(today);
  const words = { locale, tool: copy.tool, date };
  const path = publicPath(locale, LUNAR_PATH);
  return (
    <div className={krSeal.variable}>
      <PageFrame
        locale={locale}
        pathname={path}
        title={
          // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
          <Link href={publicPath(locale, "")} prefetch={false} className="flex min-h-12 items-center min-[840px]:hidden">
            {frameCopy(locale).brand}
          </Link>
        }
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-12">
          <LunarTool
            words={words}
            today={today}
            path={path}
            pageUrl={`${CALENDAR_ORIGIN}${path}`}
            hero={
              <Patch tone="kr-chija" weave className="max-[599px]:px-3.5 max-[599px]:py-3">
                <h1 className={KR_LABEL}>
                  <HeadingText text={copy.heading} locale={locale} />
                </h1>
                <p className={KR_HEADLINE}>
                  <HeadingText text={fmt(leap ? copy.todayLeap : copy.today, { m: month, d: day })} locale={locale} />
                </p>
                <p className={KR_CAPTION}>{fmt(copy.todayNote, { date: standalone(lunarDateWords(words, today).fullWeekday) })}</p>
              </Patch>
            }
          />
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 min-[1100px]:grid-cols-2 min-[1100px]:gap-8">
            <MonthSection locale={locale} copy={copy} today={today} />
            <More locale={locale} copy={copy} />
          </div>
          <Faq locale={locale} copy={copy} vars={faqVars(words, today)} />
        </div>
      </PageFrame>
    </div>
  );
}
